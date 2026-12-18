// La materia prima que entra con una compra crea su lote del proveedor (PPP-AAMMDD-N o VAR-AAMMDD), y lo que usa cada
// producción sale del stock de materia prima.
import { describe, expect, it } from 'vitest'
import { diaPY } from '../src/shared/hora'
import type { Compra, LoteMP, Produccion, Producto, ProductoCompra, StockFila } from '../src/shared/tipos'
import { nuevaPrueba, type Prueba } from './ayuda'

async function escenario() {
  const p = await nuevaPrueba()
  const admin = await p.entrar('admin')
  const queso = (await p.pedir<Producto>(admin, 'POST', '/productos', { sector: 'chiperia', nombre: 'Queso Paraguay', unidad: 'kg', tipo: 'materia_prima' })).body
  return { p, admin, queso }
}

const comprar = (p: Prueba, token: string, items: unknown[]) =>
  p.pedir(token, 'POST', '/compras', { comprobante: '001-001-0000123', items })

const stockMP = async (p: Prueba, token: string, productoId: string) =>
  (await p.pedir<StockFila[]>(token, 'GET', '/stock?sector=chiperia')).body.find((f) => f.productoId === productoId)?.porDeposito.materia_prima ?? 0

describe('materia prima comprada', () => {
  it('entra con el lote del proveedor del día: PPP-AAMMDD-1, -2…; sin proveedor, VAR-AAMMDD', async () => {
    const { p, admin, queso } = await escenario()
    const productos = (await p.pedir<ProductoCompra[]>(admin, 'GET', '/compras/productos')).body
    expect(productos.find((x) => x.id === queso.id)).toMatchObject({ loteMP: true, tipo: 'materia_prima' })
    const dia = diaPY().slice(2).replaceAll('-', '')

    // Sin proveedor: VAR del día, sin número.
    const r = await comprar(p, admin, [{ productoId: queso.id, cantidad: 40, precioUnitario: 30000 }])
    expect(r.status, JSON.stringify(r.body)).toBe(200)
    expect(r.body.items[0]).toMatchObject({ lote: `VAR-${dia}` })
    const lotes = (await p.pedir<LoteMP[]>(admin, 'GET', '/lotes-mp?disponibles=1')).body
    expect(lotes.find((l) => l.compraId === r.body.id)).toMatchObject({
      codigo: `VAR-${dia}`, insumo: 'Queso Paraguay', cantidad: 40, unidad: 'kg', productoId: queso.id, fechaIngreso: diaPY(), disponible: true,
    })
    expect(await stockMP(p, admin, queso.id)).toBe(40)

    // Con proveedor: su código de 3 letras y el número de factura del día.
    const prov = (await p.pedir<{ id: string; codigo: string }>(admin, 'POST', '/proveedores', { nombre: 'Lácteos Tatiana', codigo: 'LAT' })).body
    expect(prov.codigo).toBe('LAT')
    const f1 = await p.pedir(admin, 'POST', '/compras', { proveedorId: prov.id, items: [{ productoId: queso.id, cantidad: 5, precioUnitario: 30000 }] })
    const f2 = await p.pedir(admin, 'POST', '/compras', { proveedorId: prov.id, items: [{ productoId: queso.id, cantidad: 6, precioUnitario: 30000 }] })
    expect([f1.body.items[0].lote, f2.body.items[0].lote]).toEqual([`LAT-${dia}-1`, `LAT-${dia}-2`])
    expect(await stockMP(p, admin, queso.id)).toBe(51)
  })

  it('lo que usa la producción sale del stock de materia prima; la compra ya no se puede anular', async () => {
    const { p, admin, queso } = await escenario()
    const compra = (await comprar(p, admin, [{ productoId: queso.id, cantidad: 40, precioUnitario: 30000 }])).body
    const lote = (await p.pedir<LoteMP[]>(admin, 'GET', '/lotes-mp')).body.find((l) => l.compraId === compra.id)!
    const chiperia = await p.entrar('chiperia')
    const prod = await p.pedir<Produccion>(chiperia, 'POST', '/producciones', {
      turno: 'dia', lotesMP: [{ id: lote.id, cantidad: 2.5 }], items: [{ productoId: 'prod-chiperia-01', cocinado: 100, guardado: 0 }],
    })
    expect(prod.status).toBe(200)
    expect(await stockMP(p, admin, queso.id)).toBe(37.5)
    const [mov] = await p.sql("SELECT lote, motivo, produccion_id FROM movimientos WHERE producto_id = ? AND tipo = 'produccion'", queso.id)
    expect(mov).toMatchObject({ lote: lote.codigo, motivo: `Usado en el lote ${prod.body.lote!.codigo}`, produccion_id: prod.body.id })

    const anular = await p.pedir(admin, 'POST', `/compras/${compra.id}/anular`, { motivo: 'Error' })
    expect(anular.status).toBe(409)
    expect(anular.body.error.mensaje).toMatch(/producción/)
  })

  it('no frena la amasada aunque el depósito no alcance', async () => {
    const { p, admin, queso } = await escenario()
    const compra = (await comprar(p, admin, [{ productoId: queso.id, cantidad: 10, precioUnitario: 30000 }])).body
    const lote = (await p.pedir<LoteMP[]>(admin, 'GET', '/lotes-mp')).body.find((l) => l.compraId === compra.id)!
    // El queso se echó a perder (merma del admin): el stock de materia prima queda en 0.
    expect((await p.pedir(admin, 'POST', '/ajustes', {
      sector: 'chiperia', tipo: 'merma', productoId: queso.id, cantidad: 10, depositoId: 'materia_prima', motivo: 'Se echó a perder',
    })).status).toBe(200)
    const chiperia = await p.entrar('chiperia')
    const prod = await p.pedir(chiperia, 'POST', '/producciones', {
      turno: 'dia', lotesMP: [{ id: lote.id, cantidad: 4 }], items: [{ productoId: 'prod-chiperia-01', cocinado: 50, guardado: 0 }],
    })
    expect(prod.status).toBe(200)
    expect(await stockMP(p, admin, queso.id)).toBe(-4)
  })

  it('al anular la compra sin usar, su lote de materia prima desaparece', async () => {
    const { p, admin, queso } = await escenario()
    const compra = (await comprar(p, admin, [{ productoId: queso.id, cantidad: 40, precioUnitario: 30000 }])).body
    const anular = await p.pedir<Compra>(admin, 'POST', `/compras/${compra.id}/anular`, { motivo: 'Cargada dos veces' })
    expect(anular.status).toBe(200)
    expect((await p.pedir<LoteMP[]>(admin, 'GET', '/lotes-mp')).body.some((l) => l.compraId === compra.id)).toBe(false)
    expect(await stockMP(p, admin, queso.id)).toBe(0)
  })

  it('Chipería compra su materia prima si tiene la categoría habilitada, y también puede cargar un lote a mano', async () => {
    const { p, admin, queso } = await escenario()
    await p.pedir(admin, 'PATCH', '/categorias/cat-materia-prima', { sectores: ['chiperia'] })
    const chiperia = await p.entrar('chiperia')
    const r = await comprar(p, chiperia, [{ productoId: queso.id, cantidad: 12, precioUnitario: 30000 }])
    expect(r.status).toBe(200)
    expect((await p.pedir<LoteMP[]>(chiperia, 'GET', '/lotes-mp')).body.filter((l) => l.compraId === r.body.id)).toHaveLength(1)
    const aMano = await p.pedir<LoteMP>(chiperia, 'POST', '/lotes-mp', { productoId: queso.id, proveedorId: null, cantidad: 3 })
    expect(aMano.status).toBe(200)
    expect(aMano.body).toMatchObject({ productoId: queso.id, compraId: null, codigo: r.body.items[0].lote })
  })
})

