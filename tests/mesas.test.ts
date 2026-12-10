// Caja del comedor: mesas y pesaje (acordado con Mati). Buffet por kilo sin mozos: la caja pesa cada plato y lo carga a
// la mesa, suma lo que se vende por unidad, y al cobrar cada uno paga lo suyo o todo junto; al completar el total queda
// UNA venta con todos los renglones (cada plato con su peso) y una factura por mesa.
import { describe, expect, it } from 'vitest'
import { renglonesFactura } from '../src/shared/factura'
import { kilos, leerPeso, MAX_PESO_PLATO, montoPlato, problemaPeso, PRODUCTO_KILO, type ConfigComedor, type CuentaMesa, type Mesa, type ResultadoPagoMesa } from '../src/shared/mesas'
import type { Caja, Producto, ProductoVenta, StockFila, Venta } from '../src/shared/tipos'
import { nuevaPrueba, type Prueba } from './ayuda'

const stockComedor = async (p: Prueba, admin: string, producto: string) =>
  (await p.pedir<StockFila[]>(admin, 'GET', '/stock?sector=cocina')).body.find((f) => f.productoId === producto)?.porDeposito.comedor ?? 0

/** Kilo a 60.000, plato vacío de 300 g, 10 gaseosas en Venta comedor, dos mesas (con el modo super) y la caja abierta. */
async function escenario() {
  const p = await nuevaPrueba()
  const admin = await p.entrar('admin')
  expect((await p.pedir(admin, 'PATCH', `/productos/${PRODUCTO_KILO}`, { precioVenta: 60_000 })).status).toBe(200)
  expect((await p.pedir(admin, 'PUT', '/comedor/config', { taraGramos: 300 })).status).toBe(200)
  const gaseosa = (await p.pedir<Producto>(admin, 'POST', '/productos', {
    sector: 'cocina', nombre: 'Gaseosa 500 ml', precioVenta: 8000, tipo: 'reventa', categoriaId: 'cat-bebidas',
  })).body
  await p.pedir(admin, 'POST', '/ajustes', { sector: 'cocina', tipo: 'stock_inicial', productoId: gaseosa.id, cantidad: 10, motivo: 'Inicial', depositoId: 'comedor' })
  await p.sql("UPDATE sesiones SET super_hasta = ? WHERE usuario_id = 'usr-admin'", new Date(Date.now() + 600_000).toISOString())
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
    // La pantalla avisa antes de tocar «Agregar plato» (el servidor también lo rechaza).
    expect(problemaPeso('', 350)).toBeNull()
    expect(problemaPeso('802', 350)).toBeNull()
    expect(problemaPeso('abc', 350)).toMatch(/gramos/)
    expect(problemaPeso('300', 350)).toMatch(/plato vacío pesa 350 g/)
    expect(problemaPeso(String(MAX_PESO_PLATO + 350), 350)).toBeNull()
    expect(problemaPeso('9000', 350)).toBe('Un plato de 8,650 kg es demasiado (máximo 5 kg). Revisá el peso: ¿un cero de más?')
  })

  it('el precio del kilo es el del producto «Buffet por kilo» y el plato vacío lo pone el administrador', async () => {
    const { p, admin, comedor } = await escenario()
    const cfg = (await p.pedir<ConfigComedor>(comedor, 'GET', '/comedor/config')).body
    expect(cfg).toMatchObject({ taraGramos: 300, producto: { id: PRODUCTO_KILO, nombre: 'Buffet por kilo', precioKilo: 60_000, activo: true } })
    expect((await p.pedir(comedor, 'PUT', '/comedor/config', { taraGramos: 0 })).status).toBe(403)
    expect((await p.pedir(admin, 'PUT', '/comedor/config', { taraGramos: -1 })).status).toBe(400)
    // El buffet es del comedor: la caja del frente no lo ofrece; la del comedor sí.
    expect((await p.pedir<ProductoVenta[]>(await p.entrar('cajero'), 'GET', '/ventas/productos')).body.some((x) => x.id === PRODUCTO_KILO)).toBe(false)
    expect((await p.pedir<ProductoVenta[]>(comedor, 'GET', '/ventas/productos')).body.some((x) => x.id === PRODUCTO_KILO)).toBe(true)
  })

  it('en el mostrador del comedor se vende un plato por peso (sin mesa), restando el plato', async () => {
    const { p, comedor, gaseosa } = await escenario()
    const v = await p.pedir<Venta>(comedor, 'POST', '/ventas', {
      items: [{ productoId: PRODUCTO_KILO, pesoGramos: 752 }, { productoId: gaseosa.id, cantidad: 1 }], medio: 'efectivo',
    })
    expect(v.status, JSON.stringify(v.body)).toBe(200)
    expect(v.body.total).toBe(27_120 + 8000)
    expect(v.body.items.find((i) => i.productoId === PRODUCTO_KILO)).toMatchObject({ cantidad: 1, pesoGramos: 452, precioUnitario: 60_000, subtotal: 27_120 })
    const mal = async (cuerpo: object) => (await p.pedir(comedor, 'POST', '/ventas', { medio: 'efectivo', ...cuerpo })).body.error?.mensaje as string
    expect(await mal({ items: [{ productoId: PRODUCTO_KILO, pesoGramos: 250 }] })).toContain('plato vacío pesa 300 g')
    expect(await mal({ items: [{ productoId: PRODUCTO_KILO, pesoGramos: 45_200 }] })).toContain('demasiado')
    expect(await mal({ items: [{ productoId: PRODUCTO_KILO, cantidad: 1 }] })).toContain('peso')
    expect(await mal({ items: [{ productoId: gaseosa.id, pesoGramos: 500 }] })).toContain('por unidad')
    // El frente no lo cobra.
    const cajero = await p.entrar('cajero')
    await p.pedir(cajero, 'POST', '/caja/abrir', { fondoInicial: 0 })
    expect((await p.pedir(cajero, 'POST', '/ventas', { items: [{ productoId: PRODUCTO_KILO, pesoGramos: 700 }], medio: 'efectivo' })).body.error.mensaje)
      .toContain('caja del comedor')
  })
})

