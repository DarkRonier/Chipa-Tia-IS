import { beforeEach, describe, expect, it, vi } from 'vitest'
import { leerBorradorVenta } from '../src/cliente/borrador-venta'
import { leerPeso, PRODUCTOS_KILO, type CuentaMesa, type Mesa, type ResultadoPagoMesa } from '../src/shared/mesas'
import type { Caja, CajaSinImportes, ProductoVenta, Venta } from '../src/shared/tipos'
import { nuevaPrueba } from './ayuda'

const [BUFFET, ASADOS, ENSALADAS] = PRODUCTOS_KILO

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-20T15:00:00Z') })
})


describe('mesas y puntos de venta', () => {
  it('los dos comedores comparten precio y stock, pero no ventas, fondos ni cierre', async () => {
    const { pedir, entrar } = await nuevaPrueba()
    const admin = await entrar('admin')
    const uno = await entrar('comedor')
    const dos = await entrar('comedor2')
    const productoId = 'prod-cocina-02'
    await pedir(admin, 'PATCH', `/productos/${productoId}`, { precioComedor: 8000 })
    await pedir(admin, 'POST', '/ajustes', {
      sector: 'cocina', tipo: 'stock_inicial', productoId, cantidad: 10, motivo: 'Inicial', depositoId: 'comedor',
    })
    await pedir(uno, 'POST', '/caja/abrir', { fondoInicial: 10_000 })
    const segunda = await pedir<CajaSinImportes>(dos, 'POST', '/caja/abrir', { fondoInicial: 20_000 })
    expect((await pedir(uno, 'GET', '/caja?punto=comedor-2')).status).toBe(403)

    const venta = await pedir<Venta>(dos, 'POST', '/ventas', { items: [{ productoId, cantidad: 2 }], medio: 'efectivo' })
    expect(venta.body).toMatchObject({ cajaId: segunda.body.id, total: 16_000 })
    const catalogo = await pedir<ProductoVenta[]>(uno, 'GET', '/ventas/productos')
    expect(catalogo.body.find((p) => p.id === productoId)).toMatchObject({ precio: 8000, stock: 8 })

    const cierre = await pedir<Caja>(admin, 'POST', '/caja/cerrar?punto=comedor-2', { contado: 36_000 })
    expect(cierre.body).toMatchObject({ abierta: false, totalVentas: 16_000, diferencia: 0 })
    const primera = await pedir<Caja>(admin, 'GET', '/caja?punto=comedor')
    expect(primera.body).toMatchObject({ abierta: true, totalVentas: 0, esperadoEfectivo: 10_000 })
  })

  it('recupera el peso en edición, el pendiente y los platos anteriores al cambio de pantalla', () => {
    const plato = { productoId: ASADOS, nombre: 'Buffet Asados' }
    vi.stubGlobal('localStorage', { getItem: () => JSON.stringify({ carrito: [], platos: [
      { ...plato, clave: 1, gramos: 452, monto: 49_720 },
      { ...plato, clave: 2, peso: '' },
      { ...plato, clave: 3, peso: '0,250' },
    ] }) })
    expect(leerBorradorVenta('venta')?.platos).toEqual([
      { ...plato, clave: 1, peso: '452' },
      { ...plato, clave: 2, peso: '' },
      { ...plato, clave: 3, peso: '0,250' },
    ])
  })

  it('el mostrador cobra el peso neto de la balanza sin aplicar otra tara ni descontar stock', async () => {
    const { pedir, entrar, sql } = await nuevaPrueba()
    const comedor = await entrar('comedor')
    await pedir(comedor, 'POST', '/caja/abrir', { fondoInicial: 0 })
    const venta = await pedir<Venta>(comedor, 'POST', '/ventas', {
      medio: 'efectivo',
      items: [
        { productoId: ASADOS, pesoGramos: leerPeso('0,452') },
        { productoId: ENSALADAS, pesoGramos: leerPeso('250') },
      ],
    })
    expect(venta.body).toMatchObject({
      total: 59_720,
      items: [
        { productoId: ASADOS, pesoGramos: 452, precioUnitario: 110_000, subtotal: 49_720 },
        { productoId: ENSALADAS, pesoGramos: 250, precioUnitario: 40_000, subtotal: 10_000 },
      ],
    })
    expect(await sql('SELECT id FROM movimientos WHERE venta_id = ?', venta.body.id)).toEqual([])

    const exceso = await pedir(comedor, 'POST', '/ventas', {
      items: [{ productoId: ASADOS, pesoGramos: 5001 }], medio: 'efectivo',
    })
    expect(exceso.status).toBe(400)
  })

  it('envía el detalle completo a una mesa libre u ocupada, sin cobrar ni dejar cargas parciales', async () => {
    const { pedir, entrar } = await nuevaPrueba()
    const dev = await entrar('dev')
    const comedor = await entrar('comedor')
    const frente = await entrar('cajero')
    const productoId = 'prod-cocina-02'
    await pedir(dev, 'PATCH', `/productos/${productoId}`, { precioComedor: 8000 })
    const mesa = (await pedir<Mesa>(dev, 'POST', '/mesas', { nombre: 'Mesa 3' })).body
    const ruta = `/mesas/${mesa.id}`
    const items = [{ productoId, cantidad: 2 }, { productoId: BUFFET, pesoGramos: 400 }]
    const pedido = { items, cuentaId: null, subtotal: 46_000 }
    const enviar = (datos: object) => pedir<CuentaMesa>(comedor, 'POST', `${ruta}/items?punto=comedor`, datos)
    expect((await pedir(frente, 'POST', `${ruta}/items`, pedido)).status).toBe(403)
    expect((await enviar(pedido)).status).toBe(409)
    await pedir(comedor, 'POST', '/caja/abrir', { fondoInicial: 0 })
    expect((await enviar({ ...pedido, items: [...items, { productoId: BUFFET, pesoGramos: 5001 }] })).status).toBe(400)
    expect((await pedir(comedor, 'GET', `${ruta}/cuenta`)).body).toBeNull()
    const primera = (await enviar(pedido)).body
    expect(primera).toMatchObject({ total: 46_000, pagado: 0, items: [
      { productoId, cantidad: 2 }, { productoId: BUFFET, pesoGramos: 400 },
    ] })
    expect((await enviar(pedido)).status).toBe(409)
    const agregar = { ...pedido, cuentaId: primera.id }
    expect((await enviar({ ...agregar, subtotal: 1 })).status).toBe(409)
    expect((await enviar(agregar)).body).toMatchObject({ id: primera.id, total: 92_000, renglones: 4, pagado: 0 })
    expect((await pedir(comedor, 'GET', '/ventas')).body).toEqual([])
    const pago = await pedir<ResultadoPagoMesa>(comedor, 'POST', `${ruta}/pagos`, { medio: 'efectivo' })
    expect(pago.body.venta?.total).toBe(92_000)
    expect((await enviar(agregar)).status).toBe(409)
    expect((await pedir(comedor, 'GET', '/ventas')).body).toHaveLength(1)
  })

  it('el primer pago queda en la mesa y el último genera una sola venta con ambos medios', async () => {
    const { pedir, entrar } = await nuevaPrueba()
    const comedor = await entrar('comedor')
    const mesa = await pedir<Mesa>(await entrar('dev'), 'POST', '/mesas', { nombre: 'Mesa 1' })
    const ruta = `/mesas/${mesa.body.id}`
    await pedir(comedor, 'POST', '/caja/abrir', { fondoInicial: 0 })
    const ana = await pedir<CuentaMesa>(comedor, 'POST', `${ruta}/items`, {
      productoId: BUFFET, pesoGramos: 400, comensal: 'Ana',
    })
    await pedir(comedor, 'POST', `${ruta}/items`, { productoId: ENSALADAS, pesoGramos: 250, comensal: 'Beto' })

    const parcial = await pedir<ResultadoPagoMesa>(comedor, 'POST', `${ruta}/pagos`, { comensal: 'Ana', medio: 'efectivo' })
    expect(parcial.body).toMatchObject({ venta: null, cuenta: { pagado: 30_000, falta: 10_000 } })
    expect((await pedir<Venta[]>(comedor, 'GET', '/ventas')).body).toEqual([])
    expect((await pedir(comedor, 'POST', `${ruta}/items/${ana.body.items[0].id}/quitar`)).status).toBe(409)

    const final = await pedir<ResultadoPagoMesa>(comedor, 'POST', `${ruta}/pagos`, { comensal: 'Beto', medio: 'tarjeta' })
    expect(final.body.cuenta).toBeNull()
    const ventas = await pedir<Venta[]>(comedor, 'GET', '/ventas')
    expect(ventas.body).toMatchObject([{
      id: final.body.venta!.id, mesa: 'Mesa 1', total: 40_000,
      pagos: [{ medio: 'efectivo', importe: 30_000 }, { medio: 'tarjeta', importe: 10_000 }],
    }])
    expect((await pedir<Mesa[]>(comedor, 'GET', '/mesas')).body).toMatchObject([{ id: mesa.body.id, cuenta: null }])
  })

  it('al cerrar se transfieren solo las mesas sin pagos; los parciales se completan en la caja que cobró', async () => {
    const { pedir, entrar, sql } = await nuevaPrueba()
    const dev = await entrar('dev')
    const uno = await entrar('comedor')
    const dos = await entrar('comedor2')
    await pedir(uno, 'POST', '/caja/abrir', { fondoInicial: 0 })
    const segunda = await pedir<CajaSinImportes>(dos, 'POST', '/caja/abrir', { fondoInicial: 0 })
    const mesa = (await pedir<Mesa>(dev, 'POST', '/mesas', { nombre: 'Mesa 1' })).body
    const libreDePagos = (await pedir<Mesa>(dev, 'POST', '/mesas', { nombre: 'Mesa 2' })).body
    const items = `/mesas/${mesa.id}/items`
    const pagos = `/mesas/${mesa.id}/pagos`
    await pedir(uno, 'POST', items, { productoId: BUFFET, pesoGramos: 400, comensal: 'Juan' })
    await pedir(uno, 'POST', items, { productoId: BUFFET, pesoGramos: 200, comensal: 'Luz' })
    await pedir(uno, 'POST', `/mesas/${libreDePagos.id}/items`, { productoId: BUFFET, pesoGramos: 100 })

    const parcial = await pedir<ResultadoPagoMesa>(dos, 'POST', pagos, { comensal: 'Juan', medio: 'efectivo' })
    expect(parcial.body.cuenta?.pagado).toBe(30_000)
    const saldo = { comensal: 'Luz', medio: 'efectivo' }
    expect(await pedir(uno, 'POST', pagos, saldo)).toMatchObject({
      status: 409, body: { error: { codigo: 'mesa_en_otra_caja' } },
    })
    expect(await pedir(dos, 'POST', '/caja/cerrar', {})).toMatchObject({
      status: 409, body: { error: { codigo: 'mesas_abiertas' } },
    })
    const fin = await pedir<ResultadoPagoMesa>(dos, 'POST', pagos, saldo)
    expect(fin.body.venta).toMatchObject({ cajaId: segunda.body.id, total: 45_000 })

    expect((await pedir(uno, 'POST', '/caja/cerrar', {})).status).toBe(200)
    expect(await sql('SELECT mesa_id, caja_id FROM mesa_cuentas WHERE cerrada_en IS NULL'))
      .toEqual([{ mesa_id: libreDePagos.id, caja_id: segunda.body.id }])
    expect((await pedir(dos, 'POST', '/caja/cerrar', {})).status).toBe(409)
    await pedir(dos, 'POST', `/mesas/${libreDePagos.id}/pagos`, { medio: 'efectivo' })
    expect((await pedir(dos, 'POST', '/caja/cerrar', {})).status).toBe(200)
  })
})
