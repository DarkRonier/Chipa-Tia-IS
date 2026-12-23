import { expect, it } from 'vitest'
import { nuevaPrueba, ok } from './ayuda'

const cliente = { nombre: 'María Díaz', ruc: '001.234-5', direccion: 'Calle Sur' }
const buscar = { buscar: 'diaz 0012345' }
const alta = '/clientes?punto=frente'

async function cajaAbierta() {
  const p = await nuevaPrueba()
  const admin = await p.entrar('admin')
  const frente = await p.entrar('cajero')
  ok(await p.pedir(admin, 'PATCH', '/productos/prod-chiperia-01', { precioVenta: 3000 }))
  ok(await p.pedir(frente, 'POST', '/caja/abrir', { fondoInicial: 0 }))
  return { ...p, admin, frente }
}

it('da de alta desde administración sin abrir caja y limita la búsqueda de venta a su punto', async () => {
  const { entrar, pedir } = await nuevaPrueba()
  const admin = await entrar('admin')
  const supervisor = await entrar('supervisor')
  const frente = await entrar('cajero')
  const comedor = await entrar('comedor')
  expect(ok(await pedir(supervisor, 'GET', '/clientes'))).toEqual([])
  ok(await pedir(supervisor, 'POST', alta, cliente))
  expect(ok(await pedir(admin, 'GET', '/clientes'))).toEqual([{ ...cliente, punto: 'frente', mayorista: false }])
  expect(ok(await pedir(supervisor, 'GET', '/clientes'))).toEqual([{ ...cliente, punto: 'frente' }])
  expect(ok(await pedir(frente, 'POST', '/ventas/clientes', buscar))).toEqual([cliente])
  expect(ok(await pedir(comedor, 'POST', '/ventas/clientes', buscar))).toEqual([])
  expect((await pedir(comedor, 'POST', '/ventas/clientes?punto=frente', buscar)).status).toBe(403)
  for (const token of [frente, await entrar('chiperia')]) {
    expect((await pedir(token, 'GET', '/clientes')).status).toBe(403)
    expect((await pedir(token, 'POST', alta, cliente)).status).toBe(403)
    expect((await pedir(token, 'PATCH', '/clientes', cliente)).status).toBe(403)
    expect((await pedir(token, 'DELETE', '/clientes', { ruc: cliente.ruc })).status).toBe(403)
  }
})

it('solo quien gestiona tarifas puede asignarlas o trasladarlas a otro documento', async () => {
  const { entrar, pedir } = await nuevaPrueba()
  const admin = await entrar('admin')
  const supervisor = await entrar('supervisor')
  const dev = await entrar('dev')
  const mayorista = { ...cliente, mayorista: true }
  expect((await pedir(supervisor, 'POST', alta, mayorista)).status).toBe(403)
  ok(await pedir(admin, 'POST', alta, mayorista))
  const cambio = { ...cliente, rucAnterior: cliente.ruc, nombre: 'María López' }
  expect((await pedir(supervisor, 'PATCH', '/clientes', { ...cambio, mayorista: false })).status).toBe(403)
  expect((await pedir(supervisor, 'PATCH', '/clientes', { ...cambio, ruc: '9876' })).status).toBe(403)
  ok(await pedir(supervisor, 'PATCH', '/clientes', cambio))
  expect(ok(await pedir(dev, 'GET', '/clientes'))).toEqual([{ ...mayorista, nombre: cambio.nombre, punto: 'frente' }])
  ok(await pedir(dev, 'PATCH', '/clientes', { ...cambio, mayorista: false }))
  expect(ok(await pedir(admin, 'GET', '/clientes'))[0].mayorista).toBe(false)
})

it('al borrar un mayorista deja de cotizar a su tarifa y no la hereda una nueva alta', async () => {
  const { admin, frente, pedir } = await cajaAbierta()
  ok(await pedir(admin, 'PATCH', '/productos/prod-chiperia-01', { precioMayorista: 2000 }))
  ok(await pedir(admin, 'POST', alta, { ...cliente, mayorista: true }))
  const cotizar = async () => ok(await pedir(frente, 'POST', '/ventas/cotizar', {
    clienteNombre: cliente.nombre, clienteRuc: cliente.ruc, items: [{ productoId: 'prod-chiperia-01', cantidad: 1 }],
  })).subtotal
  expect(await cotizar()).toBe(2000)
  ok(await pedir(admin, 'DELETE', '/clientes', { ruc: cliente.ruc }))
  expect(await cotizar()).toBe(3000)
  expect(ok(await pedir(admin, 'POST', '/clientes/buscar', { buscar: '0012345' }))).toEqual([])
  ok(await pedir(frente, 'POST', '/ventas/clientes/nuevo', { nombre: cliente.nombre, ruc: cliente.ruc }))
  expect(await cotizar()).toBe(3000)
})

