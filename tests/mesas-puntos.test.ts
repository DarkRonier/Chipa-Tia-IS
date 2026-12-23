import { calcularCobroFrente } from '../src/cliente/cobro-frente'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { leerBorradorVenta } from '../src/cliente/borrador-venta'
import { completarMesasDemo } from '../src/demo/historial'
import { puestos } from '../src/shared/plano-mesas'
import { leerPeso, PRODUCTOS_KILO, type CuentaMesa, type Mesa, type ResultadoPagoMesa } from '../src/shared/mesas'
import type { Caja, CajaSinImportes, ProductoVenta, Venta } from '../src/shared/tipos'
import { aLaVez, nuevaPrueba, ok } from './ayuda'

const [BUFFET, ASADOS, ENSALADAS] = PRODUCTOS_KILO

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-20T15:00:00Z') })
})


describe('mesas y puntos de venta', () => {
  it('completa los 29 puestos aunque una mesa desactivada ya se llame Mesa 10', async () => {
    const { d1, sql, pedir, entrar } = await nuevaPrueba({ MODO_DEMO: '1' })
    expect(await completarMesasDemo(d1)).toBe(false)
    for (let n = 1; n <= 8; n++) {
      d1.db.run('INSERT INTO mesas (id, nombre, orden, activa, creada_en) VALUES (?, ?, ?, 1, ?)',
        [`mesa-demo-${n}`, `Mesa ${n}`, n, new Date().toISOString()])
    }
    d1.db.run("UPDATE mesas SET activa = 0, nombre = 'Mesa 10' WHERE orden = 2")
    d1.db.run("UPDATE mesas SET nombre = 'MESA 10 (2)' WHERE orden = 3")
    const anteriores = await sql('SELECT * FROM mesas ORDER BY orden')
    expect(await completarMesasDemo(d1)).toBe(true)
    expect(await completarMesasDemo(d1)).toBe(false)
    expect(await sql('SELECT * FROM mesas WHERE orden <= 8 ORDER BY orden')).toEqual(anteriores)
    expect(await sql('SELECT COUNT(DISTINCT lower(nombre)) AS nombres FROM mesas')).toEqual([{ nombres: 29 }])
    const lista = (await pedir<Mesa[]>(await entrar('comedor'), 'GET', '/mesas')).body
    expect(lista).toHaveLength(28)
    expect(lista[1]).toMatchObject({ id: 'mesa-demo-3', orden: 3 })
    expect(lista.find((m) => m.orden === 10)).toMatchObject({ id: 'mesa-demo-10', nombre: expect.stringMatching(/\S/) })
    expect(lista.at(-1)).toMatchObject({ id: 'mesa-demo-29', orden: 29 })
    expect(puestos).toHaveLength(29)
    expect(puestos.filter((p) => p.y < 85)).toHaveLength(14)
    expect(puestos.filter((p) => p.y > 85 && p.forma === 'redonda')).toHaveLength(9)
    expect(puestos[0].forma).toBe('larga')
  })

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

    const venta = await pedir<Venta>(dos, 'POST', '/ventas', { items: [{ productoId, cantidad: 1 }, { productoId, cantidad: 1 }], medio: 'efectivo' })
    expect(venta.body).toMatchObject({ cajaId: segunda.body.id, total: 16_000, items: [{ productoId, cantidad: 1 }, { productoId, cantidad: 1 }] })
    const catalogo = await pedir<ProductoVenta[]>(uno, 'GET', '/ventas/productos')
    expect(catalogo.body.find((p) => p.id === productoId)).toMatchObject({ precio: 8000, stock: 8 })

    const cierre = await pedir<Caja>(admin, 'POST', '/caja/cerrar?punto=comedor-2', { contado: 36_000 })
    expect(cierre.body).toMatchObject({ abierta: false, totalVentas: 16_000, diferencia: 0 })
    const primera = await pedir<Caja>(admin, 'GET', '/caja?punto=comedor')
    expect(primera.body).toMatchObject({ abierta: true, totalVentas: 0, esperadoEfectivo: 10_000 })
  })

  it('recupera el peso en edición, el pendiente y los platos anteriores al cambio de pantalla', () => {
    const plato = { productoId: ASADOS, nombre: 'Buffet Asados' }
    const carrito = [['flan', 3], ['flan', 1]]
    vi.stubGlobal('localStorage', { getItem: () => JSON.stringify({ carrito, platos: [
      { ...plato, clave: 1, gramos: 452, monto: 49_720 },
      { ...plato, clave: 2, peso: '' },
      { ...plato, clave: 3, peso: '0,250' },
    ] }) })
    expect(leerBorradorVenta('venta')?.carrito).toEqual(carrito)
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

  it.each(['comedor', 'comedor-2'])('reúne cargas de las dos cajas en una sola venta y factura en %s', async (punto) => {
    const { pedir, entrar, sql } = await nuevaPrueba()
    const dev = await entrar('dev')
    const uno = await entrar('comedor')
    const dos = await entrar('comedor2')
    const primera = ok(await pedir<CajaSinImportes>(uno, 'POST', '/caja/abrir?punto=comedor', { fondoInicial: 0 }))
    const segunda = ok(await pedir<CajaSinImportes>(dos, 'POST', '/caja/abrir?punto=comedor-2', { fondoInicial: 0 }))
    const productoId = 'prod-cocina-02'
    ok(await pedir(dev, 'PATCH', `/productos/${productoId}`, { precioComedor: 8000 }))
    const mesa = ok(await pedir<Mesa>(dev, 'POST', '/mesas', { nombre: 'Mesa 3' }))
    const ruta = `/mesas/${mesa.id}`
    const plato = { productoId: BUFFET, pesoGramos: 400 }
    const extras = [{ productoId: ENSALADAS, pesoGramos: 250 }, { productoId, cantidad: 2 }]
    const abierta = ok(await pedir<CuentaMesa>(uno, 'POST', `${ruta}/items?punto=comedor`, {
      cuentaId: null, subtotal: 30_000, items: [plato],
    }))
    const cuentaId = ok(await pedir<CuentaMesa>(dos, 'GET', `${ruta}/cuenta`)).id
    expect(cuentaId).toBe(abierta.id)
    const cuenta = ok(await pedir<CuentaMesa>(dos, 'POST', `${ruta}/items?punto=comedor-2`, {
      cuentaId, subtotal: 26_000, items: extras,
    }))
    expect(cuenta).toMatchObject({ id: cuentaId, total: 56_000, pagado: 0, items: [plato, ...extras] })
    expect(ok(await pedir(uno, 'GET', `${ruta}/cuenta`))).toEqual(cuenta)
    expect(await sql('SELECT id FROM ventas')).toEqual([])

    const [cobra, otro] = punto === 'comedor' ? [uno, dos] : [dos, uno]
    const cajaId = punto === 'comedor' ? primera.id : segunda.id
    const pago = { cuentaId, pagos: [{ medio: 'efectivo', importe: 56_000 }], recibido: 56_000, vuelto: 0 }
    const fin = ok(await pedir<ResultadoPagoMesa>(cobra, 'POST', `${ruta}/pagos?punto=${punto}`, pago))
    expect(fin.cuenta).toBeNull()
    expect(fin.venta).toMatchObject({ cajaId, punto, mesa: mesa.nombre, total: 56_000, items: [plato, ...extras], factura: null })
    expect(ok(await pedir(otro, 'GET', `${ruta}/cuenta`))).toBeNull()
    expect((await pedir(otro, 'POST', `${ruta}/pagos`, pago)).status).toBe(409)
    const ventaId = fin.venta!.id
    const imprimir = async () => ok(await pedir<{ venta: Venta }>(cobra, 'POST', `/ventas/${ventaId}/factura`)).venta
    const impresa = await imprimir()
    expect(impresa).toMatchObject({ id: ventaId, total: 56_000, items: [plato, ...extras], factura: { talonario: 'comedor' } })
    expect(impresa.factura?.numeroCompleto).toBeTruthy()
    expect((await imprimir()).factura?.numeroCompleto).toBe(impresa.factura!.numeroCompleto)
    expect(await sql('SELECT id, caja_id FROM ventas')).toEqual([{ id: ventaId, caja_id: cajaId }])
    expect(await sql('SELECT venta_id FROM facturas')).toEqual([{ venta_id: ventaId }])
    expect(await sql('SELECT caja_id, importe FROM mesa_pagos')).toEqual([{ caja_id: cajaId, importe: 56_000 }])
    expect(await sql('SELECT cantidad FROM movimientos WHERE venta_id = ?', ventaId)).toEqual([{ cantidad: -2 }])
  })

  it('factura solo los renglones elegidos una vez, mantiene el resto abierto y libera la mesa al terminar', async () => {
    const prueba = await nuevaPrueba()
    const { pedir, entrar, sql } = prueba
    const dev = await entrar('dev')
    const comedor = await entrar('comedor')
    const productoId = 'prod-cocina-02'
    ok(await pedir(dev, 'PATCH', `/productos/${productoId}`, { precioComedor: 8000 }))
    const mesa = ok(await pedir<Mesa>(dev, 'POST', '/mesas', { nombre: 'Mesa 10' }))
    const ruta = `/mesas/${mesa.id}`
    ok(await pedir(comedor, 'POST', '/caja/abrir', { fondoInicial: 0 }))
    const cuenta = ok(await pedir<CuentaMesa>(comedor, 'POST', `${ruta}/items`, {
      cuentaId: null, subtotal: 32_240,
      items: [{ productoId, cantidad: 3 }, { productoId, cantidad: 1 }, { productoId: ENSALADAS, pesoGramos: 6 }],
    }))
    const [tres, uno, plato] = cuenta.items
    let persona = 0
    const ediciones = await aLaVez(prueba, () => pedir(comedor, 'PATCH', `${ruta}/items/${tres.id}`, { comensal: `Persona ${++persona}` }))
    expect(ediciones.map((r) => r.status).sort()).toEqual([200, 409])
    const cobrar = (itemIds: string[]) => pedir<ResultadoPagoMesa>(comedor, 'POST', `${ruta}/pagos`, {
      cuentaId: cuenta.id, itemIds, medio: 'efectivo', recibido: 10_000, clienteNombre: 'Ana', clienteRuc: '1234',
    })
    expect((await cobrar([])).status).toBe(400)
    expect((await cobrar([uno.id, uno.id])).status).toBe(400)
    expect((await cobrar([uno.id, 'otro'])).status).toBe(409)
    const cobros = await aLaVez(prueba, () => cobrar([uno.id, plato.id]))
    expect(cobros.map((r) => r.status).sort()).toEqual([200, 409])
    const primero = ok(cobros.find((r) => r.status === 200)!)
    expect(primero.venta).toMatchObject({ mesa: 'Mesa 10', total: 8240, vuelto: 1760, clienteNombre: 'Ana',
      items: [{ productoId, cantidad: 1 }, { productoId: ENSALADAS, pesoGramos: 6 }] })
    expect(primero.cuenta).toMatchObject({ falta: 24_000, pagado: 0, items: [{ id: tres.id, cantidad: 3 }] })
    expect((await cobrar([uno.id])).status).toBe(409)
    expect(await sql('SELECT cantidad FROM movimientos WHERE venta_id = ?', primero.venta!.id)).toEqual([{ cantidad: -1 }])
    const ultimo = ok(await pedir<ResultadoPagoMesa>(comedor, 'POST', `${ruta}/pagos`, {
      cuentaId: primero.cuenta!.id, medio: 'tarjeta', clienteNombre: 'Beto',
    }))
    expect(ultimo.cuenta).toBeNull()
    expect(ultimo.venta).toMatchObject({ mesa: 'Mesa 10', total: 24_000, items: [{ productoId, cantidad: 3 }] })
    expect(await sql('SELECT cantidad FROM movimientos WHERE venta_id = ?', ultimo.venta!.id)).toEqual([{ cantidad: -3 }])
    const imprimir = async (v: Venta) => ok(await pedir<{ venta: Venta }>(comedor, 'POST', `/ventas/${v.id}/factura`)).venta
    const a = await imprimir(primero.venta!)
    const b = await imprimir(ultimo.venta!)
    expect(a.factura?.numeroCompleto).toBeTruthy()
    expect(b.factura?.numeroCompleto).toBeTruthy()
    expect(a.factura?.numeroCompleto).not.toBe(b.factura?.numeroCompleto)
    expect(a.items).toHaveLength(2)
    expect(b.items).toHaveLength(1)
    expect(ok(await pedir(comedor, 'GET', `${ruta}/cuenta`))).toBeNull()
    expect(ok(await pedir(comedor, 'GET', '/ventas'))).toHaveLength(2)
  })

  it('al separar cuentas exige incluir los consumos sin importe si quedarían solos', async () => {
    const { pedir, entrar } = await nuevaPrueba()
    const dev = await entrar('dev')
    const comedor = await entrar('comedor')
    const productoId = 'prod-cocina-02'
    ok(await pedir(dev, 'PATCH', `/productos/${productoId}`, { precioComedor: 0 }))
    const mesa = ok(await pedir<Mesa>(dev, 'POST', '/mesas', { nombre: 'Mesa 1' }))
    const ruta = `/mesas/${mesa.id}`
    ok(await pedir(comedor, 'POST', '/caja/abrir', { fondoInicial: 0 }))
    const cuenta = ok(await pedir<CuentaMesa>(comedor, 'POST', `${ruta}/items`, {
      cuentaId: null, subtotal: 30_000, items: [{ productoId: BUFFET, pesoGramos: 400 }, { productoId, cantidad: 1 }],
    }))
    const [plato, gratis] = cuenta.items
    expect(gratis).toMatchObject({ productoId, precioUnitario: 0, subtotal: 0 })
    const cobrar = (itemIds: string[]) => pedir<ResultadoPagoMesa>(comedor, 'POST', `${ruta}/pagos`, {
      cuentaId: cuenta.id, itemIds, medio: 'efectivo',
    })
    expect(await cobrar([plato.id])).toMatchObject({
      status: 400, body: { error: { mensaje: expect.stringMatching(/incluí.*sin importe/i) } },
    })
    expect(ok(await pedir(comedor, 'GET', `${ruta}/cuenta`))).toEqual(cuenta)
    expect(ok(await pedir(comedor, 'GET', '/ventas'))).toEqual([])
    expect(ok(await cobrar([plato.id, gratis.id]))).toMatchObject({
      cuenta: null, venta: { total: 30_000, items: [{ subtotal: 30_000 }, { productoId, subtotal: 0 }] },
    })
  })

  it('no convierte un cobro desactualizado en cortesía si otro operador quitó un consumo', async () => {
    const { pedir, entrar } = await nuevaPrueba()
    const vendedor = await entrar('comedor')
    const otro = await entrar('comedor2')
    const mesa = ok(await pedir<Mesa>(await entrar('dev'), 'POST', '/mesas', { nombre: 'Mesa 10' }))
    const ruta = `/mesas/${mesa.id}`
    ok(await pedir(vendedor, 'POST', '/caja/abrir', { fondoInicial: 0 }))
    const cuenta = ok(await pedir<CuentaMesa>(vendedor, 'POST', `${ruta}/items`, {
      cuentaId: null, subtotal: 10_000, items: [{ productoId: ENSALADAS, pesoGramos: 150 }, { productoId: ENSALADAS, pesoGramos: 100 }],
    }))
    const cobro = {
      cuentaId: cuenta.id, descuento: 4000, motivoDescuento: 'Promo',
      pagos: [{ medio: 'efectivo', importe: 6000 }], recibido: 6000, vuelto: 0,
    }
    const pendiente = ok(await pedir<CuentaMesa>(otro, 'POST', `${ruta}/items/${cuenta.items[0].id}/quitar`))
    expect(pendiente).toMatchObject({ id: cuenta.id, falta: 4000, pagado: 0 })
    expect.soft((await pedir(vendedor, 'POST', `${ruta}/pagos`, cobro)).status).toBe(400)
    expect.soft(ok(await pedir(vendedor, 'GET', '/ventas'))).toEqual([])
    expect(ok(await pedir(vendedor, 'GET', `${ruta}/cuenta`))).toEqual(pendiente)
  })

  it('descuenta solo los ítems facturados y permite dar el resto de cortesía con motivo', async () => {
    const { pedir, entrar } = await nuevaPrueba()
    const vendedor = await entrar('comedor')
    const mesa = ok(await pedir<Mesa>(await entrar('dev'), 'POST', '/mesas', { nombre: 'Mesa 10' }))
    const ruta = `/mesas/${mesa.id}`
    ok(await pedir(vendedor, 'POST', '/caja/abrir', { fondoInicial: 0 }))
    const cuenta = ok(await pedir<CuentaMesa>(vendedor, 'POST', `${ruta}/items`, {
      cuentaId: null, subtotal: 10_000, items: [{ productoId: ENSALADAS, pesoGramos: 150 }, { productoId: ENSALADAS, pesoGramos: 100 }],
    }))
    const pagar = (datos: object) => pedir<ResultadoPagoMesa>(vendedor, 'POST', `${ruta}/pagos`, datos)
    const seleccion = { cuentaId: cuenta.id, itemIds: [cuenta.items[0].id], medio: 'efectivo', descuento: 600 }
    expect((await pagar({ ...seleccion, motivoDescuento: '   ' })).status).toBe(400)
    expect((await pagar({ ...seleccion, descuento: 6001, motivoDescuento: 'Promo' })).status).toBe(400)
    const parcial = ok(await pagar({ ...seleccion, motivoDescuento: 'Promo', recibido: 6000, vuelto: 600 }))
    expect(parcial.venta).toMatchObject({ subtotal: 6000, descuento: 600, motivoDescuento: 'Promo', total: 5400, vuelto: 600 })
    expect(parcial.cuenta).toMatchObject({ total: 4000, pagado: 0, falta: 4000 })
    const resto = ok(await pagar({ cuentaId: parcial.cuenta!.id, descuento: 4000, motivoDescuento: 'Cortesía', pagos: [], vuelto: 0 }))
    expect(resto).toMatchObject({ cuenta: null, venta: { subtotal: 4000, descuento: 4000, total: 0, pagos: [] } })
  })

  it('descuenta del saldo final sin modificar anticipos ni devolver lo ya pagado', async () => {
    const { pedir, entrar } = await nuevaPrueba()
    const vendedor = await entrar('comedor')
    const mesa = ok(await pedir<Mesa>(await entrar('dev'), 'POST', '/mesas', { nombre: 'Mesa 1' }))
    const ruta = `/mesas/${mesa.id}`
    ok(await pedir(vendedor, 'POST', '/caja/abrir', { fondoInicial: 0 }))
    const cuenta = ok(await pedir<CuentaMesa>(vendedor, 'POST', `${ruta}/items`, {
      productoId: ENSALADAS, pesoGramos: 150, comensal: 'Ana',
    }))
    ok(await pedir(vendedor, 'POST', `${ruta}/items`, { productoId: ENSALADAS, pesoGramos: 100 }))
    const pagar = (datos: object) => pedir<ResultadoPagoMesa>(vendedor, 'POST', `${ruta}/pagos`, {
      cuentaId: cuenta.id, medio: 'efectivo', ...datos,
    })
    expect((await pagar({ comensal: 'Ana', descuento: 600, motivoDescuento: 'Promo' })).status).toBe(400)
    expect(ok(await pagar({ comensal: 'Ana' })).cuenta).toMatchObject({ pagado: 6000, falta: 4000 })
    expect((await pagar({ descuento: 5000, motivoDescuento: 'Promo' })).status).toBe(400)
    const final = ok(await pagar({ descuento: 400, motivoDescuento: 'Promo', medio: 'tarjeta' }))
    expect(final.venta).toMatchObject({ subtotal: 10_000, descuento: 400, total: 9600,
      pagos: [{ medio: 'efectivo', importe: 6000 }, { medio: 'tarjeta', importe: 3600 }],
    })
  })

  it('conserva el cheque completo y descuenta de caja solo el vuelto neto, aun en pagos parciales', async () => {
    const { pedir, entrar } = await nuevaPrueba()
    const dev = await entrar('dev')
    const comedor = await entrar('comedor')
    const mesa = ok(await pedir<Mesa>(dev, 'POST', '/mesas', { nombre: 'Mesa 10' }))
    const ruta = `/mesas/${mesa.id}`
    ok(await pedir(comedor, 'POST', '/caja/abrir', { fondoInicial: 10_000 }))
    const cuenta = ok(await pedir<CuentaMesa>(comedor, 'POST', `${ruta}/items`, {
      productoId: ENSALADAS, pesoGramos: 150, comensal: 'Ana',
    }))
    ok(await pedir(comedor, 'POST', `${ruta}/items`, { productoId: ENSALADAS, pesoGramos: 100 }))
    const cheque = { medio: 'cheque' as const, importe: 7000, banco: 'ueno', chequeNumero: '0012' }
    const efectivo = { medio: 'efectivo' as const, importe: 1000 }
    const cobro = calcularCobroFrente([cheque, efectivo], 6000)
    expect(cobro).toMatchObject({ valido: true, abonado: 8000, recibido: 1000, vuelto: 2000 })
    expect(calcularCobroFrente([efectivo, cheque], 6000)).toEqual(cobro)
    expect(calcularCobroFrente([{ ...cheque, banco: '' }], 6000).valido).toBe(false)
    expect(calcularCobroFrente([efectivo], 6000).valido).toBe(false)
    const primero = ok(await pedir<ResultadoPagoMesa>(comedor, 'POST', `${ruta}/pagos`, {
      cuentaId: cuenta.id, comensal: 'Ana', pagos: cobro.pagos, recibido: cobro.recibido, vuelto: cobro.vuelto,
    }))
    const neto = { medio: 'efectivo', importe: -1000 }
    expect(primero.cuenta).toMatchObject({ pagado: 6000, falta: 4000, pagos: [{
      total: 6000, partes: [cheque, neto], recibido: 1000, vuelto: 2000,
    }] })
    expect(ok(await pedir<Mesa[]>(comedor, 'GET', '/mesas'))[0].cuenta?.pagado).toBe(6000)
    const final = ok(await pedir<ResultadoPagoMesa>(comedor, 'POST', `${ruta}/pagos`, { cuentaId: cuenta.id, medio: 'tarjeta' }))
    expect(final.venta).toMatchObject({ total: 10_000, pagos: [cheque, neto, { medio: 'tarjeta', importe: 4000 }] })
    expect(ok(await pedir<Caja>(dev, 'GET', '/caja?punto=comedor')).esperadoEfectivo).toBe(9000)
  })

  it('el primer pago queda en la mesa y el último genera una sola venta con todos los medios', async () => {
    const prueba = await nuevaPrueba()
    const { pedir, entrar } = prueba
    const comedor = await entrar('comedor')
    const mesa = await pedir<Mesa>(await entrar('dev'), 'POST', '/mesas', { nombre: 'Mesa 1' })
    const ruta = `/mesas/${mesa.body.id}`
    await pedir(comedor, 'POST', '/caja/abrir', { fondoInicial: 0 })
    const ana = await pedir<CuentaMesa>(comedor, 'POST', `${ruta}/items`, {
      productoId: BUFFET, pesoGramos: 400, comensal: 'Ana',
    })
    await pedir(comedor, 'POST', `${ruta}/items`, { productoId: ENSALADAS, pesoGramos: 250, comensal: 'Beto' })

    const intentos = await aLaVez(prueba, () => pedir<ResultadoPagoMesa>(comedor, 'POST', `${ruta}/pagos`, { comensal: 'Ana', medio: 'efectivo' }))
    expect(intentos.map((r) => r.status).sort()).toEqual([200, 409])
    expect(ok(intentos.find((r) => r.status === 200)!)).toMatchObject({ venta: null, cuenta: { pagado: 30_000, falta: 10_000 } })
    expect((await pedir(comedor, 'POST', `${ruta}/pagos`, { cuentaId: ana.body.id, itemIds: [ana.body.items[0].id], medio: 'efectivo' })).status).toBe(409)
    expect((await pedir<Venta[]>(comedor, 'GET', '/ventas')).body).toEqual([])
    expect((await pedir(comedor, 'POST', `${ruta}/items/${ana.body.items[0].id}/quitar`)).status).toBe(409)

    const cobro = calcularCobroFrente([
      { medio: 'tarjeta', importe: 4000 }, { medio: 'cheque', importe: 3000, banco: 'Familiar', chequeNumero: '0009' },
      { medio: 'efectivo', importe: 5000 },
    ], 10_000)
    expect(cobro).toMatchObject({ valido: true, vuelto: 2000 })
    const final = await pedir<ResultadoPagoMesa>(comedor, 'POST', `${ruta}/pagos`, {
      comensal: 'Beto', pagos: cobro.pagos, recibido: cobro.recibido, clienteNombre: 'Beto', clienteRuc: '1234',
    })
    expect(final.body.cuenta).toBeNull()
    const ventas = await pedir<Venta[]>(comedor, 'GET', '/ventas')
    expect(ventas.body).toMatchObject([{
      id: final.body.venta!.id, mesa: 'Mesa 1', total: 40_000,
      clienteNombre: 'Beto', clienteRuc: '1234',
      pagos: [
        { medio: 'efectivo', importe: 30_000 }, { medio: 'tarjeta', importe: 4000 },
        { medio: 'cheque', importe: 3000, banco: 'Familiar', chequeNumero: '0009' }, { medio: 'efectivo', importe: 3000 },
      ],
    }])
    expect((await pedir<Mesa[]>(comedor, 'GET', '/mesas')).body).toMatchObject([{ id: mesa.body.id, cuenta: null }])
  })

  it('los parciales se completan en la caja que cobró; sin pagos la mesa sobrevive incluso al cierre de ambos puntos', async () => {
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
    expect(await pedir(dos, 'POST', '/caja/cerrar', { contado: 30_000 })).toMatchObject({
      status: 409, body: { error: { codigo: 'mesas_abiertas' } },
    })
    const fin = await pedir<ResultadoPagoMesa>(dos, 'POST', pagos, saldo)
    expect(fin.body.venta).toMatchObject({ cajaId: segunda.body.id, total: 45_000 })
    expect(await sql('SELECT caja_id, importe FROM mesa_pagos WHERE cuenta_id = ? AND anulado_en IS NULL ORDER BY importe DESC', parcial.body.cuenta!.id))
      .toEqual([{ caja_id: segunda.body.id, importe: 30_000 }, { caja_id: segunda.body.id, importe: 15_000 }])

    expect((await pedir(uno, 'POST', '/caja/cerrar', { contado: 0 })).status).toBe(200)
    const admin = await entrar('admin')
    expect((await pedir(admin, 'POST', '/caja/cerrar?punto=comedor-2', { contado: 45_000 })).status).toBe(200)
    const salon = ok(await pedir<Mesa[]>(admin, 'GET', '/mesas'))
    expect(salon.find((m) => m.id === libreDePagos.id)?.cuenta).toMatchObject({ total: 7500, pagado: 0 })
    const nueva = ok(await pedir<CajaSinImportes>(dos, 'POST', '/caja/abrir', { fondoInicial: 0 }))
    const cobro = ok(await pedir<ResultadoPagoMesa>(dos, 'POST', `/mesas/${libreDePagos.id}/pagos`, { medio: 'efectivo' }))
    expect(cobro.venta).toMatchObject({ cajaId: nueva.id, total: 7500 })
    expect((await pedir(dos, 'POST', '/caja/cerrar', { contado: 7500 })).status).toBe(200)
  })
})
