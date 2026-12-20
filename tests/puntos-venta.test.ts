// Varios puntos de venta de cada tipo (Mati, 2026-12-18): Frente, Comedor 1 y Comedor 2, y el Dev agrega más. Cada uno
// es una caja con su apertura y su cierre; el precio, el depósito y el talonario van por tipo; las mesas las cobra
// cualquier caja del comedor, y una mesa con pagos parciales se termina de cobrar en la caja que los recibió.
import { describe, expect, it } from 'vitest'
import { PRODUCTOS_KILO, type Mesa, type ResultadoPagoMesa } from '../src/shared/mesas'
import { ordenarPuntos, tipoDePunto, type Caja, type Producto, type PuntoVenta, type Usuario, type Venta } from '../src/shared/tipos'
import { nuevaPrueba } from './ayuda'

const [BUFFET] = PRODUCTOS_KILO

async function escenario() {
  const p = await nuevaPrueba()
  const admin = await p.entrar('admin')
  const dev = await p.entrar('dev')
  const gaseosa = (await p.pedir<Producto>(admin, 'POST', '/productos', {
    sector: 'cocina', nombre: 'Gaseosa 500 ml', precioVenta: 7000, precioComedor: 8000, tipo: 'reventa', categoriaId: 'cat-bebidas',
  })).body
  await p.pedir(admin, 'POST', '/ajustes', { sector: 'cocina', tipo: 'stock_inicial', productoId: gaseosa.id, cantidad: 10, motivo: 'Inicial', depositoId: 'comedor' })
  // Ana vende en Comedor 1 (el usuario «comedor» de la demo); Beto, en Comedor 2.
  const beto = await p.pedir<Usuario>(admin, 'POST', '/usuarios', { nombre: 'Beto', usuario: 'beto', clave: 'clave1234', rol: 'vendedor', puntos: ['comedor-2'] })
  expect(beto.status, JSON.stringify(beto.body)).toBe(200)
  return { p, admin, dev, gaseosa, uno: await p.entrar('comedor'), dos: await p.entrar('beto', 'clave1234') }
}

