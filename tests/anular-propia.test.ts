// Mati (10/12): el cajero y la caja del comedor anulan SU última venta durante 15 minutos (con la caja abierta); las
// demás las anula el administrador. Y ven el stock del depósito de su caja en solo lectura (GET /stock/caja).
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Mesa, ResultadoPagoMesa } from '../src/shared/mesas'
import { anulablePropiaHasta, MINUTOS_ANULAR_FRENTE, MINUTOS_ANULAR_PROPIA } from '../src/shared/permisos'
import type { Producto, StockCaja, StockFila, Usuario, Venta } from '../src/shared/tipos'
import { nuevaPrueba, type Prueba } from './ayuda'

afterEach(() => {
  vi.useRealTimers()
})

const INICIO = new Date('2026-12-10T14:00:00Z') // 11:00 en Paraguay
const MINUTO = 60_000
const MENSAJE = 'Solo podés anular tu última venta durante 15 minutos. Pedile al administrador que la anule.'
// Mati (20/12): en el frente es la última venta de la caja y son 5 minutos (tests/caja-vendedor.test.ts).
const MENSAJE_FRENTE = 'Solo podés anular la última venta de la caja durante 5 minutos. Pedile al administrador que la anule.'

const avanzar = (min: number) => vi.setSystemTime(new Date(Date.now() + min * MINUTO))

async function escenario() {
  vi.useFakeTimers({ toFake: ['Date'], now: INICIO })
  const p = await nuevaPrueba()
  const admin = await p.entrar('admin')
  const gaseosa = (await p.pedir<Producto>(admin, 'POST', '/productos', {
    sector: 'cocina', nombre: 'Gaseosa 500 ml', precioVenta: 7000, precioComedor: 7000, tipo: 'reventa', categoriaId: 'cat-bebidas',
  })).body
  for (const depositoId of ['venta', 'comedor']) {
    const r = await p.pedir(admin, 'POST', '/ajustes', { sector: 'cocina', tipo: 'stock_inicial', productoId: gaseosa.id, cantidad: 10, motivo: 'Inicial', depositoId })
    expect(r.status, JSON.stringify(r.body)).toBe(200)
  }
  const cajero = await p.entrar('cajero')
  const comedor = await p.entrar('comedor')
  expect((await p.pedir(cajero, 'POST', '/caja/abrir', { fondoInicial: 0 })).status).toBe(200)
  expect((await p.pedir(comedor, 'POST', '/caja/abrir', { fondoInicial: 0 })).status).toBe(200)
  const vender = async (token: string, cantidad = 1) => {
    const r = await p.pedir<Venta>(token, 'POST', '/ventas', { items: [{ productoId: gaseosa.id, cantidad }], medio: 'efectivo' })
    expect(r.status, JSON.stringify(r.body)).toBe(200)
    return r.body
  }
  return { p, admin, cajero, comedor, gaseosa, vender }
}

const stockEn = async (p: Prueba, admin: string, producto: string, deposito: string) =>
  (await p.pedir<StockFila[]>(admin, 'GET', '/stock?sector=cocina')).body.find((f) => f.productoId === producto)?.porDeposito[deposito] ?? 0

const anular = (p: Prueba, token: string, id: string, motivo = 'Me equivoqué de producto') => p.pedir<any>(token, 'POST', `/ventas/${id}/anular`, { motivo })

