// Sesiones con token Bearer. En la base solo se guarda el hash del token.
import type { Context, MiddlewareHandler } from 'hono'
import type { Rol, SectorId } from '../shared/tipos'
import { SECTOR_IDS } from '../shared/tipos'
import { esDev, puede, type Permiso } from '../shared/permisos'
import { alcanceDe, cambiaSuClave } from './mapeo'
import { sha256, tokenAleatorio } from './clave'
import { ejecutar, una } from './db'
import type { BaseD1, Entorno, UsuarioSesion } from './entorno'
import { ErrorApi, invalido, noAutorizado, prohibido } from './errores'

const DURACION_DIAS = 30

export async function crearSesion(db: BaseD1, usuarioId: string): Promise<string> {
  const token = tokenAleatorio()
  const ahora = new Date()
  const vence = new Date(ahora.getTime() + DURACION_DIAS * 86_400_000)
  await ejecutar(
    db,
    'INSERT INTO sesiones (token_hash, usuario_id, creada_en, vence_en) VALUES (?, ?, ?, ?)',
    await sha256(token), usuarioId, ahora.toISOString(), vence.toISOString(),
  )
  return token
}

export async function cerrarSesion(db: BaseD1, token: string) {
  await ejecutar(db, 'DELETE FROM sesiones WHERE token_hash = ?', await sha256(token))
}

/** Cierra todas las sesiones de un usuario (al desactivarlo o cambiarle la contraseña). */
export async function cerrarSesionesDe(db: BaseD1, usuarioId: string) {
  await ejecutar(db, 'DELETE FROM sesiones WHERE usuario_id = ?', usuarioId)
}

export function tokenDe(c: Context): string | null {
  const h = c.req.header('Authorization')
  return h?.startsWith('Bearer ') ? h.slice(7).trim() || null : null
}

interface FilaSesion {
  id: string
  nombre: string
  usuario: string
  rol: Rol
  activo: number
  debe_cambiar_clave: number
  vence_en: string
  alcance: string | null
}

/** Cabecera con la que el productor dice en qué sector trabaja (el que eligió en el menú). */
export const CABECERA_SECTOR = 'X-Sector'

/** Exige sesión válida y deja el usuario en `c.get('usuario')`. */
export const conSesion: MiddlewareHandler<Entorno> = async (c, next) => {
  const token = tokenDe(c)
  if (!token) throw noAutorizado()
  const fila = await una<FilaSesion>(
    c.env.DB,
    `SELECT u.id, u.nombre, u.usuario, u.rol, u.activo, u.debe_cambiar_clave, s.vence_en,
            (SELECT GROUP_CONCAT(a.alcance) FROM usuarios_alcance a WHERE a.usuario_id = u.id) AS alcance
       FROM sesiones s JOIN usuarios u ON u.id = s.usuario_id
      WHERE s.token_hash = ?`,
    await sha256(token),
  )
  const ahora = new Date().toISOString()
  if (!fila || !fila.activo || fila.vence_en < ahora) {
    throw noAutorizado('Tu sesión venció. Volvé a entrar.')
  }
  const { sectores, puntos } = alcanceDe(fila.rol, fila.alcance)
  // Un productor sin sectores no puede trabajar en ninguno: es como un usuario sin permisos.
  if (fila.rol === 'productor' && !sectores.length) throw prohibido('Tu usuario no tiene ningún sector asignado. Pedíselo al administrador.')
  if (fila.rol === 'vendedor' && !puntos.length) throw prohibido('Tu usuario no tiene ninguna caja asignada. Pedíselo al administrador.')
  const pedido = c.req.header(CABECERA_SECTOR)
  c.set('usuario', {
    id: fila.id,
    nombre: fila.nombre,
    usuario: fila.usuario,
    rol: fila.rol,
    sectores,
    puntos,
    sector: fila.rol === 'productor' ? sectores.find((s) => s === pedido) ?? sectores[0] : null,
    // Solo dev y administrador pueden cambiar su contraseña, así que solo a ellos se les exige.
    debeCambiarClave: !!fila.debe_cambiar_clave && cambiaSuClave(fila.rol),
  })
  await next()
}

/**
 * Con la contraseña inicial o una restablecida por el administrador solo se puede cambiarla (/auth/clave):
 * el resto de la API responde 403 hasta que tenga una propia, igual que la pantalla de la app.
 */
export const conClavePropia: MiddlewareHandler<Entorno> = async (c, next) => {
  if (c.get('usuario').debeCambiarClave) {
    throw new ErrorApi(403, 'debe_cambiar_clave', 'Antes de seguir, cambiá tu contraseña.')
  }
  await next()
}

export const esAdmin = (u: UsuarioSesion) => u.rol === 'admin' || u.rol === 'dev'

/**
 * Solo el Dev (Mati, 2026-12-18; antes, el modo super-administrador): crear y borrar depósitos fríos y sucursales,
 * agregar, desactivar y reactivar máquinas, crear mesas.
 */
export const soloDev: MiddlewareHandler<Entorno> = async (c, next) => {
  if (!esDev(c.get('usuario'))) throw prohibido('Esto lo hace solo el usuario Dev.')
  await next()
}

/**
 * Exige un permiso de la tabla de roles (src/shared/permisos.ts); si no lo tiene, 403 con `mensaje`.
 * Va antes de `sectorPara`: el permiso dice qué puede hacer y `sectorPara`, en qué sector.
 */
export function requiere(permiso: Permiso, mensaje = 'No tenés permiso para esto.'): MiddlewareHandler<Entorno> {
  return async (c, next) => {
    if (!puede(c.get('usuario'), permiso)) throw prohibido(mensaje)
    await next()
  }
}

export const tienePermiso = (u: UsuarioSesion, permiso: Permiso) => puede(u, permiso)

export function esSector(v: unknown): v is SectorId {
  return typeof v === 'string' && (SECTOR_IDS as string[]).includes(v)
}

/**
 * Sector sobre el que actúa el pedido (A03). Un productor usa el sector en el que trabaja (`u.sector`): si pide otro que
 * no es suyo, 403; si pide otro de los suyos, ese.
 * El administrador (o el supervisor) debe indicarlo cuando `obligatorio`; si no, devuelve null (= todos los sectores).
 */
export function sectorPara(u: UsuarioSesion, pedido: unknown, obligatorio: true): SectorId
export function sectorPara(u: UsuarioSesion, pedido: unknown, obligatorio?: false): SectorId | null
export function sectorPara(u: UsuarioSesion, pedido: unknown, obligatorio = false): SectorId | null {
  const valor = pedido === '' || pedido === undefined || pedido === null ? null : pedido
  if (u.sector) {
    if (valor === null) return u.sector
    if (!u.sectores.includes(valor as SectorId)) throw prohibido('Solo podés ver y cargar datos de tu sector.')
    return valor as SectorId
  }
  if (valor === null) {
    if (obligatorio) throw invalido('Indicá el sector.')
    return null
  }
  if (!esSector(valor)) throw invalido('Sector desconocido.')
  return valor
}
