// Consultas de catálogo que usan muchas pantallas.
import { NOMBRE_ROL } from '../shared/permisos'
import { DEPOSITO, type Categoria, type Deposito, type Maquina, type Sector, type SectorId, type Usuario } from '../shared/tipos'
import { useConsulta } from './consultas'

export function useSectores() {
  const c = useConsulta<Sector[]>('/sectores')
  const lista = c.datos ?? []
  const nombre = (id: SectorId | null | undefined) => lista.find((s) => s.id === id)?.nombre ?? id ?? ''
  return { ...c, lista, nombre }
}

/**
 * Depósitos que existen, en su orden: los de venta (Venta frente, Venta comedor) y los fríos. La materia prima no es un
 * depósito (no viene en la lista), pero `nombre()` la muestra como «Materia prima» en el historial y en Depósitos.
 * `nombre(id)` para mostrarlos; `venta` y `almacenes` para elegir.
 */
export const NOMBRE_STOCK_MP = 'Materia prima'

export function useDepositos() {
  const c = useConsulta<Deposito[]>('/depositos')
  const lista = c.datos ?? []
  const nombre = (id: string) => lista.find((d) => d.id === id)?.nombre ?? (id === DEPOSITO.materiaPrima ? NOMBRE_STOCK_MP : id)
  return {
    ...c, lista, activos: lista, nombre,
    venta: lista.filter((d) => d.tipo === 'venta'),
    almacenes: lista.filter((d) => d.tipo === 'almacen'),
  }
}

/** Categorías de productos (Materia prima, Chipas, Cocina, Minutas, Postres, Buffet, Bebidas, Panificados, Amandau, Chipa Sticks, Otros). `nombre(id)` para mostrarlas. */
export function useCategorias() {
  const c = useConsulta<Categoria[]>('/categorias')
  const lista = c.datos ?? []
  const nombre = (id: string | null | undefined) => lista.find((x) => x.id === id)?.nombre ?? ''
  return { ...c, lista, nombre }
}

/** "y" entre los dos últimos: «Chipería, Chipitas y Panadería». */
export function enLista(partes: string[]): string {
  return partes.length < 2 ? partes.join('') : `${partes.slice(0, -1).join(', ')} y ${partes[partes.length - 1]}`
}

/** Las cajas como se nombran en Usuarios. */
export const NOMBRE_CAJA_CORTO = { frente: 'Frente', comedor: 'Comedor' } as const

/** "Productor · Chipería y Chipitas", "Vendedor · Frente", "Supervisor", "Administrador" o "Dev". */
export function nombreRol(u: Pick<Usuario, 'rol' | 'sectores' | 'puntos'>, nombreSector: (id: SectorId) => string): string {
  if (u.rol === 'productor' && u.sectores.length) return `${NOMBRE_ROL.productor} · ${enLista(u.sectores.map(nombreSector))}`
  if (u.rol === 'vendedor' && u.puntos.length) return `${NOMBRE_ROL.vendedor} · ${enLista(u.puntos.map((p) => NOMBRE_CAJA_CORTO[p]))}`
  return NOMBRE_ROL[u.rol]
}

const grados = (n: number) => `${String(n).replace('.', ',').replace('-', '−')} °C`

/** "1 °C a 5 °C", "≤ −18 °C", "≥ 63 °C" o "sin control de temperatura". */
export function textoRango(m: Pick<Maquina, 'tempMin' | 'tempMax'>): string {
  if (m.tempMin !== null && m.tempMax !== null) return `${grados(m.tempMin)} a ${grados(m.tempMax)}`
  if (m.tempMax !== null) return `≤ ${grados(m.tempMax)}`
  if (m.tempMin !== null) return `≥ ${grados(m.tempMin)}`
  return 'sin control de temperatura'
}
