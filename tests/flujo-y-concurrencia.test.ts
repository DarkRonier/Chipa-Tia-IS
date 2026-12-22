import { expect, it } from 'vitest'
import { PRODUCTOS_KILO } from '../src/shared/mesas'
import type { Caja, Compra, Producto, Proveedor, ReporteDetallado, ResumenIE, Venta } from '../src/shared/tipos'
import { aLaVez, nuevaPrueba, ok } from './ayuda'

it('cuadra las ventas de frente y comedor y el pago al proveedor con ambos cierres y el reporte', async () => {
  const { entrar, pedir } = await nuevaPrueba()
  const admin = await entrar('admin')
  const supervisor = await entrar('supervisor')
  const frente = await entrar('cajero')
  const comedor = await entrar('comedor')
  const empanada = 'prod-cocina-10'
  const [buffet] = PRODUCTOS_KILO
  ok(await pedir(admin, 'PATCH', `/productos/${empanada}`, { precioVenta: 3000 }))
  ok(await pedir(admin, 'PATCH', `/productos/${buffet}`, { precioComedor: 60_000 }))
  const harina = ok(await pedir<Producto>(admin, 'POST', '/productos', {
    sector: 'cocina', nombre: 'Harina para empanadas', unidad: 'kg', tipo: 'materia_prima',
  }))
  const proveedor = ok(await pedir<Proveedor>(supervisor, 'POST', '/proveedores', { nombre: 'Molino' }))
  const compra = ok(await pedir<Compra>(supervisor, 'POST', '/compras', {
    proveedorId: proveedor.id, items: [{ productoId: harina.id, cantidad: 5, precioUnitario: 8000 }],
  }))
  ok(await pedir(await entrar('cocina'), 'POST', '/producciones', {
    turno: 'dia', items: [{ productoId: empanada, cocinado: 10, guardado: 0 }],
    materiaPrima: [{ productoId: harina.id, cantidad: 1.5 }],
  }))

  ok(await pedir(frente, 'POST', '/caja/abrir', { fondoInicial: 50_000 }))
  ok(await pedir(comedor, 'POST', '/caja/abrir', { fondoInicial: 10_000 }))
  ok(await pedir(frente, 'POST', '/ventas', {
    items: [{ productoId: empanada, cantidad: 10 }],
    pagos: [{ medio: 'efectivo', importe: 20_000 }, { medio: 'tarjeta', importe: 10_000 }],
  }))
  ok(await pedir(comedor, 'POST', '/ventas', {
    items: [{ productoId: buffet, pesoGramos: 400 }], medio: 'efectivo',
  }))
  ok(await pedir(admin, 'POST', `/compras/${compra.id}/pagos`, {
    importe: 15_000, medio: 'efectivo',
  }))

  const cierreFrente = ok(await pedir<Caja>(admin, 'POST', '/caja/cerrar', { contado: 70_000 }))
  const cierreComedor = ok(await pedir<Caja>(admin, 'POST', '/caja/cerrar?punto=comedor', { contado: 34_000 }))
  expect(cierreFrente).toMatchObject({ abierta: false, diferencia: 0, esperadoEfectivo: 70_000 })
  expect(cierreFrente.totales).toEqual(expect.arrayContaining([
    expect.objectContaining({ medio: 'efectivo', esperado: 70_000 }),
    expect.objectContaining({ medio: 'tarjeta', esperado: 10_000 }),
  ]))
  expect(cierreComedor).toMatchObject({ abierta: false, diferencia: 0, esperadoEfectivo: 34_000 })
  const ie = ok(await pedir<ResumenIE>(admin, 'GET', '/ie'))
  expect(ie).toMatchObject({ ingresos: 54_000, egresos: 15_000, resultado: 39_000 })
  const detalle = ok(await pedir<ReporteDetallado>(admin, 'GET', '/reportes/detallado'))
  expect(detalle.ventas).toMatchObject({ cantidad: 2, total: ie.ingresos })
  expect(detalle.ventas.porProducto).toContainEqual(expect.objectContaining({ productoId: buffet, cantidad: 1, pesoGramos: 400 }))
  expect(detalle.ie.porDia).toMatchObject([{ ingresos: 54_000, egresos: 15_000 }])
  expect(detalle.compras).toEqual({ total: 40_000, pagado: ie.egresos, deudaTotal: 25_000 })
  expect(detalle.cajas).toEqual(expect.arrayContaining([
    expect.objectContaining({ punto: 'frente', totalVentas: 30_000 }),
    expect.objectContaining({ punto: 'comedor', totalVentas: 24_000 }),
  ]))
  expect(detalle.diferenciasCaja).toBe(0)
})

it('un doble clic en SQLite local no duplica la factura ni la devolución de stock al anular', async () => {
  const p = await nuevaPrueba()
  const admin = await p.entrar('admin')
  const cajero = await p.entrar('cajero')
  const productoId = 'prod-chiperia-01'
  ok(await p.pedir(admin, 'PATCH', `/productos/${productoId}`, { precioVenta: 3000 }))
  ok(await p.pedir(admin, 'POST', '/ajustes', {
    sector: 'chiperia', productoId, tipo: 'stock_inicial', lote: 'CH-261201-1',
    cantidad: 10, motivo: 'Inicial', depositoId: 'venta',
  }))
  ok(await p.pedir(cajero, 'POST', '/caja/abrir', { fondoInicial: 0 }))
  const venta = ok(await p.pedir<Venta>(cajero, 'POST', '/ventas', {
    items: [{ productoId, cantidad: 4 }], medio: 'efectivo',
  }))

  const [primera, segunda] = await aLaVez(p, () =>
    p.pedir<{ venta: Venta }>(cajero, 'POST', `/ventas/${venta.id}/factura`))
  const factura = ok(primera).venta.factura!
  expect(ok(segunda).venta.factura).toMatchObject({ id: factura.id, numeroCompleto: factura.numeroCompleto })
  expect(await p.sql('SELECT id FROM facturas WHERE venta_id = ?', venta.id)).toEqual([{ id: factura.id }])

  const anulaciones = await aLaVez(p, () =>
    p.pedir(admin, 'POST', `/ventas/${venta.id}/anular`, { motivo: 'Cobro duplicado' }))
  expect(anulaciones.map((r) => r.status)).toEqual([200, 200])
  const movimientos = await p.sql(
    'SELECT cantidad FROM movimientos WHERE venta_id = ? AND producto_id = ? ORDER BY cantidad',
    venta.id, productoId,
  )
  expect(movimientos).toEqual([{ cantidad: -4 }, { cantidad: 4 }])
})
