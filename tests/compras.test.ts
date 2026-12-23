import { expect, it } from 'vitest'
import type { ProductoCompra, StockFila } from '../src/shared/tipos'
import { aLaVez, nuevaPrueba } from './ayuda'

it('los cuatro sectores reciben cualquier categoría por defecto, sin habilitar a los vendedores', async () => {
  const p = await nuevaPrueba()
  const admin = await p.entrar('admin')
  const sectores = ['chiperia', 'chipitas', 'panaderia', 'cocina']
  const categorias = await p.pedir<{ sectores: string[] }[]>(admin, 'GET', '/categorias')
  expect(categorias.body.length).toBeGreaterThan(0)
  for (const c of categorias.body) expect([...c.sectores].sort()).toEqual([...sectores].sort())
  const nueva = await p.pedir(admin, 'POST', '/categorias', { nombre: 'Artículos de proveedor' })
  expect(nueva.body.sectores).toEqual(expect.arrayContaining(sectores))
  const producto = await p.pedir(admin, 'POST', '/productos', {
    nombre: 'Galleta de prueba', sector: 'chiperia', tipo: 'reventa', categoriaId: nueva.body.id,
  })
  expect(producto.status).toBe(200)
  for (const usuario of ['chiperia', 'sticks', 'panaderia', 'cocina']) {
    const token = await p.entrar(usuario)
    const items = [{ productoId: producto.body.id, cantidad: 1, precioUnitario: 2000 }]
    expect((await p.pedir(token, 'GET', '/compras/productos')).body).toContainEqual(expect.objectContaining({ id: producto.body.id }))
    expect((await p.pedir(token, 'POST', '/compras', { items })).status).toBe(200)
  }
  expect((await p.pedir(await p.entrar('cajero'), 'GET', '/compras/productos')).status).toBe(403)
})

async function conBebida() {
  const p = await nuevaPrueba()
  const admin = await p.entrar('admin')
  const supervisor = await p.entrar('supervisor')
  const cocina = await p.entrar('cocina')
  // La categoría habilita la compra, aunque el producto figure en otro sector.
  const categoria = await p.pedir(admin, 'PATCH', '/categorias/cat-bebidas', { sectores: ['cocina'] })
  expect(categoria.status).toBe(200)
  const bebida = await p.pedir(admin, 'POST', '/productos', {
    nombre: 'Gaseosa 500 ml', sector: 'panaderia', categoriaId: 'cat-bebidas', tipo: 'reventa',
  })
  expect(bebida.status).toBe(200)
  const proveedor = await p.pedir(supervisor, 'POST', '/proveedores', { nombre: 'Distribuidora Sur' })
  expect(proveedor.status).toBe(200)
  const item = { productoId: bebida.body.id, cantidad: 2, precioUnitario: 5000 }
  return { p, admin, supervisor, cocina, proveedorId: proveedor.body.id, item }
}

it('Cocina puede consultar proveedores y comprar Bebidas; Panadería no puede usar esa categoría ni ver la compra', async () => {
  const { p, admin, cocina, proveedorId, item } = await conBebida()
  const panaderia = await p.entrar('panaderia')
  const cajero = await p.entrar('cajero')
  expect((await p.pedir(cocina, 'POST', '/proveedores', { nombre: 'Otro' })).status).toBe(403)
  expect((await p.pedir(cajero, 'GET', '/proveedores')).status).toBe(403)
  expect((await p.pedir(cocina, 'GET', '/proveedores')).body).toMatchObject([{ id: proveedorId, saldo: null }])
  const productos = async (token: string) => (await p.pedir<ProductoCompra[]>(token, 'GET', '/compras/productos')).body
  expect(await productos(cocina)).toContainEqual(expect.objectContaining({ id: item.productoId }))
  expect(await productos(panaderia)).not.toContainEqual(expect.objectContaining({ id: item.productoId }))
  const compra = { proveedorId, items: [item] }
  expect((await p.pedir(panaderia, 'POST', '/compras', compra)).status).toBe(403)
  const elaborada = { ...item, productoId: 'prod-cocina-10' }
  expect((await p.pedir(admin, 'POST', '/compras', { items: [elaborada] })).status).toBe(400)
  const carga = await p.pedir(cocina, 'POST', '/compras', compra)
  expect(carga.body).toMatchObject({ sector: 'cocina', total: 10_000 })
  expect((await p.pedir(panaderia, 'GET', `/compras/${carga.body.id}`)).status).toBe(404)
  expect((await p.pedir(panaderia, 'GET', '/compras?sector=cocina')).status).toBe(403)
  expect((await p.pedir(admin, 'PATCH', `/proveedores/${proveedorId}`, { activo: false })).status).toBe(200)
  expect((await p.pedir(cocina, 'GET', '/proveedores')).body).toEqual([])
  expect((await p.pedir(cocina, 'POST', '/compras', compra)).status).toBe(400)
})

