import { normalizar } from '../components/Buscador'
import type { LoteMP, LoteParaTrazar } from '../shared/tipos'

export const sinFiltros = { desde: '', hasta: '', producto: '', proveedor: '', usuario: '', sector: '', texto: '' }
export type FiltrosLote = typeof sinFiltros

type MateriaPrima = Pick<LoteMP, 'id' | 'codigo' | 'fechaIngreso' | 'productoId' | 'proveedorId' | 'insumo' | 'proveedor'>
  & Partial<Pick<LoteMP, 'bloqueado' | 'agotado'>>

export function opcionesMP(lotes: MateriaPrima[]) {
  return lotes.map((l) => ({
    valor: l.id, dia: l.fechaIngreso, codigo: l.codigo,
    producto: l.productoId ?? `nombre:${l.insumo}`, proveedor: l.proveedorId ?? `nombre:${l.proveedor}`,
    usuario: '', sector: '', primero: l.insumo, segundo: l.proveedor,
    estado: [l.bloqueado && 'bloqueado', l.agotado && 'agotado'].filter(Boolean).join(', '),
  }))
}

export function opcionesProduccion(lotes: LoteParaTrazar[]) {
  return lotes.map((l) => ({
    valor: l.codigo, dia: l.dia, codigo: l.codigo, producto: '', proveedor: '',
    usuario: l.usuarioId ?? 'sin-autor', sector: l.sector,
    primero: l.usuarioNombre ?? 'Sin autor', segundo: l.sectorNombre, estado: '',
  }))
}

export type OpcionLote = ReturnType<typeof opcionesMP>[number]

export function filtrarLotes(lotes: OpcionLote[], f: FiltrosLote) {
  const palabras = normalizar(f.texto).split(/\s+/).filter(Boolean)
  return lotes.filter((l) => {
    if ((f.desde && l.dia < f.desde) || (f.hasta && l.dia > f.hasta)) return false
    if ((f.producto && f.producto !== l.producto) || (f.proveedor && f.proveedor !== l.proveedor)) return false
    if ((f.usuario && f.usuario !== l.usuario) || (f.sector && f.sector !== l.sector)) return false
    if (!palabras.length) return true
    const texto = normalizar(`${l.codigo} ${l.primero} ${l.segundo}`)
    return palabras.every((p) => texto.includes(p))
  })
}
