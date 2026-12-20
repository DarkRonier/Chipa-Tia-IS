import { describe, expect, it } from 'vitest'
import { catalogoEnvio, disponibleEn, limitarCantidad, planLotes, lotesParaLinea } from '../src/pages/sector/Salida'
import { CATEGORIA_MATERIA_PRIMA } from '../src/shared/tipos'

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

describe('Envío a sucursal', () => {
  it('conserva productos desactivados con saldo sin ofrecer materia prima', () => {
    const fila = { productoId: 'p', productoNombre: 'Chipa', activo: false, categoriaId: 'chipas', unidad: 'un',
      sector: 'chiperia' as const, subcategoria: '', total: 2, porDeposito: { frio: 2 }, lotes: [] }
    const opciones = catalogoEnvio([], [fila, { ...fila, productoId: 'mp', categoriaId: CATEGORIA_MATERIA_PRIMA }])
    expect(opciones.map((p) => p.id)).toEqual(['p'])
    expect(opciones[0].nombre).toBe('Chipa')
  })

  const lotes = [{ lote: 'A', hay: 3 }, { lote: 'B', hay: 7 }, { lote: 'C', hay: 4 }]
  it('no ofrece lotes agotados ni negativos, aunque el lote seleccionado se agote al refrescar', () => {
    const r = lotesParaLinea([{ lote: 'A', hay: 0 }, { lote: 'B', hay: -1 }, { lote: 'C', hay: 4 }], [], 'A', 4)
    expect(r.opciones).toEqual([{ lote: 'C', hay: 4 }])
    expect(r.max).toBe(0)
    expect(lotesParaLinea(lotes, [{ lote: 'A', cantidad: 3 }], 'B', 14).opciones.map((l) => l.lote)).toEqual(['B', 'C'])
  })
  it('descuenta lo reservado en otras líneas del producto, sin repetir el lote elegido', () => {
    const resto = lotesParaLinea(lotes, [{ lote: 'B', cantidad: 5 }], 'A', 14)
    expect(resto.max).toBe(9)
    expect(resto.opciones.map((l) => l.lote)).toEqual(['A', 'C'])
    expect(planLotes(resto.disponibles, 'A', 6)).toEqual([
      { lote: 'A', cantidad: 3 }, { lote: 'B', cantidad: 2 }, { lote: 'C', cantidad: 1 },
    ])
  })
  it('si otra línea ya usa varios lotes permite solo el saldo del lote fijo y respeta el total del depósito', () => {
    expect(lotesParaLinea(lotes, [{ lote: 'A', cantidad: 6 }], 'C', 14).max).toBe(4)
    expect(lotesParaLinea(lotes, [{ lote: 'A', cantidad: 6 }], 'C', 8).max).toBe(2)
    expect(lotesParaLinea(lotes, [], 'agotado', 14).max).toBe(0)
    expect(lotesParaLinea([], [], null, 5).max).toBe(5)
  })
})
