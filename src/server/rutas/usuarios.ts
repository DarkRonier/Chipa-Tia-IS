// A01–A04: el administrador crea usuarios, les cambia nombre y rol, les cambia la contraseña y los borra.
// Borrar no elimina la fila: el usuario deja de aparecer y de poder entrar, y el historial lo sigue mostrando por nombre.
import { Hono } from 'hono'
import type { PuntoCaja, Rol, SectorId, Usuario } from '../../shared/tipos'
import { ROLES, SECTOR_IDS } from '../../shared/tipos'
import { sentenciaAuditoria } from '../auditoria'
import { CLAVE_MINIMA, hashClave, verificarClave } from '../clave'
import { ahora, nuevoId, sentencia, todas, una } from '../db'
import type { BaseD1, Entorno, SentenciaD1, UsuarioSesion } from '../entorno'
import { conflicto, invalido, noEncontrado, prohibido } from '../errores'
import { aUsuario, cambiaSuClave, COLUMNAS_USUARIO, type FilaUsuario } from '../mapeo'
import { requiere } from '../sesion'
import { validarPuntos } from './puntos'

const soloAdmin = requiere('usuarios.gestionar', 'Solo el administrador puede hacer esto.')
import { booleano, cuerpo, texto } from '../validar'

export const rutasUsuarios = new Hono<Entorno>()

/** Letras minúsculas (con tildes y ñ), números, punto, guion y guion bajo; sin espacios. */
const FORMATO_USUARIO = /^[\p{Ll}\p{N}._-]{2,40}$/u

function nombreUsuario(v: unknown): string {
  const u = texto(v, 'el usuario', { max: 40 }).toLowerCase()
  if (/\s/.test(u)) throw invalido('El usuario no puede tener espacios.')
  if (!FORMATO_USUARIO.test(u)) throw invalido('El usuario tiene que tener entre 2 y 40 letras o números (se permiten punto y guion).')
  return u
}

/** El rol pedido. Dev lo da solo otro Dev: el administrador no lo ve ni lo asigna (Mati, 2026-12-18). */
function rol(v: unknown, yo: UsuarioSesion): Rol {
  if (typeof v !== 'string' || !(ROLES as string[]).includes(v)) throw invalido('Elegí el rol.')
  if (v === 'dev' && yo.rol !== 'dev') throw invalido('Elegí el rol.')
  return v as Rol
}

/**
 * Alcance de un vendedor (cajas) o un productor (sectores): uno o varios, sin repetir. Los demás roles no tienen.
 * Llega en `sectores` o `puntos` según el rol.
 */
async function alcance(db: BaseD1, r: Rol, b: Record<string, unknown>, antes?: Usuario): Promise<{ sectores: SectorId[]; puntos: PuntoCaja[] }> {
  if (r === 'productor') {
    const v = b.sectores ?? (antes?.rol === 'productor' ? antes.sectores : undefined)
    if (!Array.isArray(v) || v.some((s) => !(SECTOR_IDS as unknown[]).includes(s))) throw invalido('Elegí los sectores en los que trabaja.')
    const sectores = SECTOR_IDS.filter((s) => v.includes(s))
    if (!sectores.length) throw invalido('Elegí al menos un sector.')
    return { sectores, puntos: [] }
  }
  if (r === 'vendedor') {
    const v = b.puntos ?? (antes?.rol === 'vendedor' ? antes.puntos : undefined)
    const puntos = await validarPuntos(db, v)
    // Cada vendedor tiene una sola caja (Mati, 2026-12-18): abre solo la suya, sin elegir.
    if (puntos.length !== 1) throw invalido('Elegí la caja de este vendedor: cada vendedor tiene una sola.')
    return { sectores: [], puntos }
  }
  return { sectores: [], puntos: [] }
}

function sentenciasAlcance(db: BaseD1, id: string, a: { sectores: SectorId[]; puntos: PuntoCaja[] }): SentenciaD1[] {
  return [
    sentencia(db, 'DELETE FROM usuarios_alcance WHERE usuario_id = ?', id),
    ...[...a.sectores, ...a.puntos].map((x) => sentencia(db, 'INSERT INTO usuarios_alcance (usuario_id, alcance) VALUES (?, ?)', id, x)),
  ]
}

const mismo = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((x, i) => x === b[i])

/** Espacios al principio o al final: la entrada no los recorta, así que una contraseña así nunca funcionaría. */
const BORDE_ESPACIO = /^\s|\s$/

/**
 * Solo dev y administrador cambian su contraseña: los demás entran con la que les pone el administrador y no la
 * cambian. Por eso solo a un administrador (o dev) nuevo o restablecido se le pide que elija la suya al entrar.
 */
const debeCambiar = cambiaSuClave