describe('mesas', () => {
  it('crear, renombrar y desactivar mesas es solo del super-administrador', async () => {
    const p = await nuevaPrueba()
    const admin = await p.entrar('admin')
    expect((await p.pedir(admin, 'POST', '/mesas', { nombre: 'Mesa 1' })).status).toBe(403)
    expect((await p.pedir(await p.entrar('comedor'), 'POST', '/mesas', { nombre: 'Mesa 1' })).status).toBe(403)
    await p.sql("UPDATE sesiones SET super_hasta = ? WHERE usuario_id = 'usr-admin'", new Date(Date.now() + 600_000).toISOString())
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
    await cargar({ pesoGramos: 752, comensal: 'Ana' }) // 452 g netos → 27.120
    await cargar({ pesoGramos: 900, comensal: 'Beto' }) // 600 g netos → 36.000
    let cuenta = await cargar({ productoId: gaseosa.id, cantidad: 1, comensal: 'Beto' })
    expect(cuenta).toMatchObject({ mesaNombre: 'Mesa 1', total: 71_120, pagado: 0, falta: 71_120, renglones: 3, comensales: ['Ana', 'Beto'] })
    expect(cuenta.items[0]).toMatchObject({ pesoGramos: 452, taraGramos: 300, precioUnitario: 60_000, subtotal: 27_120, comensal: 'Ana' })
    expect(cuenta.porComensal).toEqual([
      { comensal: 'Ana', total: 27_120, pagado: 0, debe: 27_120 },
      { comensal: 'Beto', total: 44_000, pagado: 0, debe: 44_000 },
    ])
    // El tablero la muestra ocupada, con su total.
    const tablero = (await p.pedir<Mesa[]>(admin, 'GET', '/mesas')).body
    expect(tablero.find((m) => m.id === m1.id)?.cuenta).toMatchObject({ total: 71_120, renglones: 3 })
    // El administrador mira, pero no cobra ni carga.
    expect((await p.pedir(admin, 'POST', `/mesas/${m1.id}/items`, { pesoGramos: 700 })).status).toBe(403)

    // Ana paga lo suyo en efectivo (el importe es justo lo suyo).
    expect((await p.pedir(comedor, 'POST', `/mesas/${m1.id}/pagos`, { comensal: 'Ana', pagos: [{ medio: 'efectivo', importe: 20_000 }] })).status).toBe(400)
    const pAna = await p.pedir<ResultadoPagoMesa>(comedor, 'POST', `/mesas/${m1.id}/pagos`, { comensal: 'Ana', medio: 'efectivo', recibido: 30_000 })
    expect(pAna.status, JSON.stringify(pAna.body)).toBe(200)
    expect(pAna.body.venta).toBeNull()
    cuenta = pAna.body.cuenta!
    expect(cuenta).toMatchObject({ pagado: 27_120, falta: 44_000 })
    expect(cuenta.pagos[0]).toMatchObject({ comensal: 'Ana', total: 27_120, vuelto: 2880 })
    expect((await p.pedir(comedor, 'POST', `/mesas/${m1.id}/pagos`, { comensal: 'Ana', medio: 'efectivo' })).body.error.mensaje).toContain('ya pagó')
    // Lo de Ana ya está pago: su plato no se quita.
    const platoAna = cuenta.items.find((i) => i.comensal === 'Ana')!
    expect((await p.pedir(comedor, 'POST', `/mesas/${m1.id}/items/${platoAna.id}/quitar`)).status).toBe(409)
    // La caja no se cierra con la mesa abierta y el pago parcial.
    const cierre = await p.pedir(comedor, 'POST', '/caja/cerrar', { contado: 77_120 })
    expect(cierre.status).toBe(409)
    expect(cierre.body.error.mensaje).toContain('Mesa 1 sigue abierta con un pago parcial')

    // Beto paga lo suyo con tarjeta y QR: se completa la mesa.
    const pBeto = await p.pedir<ResultadoPagoMesa>(comedor, 'POST', `/mesas/${m1.id}/pagos`, {
      comensal: 'Beto', pagos: [{ medio: 'tarjeta', importe: 40_000 }, { medio: 'qr', importe: 4000 }],
    })
    expect(pBeto.status, JSON.stringify(pBeto.body)).toBe(200)
    expect(pBeto.body.cuenta).toBeNull()
    const venta = pBeto.body.venta!
    expect(venta).toMatchObject({ total: 71_120, descuento: 0, mesa: 'Mesa 1' })
    expect(venta.items.map((i) => [i.nombre, i.cantidad, i.pesoGramos, i.subtotal, i.comensal])).toEqual([
      ['Buffet por kilo', 1, 452, 27_120, 'Ana'], ['Buffet por kilo', 1, 600, 36_000, 'Beto'], ['Gaseosa 500 ml', 1, null, 8000, 'Beto'],
    ])
    expect(venta.pagos).toEqual([
      { medio: 'efectivo', importe: 27_120, banco: '', chequeNumero: '' },
      { medio: 'tarjeta', importe: 40_000, banco: '', chequeNumero: '' },
      { medio: 'qr', importe: 4000, banco: '', chequeNumero: '' },
    ])
    // La gaseosa salió de Venta comedor; el buffet no lleva stock.
    expect(await stockComedor(p, admin, gaseosa.id)).toBe(9)
    expect(await p.sql(`SELECT 1 FROM movimientos WHERE producto_id = '${PRODUCTO_KILO}'`)).toEqual([])
    // La mesa quedó libre y la caja suma cada parte en su medio.
    expect((await p.pedir<Mesa[]>(comedor, 'GET', '/mesas')).body.find((m) => m.id === m1.id)?.cuenta).toBeNull()
    const caja = (await p.pedir<Caja>(comedor, 'GET', '/caja')).body
    expect(caja).toMatchObject({ cantidadVentas: 1, totalVentas: 71_120, esperadoEfectivo: 77_120 })
    expect(caja.totales.find((t) => t.medio === 'tarjeta')?.ventas).toBe(40_000)

    // Una factura por mesa: lista cada plato con su peso en kilos y el precio del kilo.
    const vista = await p.pedir<{ venta: Venta }>(comedor, 'GET', `/ventas/${venta.id}/factura`)
    expect(vista.body.venta.factura).toBeNull()
    const f = await p.pedir<{ venta: Venta }>(comedor, 'POST', `/ventas/${venta.id}/factura`)
    expect(f.body.venta.factura).toMatchObject({ talonario: 'comedor' })
    const renglones = renglonesFactura(f.body.venta, 10, String)
    expect(renglones.map((r) => [r.cantidad, r.descripcion, r.precio, r.importe])).toEqual([
      ['0,452', 'Buffet por kilo (Ana)', '60000', 27_120], ['0,600', 'Buffet por kilo (Beto)', '60000', 36_000], ['1', 'Gaseosa 500 ml (Beto)', '8000', 8000],
    ])
    // Ya se puede cerrar la caja.
    expect((await p.pedir(comedor, 'POST', '/caja/cerrar', { contado: 77_120 })).status).toBe(200)
  })

  it('todo junto: un solo pago por lo que falta, también lo sin asignar', async () => {
    const { p, comedor, gaseosa, m2 } = await escenario()
    await p.pedir(comedor, 'POST', `/mesas/${m2.id}/items`, { pesoGramos: 800 })
    await p.pedir(comedor, 'POST', `/mesas/${m2.id}/items`, { productoId: gaseosa.id, cantidad: 2 })
    const r = await p.pedir<ResultadoPagoMesa>(comedor, 'POST', `/mesas/${m2.id}/pagos`, { medio: 'efectivo', recibido: 50_000, clienteNombre: 'Juan', clienteRuc: '123-4' })
    expect(r.status, JSON.stringify(r.body)).toBe(200)
    expect(r.body.venta).toMatchObject({ total: 30_000 + 16_000, vuelto: 4000, clienteNombre: 'Juan', mesa: 'Mesa 2' })
    expect(r.body.venta!.items.map((i) => i.cantidad)).toEqual([1, 2])
  })

  it('quitar un renglón, pasarlo a otra persona, anular un pago parcial y liberar una mesa vacía', async () => {
    const { p, comedor, gaseosa, m1 } = await escenario()
    let cuenta = (await p.pedir<CuentaMesa>(comedor, 'POST', `/mesas/${m1.id}/items`, { pesoGramos: 700, comensal: 'Ana' })).body
    cuenta = (await p.pedir<CuentaMesa>(comedor, 'POST', `/mesas/${m1.id}/items`, { productoId: gaseosa.id })).body
    const [plato, gas] = cuenta.items
    cuenta = (await p.pedir<CuentaMesa>(comedor, 'PATCH', `/mesas/${m1.id}/items/${gas.id}`, { comensal: 'Ana' })).body
    expect(cuenta.porComensal).toEqual([{ comensal: 'Ana', total: 24_000 + 8000, pagado: 0, debe: 32_000 }])
    const pago = (await p.pedir<ResultadoPagoMesa>(comedor, 'POST', `/mesas/${m1.id}/pagos`, { comensal: 'Ana', pagos: [{ medio: 'efectivo', importe: 20_000 }, { medio: 'tarjeta', importe: 12_000 }] })).body
    // Pagó todo lo que había: se completó la mesa.
    expect(pago.venta?.total).toBe(32_000)

    // Otra vuelta: un pago parcial cargado por error se anula con motivo.
    await p.pedir(comedor, 'POST', `/mesas/${m1.id}/items`, { pesoGramos: 700, comensal: 'Ana' })
    await p.pedir(comedor, 'POST', `/mesas/${m1.id}/items`, { pesoGramos: 700, comensal: 'Beto' })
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
    await p.sql("UPDATE sesiones SET super_hasta = ? WHERE usuario_id = 'usr-admin'", new Date(Date.now() + 600_000).toISOString())
    await p.pedir(comedor, 'POST', `/mesas/${m1.id}/items`, { pesoGramos: 700 })
    expect((await p.pedir(admin, 'PATCH', `/mesas/${m1.id}`, { activa: false })).status).toBe(409)
  })

  it('sin la caja del comedor abierta no se carga nada; sin precio del kilo, tampoco un plato', async () => {
    const { p, admin, comedor, m1 } = await escenario()
    await p.pedir(comedor, 'POST', '/caja/cerrar', { contado: 50_000 })
    expect((await p.pedir(comedor, 'POST', `/mesas/${m1.id}/items`, { pesoGramos: 700 })).status).toBe(409)
    await p.pedir(comedor, 'POST', '/caja/abrir', { fondoInicial: 0 })
    await p.pedir(admin, 'PATCH', `/productos/${PRODUCTO_KILO}`, { precioVenta: null })
    expect((await p.pedir(comedor, 'POST', `/mesas/${m1.id}/items`, { pesoGramos: 700 })).body.error.mensaje).toContain('no tiene precio de venta')
  })
})
