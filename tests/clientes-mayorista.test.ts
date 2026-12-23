import { expect, it } from 'vitest'
import { PRODUCTOS_KILO } from '../src/shared/mesas'
import { nuevaPrueba } from './ayuda'

const cliente = { nombre: 'Cliente de prueba', ruc: '001.234-5' }
const buscar = { buscar: '0012345' }
const alta = '/ventas/clientes/nuevo'
const ruta = '/clientes/mayorista'
const marcar = { ruc: cliente.ruc, mayorista: true }

async function preparar() {
  const p = await nuevaPrueba()
  const admin = await p.entrar('admin')
  const frente = await p.entrar('cajero')
  expect((await p.pedir(frente, 'POST', alta, cliente)).status).toBe(200)
  return { ...p, admin, frente }
}

it('solo administración consulta y cambia la condición del padrón; las altas son minoristas', async () => {
  const { entrar, pedir, admin, frente } = await preparar()
  const consultar = async () => (await pedir(admin, 'POST', '/clientes/buscar', buscar)).body
  expect(await consultar()).toEqual([{ ...cliente, mayorista: false }])
  for (const token of [frente, await entrar('supervisor')]) {
    expect((await pedir(token, 'POST', '/clientes/buscar', buscar)).status).toBe(403)
    expect((await pedir(token, 'PATCH', ruta, marcar)).status).toBe(403)
  }
  expect((await pedir(frente, 'POST', alta, { ...cliente, ruc: '4567', mayorista: true })).status).toBe(403)
  expect((await pedir(admin, 'PATCH', ruta, { ...marcar, mayorista: 'false' })).status).toBe(400)
  expect((await pedir(admin, 'PATCH', ruta, marcar)).status).toBe(200)
  expect(await consultar()).toEqual([{ ...cliente, mayorista: true }])
  expect((await pedir(frente, 'POST', '/ventas/clientes', buscar)).body).toEqual([{ ...cliente, direccion: '' }])
  expect((await pedir(admin, 'PATCH', ruta, { ...marcar, mayorista: false })).status).toBe(200)
  expect(await consultar()).toEqual([{ ...cliente, mayorista: false }])
})

const id = 'prod-chiperia-01'
const pedido = { clienteNombre: cliente.nombre, clienteRuc: '0012345', items: [{ productoId: id, cantidad: 2 }] }

it('cotiza y factura al precio del padrón, nunca al indicado por el comprador ni al de otro punto', async () => {
  const { pedir, entrar, admin, frente } = await preparar()
  const comedor = await entrar('comedor')
  const cotizar = '/ventas/cotizar'
  await pedir(frente, 'POST', '/caja/abrir', { fondoInicial: 0 })
  await pedir(comedor, 'POST', '/caja/abrir', { fondoInicial: 0 })
  expect((await pedir(admin, 'PATCH', `/productos/${id}`, { precioVenta: 3000, precioComedor: 4000, precioMayorista: 2000 })).status).toBe(200)
  expect((await pedir(frente, 'POST', cotizar, { ...pedido, mayorista: true })).body).toEqual({ subtotal: 6000 })
  await pedir(admin, 'PATCH', ruta, marcar)
  expect((await pedir(frente, 'POST', cotizar, pedido)).body).toEqual({ subtotal: 4000 })
  expect((await pedir(comedor, 'POST', cotizar, pedido)).body).toEqual({ subtotal: 8000 })
  expect((await pedir(frente, 'POST', '/ventas', { ...pedido, clienteNombre: 'Otro', medio: 'efectivo' })).status).toBe(400)
  expect((await pedir(frente, 'POST', '/ventas', { ...pedido, pagos: [{ medio: 'efectivo', importe: 6000 }] })).status).toBe(400)
  const venta = { ...pedido, descuento: 400, motivoDescuento: 'Prueba', subtotalEsperado: 4000, pagos: [{ medio: 'efectivo', importe: 3600 }] }
  expect((await pedir(frente, 'POST', '/ventas', venta)).body).toMatchObject({ subtotal: 4000, total: 3600, items: [{ precioUnitario: 2000, subtotal: 4000 }] })
  await pedir(admin, 'PATCH', ruta, { ...marcar, mayorista: false })
  expect((await pedir(frente, 'POST', '/ventas', { ...pedido, subtotalEsperado: 4000, medio: 'efectivo' })).status).toBe(409)
})

it('aplica la tarifa por kilo en venta directa de Comedor y no usa el precio de eventos', async () => {
  const { entrar, pedir, admin } = await preparar()
  const comedor = await entrar('comedor')
  const productoId = PRODUCTOS_KILO[1]
  const otro = { nombre: 'Prueba comedor', ruc: '45678' }
  await pedir(comedor, 'POST', '/caja/abrir', { fondoInicial: 0 })
  expect((await pedir(comedor, 'POST', alta, otro)).status).toBe(200)
  expect((await pedir(admin, 'PATCH', ruta, { ruc: otro.ruc, mayorista: true })).status).toBe(200)
  expect((await pedir(admin, 'PATCH', `/productos/${productoId}`, { precioMayorista: 20000, precioEventos: 35000 })).status).toBe(200)
  const venta = { clienteNombre: otro.nombre, clienteRuc: otro.ruc, items: [{ productoId, pesoGramos: 250 }] }
  expect((await pedir(comedor, 'POST', '/ventas/cotizar', venta)).body).toEqual({ subtotal: 5000 })
  expect((await pedir(comedor, 'POST', '/ventas', { ...venta, medio: 'efectivo' })).body).toMatchObject({
    total: 5000, items: [{ precioUnitario: 20000, pesoGramos: 250, subtotal: 5000 }],
  })
})

it('si falta precio no mezcla tarifas ni registra la venta', async () => {
  const { pedir, admin, frente } = await preparar()
  await pedir(frente, 'POST', '/caja/abrir', { fondoInicial: 0 })
  await pedir(admin, 'PATCH', `/productos/${id}`, { precioVenta: 3000, precioMayorista: null })
  await pedir(admin, 'PATCH', ruta, marcar)
  expect((await pedir(frente, 'POST', '/ventas/cotizar', pedido)).status).toBe(400)
  expect((await pedir(frente, 'POST', '/ventas', { ...pedido, medio: 'efectivo' })).status).toBe(400)
  expect((await pedir(frente, 'GET', '/ventas')).body).toEqual([])
})