describe('materia prima usada en los sectores sin lotes', () => {
  it('Panadería anota la harina usada y sale del depósito Materia prima', async () => {
    const p = await nuevaPrueba()
    const admin = await p.entrar('admin')
    const harina = (await p.pedir<Producto>(admin, 'POST', '/productos', { sector: 'panaderia', nombre: 'Harina 000', unidad: 'kg', tipo: 'materia_prima' })).body
    await p.pedir(admin, 'POST', '/compras', { items: [{ productoId: harina.id, cantidad: 50, precioUnitario: 4500 }] })
    const panaderia = await p.entrar('panaderia')
    const r = await p.pedir<Produccion>(panaderia, 'POST', '/producciones', {
      turno: 'dia', items: [{ productoId: 'prod-panaderia-01', cocinado: 300, guardado: 0 }], materiaPrima: [{ productoId: harina.id, cantidad: 12.5 }],
    })
    expect(r.status).toBe(200)
    expect(r.body.materiaPrima).toEqual([{ productoId: harina.id, productoNombre: 'Harina 000', cantidad: 12.5, unidad: 'kg' }])
    const stock = (await p.pedir<StockFila[]>(admin, 'GET', '/stock?sector=panaderia')).body.find((f) => f.productoId === harina.id)!
    expect(stock.porDeposito.materia_prima).toBe(37.5)

    // Solo materia prima de su sector.
    const otro = await p.pedir(panaderia, 'POST', '/producciones', {
      turno: 'dia', items: [{ productoId: 'prod-panaderia-01', cocinado: 10, guardado: 0 }], materiaPrima: [{ productoId: 'prod-panaderia-02', cantidad: 1 }],
    })
    expect(otro.status).toBe(400)
    // Sin materia prima ya no se puede (Mati, 2026-12-18: lo usado es obligatorio).
    const sin = await p.pedir<Produccion>(panaderia, 'POST', '/producciones', { turno: 'dia', materiaPrima: [], items: [{ productoId: 'prod-panaderia-01', cocinado: 10, guardado: 0 }] })
    expect(sin.status).toBe(400)
  })
})