it('la compra se ve igual en producción antes y después del pago, sin filtrar ni exponer la deuda', async () => {
  const { p, admin, supervisor, cocina, proveedorId, item } = await conBebida()
  const datos = { proveedorId, items: [item] }
  const pago = { medio: 'efectivo', importe: 4000 }
  expect((await p.pedir(cocina, 'POST', '/compras', { ...datos, pago })).status).toBe(400)
  const compra = (await p.pedir(cocina, 'POST', '/compras', datos)).body
  const ruta = `/compras/${compra.id}`
  const lista = `/compras?proveedor=${proveedorId}`
  expect(compra).toMatchObject({ total: 10_000, sector: 'cocina' })
  const privados = ['estado', 'pagado', 'saldo', 'vencida', 'vencimiento', 'pagos']
  expect(privados.filter((campo) => campo in compra)).toEqual([])
  expect((await p.pedir(cocina, 'GET', ruta)).body).toEqual(compra)
  expect((await p.pedir(cocina, 'GET', lista)).body).toEqual([compra])
  expect((await p.pedir(cocina, 'GET', '/compras?estado=pendiente,parcial')).status).toBe(403)
  expect((await p.pedir(cocina, 'POST', `${ruta}/pagos`, pago)).status).toBe(403)
  expect((await p.pedir(admin, 'GET', ruta)).body).toMatchObject({ estado: 'pendiente', saldo: 10_000, pagos: [] })

  expect((await p.pedir(supervisor, 'POST', `${ruta}/pagos`, pago)).status).toBe(403)
  const parcial = await p.pedir(admin, 'POST', `${ruta}/pagos`, pago)
  expect(parcial.body).toMatchObject({ estado: 'parcial', pagado: 4000, saldo: 6000 })
  expect((await p.pedir(cocina, 'GET', ruta)).body).toEqual(compra)
  expect((await p.pedir(cocina, 'GET', lista)).body).toEqual([compra])
  expect((await p.pedir(supervisor, 'GET', '/proveedores')).body).toMatchObject([{ id: proveedorId, saldo: 6000 }])
  expect((await p.pedir(cocina, 'GET', '/proveedores')).body).toMatchObject([{ id: proveedorId, saldo: null }])
  expect((await p.pedir(cocina, 'GET', `/proveedores/${proveedorId}/cuenta`)).status).toBe(403)
  const final = await p.pedir(admin, 'POST', `${ruta}/pagos`, { total: true, medio: 'transferencia' })
  expect(final.body).toMatchObject({ estado: 'pagada', pagado: 10_000, saldo: 0 })
  expect((await p.pedir(supervisor, 'GET', '/compras?estado=pagada')).body).toMatchObject([{ id: compra.id, saldo: 0 }])
  expect((await p.pedir(cocina, 'GET', '/compras?estado=pagada')).status).toBe(403)
  expect((await p.pedir(cocina, 'GET', lista)).body).toEqual([compra])
  expect((await p.pedir(cocina, 'GET', ruta)).body).toEqual(compra)
})

it('una compra repartida entre comedor y frente se anula una sola vez sin tocar existencias anteriores', async () => {
  const { p, supervisor, proveedorId, item } = await conBebida()
  const stock = async () => {
    const filas = (await p.pedir<StockFila[]>(supervisor, 'GET', '/stock')).body
    return filas.find((f) => f.productoId === item.productoId)!.porDeposito
  }
  const frente = { ...item, depositoId: 'venta', cantidad: 10 }
  const comedor = { ...item, depositoId: 'comedor', cantidad: 4 }
  expect((await p.pedir(supervisor, 'POST', '/compras', { items: [frente, frente] })).status).toBe(400)
  const anterior = await p.pedir(supervisor, 'POST', '/compras', { proveedorId, items: [{ ...item, depositoId: 'venta' }] })
  expect(anterior.status).toBe(200)
  const compra = await p.pedir(supervisor, 'POST', '/compras', { proveedorId, items: [comedor, frente] })
  expect(compra.body).toMatchObject({ total: 70_000, items: [
    { cantidad: 4, depositoVenta: 'Venta comedor' }, { cantidad: 10, depositoVenta: 'Venta frente' },
  ] })
  expect(await stock()).toEqual({ comedor: 4, venta: 12 })
  const ruta = `/compras/${compra.body.id}/anular`
  const motivo = { motivo: 'Factura duplicada' }
  expect((await p.pedir(supervisor, 'POST', ruta, motivo)).body).toMatchObject({ estado: 'anulada', saldo: 0 })
  expect((await p.pedir(supervisor, 'POST', ruta, motivo)).status).toBe(409)
  expect(await stock()).toEqual({ venta: 2 })
  expect((await p.pedir(supervisor, 'GET', '/proveedores')).body).toMatchObject([{ id: proveedorId, saldo: 10_000 }])
})