function clave(v: unknown): string {
  if (typeof v !== 'string' || !v) throw invalido('Escribí la contraseña.')
  if (BORDE_ESPACIO.test(v)) throw invalido('La contraseña no puede empezar ni terminar con espacios.')
  if (v.length < CLAVE_MINIMA) throw invalido(`La contraseña tiene que tener al menos ${CLAVE_MINIMA} caracteres.`)
  if (v.length > 200) throw invalido('La contraseña es demasiado larga.')
  return v
}

/** Un usuario. Al administrador, un Dev no le existe (no lo ve ni lo toca). */
async function leerUsuario(db: BaseD1, id: string, yo?: UsuarioSesion): Promise<Usuario> {
  const fila = await una<FilaUsuario>(db, `SELECT ${COLUMNAS_USUARIO} FROM usuarios WHERE id = ? AND borrado_en IS NULL`, id)
  if (!fila || (yo && fila.rol === 'dev' && yo.rol !== 'dev')) throw noEncontrado('No se encontró ese usuario.')
  return aUsuario(fila)
}

const esUnico = (e: unknown) => e instanceof Error && /UNIQUE/i.test(e.message)
const repetido = (u: string) => conflicto('usuario_repetido', `Ya existe el usuario «${u}». Elegí otro.`)

rutasUsuarios.get('/usuarios', soloAdmin, async (c) => {
  const yo = c.get('usuario')
  const filas = await todas<FilaUsuario>(c.env.DB, `SELECT ${COLUMNAS_USUARIO} FROM usuarios WHERE borrado_en IS NULL`)
  // Activos primero; dentro, por rol (productores, vendedores, supervisor, administrador y dev) y por nombre. El Dev
  // solo lo ve otro Dev.
  const lista = filas.map(aUsuario).filter((u) => u.rol !== 'dev' || yo.rol === 'dev').sort((a, b) =>
    Number(b.activo) - Number(a.activo)
    || ROLES.indexOf(a.rol) - ROLES.indexOf(b.rol)
    || a.nombre.localeCompare(b.nombre, 'es'))
  return c.json<Usuario[]>(lista)
})

rutasUsuarios.post('/usuarios', soloAdmin, async (c) => {
  const b = await cuerpo(c)
  const yo = c.get('usuario')
  const nombre = texto(b.nombre, 'el nombre', { max: 80 })
  const usuario = nombreUsuario(b.usuario)
  const r = rol(b.rol, yo)
  const a = await alcance(c.env.DB, r, b)
  const hash = await hashClave(clave(b.clave))
  if (await una(c.env.DB, 'SELECT id FROM usuarios WHERE usuario = ?', usuario)) throw repetido(usuario)
  const id = nuevoId()
  const nuevo: Usuario = { id, nombre, usuario, rol: r, ...a, activo: true, debeCambiarClave: debeCambiar(r), tema: 'claro', creadoEn: ahora().fecha }
  try {
    await c.env.DB.batch([
      sentencia(
        c.env.DB,
        'INSERT INTO usuarios (id, nombre, usuario, clave_hash, rol, activo, debe_cambiar_clave, creado_en) VALUES (?, ?, ?, ?, ?, 1, ?, ?)',
        id, nombre, usuario, hash, r, Number(nuevo.debeCambiarClave), nuevo.creadoEn,
      ),
      ...sentenciasAlcance(c.env.DB, id, a),
      sentenciaAuditoria(c.env.DB, { tabla: 'usuarios', registroId: id, accion: 'crear', usuarioId: yo.id, despues: nuevo }),
    ])
  } catch (e) {
    if (esUnico(e)) throw repetido(usuario)
    throw e
  }
  return c.json<Usuario>(await leerUsuario(c.env.DB, id))
})

