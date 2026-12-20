// Caja del comedor: mesas y pesaje (acordado con Mati). Buffet por kilo sin mozos: la caja pesa cada plato (Buffet
// general, Buffet Asados o Ensaladas, cada uno con su precio del kilo; sin tara en el sistema: la balanza ya descuenta el
// plato, Mati 10/12) y lo carga a la mesa, suma lo que se vende por unidad, y al cobrar cada uno paga lo suyo o todo
// junto; al completar el total queda UNA venta con todos los renglones (cada plato con su tipo y su peso) y una factura.
import { describe, expect, it } from 'vitest'
import { renglonesFactura } from '../src/shared/factura'
import { kilos, leerPeso, MAX_PESO_PLATO, montoPlato, problemaPeso, PRODUCTOS_KILO, textoPlato, type ConfigComedor, type CuentaMesa, type Mesa, type ResultadoPagoMesa } from '../src/shared/mesas'
import type { Caja, Producto, ProductoVenta, StockFila, Venta } from '../src/shared/tipos'
import { nuevaPrueba, type Prueba } from './ayuda'

const [BUFFET, ASADOS, ENSALADAS] = PRODUCTOS_KILO

const stockComedor = async (p: Prueba, admin: string, producto: string) =>
  (await p.pedir<StockFila[]>(admin, 'GET', '/stock?sector=cocina')).body.find((f) => f.productoId === producto)?.porDeposito.comedor ?? 0

/**
 * Los tres productos por kilo con los precios de la migración (Buffet general 75.000, Buffet Asados 110.000, Ensaladas
 * 40.000 el kilo), 10 gaseosas en Venta comedor, dos mesas (con el modo super) y la caja abierta.
 */
async function escenario() {
  const p = await nuevaPrueba()
  const admin = await p.entrar('admin')
  const gaseosa = (await p.pedir<Producto>(admin, 'POST', '/productos', {
    sector: 'cocina', nombre: 'Gaseosa 500 ml', precioVenta: 8000, precioComedor: 8000, tipo: 'reventa', categoriaId: 'cat-bebidas',
  })).body
  await p.pedir(admin, 'POST', '/ajustes', { sector: 'cocina', tipo: 'stock_inicial', productoId: gaseosa.id, cantidad: 10, motivo: 'Inicial', depositoId: 'comedor' })
  await p.sql("UPDATE usuarios SET rol = 'dev' WHERE id = 'usr-admin'") // lo que antes era el modo super-administrador
  const m1 = (await p.pedir<Mesa>(admin, 'POST', '/mesas', { nombre: 'Mesa 1' })).body
  const m2 = (await p.pedir<Mesa>(admin, 'POST', '/mesas', { nombre: 'Mesa 2' })).body
  const comedor = await p.entrar('comedor')
  expect((await p.pedir(comedor, 'POST', '/caja/abrir', { fondoInicial: 50_000 })).status).toBe(200)
  return { p, admin, comedor, gaseosa, m1, m2 }
}

