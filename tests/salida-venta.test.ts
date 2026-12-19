import { describe, expect, it } from 'vitest'
import { disponibleEn, limitarCantidad, planLotes } from '../src/pages/sector/Salida'

describe('Sacar para la venta', () => {
  const fila = { porDeposito: { d1: 0, frio: 8, d2: -1, c2: 20 }, lotes: [
    { lote: 'A', porDeposito: { frio: 3, c2: 10 } }, { lote: 'B', porDeposito: { frio: 4, c2: 10 } },
  ] }
  it('sin origen o sin saldo el producto queda bloqueado; nunca suma otro depósito', () => {
    for (const id of ['', 'd1', 'd2', 'd3']) expect(disponibleEn(fila, id, false)).toBe(0)
    expect(disponibleEn(fila, 'frio', false)).toBe(8)
    expect(disponibleEn(fila, 'frio', true)).toBe(7)
    expect(disponibleEn({ ...fila, porDeposito: { frio: 2 } }, 'frio', true)).toBe(2)
    expect(planLotes([{ lote: 'A', hay: 3 }, { lote: 'B', hay: 4 }], 'B', 6)).toEqual([
      { lote: 'B', cantidad: 4 }, { lote: 'A', cantidad: 2 },
    ])
  })
  it('limita lo escrito, pegado o incrementado al stock entero del origen', () => {
    expect(limitarCantidad(99, 8)).toBe(8)
    expect(limitarCantidad(2, 0)).toBe(0)
    expect(limitarCantidad(-1, 8)).toBe(0)
    expect(limitarCantidad(2.5, 8)).toBe(2)
  })
})