it('administración registra efectivo y transferencias sin retirar dinero de caja ni duplicar el pago concurrente', async () => {
  const p = await nuevaPrueba()
  const supervisor = await p.entrar('supervisor')
  const admin = await p.entrar('admin')
  const compra = await p.pedir(supervisor, 'POST', '/compras', { items: [{ detalle: 'Flete', precioUnitario: 50_000 }] })
  expect(compra.status).toBe(200)
  const ruta = `/compras/${compra.body.id}`
  const anticipo = { partes: [
    { medio: 'efectivo', importe: 10_000 }, { medio: 'transferencia', importe: 20_000 },
  ] }
  expect((await p.pedir(admin, 'POST', '/caja/abrir', { fondoInicial: 100_000 })).status).toBe(200)
  expect((await p.pedir(admin, 'POST', `${ruta}/pagos`, { ...anticipo, desdeCaja: true })).status).toBe(400)
  for (const medio of ['tarjeta', 'qr', 'cheque']) {
    const parte = { medio, importe: 5000, banco: 'Banco' }
    expect((await p.pedir(admin, 'POST', `${ruta}/pagos`, parte)).status).toBe(400)
    expect((await p.pedir(admin, 'POST', `${ruta}/pagos`, { partes: [anticipo.partes[0], parte] })).status).toBe(400)
  }
  expect((await p.pedir(admin, 'GET', ruta)).body).toMatchObject({ saldo: 50_000, pagos: [] })
  const parcial = await p.pedir(admin, 'POST', `${ruta}/pagos`, anticipo)
  expect(parcial.body).toMatchObject({ estado: 'parcial', saldo: 20_000, pagado: 30_000, pagos: anticipo.partes })
  expect(parcial.body.pagos[0].registro).toMatch(/\S/)
  expect(parcial.body.pagos[0].registro).toBe(parcial.body.pagos[1].registro)
  expect((await p.pedir(admin, 'GET', '/caja')).body.esperadoEfectivo).toBe(100_000)

  const pagos = await aLaVez(p, () => p.pedir(admin, 'POST', `${ruta}/pagos`, {
    total: true, medio: 'efectivo',
  }))
  expect(pagos.map((r) => r.status).sort()).toEqual([200, 409])
  expect(pagos.find((r) => r.status === 409)?.body.error.codigo).toBe('pago_excede_saldo')
  const detalle = (await p.pedir(admin, 'GET', ruta)).body
  expect(detalle).toMatchObject({ estado: 'pagada', pagado: 50_000, saldo: 0 })
  expect(detalle.pagos).toHaveLength(3)
  const caja = (await p.pedir(admin, 'GET', '/caja')).body
  expect(caja.esperadoEfectivo).toBe(100_000)
  expect(caja.movimientos).toHaveLength(0)
})

it('solo administración revierte el pago; repone la deuda sin tocar la caja ni la harina ya usada', async () => {
  const p = await nuevaPrueba()
  const admin = await p.entrar('admin')
  const supervisor = await p.entrar('supervisor')
  const cocina = await p.entrar('cocina')
  const harina = await p.pedir(admin, 'POST', '/productos', {
    sector: 'cocina', nombre: 'Harina de trigo', tipo: 'materia_prima', unidad: 'kg',
  })
  expect(harina.status).toBe(200)
  const productoId = harina.body.id
  const compra = await p.pedir(supervisor, 'POST', '/compras', { items: [{ productoId, cantidad: 10, precioUnitario: 10_000 }] })
  expect(compra.status).toBe(200)
  const ruta = `/compras/${compra.body.id}`
  expect((await p.pedir(admin, 'POST', '/caja/abrir', { fondoInicial: 100_000 })).status).toBe(200)
  const pago = await p.pedir(admin, 'POST', `${ruta}/pagos`, { medio: 'efectivo', importe: 30_000 })
  expect(pago.status).toBe(200)
  expect((await p.pedir(admin, 'GET', '/caja')).body.esperadoEfectivo).toBe(100_000)
  const anular = () => p.pedir(supervisor, 'POST', `${ruta}/anular`, { motivo: 'Factura equivocada' })
  expect((await anular()).body.error.codigo).toBe('compra_con_pagos')
  const reversa = `/pagos-proveedor/${pago.body.pagos[0].id}/anular`
  expect((await p.pedir(supervisor, 'POST', reversa, { motivo: 'Pago mal cargado' })).status).toBe(403)
  const anulaciones = await aLaVez(p, () => p.pedir(admin, 'POST', reversa, { motivo: 'Pago mal cargado' }))
  expect(anulaciones.map((r) => r.status).sort()).toEqual([200, 409])
  expect((await p.pedir(admin, 'GET', '/caja')).body).toMatchObject({ esperadoEfectivo: 100_000, movimientos: [] })

  const produccion = await p.pedir(cocina, 'POST', '/producciones', {
    turno: 'dia', materiaPrima: [{ productoId, cantidad: 2.5 }],
    items: [{ productoId: 'prod-cocina-10', cocinado: 0, guardado: 20, depositoId: 'frio' }],
  })
  expect(produccion.status, JSON.stringify(produccion.body)).toBe(200)
  expect(await anular()).toMatchObject({ status: 409, body: { error: { codigo: 'lote_mp_usado' } } })
  expect((await p.pedir(admin, 'GET', ruta)).body).toMatchObject({ estado: 'pendiente', pagado: 0, saldo: 100_000 })
  const filas = (await p.pedir<StockFila[]>(admin, 'GET', '/stock')).body
  expect(filas.find((f) => f.productoId === productoId)?.total).toBe(7.5)
})