describe('pesaje', () => {
  it('lee el peso como lo muestra la balanza: con decimales son kilos, sin decimales gramos', () => {
    expect(leerPeso('452')).toBe(452)
    expect(leerPeso('0,452')).toBe(452)
    expect(leerPeso('1.25')).toBe(1250)
    expect(leerPeso('1,250 kg')).toBe(1250)
    expect(leerPeso('')).toBeNull()
    expect(leerPeso('abc')).toBeNull()
    expect(montoPlato(452, 60_000)).toBe(27_120)
    expect(kilos(452)).toBe('0,452')
    expect(textoPlato(452, 'Buffet Asados', 'Ana')).toBe('0,452 kg Buffet Asados (Ana)')
    expect(textoPlato(1250, 'Ensaladas')).toBe('1,250 kg Ensaladas')
    // La pantalla avisa antes de tocar «Agregar plato» (el servidor también lo rechaza). Sin tara: el peso es el final.
    expect(problemaPeso('')).toBeNull()
    expect(problemaPeso('452')).toBeNull()
    expect(problemaPeso('abc')).toMatch(/gramos/)
    expect(problemaPeso('0')).toMatch(/mayor que cero/)
    expect(problemaPeso(String(MAX_PESO_PLATO))).toBeNull()
    expect(problemaPeso('9000')).toBe('Un plato de 9,000 kg es demasiado (máximo 5 kg). Revisá el peso: ¿un cero de más?')
  })

  it('se pesan tres productos por kilo (marca por_kilo), cada uno con su precio; no hay tara en el sistema', async () => {
    const { p, admin, comedor } = await escenario()
    const cfg = (await p.pedir<ConfigComedor>(comedor, 'GET', '/comedor/config')).body
    expect(cfg).toEqual({
      productos: [
        { id: BUFFET, nombre: 'Buffet general', precioKilo: 75_000, iva: 10, activo: true },
        { id: ASADOS, nombre: 'Buffet Asados', precioKilo: 110_000, iva: 10, activo: true },
        { id: ENSALADAS, nombre: 'Ensaladas', precioKilo: 40_000, iva: 10, activo: true },
      ],
    })
    expect(await p.sql("SELECT id, unidad, sin_stock, categoria_id FROM productos WHERE por_kilo = 1 ORDER BY orden")).toEqual([
      { id: BUFFET, unidad: 'kg', sin_stock: 1, categoria_id: 'cat-buffet' },
      { id: ASADOS, unidad: 'kg', sin_stock: 1, categoria_id: 'cat-buffet' },
      { id: ENSALADAS, unidad: 'kg', sin_stock: 1, categoria_id: 'cat-buffet' },
    ])
    // El precio del kilo es el precio de venta del producto: se cambia en Productos.
    expect((await p.pedir(admin, 'PATCH', `/productos/${ASADOS}`, { precioComedor: 120_000 })).status).toBe(200)
    expect((await p.pedir<ConfigComedor>(admin, 'GET', '/comedor/config')).body.productos[1].precioKilo).toBe(120_000)
    // Ya no hay «plato vacío» para configurar.
    expect((await p.pedir(admin, 'PUT', '/comedor/config', { taraGramos: 300 })).status).not.toBe(200)
    expect(await p.sql("SELECT 1 FROM configuracion WHERE clave = 'comedor:tara'")).toEqual([])
    // Son del comedor: la caja del frente no los ofrece; la del comedor sí, marcados como por kilo.
    expect((await p.pedir<ProductoVenta[]>(await p.entrar('cajero'), 'GET', '/ventas/productos')).body.some((x) => x.porKilo)).toBe(false)
    const delComedor = (await p.pedir<ProductoVenta[]>(comedor, 'GET', '/ventas/productos')).body
    expect(delComedor.filter((x) => x.porKilo).map((x) => x.id)).toEqual([BUFFET, ASADOS, ENSALADAS])
  })

  it('en el mostrador del comedor se vende un plato por peso (sin mesa), con el peso tal cual', async () => {
    const { p, comedor, gaseosa } = await escenario()
    const v = await p.pedir<Venta>(comedor, 'POST', '/ventas', {
      items: [{ productoId: ASADOS, pesoGramos: 452 }, { productoId: ENSALADAS, pesoGramos: 250 }, { productoId: gaseosa.id, cantidad: 1 }], medio: 'efectivo',
    })
    expect(v.status, JSON.stringify(v.body)).toBe(200)
    expect(v.body.total).toBe(49_720 + 10_000 + 8000)
    expect(v.body.items.find((i) => i.productoId === ASADOS)).toMatchObject({ nombre: 'Buffet Asados', cantidad: 1, pesoGramos: 452, precioUnitario: 110_000, subtotal: 49_720 })
    expect(v.body.items.find((i) => i.productoId === ENSALADAS)).toMatchObject({ pesoGramos: 250, subtotal: 10_000 })
    const mal = async (cuerpo: object) => (await p.pedir(comedor, 'POST', '/ventas', { medio: 'efectivo', ...cuerpo })).body.error?.mensaje as string
    expect(await mal({ items: [{ productoId: BUFFET, pesoGramos: 45_200 }] })).toContain('demasiado')
    expect(await mal({ items: [{ productoId: BUFFET, pesoGramos: 0 }] })).toContain('peso')
    expect(await mal({ items: [{ productoId: BUFFET, cantidad: 1 }] })).toContain('peso')
    expect(await mal({ items: [{ productoId: gaseosa.id, pesoGramos: 500 }] })).toContain('por unidad')
    // El frente no los cobra.
    const cajero = await p.entrar('cajero')
    await p.pedir(cajero, 'POST', '/caja/abrir', { fondoInicial: 0 })
    expect((await p.pedir(cajero, 'POST', '/ventas', { items: [{ productoId: BUFFET, pesoGramos: 700 }], medio: 'efectivo' })).body.error.mensaje)
      .toBe('Buffet general se cobra por kilo en la caja del comedor.')
  })
})