describe('anular la última venta propia (Mati, 10/12)', () => {
  it('dentro del plazo: devuelve el stock, anula la factura y pide motivo', async () => {
    const { p, admin, cajero, gaseosa, vender } = await escenario()
    const v = await vender(cajero, 3)
    expect((await p.pedir(cajero, 'POST', `/ventas/${v.id}/factura`)).status).toBe(200)
    expect(await stockEn(p, admin, gaseosa.id, 'venta')).toBe(7)
    avanzar(MINUTOS_ANULAR_FRENTE - 1)
    // En la lista, la venta dice hasta cuándo se puede anular.
    const lista = (await p.pedir<Venta[]>(cajero, 'GET', '/ventas')).body
    expect(lista[0].anulableHasta).toBe(new Date(INICIO.getTime() + MINUTOS_ANULAR_FRENTE * MINUTO).toISOString())
    expect((await p.pedir(cajero, 'POST', `/ventas/${v.id}/anular`, {})).status).toBe(400)
    const r = await anular(p, cajero, v.id)
    expect(r.status, JSON.stringify(r.body)).toBe(200)
    expect(r.body).toMatchObject({ anulada: true, motivoAnulacion: 'Me equivoqué de producto' })
    expect(r.body.factura?.anulada).toBe(true)
    expect(await stockEn(p, admin, gaseosa.id, 'venta')).toBe(10)
    // Queda en la auditoría con quién la anuló.
    expect(await p.sql("SELECT usuario_id FROM auditoria WHERE tabla = 'ventas' AND accion = 'anular'")).toEqual([{ usuario_id: 'usr-cajero' }])
  })

  it('pasado el plazo (frente 5 minutos, comedor 15): 403 con el mensaje, y el administrador sí la anula', async () => {
    const { p, admin, cajero, comedor, vender } = await escenario()
    const v = await vender(cajero)
    const w = await vender(comedor)
    avanzar(MINUTOS_ANULAR_FRENTE + 1)
    expect((await p.pedir<Venta[]>(cajero, 'GET', '/ventas')).body[0].anulableHasta).toBeNull()
    const r = await anular(p, cajero, v.id)
    expect(r.status).toBe(403)
    expect((r.body as any).error.mensaje).toBe(MENSAJE_FRENTE)
    expect((await anular(p, admin, v.id)).status).toBe(200)
    // La caja del comedor sigue con sus 15 minutos.
    expect((await p.pedir<Venta[]>(comedor, 'GET', '/ventas')).body[0].anulableHasta).toBeTruthy()
    avanzar(MINUTOS_ANULAR_PROPIA)
    const s = await anular(p, comedor, w.id)
    expect(s.status).toBe(403)
    expect(s.body.error.mensaje).toBe(MENSAJE)
  })

  it('solo la última: la anterior no, ni antes ni después de anular la última (no se encadenan)', async () => {
    const { p, cajero, vender } = await escenario()
    const primera = await vender(cajero)
    avanzar(1)
    const segunda = await vender(cajero)
    const lista = (await p.pedir<Venta[]>(cajero, 'GET', '/ventas')).body
    expect(lista.map((v) => [v.id, v.anulableHasta !== null])).toEqual([[segunda.id, true], [primera.id, false]])
    expect((await anular(p, cajero, primera.id)).status).toBe(403)
    expect((await anular(p, cajero, segunda.id)).status).toBe(200)
    // Anulada la última, la anterior sigue sin poder anularse (la anula el administrador).
    expect((await p.pedir<Venta[]>(cajero, 'GET', '/ventas')).body.every((v) => !v.anulableHasta)).toBe(true)
    expect((await anular(p, cajero, primera.id)).body.error.mensaje).toBe(MENSAJE_FRENTE)
  })

  it('la venta de otro usuario no, aunque sea de la misma caja y la última', async () => {
    const { p, admin, cajero, vender } = await escenario()
    const otro = await p.pedir<Usuario>(admin, 'POST', '/usuarios', { nombre: 'Cajero 2', usuario: 'cajero2', clave: 'clave1234', rol: 'vendedor', puntos: ['frente'] })
    expect(otro.status, JSON.stringify(otro.body)).toBe(200)
    const cajero2 = await p.entrar('cajero2', 'clave1234')
    const mia = await vender(cajero)
    const suya = await vender(cajero2)
    expect((await anular(p, cajero, suya.id)).status).toBe(403)
    // En el frente, una venta nueva en la caja (de quien sea) termina la oportunidad de anular la anterior.
    expect((await p.pedir<Venta[]>(cajero, 'GET', '/ventas')).body.find((v) => v.id === mia.id)?.anulableHasta).toBeNull()
    expect((await anular(p, cajero, mia.id)).status).toBe(403)
    expect((await anular(p, cajero2, suya.id)).status).toBe(200)
  })

  it('con la caja cerrada no se anula (tampoco el administrador)', async () => {
    const { p, cajero, admin, vender } = await escenario()
    const v = await vender(cajero)
    expect((await p.pedir(cajero, 'POST', '/caja/cerrar', { contado: 7000 })).status).toBe(200)
    const r = await anular(p, cajero, v.id)
    expect(r.status).toBe(409)
    expect(r.body.error.mensaje).toContain('ya se cerró')
    expect((await anular(p, admin, v.id)).status).toBe(409)
  })

  it('doble anulación: la segunda responde 409 y el stock vuelve una sola vez (también si llegan juntas)', async () => {
    const { p, admin, cajero, comedor, gaseosa, vender } = await escenario()
    const v = await vender(cajero, 2)
    expect((await anular(p, cajero, v.id)).status).toBe(200)
    const otra = await anular(p, cajero, v.id)
    expect(otra.status).toBe(409)
    expect(otra.body.error.mensaje).toBe('Esa venta ya está anulada.')
    expect(await stockEn(p, admin, gaseosa.id, 'venta')).toBe(10)
    // Dos a la vez (doble clic) en la caja del comedor.
    const w = await vender(comedor, 4)
    const [a, b] = await Promise.all([anular(p, comedor, w.id), anular(p, comedor, w.id)])
    expect([a.status, b.status].sort()).toContain(200)
    expect(await stockEn(p, admin, gaseosa.id, 'comedor')).toBe(10)
  })

  it('no la de la otra caja; los demás roles no anulan', async () => {
    const { p, cajero, comedor, vender } = await escenario()
    const delComedor = await vender(comedor)
    expect((await anular(p, cajero, delComedor.id)).status).toBe(403)
    for (const u of ['supervisor', 'cocina']) expect((await anular(p, await p.entrar(u), delComedor.id)).status).toBe(403)
    expect((await anular(p, comedor, delComedor.id)).status).toBe(200)
  })

  it('una venta de mesa del comedor se anula entera si es la última; la mesa no se reabre', async () => {
    const { p, admin, comedor, gaseosa } = await escenario()
    await p.sql("UPDATE usuarios SET rol = 'dev' WHERE id = 'usr-admin'") // lo que antes era el modo super-administrador
    const mesa = (await p.pedir<Mesa>(admin, 'POST', '/mesas', { nombre: 'Mesa 1' })).body
    expect((await p.pedir(comedor, 'POST', `/mesas/${mesa.id}/items`, { productoId: gaseosa.id, cantidad: 2 })).status).toBe(200)
    const pago = await p.pedir<ResultadoPagoMesa>(comedor, 'POST', `/mesas/${mesa.id}/pagos`, { medio: 'efectivo' })
    expect(pago.status, JSON.stringify(pago.body)).toBe(200)
    const venta = pago.body.venta!
    expect(venta.mesa).toBe('Mesa 1')
    expect(await stockEn(p, admin, gaseosa.id, 'comedor')).toBe(8)
    avanzar(5)
    expect((await anular(p, comedor, venta.id, 'Cobré la mesa equivocada')).status).toBe(200)
    expect(await stockEn(p, admin, gaseosa.id, 'comedor')).toBe(10)
    expect((await p.pedir<Mesa[]>(comedor, 'GET', '/mesas')).body.find((m) => m.id === mesa.id)?.cuenta).toBeNull()
  })

  it('anulablePropiaHasta: la última, sin anular y dentro del plazo', () => {
    const v = { id: 'a', fecha: INICIO.toISOString(), anulada: false }
    const hasta = new Date(INICIO.getTime() + 15 * MINUTO).toISOString()
    expect(anulablePropiaHasta(v, 'a', new Date(INICIO.getTime() + 15 * MINUTO))).toBe(hasta)
    expect(anulablePropiaHasta(v, 'a', new Date(INICIO.getTime() + 15 * MINUTO + 1000))).toBeNull()
    expect(anulablePropiaHasta(v, 'b', INICIO)).toBeNull()
    expect(anulablePropiaHasta({ ...v, anulada: true }, 'a', INICIO)).toBeNull()
  })
})