rutasUsuarios.patch('/usuarios/:id', soloAdmin, async (c) => {
  const b = await cuerpo(c)
  const yo = c.get('usuario')
  const db = c.env.DB
  const antes = await leerUsuario(db, c.req.param('id'), yo)
  const despues: Usuario = { ...antes }
  if (b.nombre !== undefined) despues.nombre = texto(b.nombre, 'el nombre', { max: 80 })
  if (b.rol !== undefined) despues.rol = rol(b.rol, yo)
  if (b.activo !== undefined) despues.activo = booleano(b.activo, 'activo')
  if (b.nombre === undefined && b.rol === undefined && b.activo === undefined && b.sectores === undefined && b.puntos === undefined) {
    throw invalido('No hay nada para cambiar.')
  }
  Object.assign(despues, await alcance(c.env.DB, despues.rol, b, antes))

  if (antes.id === yo.id) {
    if (!despues.activo) throw prohibido('No podés desactivar tu propio usuario.')
    if (despues.rol !== antes.rol) throw prohibido(`No podés quitarte el rol de ${antes.rol === 'dev' ? 'Dev' : 'administrador'}.`)
  }
  const cambiaAlcance = !mismo(antes.sectores, despues.sectores) || !mismo(antes.puntos, despues.puntos)

  const cambios: SentenciaD1[] = [
    sentencia(db, 'UPDATE usuarios SET nombre = ?, rol = ?, activo = ? WHERE id = ?', despues.nombre, despues.rol, despues.activo, antes.id),
    ...(cambiaAlcance ? sentenciasAlcance(db, antes.id, despues) : []),
  ]
  // Un operador no puede cambiar su contraseña: si deja de ser administrador, no se le pide que la cambie.
  if (antes.debeCambiarClave && !debeCambiar(despues.rol)) {
    despues.debeCambiarClave = false
    cambios.push(sentencia(db, 'UPDATE usuarios SET debe_cambiar_clave = 0 WHERE id = ?', antes.id))
  }
  // Al desactivarlo o cambiarle el rol, los sectores o las cajas se cierran sus sesiones: vuelve a entrar con lo nuevo (y
  // el menú que corresponde), o ya no puede.
  if (!despues.activo || despues.rol !== antes.rol || cambiaAlcance) cambios.push(sentencia(db, 'DELETE FROM sesiones WHERE usuario_id = ?', antes.id))
  const accion = antes.activo && !despues.activo ? 'desactivar' : !antes.activo && despues.activo ? 'activar' : 'editar'
  cambios.push(sentenciaAuditoria(db, { tabla: 'usuarios', registroId: antes.id, accion, usuarioId: yo.id, antes, despues }))
  await db.batch(cambios)
  return c.json<Usuario>(await leerUsuario(db, antes.id))
})

rutasUsuarios.post('/usuarios/:id/clave', soloAdmin, async (c) => {
  const b = await cuerpo(c)
  const yo = c.get('usuario')
  const db = c.env.DB
  const u = await leerUsuario(db, c.req.param('id'), yo)
  if (u.id === yo.id) throw invalido('Para cambiar tu propia contraseña usá «Configuración → Cambiar mi contraseña».')
  const hash = await hashClave(clave(b.clave))
  const debe = debeCambiar(u.rol)
  await db.batch([
    sentencia(db, 'UPDATE usuarios SET clave_hash = ?, debe_cambiar_clave = ? WHERE id = ?', hash, Number(debe), u.id),
    sentencia(db, 'DELETE FROM sesiones WHERE usuario_id = ?', u.id),
    sentenciaAuditoria(db, {
      tabla: 'usuarios', registroId: u.id, accion: 'restablecer_clave', usuarioId: yo.id,
      antes: { debeCambiarClave: u.debeCambiarClave }, despues: { debeCambiarClave: debe },
    }),
  ])
  return c.json({ ok: true })
})

/**
 * Borra varios usuarios de una vez; pide la contraseña del administrador para confirmar. Los administradores no se
 * borran desde acá. Al nombre de usuario se le agrega «~id» (el formato no admite «~») para que quede libre.
 */
rutasUsuarios.post('/usuarios/borrar', soloAdmin, async (c) => {
  const b = await cuerpo(c)
  const yo = c.get('usuario')
  const db = c.env.DB
  if (!Array.isArray(b.ids) || b.ids.length === 0) throw invalido('Elegí al menos un usuario.')
  if (b.ids.length > 100) throw invalido('Demasiados usuarios de una vez.')
  const ids = [...new Set(b.ids.map((id) => texto(id, 'el usuario', { max: 60 })))]
  if (typeof b.clave !== 'string' || !b.clave) throw invalido('Escribí tu contraseña para confirmar.')
  const mia = await una<{ clave_hash: string }>(db, 'SELECT clave_hash FROM usuarios WHERE id = ?', yo.id)
  if (!mia || !(await verificarClave(b.clave, mia.clave_hash))) throw invalido('La contraseña no es correcta.')
  const usuarios = await Promise.all(ids.map((id) => leerUsuario(db, id, yo)))
  if (usuarios.some((u) => u.rol === 'admin' || u.rol === 'dev')) throw prohibido('No se puede borrar un administrador.')
  const cuando = ahora().fecha
  await db.batch(usuarios.flatMap((u) => [
    sentencia(db, "UPDATE usuarios SET activo = 0, borrado_en = ?, usuario = usuario || '~' || id WHERE id = ?", cuando, u.id),
    sentencia(db, 'DELETE FROM sesiones WHERE usuario_id = ?', u.id),
    sentenciaAuditoria(db, { tabla: 'usuarios', registroId: u.id, accion: 'borrar', usuarioId: yo.id, antes: u }),
  ]))
  return c.json({ borrados: usuarios.length })
})
