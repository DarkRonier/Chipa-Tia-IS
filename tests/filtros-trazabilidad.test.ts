import { describe, expect, it } from 'vitest'
import { filtrarLotes, opcionesMP, opcionesProduccion } from '../src/cliente/filtrosTrazabilidad'

const dia = '2026-12-09'
const base = { desde: '', hasta: '', producto: '', proveedor: '', usuario: '', sector: '', texto: '' }

describe('filtros de trazabilidad', () => {
  it('combina ingreso inclusivo, producto, proveedor y búsqueda sin tildes, también para lotes históricos', () => {
    const mp = { id: 'a', codigo: 'COD-1', insumo: 'Almidón', proveedor: 'Molino', productoId: 'p', proveedorId: 'm', fechaIngreso: dia }
    const filas = opcionesMP([mp, { ...mp, id: 'b', productoId: 'otro' }, { ...mp, id: 'c', proveedorId: 'otro' },
      { ...mp, id: 'd', fechaIngreso: '2026-12-08' }, { ...mp, id: 'e', fechaIngreso: '2026-12-10' },
      { ...mp, id: 'f', productoId: null, proveedorId: null, proveedor: 'Varios' }])
    const filtro = { ...base, producto: 'p', proveedor: 'm', desde: dia, hasta: dia, texto: 'almidon cod-1' }
    expect(filtrarLotes(filas, filtro).map((f) => f.valor)).toEqual(['a'])
    expect(filtrarLotes(filas, { ...base, proveedor: filas[5].proveedor }).map((f) => f.valor)).toEqual(['f'])
    expect(filtrarLotes(filas, base)).toHaveLength(6)
  })

  it('distingue usuarios homónimos, sector y fecha de producción sin limitarse a los últimos lotes', () => {
    const lote = { codigo: 'CH-1', dia, sector: 'chiperia' as const, sectorNombre: 'Chipería', usuarioId: '1', usuarioNombre: 'Juan' }
    const filas = opcionesProduccion([lote, { ...lote, codigo: 'CH-2', usuarioId: '2' },
      { ...lote, codigo: 'CS-1', sector: 'chipitas', sectorNombre: 'Chipitas' }, { ...lote, codigo: 'CH-3', dia: '2026-11-01' }])
    const filtro = { ...base, usuario: '1', sector: 'chiperia', desde: dia }
    expect(filtrarLotes(filas, filtro).map((f) => f.valor)).toEqual(['CH-1'])
    expect(filtrarLotes(filas, { ...base, hasta: '2026-11-01' }).map((f) => f.valor)).toEqual(['CH-3'])
    expect(filtrarLotes(filas, { ...filtro, texto: 'CS' })).toEqual([])
  })
})
