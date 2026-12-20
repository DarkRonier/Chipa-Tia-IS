// Para probar la tabla de permisos y el menú con los nombres de siempre: cada sector es un productor de ese sector y el
// cajero y la caja del comedor, vendedores de su caja (cinco roles, Mati 2026-12-18).
import type { Quien } from '../src/shared/permisos'
import { SECTOR_IDS, type SectorId } from '../src/shared/tipos'

export type Perfil = SectorId | 'cajero' | 'caja_comedor' | 'supervisor' | 'admin' | 'dev'

/** Todos los perfiles: los cuatro productores, los dos vendedores, supervisor, administrador y Dev. */
export const PERFILES: Perfil[] = [...SECTOR_IDS, 'cajero', 'caja_comedor', 'supervisor', 'admin', 'dev']

export function q(p: Perfil): Quien & { sectores: SectorId[]; puntos: ('frente' | 'comedor')[] } {
  if ((SECTOR_IDS as string[]).includes(p)) return { rol: 'productor', sectores: [p as SectorId], puntos: [] }
  if (p === 'cajero') return { rol: 'vendedor', sectores: [], puntos: ['frente'] }
  if (p === 'caja_comedor') return { rol: 'vendedor', sectores: [], puntos: ['comedor'] }
  return { rol: p as Quien['rol'], sectores: [], puntos: [] }
}