describe('lo comprado es de todos los sectores con su categoría habilitada', () => {
  it('Chipitas compra, ve y usa harina que figura en Panadería; Cocina no la compra pero la anota como usada', async () => {
    const p = await nuevaPrueba()
    const admin = await p.entrar('admin')
    const harina = (await p.pedir<Producto>(admin, 'POST', '/productos', { sector: 'panaderia', nombre: 'Harina 000', unidad: 'kg', tipo: 'materia_prima' })).body
    expect(harina.categoriaId).toBe('cat-materia-prima')
    const chipitas = await p.entrar('chipitas')
    const cocina = await p.entrar('cocina')

    expect((await p.pedir<ProductoCompra[]>(chipitas, 'GET', '/compras/productos')).body.map((x) => x.id)).toContain(harina.id)
    expect((await p.pedir<ProductoCompra[]>(cocina, 'GET', '/compras/productos')).body.map((x) => x.id)).not.toContain(harina.id)
    const compra = await comprar(p, chipitas, [{ productoId: harina.id, cantidad: 50, precioUnitario: 4500 }])
    expect(compra.status).toBe(200)
    expect(compra.body).toMatchObject({ sector: 'chipitas', estado: 'pendiente' })
    expect((await comprar(p, cocina, [{ productoId: harina.id, cantidad: 1, precioUnitario: 4500 }])).status).toBe(403)

    // Una sola harina: la ven Chipitas y Panadería con el mismo stock.
    const stockDe = async (token: string, sector: string) =>
      (await p.pedir<StockFila[]>(token, 'GET', `/stock?sector=${sector}`)).body.find((f) => f.productoId === harina.id)?.porDeposito.materia_prima
    expect(await stockDe(chipitas, 'chipitas')).toBe(50)
    expect(await stockDe(admin, 'panaderia')).toBe(50)
    expect(await stockDe(cocina, 'cocina')).toBeUndefined()
    expect((await p.pedir<Producto[]>(chipitas, 'GET', '/productos?sector=chipitas')).body.map((x) => x.id)).toContain(harina.id)
    const movs = (await p.pedir<{ productoId: string }[]>(chipitas, 'GET', '/movimientos?tipo=compra')).body
    expect(movs.map((m) => m.productoId)).toEqual([harina.id])

    // La usa en su producción y sale del depósito Materia prima.
    const r = await p.pedir<Produccion>(chipitas, 'POST', '/producciones', {
      turno: 'dia', items: [{ productoId: 'prod-chipitas-01', cocinado: 100, guardado: 0 }], materiaPrima: [{ productoId: harina.id, cantidad: 10 }],
    })
    expect(r.status).toBe(200)
    expect(await stockDe(admin, 'panaderia')).toBe(40)
    // Cocina no la compra, pero sí la puede anotar como usada (Mati, 2026-12-18: lo usado es obligatorio).
    const usoCocina = await p.pedir(cocina, 'POST', '/producciones', {
      turno: 'dia', items: [{ productoId: 'prod-cocina-10', cocinado: 1, guardado: 0 }], materiaPrima: [{ productoId: harina.id, cantidad: 1 }],
    })
    expect(usoCocina.status).toBe(200)
  })
})