describe('puntos de venta', () => {
  it('el tipo sale del id y se ordenan frente primero', () => {
    expect(tipoDePunto('frente')).toBe('frente')
    expect(tipoDePunto('comedor')).toBe('comedor')
    expect(tipoDePunto('comedor-2')).toBe('comedor')
    expect(tipoDePunto('frente-3')).toBe('frente')
    expect(ordenarPuntos(['comedor-2', 'frente-2', 'comedor', 'frente'])).toEqual(['frente', 'frente-2', 'comedor', 'comedor-2'])
  })

  it('hay Frente, Comedor 1 y Comedor 2; solo el Dev agrega, renombra y desactiva', async () => {
    const { p, admin, dev } = await escenario()
    const lista = (await p.pedir<PuntoVenta[]>(admin, 'GET', '/puntos-venta')).body
    expect(lista.map((x) => [x.id, x.nombre, x.tipo])).toEqual([['frente', 'Frente', 'frente'], ['comedor', 'Comedor 1', 'comedor'], ['comedor-2', 'Comedor 2', 'comedor']])
    expect((await p.pedir(admin, 'POST', '/puntos-venta', { nombre: 'Comedor 3', tipo: 'comedor' })).status).toBe(403)
    const tres = await p.pedir<PuntoVenta>(dev, 'POST', '/puntos-venta', { nombre: 'Comedor 3', tipo: 'comedor' })
    expect(tres.body).toMatchObject({ id: 'comedor-3', nombre: 'Comedor 3', tipo: 'comedor', activo: true })
    const frente2 = await p.pedir<PuntoVenta>(dev, 'POST', '/puntos-venta', { nombre: 'Frente ruta', tipo: 'frente' })
    expect(frente2.body).toMatchObject({ id: 'frente-2', tipo: 'frente' })
    expect((await p.pedir(dev, 'POST', '/puntos-venta', { nombre: 'comedor 3', tipo: 'comedor' })).status).toBe(409)
    expect((await p.pedir(dev, 'POST', '/puntos-venta', { nombre: 'Heladería', tipo: 'amandau' })).status).toBe(400)
    expect((await p.pedir<PuntoVenta>(dev, 'PATCH', '/puntos-venta/comedor-3', { nombre: 'Comedor fondo' })).body.nombre).toBe('Comedor fondo')
    // Con la caja abierta no se desactiva; cerrada sí, y ya no se puede abrir.
    const cajero = await p.entrar('cajero')
    expect((await p.pedir(cajero, 'POST', '/caja/abrir', { fondoInicial: 0 })).status).toBe(200)
    expect((await p.pedir(dev, 'PATCH', '/puntos-venta/frente', { activo: false })).status).toBe(409)
    expect((await p.pedir(dev, 'PATCH', '/puntos-venta/frente-2', { activo: false })).status).toBe(200)
    expect((await p.pedir(admin, 'POST', '/caja/abrir?punto=frente-2', { fondoInicial: 0 })).status).toBe(409)
  })

  it('cada caja del comedor abre, vende y cierra por separado, al mismo precio y del mismo depósito', async () => {
    const { p, admin, gaseosa, uno, dos } = await escenario()
    expect((await p.pedir<Usuario>(dos, 'GET', '/auth/yo')).body).toMatchObject({ rol: 'vendedor', puntos: ['comedor-2'] })
    const c1 = await p.pedir<Caja>(uno, 'POST', '/caja/abrir', { fondoInicial: 10_000 })
    const c2 = await p.pedir<Caja>(dos, 'POST', '/caja/abrir', { fondoInicial: 20_000 })
    expect(c1.body).toMatchObject({ punto: 'comedor', puntoNombre: 'Comedor 1', tipo: 'comedor' })
    expect(c2.body).toMatchObject({ punto: 'comedor-2', puntoNombre: 'Comedor 2', tipo: 'comedor' })
    // Beto no toca la caja de Ana.
    expect((await p.pedir(dos, 'GET', '/caja?punto=comedor')).status).toBe(403)
    const v = await p.pedir<Venta>(dos, 'POST', '/ventas', { items: [{ productoId: gaseosa.id, cantidad: 2 }], medio: 'efectivo' })
    expect(v.status, JSON.stringify(v.body)).toBe(200)
    expect(v.body.total).toBe(16_000)
    expect(v.body.cajaId).toBe(c2.body.id)
    const stock = (await p.pedir(admin, 'GET', '/stock?sector=cocina')).body.find((f: { productoId: string }) => f.productoId === gaseosa.id)
    expect(stock.porDeposito.comedor).toBe(8)
    // La de Ana sigue en cero; la de Beto tiene su venta.
    expect((await p.pedir<Caja>(admin, 'GET', '/caja?punto=comedor')).body.totalVentas).toBe(0)
    expect((await p.pedir<Caja>(admin, 'GET', '/caja?punto=comedor-2')).body.totalVentas).toBe(16_000)
    expect((await p.pedir<Caja>(admin, 'POST', '/caja/cerrar?punto=comedor-2', { contado: 36_000 })).body.diferencia).toBe(0)
    expect((await p.pedir<Caja>(uno, 'GET', '/caja')).body.abierta).toBe(true)
    // El historial muestra el nombre de cada caja.
    const cajas = (await p.pedir<Caja[]>(admin, 'GET', '/cajas')).body
    expect(cajas.map((c) => c.puntoNombre).sort()).toEqual(['Comedor 1', 'Comedor 2'])
  })

  it('las mesas las cobra cualquier caja del comedor; con pagos parciales, la misma caja', async () => {
    const { p, admin, dev, uno, dos } = await escenario()
    const m1 = (await p.pedir<Mesa>(dev, 'POST', '/mesas', { nombre: 'Mesa 1' })).body
    const m2 = (await p.pedir<Mesa>(dev, 'POST', '/mesas', { nombre: 'Mesa 2' })).body
    const c1 = (await p.pedir<Caja>(uno, 'POST', '/caja/abrir', { fondoInicial: 0 })).body
    const c2 = (await p.pedir<Caja>(dos, 'POST', '/caja/abrir', { fondoInicial: 0 })).body
    // Ana carga dos platos en la Mesa 1 (uno de cada comensal) y Beto cobra la parte de Juan.
    expect((await p.pedir(uno, 'POST', `/mesas/${m1.id}/items`, { productoId: BUFFET, pesoGramos: 400, comensal: 'Juan' })).status).toBe(200)
    expect((await p.pedir(uno, 'POST', `/mesas/${m1.id}/items`, { productoId: BUFFET, pesoGramos: 200, comensal: 'Luz' })).status).toBe(200)
    const parcial = await p.pedir<ResultadoPagoMesa>(dos, 'POST', `/mesas/${m1.id}/pagos`, { comensal: 'Juan', medio: 'efectivo' })
    expect(parcial.status, JSON.stringify(parcial.body)).toBe(200)
    expect(parcial.body.venta).toBeNull()
    // Lo que falta no se cobra en la caja de Ana: la plata de Juan está en el cajón de Beto.
    const enOtra = await p.pedir(uno, 'POST', `/mesas/${m1.id}/pagos`, { comensal: 'Luz', medio: 'efectivo' })
    expect(enOtra.status).toBe(409)
    expect(enOtra.body.error.mensaje).toBe('La Mesa 1 ya tiene pagos cobrados en la caja Comedor 2: terminá de cobrarla ahí.')
    // Beto no cierra con ese pago parcial en su cajón.
    const cierre = await p.pedir(dos, 'POST', '/caja/cerrar', { contado: 30_000 })
    expect(cierre.status).toBe(409)
    expect(cierre.body.error.mensaje).toContain('Mesa 1 sigue abierta con un pago parcial')
    const fin = await p.pedir<ResultadoPagoMesa>(dos, 'POST', `/mesas/${m1.id}/pagos`, { comensal: 'Luz', medio: 'efectivo' })
    expect(fin.body.venta?.cajaId).toBe(c2.id)
    expect(fin.body.venta?.total).toBe(45_000)

    // Mesa 2: la abre Ana y queda sin pagos. Al cerrar Ana su caja, la mesa pasa a la de Beto.
    expect((await p.pedir(uno, 'POST', `/mesas/${m2.id}/items`, { productoId: BUFFET, pesoGramos: 100 })).status).toBe(200)
    const cerrarUno = await p.pedir<Caja>(uno, 'POST', '/caja/cerrar', { contado: 0 })
    expect(cerrarUno.status, JSON.stringify(cerrarUno.body)).toBe(200)
    expect((await p.sql<{ caja_id: string }>('SELECT caja_id FROM mesa_cuentas WHERE mesa_id = ? AND cerrada_en IS NULL', m2.id))[0].caja_id).toBe(c2.id)
    // Beto, que es la última caja del comedor abierta, no cierra con la mesa abierta.
    expect((await p.pedir(dos, 'POST', '/caja/cerrar', { contado: 45_000 })).body.error.mensaje).toContain('Mesa 2 sigue abierta')
    const m2Venta = await p.pedir<ResultadoPagoMesa>(dos, 'POST', `/mesas/${m2.id}/pagos`, { medio: 'efectivo' })
    expect(m2Venta.body.venta?.cajaId).toBe(c2.id)
    expect((await p.pedir(dos, 'POST', '/caja/cerrar', { contado: 52_500 })).status).toBe(200)
    expect(c1.id).not.toBe(c2.id)
    // El administrador mira cualquiera con ?punto=.
    expect((await p.pedir(admin, 'GET', '/caja?punto=comedor-2')).body).toBeNull()
  })

  it('a un vendedor se le asigna una sola caja, que exista', async () => {
    const { p, admin } = await escenario()
    const base = { nombre: 'X', clave: 'clave1234', rol: 'vendedor' }
    expect((await p.pedir(admin, 'POST', '/usuarios', { ...base, usuario: 'x1', puntos: ['amandau'] })).status).toBe(400)
    // Una sola caja por vendedor (Mati, 2026-12-18): abre la suya, sin elegir.
    const dos = await p.pedir(admin, 'POST', '/usuarios', { ...base, usuario: 'x2', puntos: ['comedor-2', 'frente'] })
    expect(dos.status).toBe(400)
    expect(dos.body.error.mensaje).toBe('Elegí la caja de este vendedor: cada vendedor tiene una sola.')
    expect((await p.pedir<Usuario>(admin, 'POST', '/usuarios', { ...base, usuario: 'x3', puntos: ['comedor-2', 'comedor-2'] })).body.puntos).toEqual(['comedor-2'])
  })

  it('el administrador ve todas las ventas y las filtra por vendedor, por caja y por días', async () => {
    const { p, admin, gaseosa, uno, dos } = await escenario()
    const cajero = await p.entrar('cajero')
    await p.pedir(admin, 'PATCH', '/productos/prod-chiperia-01', { precioVenta: 3000 })
    for (const t of [uno, dos, cajero]) expect((await p.pedir(t, 'POST', '/caja/abrir', { fondoInicial: 0 })).status).toBe(200)
    const vender = async (t: string, productoId: string) =>
      expect((await p.pedir(t, 'POST', '/ventas', { items: [{ productoId, cantidad: 1 }], medio: 'efectivo' })).status).toBe(200)
    await vender(uno, gaseosa.id)
    await vender(dos, gaseosa.id)
    await vender(dos, gaseosa.id)
    await vender(cajero, 'prod-chiperia-01')
    const ver = async (q: string) => (await p.pedir<Venta[]>(admin, 'GET', `/ventas${q}`)).body
    expect(await ver('')).toHaveLength(4)
    const beto = (await p.sql<{ id: string }>("SELECT id FROM usuarios WHERE usuario = 'beto'"))[0].id
    const deBeto = await ver(`?usuario=${beto}`)
    expect(deBeto.map((v) => [v.usuarioNombre, v.puntoNombre])).toEqual([['Beto', 'Comedor 2'], ['Beto', 'Comedor 2']])
    expect((await ver('?cajaDe=frente')).map((v) => v.puntoNombre)).toEqual(['Frente'])
    expect(await ver('?desde=2020-01-01&hasta=2020-01-31')).toEqual([])
    // El vendedor no usa esos filtros: ve las de su caja.
    expect(await (await p.pedir<Venta[]>(dos, 'GET', `/ventas?cajaDe=frente`)).body).toHaveLength(2)
  })
})
