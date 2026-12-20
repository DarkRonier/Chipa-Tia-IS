import type { PuntoCaja, Rol, SectorId, Tema, Usuario } from '../shared/tipos'
import { ordenarPuntos, SECTOR_IDS } from '../shared/tipos'
import { todas } from './db'
import type { BaseD1 } from './entorno'

export interface FilaUsuario {
  id: string
  nombre: string
  usuario: string
  rol: Rol
  activo: number
  debe_cambiar_clave: number
  tema: Tema
  creado_en: string
  /** Lista separada por comas de usuarios_alcance (sectores o cajas); null si no tiene. */
  alcance: string | null
}

export const COLUMNAS_USUARIO =
  "id, nombre, usuario, rol, activo, debe_cambiar_clave, tema, creado_en, (SELECT GROUP_CONCAT(a.alcance) FROM usuarios_alcance a WHERE a.usuario_id = usuarios.id) AS alcance"

/** Separa el alcance guardado en sectores (productor) y puntos de venta (vendedor), en el orden de siempre. */
export function alcanceDe(rol: Rol, alcance: string | null): { sectores: SectorId[]; puntos: PuntoCaja[] } {
  const lista = (alcance ?? '').split(',')
  return {
    sectores: rol === 'productor' ? SECTOR_IDS.filter((s) => lista.includes(s)) : [],
    puntos: rol === 'vendedor' ? ordenarPuntos(lista.filter((x) => x && !(SECTOR_IDS as string[]).includes(x))) : [],
  }
}

/** Solo dev y administrador pueden cambiar su contraseña, así que solo a ellos se les pide. */
export const cambiaSuClave = (rol: Rol) => rol === 'admin' || rol === 'dev'

export const aUsuario = (f: FilaUsuario): Usuario => ({
  id: f.id,
  nombre: f.nombre,
  usuario: f.usuario,
  rol: f.rol,
  ...alcanceDe(f.rol, f.alcance),
  activo: !!f.activo,
  debeCambiarClave: !!f.debe_cambiar_clave && cambiaSuClave(f.rol),
  tema: f.tema,
  creadoEn: f.creado_en,
})

export async function leerAlcance(db: BaseD1, usuarioId: string): Promise<string> {
  const filas = await todas<{ alcance: string }>(db, 'SELECT alcance FROM usuarios_alcance WHERE usuario_id = ?', usuarioId)
  return filas.map((f) => f.alcance).join(',')
}