it('valida altas y correcciones con documento único entre cajas y respeta al cliente anterior al padrón', async () => {
  const { admin, frente, pedir } = await cajaAbierta()
  ok(await pedir(frente, 'POST', '/ventas', {
    items: [{ productoId: 'prod-chiperia-01', cantidad: 1 }], medio: 'efectivo', clienteNombre: 'Antes', clienteRuc: '9.87-6',
  }))
  ok(await pedir(admin, 'POST', alta, cliente))
  ok(await pedir(admin, 'POST', '/clientes?punto=comedor', { nombre: 'Otro', ruc: '222-3' }))
  const editar = (ruc: string) => pedir(admin, 'PATCH', '/clientes', { ...cliente, rucAnterior: cliente.ruc, ruc })
  for (const ruc of ['2223', '9 876', '1']) {
    expect((await pedir(admin, 'POST', alta, { ...cliente, ruc })).status).toBe(409)
    expect((await editar(ruc)).status).toBe(409)
  }
  expect((await editar('ABC')).status).toBe(400)
  expect((await pedir(admin, 'POST', alta, { nombre: ' ', ruc: '1200' })).status).toBe(400)
  ok(await editar('0012345'))
  expect(ok(await pedir(frente, 'POST', '/ventas/clientes', { buscar: '9876' }))).toMatchObject([{ nombre: 'Antes' }])
})

it('al corregir el documento o borrar, Caja no recupera al cliente desde la venta ni cambia la factura', async () => {
  const { entrar, pedir, frente } = await cajaAbierta()
  const supervisor = await entrar('supervisor')
  ok(await pedir(supervisor, 'POST', alta, cliente))
  const vender = async (c: typeof cliente) => ok(await pedir(frente, 'POST', '/ventas', {
    items: [{ productoId: 'prod-chiperia-01', cantidad: 1 }], medio: 'efectivo',
    clienteNombre: c.nombre, clienteRuc: c.ruc, clienteDireccion: c.direccion,
  }))
  const original = await vender(cliente)
  const ruta = `/ventas/${original.id}/factura`
  const impresa = ok(await pedir(frente, 'POST', ruta)).venta
  expect(impresa.factura.numero).toBeTruthy()
  const nuevo = { nombre: 'Alicia Vera', ruc: '987-6', direccion: 'Calle Norte' }
  ok(await pedir(supervisor, 'PATCH', '/clientes', { ...nuevo, rucAnterior: cliente.ruc }))
  const listado = async (buscar: string) => ok(await pedir(frente, 'POST', '/ventas/clientes', { buscar }))
  expect(await listado('0012345')).toEqual([])
  expect(await listado('Vera')).toEqual([nuevo])
  const otra = await vender(nuevo)
  ok(await pedir(supervisor, 'DELETE', '/clientes', { ruc: '9876' }))
  expect((await pedir(supervisor, 'DELETE', '/clientes', { ruc: '9876' })).status).toBe(404)
  expect(ok(await pedir(supervisor, 'GET', '/clientes'))).toEqual([])
  expect(await listado('Vera')).toEqual([])
  expect(ok(await pedir(frente, 'GET', `/ventas/${otra.id}`))).toMatchObject({ clienteNombre: nuevo.nombre, clienteRuc: nuevo.ruc })
  expect(ok(await pedir(frente, 'GET', ruta)).venta.factura).toEqual(impresa.factura)
  expect(ok(await pedir(frente, 'POST', ruta)).venta).toMatchObject({
    factura: { ...impresa.factura, impresiones: 2 },
    clienteNombre: cliente.nombre, clienteRuc: cliente.ruc, clienteDireccion: cliente.direccion,
  })
  ok(await pedir(supervisor, 'POST', alta, { ...nuevo, nombre: 'Reingreso' }))
  expect(await listado('9876')).toEqual([{ ...nuevo, nombre: 'Reingreso' }])
  ok(await pedir(supervisor, 'DELETE', '/clientes', { ruc: nuevo.ruc }))
  expect(await listado('9876')).toEqual([])
})