describe('mesas', () => {
  it('crear, renombrar y desactivar mesas es solo del super-administrador', async () => {
    const p = await nuevaPrueba()
    const admin = await p.entrar('admin')
    expect((await p.pedir(admin, 'POST', '/mesas', { nombre: 'Mesa 1' })).status).toBe(403)
    expect((await p.pedir(await p.entrar('comedor'), 'POST', '/mesas', { nombre: 'Mesa 1' })).status).toBe(403)
    await p.sql("UPDATE usuarios SET rol = 'dev' WHERE id = 'usr-admin'") // lo que antes era el modo super-administrador
    const m = await p.pedir<Mesa>(admin, 'POST', '/mesas', { nombre: '  Mesa   1 ' })
    expect(m.status, JSON.stringify(m.body)).toBe(200)
    expect(m.body).toMatchObject({ nombre: 'Mesa 1', activa: true, cuenta: null })
    expect((await p.pedir(admin, 'POST', '/mesas', { nombre: 'mesa 1' })).status).toBe(409)
    expect((await p.pedir<Mesa>(admin, 'PATCH', `/mesas/${m.body.id}`, { nombre: 'Ventana' })).body.nombre).toBe('Ventana')
    expect((await p.pedir<Mesa>(admin, 'PATCH', `/mesas/${m.body.id}`, { activa: false })).body.activa).toBe(false)
    const comedor = await p.entrar('comedor')
    expect((await p.pedir<Mesa[]>(comedor, 'GET', '/mesas')).body).toEqual([])
    expect((await p.pedir<Mesa[]>(admin, 'GET', '/mesas?todas=1')).body.map((x) => x.nombre)).toEqual(['Ventana'])
    // El cajero del frente no ve las mesas.
    expect((await p.pedir(await p.entrar('cajero'), 'GET', '/mesas')).status).toBe(403)
  })

  it('dos platos pesados y una gaseosa; cada uno paga lo suyo; queda UNA venta con cada plato y su peso, y la mesa libre', async () => {
    const { p, admin, comedor, gaseosa, m1 } = await escenario()
    const cargar = async (cuerpo: object) => {
      const r = await p.pedir<CuentaMesa>(comedor, 'POST', `/mesas/${m1.id}/items`, cuerpo)
      expect(r.status, JSON.stringify(r.body)).toBe(200)
      return r.body
    }
    await cargar({ productoId: BUFFET, pesoGramos: 452, comensal: 'Ana' }) // 452 g a 75.000 → 33.900
    await cargar({ productoId: ASADOS, pesoGramos: 600, comensal: 'Beto' }) // 600 g a 110.000 → 66.000
    let cuenta = await cargar({ productoId: gaseosa.id, cantidad: 1, comensal: 'Beto' })
    expect(cuenta).toMatchObject({ mesaNombre: 'Mesa 1', total: 107_900, pagado: 0, falta: 107_900, renglones: 3, comensales: ['Ana', 'Beto'] })
    expect(cuenta.items[0]).toEqual(expect.objectContaining({ productoId: BUFFET, nombre: 'Buffet general', pesoGramos: 452, precioUnitario: 75_000, subtotal: 33_900, comensal: 'Ana' }))
    expect(cuenta.items[0]).not.toHaveProperty('taraGramos')
    expect(cuenta.items[1]).toMatchObject({ productoId: ASADOS, nombre: 'Buffet Asados', pesoGramos: 600, precioUnitario: 110_000, subtotal: 66_000 })
    expect(cuenta.porComensal).toEqual([
      { comensal: 'Ana', total: 33_900, pagado: 0, debe: 33_900 },
      { comensal: 'Beto', total: 74_000, pagado: 0, debe: 74_000 },
    ])
    // Un plato dice qué se pesó; un producto por unidad no se pesa y uno por kilo no va por unidad.
    const mal = async (cuerpo: object) => (await p.pedir(comedor, 'POST', `/mesas/${m1.id}/items`, cuerpo)).body.error?.mensaje as string
    expect(await mal({ pesoGramos: 452 })).toBe('Elegí qué se pesa: Buffet general, Buffet Asados o Ensaladas.')
    expect(await mal({ productoId: gaseosa.id, pesoGramos: 452 })).toContain('por unidad')
    expect(await mal({ productoId: ENSALADAS, cantidad: 1 })).toBe('Ensaladas se carga pesando el plato.')
    expect(await mal({ productoId: ENSALADAS, pesoGramos: 5001 })).toContain('demasiado')
    // El tablero la muestra ocupada, con su total.
    const tablero = (await p.pedir<Mesa[]>(admin, 'GET', '/mesas')).body
    expect(tablero.find((m) => m.id === m1.id)?.cuenta).toMatchObject({ total: 107_900, renglones: 3 })
    // El administrador mira, pero no cobra ni carga.
    expect((await p.pedir(admin, 'POST', `/mesas/${m1.id}/items`, { productoId: BUFFET, pesoGramos: 700 })).status).toBe(403)

    // Ana paga lo suyo en efectivo (el importe es justo lo suyo).
    expect((await p.pedir(comedor, 'POST', `/mesas/${m1.id}/pagos`, { comensal: 'Ana', pagos: [{ medio: 'efectivo', importe: 20_000 }] })).status).toBe(400)
    const pAna = await p.pedir<ResultadoPagoMesa>(comedor, 'POST', `/mesas/${m1.id}/pagos`, { comensal: 'Ana', medio: 'efectivo', recibido: 40_000 })
    expect(pAna.status, JSON.stringify(pAna.body)).toBe(200)
    expect(pAna.body.venta).toBeNull()
    cuenta = pAna.body.cuenta!
    expect(cuenta).toMatchObject({ pagado: 33_900, falta: 74_000 })
    expect(cuenta.pagos[0]).toMatchObject({ comensal: 'Ana', total: 33_900, vuelto: 6100 })
    expect((await p.pedir(comedor, 'POST', `/mesas/${m1.id}/pagos`, { comensal: 'Ana', medio: 'efectivo' })).body.error.mensaje).toContain('ya pagó')
    // Lo de Ana ya está pago: su plato no se quita.
    const platoAna = cuenta.items.find((i) => i.comensal === 'Ana')!
    expect((await p.pedir(comedor, 'POST', `/mesas/${m1.id}/items/${platoAna.id}/quitar`)).status).toBe(409)
    // La caja no se cierra con la mesa abierta y el pago parcial.
    const cierre = await p.pedir(comedor, 'POST', '/caja/cerrar', { contado: 83_900 })
    expect(cierre.status).toBe(409)
    expect(cierre.body.error.mensaje).toContain('Mesa 1 sigue abierta con un pago parcial')

    // Beto paga lo suyo con tarjeta y QR: se completa la mesa.
    const pBeto = await p.pedir<ResultadoPagoMesa>(comedor, 'POST', `/mesas/${m1.id}/pagos`, {
      comensal: 'Beto', pagos: [{ medio: 'tarjeta', importe: 70_000 }, { medio: 'qr', importe: 4000 }],
    })
    expect(pBeto.status, JSON.stringify(pBeto.body)).toBe(200)
    expect(pBeto.body.cuenta).toBeNull()
    const venta = pBeto.body.venta!
    expect(venta).toMatchObject({ total: 107_900, descuento: 0, mesa: 'Mesa 1' })
    expect(venta.items.map((i) => [i.nombre, i.cantidad, i.pesoGramos, i.subtotal, i.comensal])).toEqual([
      ['Buffet general', 1, 452, 33_900, 'Ana'], ['Buffet Asados', 1, 600, 66_000, 'Beto'], ['Gaseosa 500 ml', 1, null, 8000, 'Beto'],
    ])
    expect(venta.pagos).toEqual([
      { medio: 'efectivo', importe: 33_900, banco: '', chequeNumero: '' },
      { medio: 'tarjeta', importe: 70_000, banco: '', chequeNumero: '' },
      { medio: 'qr', importe: 4000, banco: '', chequeNumero: '' },
    ])
    // La gaseosa salió de Venta comedor; el buffet no lleva stock.
    expect(await stockComedor(p, admin, gaseosa.id)).toBe(9)
    expect(await p.sql(`SELECT 1 FROM movimientos WHERE producto_id IN ('${BUFFET}', '${ASADOS}')`)).toEqual([])
    // La mesa quedó libre y la caja suma cada parte en su medio.
    expect((await p.pedir<Mesa[]>(comedor, 'GET', '/mesas')).body.find((m) => m.id === m1.id)?.cuenta).toBeNull()
    const caja = (await p.pedir<Caja>(admin, 'GET', '/caja?punto=comedor')).body
    expect(caja).toMatchObject({ cantidadVentas: 1, totalVentas: 107_900, esperadoEfectivo: 83_900 })
    expect(caja.totales.find((t) => t.medio === 'tarjeta')?.ventas).toBe(70_000)

    // Una factura por mesa: lista cada plato con su peso en kilos, su tipo y el precio del kilo.
    const vista = await p.pedir<{ venta: Venta }>(comedor, 'GET', `/ventas/${venta.id}/factura`)
    expect(vista.body.venta.factura).toBeNull()
    const f = await p.pedir<{ venta: Venta }>(comedor, 'POST', `/ventas/${venta.id}/factura`)
    expect(f.body.venta.factura).toMatchObject({ talonario: 'comedor' })
    const renglones = renglonesFactura(f.body.venta, 10, String)
    expect(renglones.map((r) => [r.cantidad, r.descripcion, r.precio, r.importe])).toEqual([
      ['0,452', 'Buffet general (Ana)', '75000', 33_900], ['0,600', 'Buffet Asados (Beto)', '110000', 66_000], ['1', 'Gaseosa 500 ml (Beto)', '8000', 8000],
    ])
    // Ya se puede cerrar la caja.
    expect((await p.pedir(comedor, 'POST', '/caja/cerrar', { contado: 83_900 })).status).toBe(200)
  })

  it('todo junto: un solo pago por lo que falta, también lo sin asignar', async () => {
    const { p, comedor, gaseosa, m2 } = await escenario()
    await p.pedir(comedor, 'POST', `/mesas/${m2.id}/items`, { productoId: ENSALADAS, pesoGramos: 800 })
    await p.pedir(comedor, 'POST', `/mesas/${m2.id}/items`, { productoId: gaseosa.id, cantidad: 2 })
    const r = await p.pedir<ResultadoPagoMesa>(comedor, 'POST', `/mesas/${m2.id}/pagos`, { medio: 'efectivo', recibido: 50_000, clienteNombre: 'Juan', clienteRuc: '123-4' })
    expect(r.status, JSON.stringify(r.body)).toBe(200)
    expect(r.body.venta).toMatchObject({ total: 32_000 + 16_000, vuelto: 2000, clienteNombre: 'Juan', mesa: 'Mesa 2' })
    expect(r.body.venta!.items.map((i) => i.cantidad)).toEqual([1, 2])
  })

  it('quitar un renglón, pasarlo a otra persona, anular un pago parcial y liberar una mesa vacía', async () => {
    const { p, comedor, gaseosa, m1 } = await escenario()
    let cuenta = (await p.pedir<CuentaMesa>(comedor, 'POST', `/mesas/${m1.id}/items`, { productoId: BUFFET, pesoGramos: 400, comensal: 'Ana' })).body
    cuenta = (await p.pedir<CuentaMesa>(comedor, 'POST', `/mesas/${m1.id}/items`, { productoId: gaseosa.id })).body
    const [plato, gas] = cuenta.items
    cuenta = (await p.pedir<CuentaMesa>(comedor, 'PATCH', `/mesas/${m1.id}/items/${gas.id}`, { comensal: 'Ana' })).body
    expect(cuenta.porComensal).toEqual([{ comensal: 'Ana', total: 30_000 + 8000, pagado: 0, debe: 38_000 }])
    const pago = (await p.pedir<ResultadoPagoMesa>(comedor, 'POST', `/mesas/${m1.id}/pagos`, { comensal: 'Ana', pagos: [{ medio: 'efectivo', importe: 20_000 }, { medio: 'tarjeta', importe: 18_000 }] })).body
    // Pagó todo lo que había: se completó la mesa.
    expect(pago.venta?.total).toBe(38_000)

    // Otra vuelta: un pago parcial cargado por error se anula con motivo.
    await p.pedir(comedor, 'POST', `/mesas/${m1.id}/items`, { productoId: BUFFET, pesoGramos: 700, comensal: 'Ana' })
    await p.pedir(comedor, 'POST', `/mesas/${m1.id}/items`, { productoId: ASADOS, pesoGramos: 700, comensal: 'Beto' })
    const parcial = (await p.pedir<ResultadoPagoMesa>(comedor, 'POST', `/mesas/${m1.id}/pagos`, { comensal: 'Ana', medio: 'efectivo' })).body.cuenta!
    const registro = parcial.pagos[0].registro
    expect((await p.pedir(comedor, 'POST', `/mesas/${m1.id}/pagos/${registro}/anular`, {})).status).toBe(400)
    cuenta = (await p.pedir<CuentaMesa>(comedor, 'POST', `/mesas/${m1.id}/pagos/${registro}/anular`, { motivo: 'Era de otra mesa' })).body
    expect(cuenta).toMatchObject({ pagado: 0, pagos: [] })
    // Sin pagos, los renglones se quitan; con algo cargado no se libera.
    expect((await p.pedir(comedor, 'POST', `/mesas/${m1.id}/liberar`)).status).toBe(409)
    for (const i of cuenta.items) expect((await p.pedir(comedor, 'POST', `/mesas/${m1.id}/items/${i.id}/quitar`)).status).toBe(200)
    expect((await p.pedir<Mesa>(comedor, 'POST', `/mesas/${m1.id}/liberar`)).body.cuenta).toBeNull()
    expect(plato.pesoGramos).toBe(400)
    // Desactivar una mesa ocupada no se puede.
    const admin = await p.entrar('admin')
    await p.sql("UPDATE usuarios SET rol = 'dev' WHERE id = 'usr-admin'") // lo que antes era el modo super-administrador
    await p.pedir(comedor, 'POST', `/mesas/${m1.id}/items`, { productoId: BUFFET, pesoGramos: 700 })
    expect((await p.pedir(admin, 'PATCH', `/mesas/${m1.id}`, { activa: false })).status).toBe(409)
  })

  it('sin la caja del comedor abierta no se carga nada; sin precio del kilo, tampoco un plato', async () => {
    const { p, admin, comedor, m1 } = await escenario()
    await p.pedir(comedor, 'POST', '/caja/cerrar', { contado: 50_000 })
    expect((await p.pedir(comedor, 'POST', `/mesas/${m1.id}/items`, { productoId: BUFFET, pesoGramos: 700 })).status).toBe(409)
    await p.pedir(comedor, 'POST', '/caja/abrir', { fondoInicial: 0 })
    await p.pedir(admin, 'PATCH', `/productos/${ASADOS}`, { precioComedor: null })
    expect((await p.pedir(comedor, 'POST', `/mesas/${m1.id}/items`, { productoId: ASADOS, pesoGramos: 700 })).body.error.mensaje).toContain('no tiene precio para las cajas del comedor')
    // Los otros dos se siguen pesando.
    expect((await p.pedir(comedor, 'POST', `/mesas/${m1.id}/items`, { productoId: ENSALADAS, pesoGramos: 700 })).status).toBe(200)
  })
})