describe('stock del depósito de la caja, en solo lectura (Mati, 10/12)', () => {
  it('el cajero ve Venta frente y la caja del comedor Venta comedor; nada más', async () => {
    const { p, admin, cajero, comedor, gaseosa, vender } = await escenario()
    await vender(comedor, 3)
    const frente = (await p.pedir<StockCaja>(cajero, 'GET', '/stock/caja')).body
    expect(frente.deposito.id).toBe('venta')
    expect(frente.filas.find((f) => f.productoId === gaseosa.id)?.cantidad).toBe(10)
    // Pedir el otro depósito no se puede: cada vendedor ve solo el de sus cajas.
    expect((await p.pedir<StockCaja>(cajero, 'GET', '/stock/caja?punto=comedor')).status).toBe(403)
    expect((await p.pedir<StockCaja>(comedor, 'GET', '/stock/caja?punto=frente')).status).toBe(403)
    const delComedor = (await p.pedir<StockCaja>(comedor, 'GET', '/stock/caja')).body
    expect(delComedor.deposito.id).toBe('comedor')
    expect(delComedor.filas.find((f) => f.productoId === gaseosa.id)?.cantidad).toBe(7)
    // Venta comedor recibe solo Buffet y Bebidas: la chipa no aparece (los productos por kilo, sin stock, tampoco).
    expect(delComedor.filas.some((f) => f.productoId === 'prod-chiperia-01')).toBe(false)
    expect(delComedor.filas.some((f) => f.productoId === 'prod-kilo-buffet')).toBe(false)
    // Solo producto, categoría, unidad y cantidad: sin lotes ni otros depósitos.
    expect(Object.keys(frente.filas[0]).sort()).toEqual(['cantidad', 'categoria', 'productoId', 'productoNombre', 'unidad'])
    // El administrador elige cuál mira.
    expect((await p.pedir<StockCaja>(admin, 'GET', '/stock/caja?punto=comedor')).body.deposito.id).toBe('comedor')
  })

  it('el stock completo, el historial, mover, ajustar y registrar mermas siguen en 403 para las cajas', async () => {
    const { p, cajero, comedor, gaseosa } = await escenario()
    for (const t of [cajero, comedor]) {
      for (const ruta of ['/stock', '/stock?todos=1', '/stock?sector=cocina', '/stock/vendido', '/envios', '/movimientos', '/lotes-mp', '/lotes-chipa']) {
        expect((await p.pedir(t, 'GET', ruta)).status, ruta).toBe(403)
      }
      const mover: [string, object][] = [
        ['/transferencias', { productoId: gaseosa.id, cantidad: 1, desdeId: 'venta', haciaId: 'frio' }],
        ['/salidas', { productoId: gaseosa.id, cantidad: 1 }],
        ['/envios', { sucursalId: 'suc-centro', items: [{ productoId: gaseosa.id, cantidad: 1 }] }],
        ['/ajustes', { sector: 'cocina', tipo: 'ajuste', productoId: gaseosa.id, cantidad: -1, motivo: 'x', depositoId: 'venta' }],
        ['/ajustes', { sector: 'cocina', tipo: 'merma', productoId: gaseosa.id, cantidad: 1, motivo: 'x', depositoId: 'venta' }],
      ]
      for (const [ruta, cuerpo] of mover) expect((await p.pedir(t, 'POST', ruta, cuerpo)).status, ruta).toBe(403)
    }
  })

  it('los demás roles sin el permiso no la piden', async () => {
    const p = await nuevaPrueba()
    for (const u of ['supervisor', 'cocina', 'chiperia']) expect((await p.pedir(await p.entrar(u), 'GET', '/stock/caja')).status).toBe(403)
  })
})
