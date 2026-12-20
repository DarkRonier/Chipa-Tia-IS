// Mati (20/12): el vendedor no sabe cuánto dinero debería haber en la caja, no carga ingresos ni retiros y al cerrar
// solo queda la hora. En el frente ve las últimas 5 ventas y anula la última de la caja durante 5 minutos.
import { afterEach, describe, expect, it, vi } from 'vitest'
import { restoParaAnular } from '../src/pages/caja/RecientesFrente'
import { MINUTOS_ANULAR_FRENTE } from '../src/shared/permisos'
import type { Caja, Usuario, Venta } from '../src/shared/tipos'
import { nuevaPrueba } from './ayuda'

afterEach(() => {
  vi.useRealTimers()
})

const CHIPA = 'prod-chiperia-01'
const RESERVADO = ['esperadoEfectivo', 'totales', 'totalVentas', 'fondoInicial', 'contadoEfectivo', 'diferencia', 'movimientos', 'arqueos']

async function escenario() {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-20T14:00:00Z') })
  const p = await nuevaPrueba()
  const admin = await p.entrar('admin')
  for (const campo of ['precioVenta', 'precioComedor']) await p.pedir(admin, 'PATCH', `/productos/${CHIPA}`, { [campo]: 7000 })
  const cajero = await p.entrar('cajero')
  const abierta = await p.pedir<Caja>(cajero, 'POST', '/caja/abrir', { fondoInicial: 50_000 })
  const vender = async (token: string, ruta = '/ventas') => {
    const r = await p.pedir<Venta>(token, 'POST', ruta, { items: [{ productoId: CHIPA, cantidad: 1 }], medio: 'efectivo' })
    expect(r.status, JSON.stringify(r.body)).toBe(200)
    return r.body
  }
  return { p, admin, cajero, abierta, vender }
}

const avanzar = (min: number) => vi.setSystemTime(new Date(Date.now() + min * 60_000))

describe('la caja del vendedor no informa el dinero', () => {
  it('abrir y consultar no devuelven importes; administración ve lo esperado', async () => {
    const { p, admin, cajero, abierta, vender } = await escenario()
    await vender(cajero)
    const propia = await p.pedir<Caja>(cajero, 'GET', '/caja')
    for (const r of [abierta, propia]) {
      expect(r.body).toMatchObject({ abierta: true, punto: 'frente' })
      for (const campo of RESERVADO) expect(r.body).not.toHaveProperty(campo)
      expect(JSON.stringify(r.body)).not.toMatch(/5[07]000/)
    }
    expect((await p.pedir<Caja>(admin, 'GET', '/caja?punto=frente')).body).toMatchObject({ fondoInicial: 50_000, totalVentas: 7000, esperadoEfectivo: 57_000 })
    expect((await p.pedir(cajero, 'GET', `/cajas/${abierta.body.id}`)).status).toBe(403)
    expect((await p.pedir(cajero, 'POST', '/caja/arqueos', { contado: 57_000 })).status).toBe(403)
    expect(await p.sql('SELECT id FROM arqueos')).toEqual([])
  })

  it('nadie carga ingresos ni retiros a mano', async () => {
    const { p, admin, cajero } = await escenario()
    for (const token of [cajero, admin]) {
      const r = await p.pedir(token, 'POST', '/caja/movimientos?punto=frente', { tipo: 'retiro', importe: 1000, concepto: 'Banco' })
      expect(r.status).toBe(403)
    }
    expect(await p.sql('SELECT id FROM caja_movimientos')).toEqual([])
    // Uno que haya quedado de antes lo anula solo administración.
    await p.sql(`INSERT INTO caja_movimientos (id, caja_id, tipo, medio, importe, concepto, usuario_id, fecha, dia)
      SELECT 'mov-viejo', id, 'retiro', 'efectivo', 1000, 'Banco', 'usr-cajero', abierta_en, dia FROM cajas`)
    expect((await p.pedir(cajero, 'POST', '/caja/movimientos/mov-viejo/anular', { motivo: 'x' })).status).toBe(403)
    expect((await p.pedir(admin, 'POST', '/caja/movimientos/mov-viejo/anular', {})).status).toBe(400)
    expect((await p.pedir(admin, 'POST', '/caja/movimientos/mov-viejo/anular', { motivo: 'No corresponde' })).status).toBe(200)
  })

  it('el vendedor cierra marcando la hora, sin contar; después hay que abrir de nuevo', async () => {
    const { p, admin, cajero, abierta, vender } = await escenario()
    await vender(cajero)
    avanzar(30)
    // Aunque mande un importe contado, no se registra.
    const cierre = await p.pedir<Caja>(cajero, 'POST', '/caja/cerrar', { contado: 1 })
    expect(cierre.status).toBe(200)
    expect(cierre.body).toMatchObject({ id: abierta.body.id, abierta: false, cerradaEn: new Date().toISOString() })
    for (const campo of RESERVADO) expect(cierre.body).not.toHaveProperty(campo)
    expect(await p.sql('SELECT esperado_efectivo, contado_efectivo, diferencia, cerrada_por FROM cajas')).toEqual([
      { esperado_efectivo: 57_000, contado_efectivo: null, diferencia: null, cerrada_por: 'usr-cajero' },
    ])
    expect(await p.sql('SELECT id FROM arqueos')).toEqual([])
    expect(await p.sql("SELECT usuario_id FROM auditoria WHERE tabla = 'cajas' AND accion = 'cerrar'")).toEqual([{ usuario_id: 'usr-cajero' }])
    expect((await p.pedir(cajero, 'POST', '/caja/cerrar', {})).status).toBe(409)
    expect((await p.pedir(cajero, 'GET', '/caja')).body).toBeNull()
    expect((await p.pedir(cajero, 'POST', '/ventas', { items: [{ productoId: CHIPA, cantidad: 1 }], medio: 'efectivo' })).status).toBe(409)
    expect((await p.pedir<Caja[]>(admin, 'GET', '/cajas')).body).toMatchObject([{ abierta: false, esperadoEfectivo: 57_000, contadoEfectivo: null, diferencia: null }])
    expect((await p.pedir(cajero, 'POST', '/caja/abrir', { fondoInicial: 0 })).status).toBe(200)
  })

  it('administración sigue arqueando y cerrando con el efectivo contado', async () => {
    const { p, admin, cajero, vender } = await escenario()
    await vender(cajero)
    const arqueo = await p.pedir<Caja>(admin, 'POST', '/caja/arqueos?punto=frente', { contado: 56_000 })
    expect(arqueo.body.arqueos![0]).toMatchObject({ esperado: 57_000, contado: 56_000, diferencia: -1000 })
    expect((await p.pedir(admin, 'POST', '/caja/cerrar?punto=frente', {})).status).toBe(400)
    expect((await p.pedir<Caja>(admin, 'POST', '/caja/cerrar?punto=frente', { contado: 57_500 })).body).toMatchObject({ abierta: false, diferencia: 500 })
  })
})

describe('ventas recientes del frente', () => {
  it('el vendedor recibe las últimas 5 de su caja abierta, aunque pida otra caja', async () => {
    const { p, admin, cajero, vender } = await escenario()
    const comedor = await p.entrar('comedor')
    await p.pedir(comedor, 'POST', '/caja/abrir', { fondoInicial: 0 })
    const ajena = await vender(comedor)
    const numeros: number[] = []
    for (let i = 0; i < 6; i++) numeros.push((await vender(cajero)).numero)
    const lista = (await p.pedir<Venta[]>(cajero, 'GET', `/ventas?caja=${ajena.cajaId}`)).body
    expect(lista.map((v) => v.numero)).toEqual(numeros.slice(1).reverse())
    expect((await p.pedir<Venta[]>(admin, 'GET', '/ventas')).body).toHaveLength(7)
  })

  it('se anula solo la última venta de la caja y durante 5 minutos', async () => {
    const { p, admin, cajero, vender } = await escenario()
    const anular = (token: string, id: string) => p.pedir<any>(token, 'POST', `/ventas/${id}/anular`, { motivo: 'Producto equivocado' })
    const anulables = async () => (await p.pedir<Venta[]>(cajero, 'GET', '/ventas')).body.filter((v) => v.anulableHasta).map((v) => v.id)
    const primera = await vender(cajero)
    expect(MINUTOS_ANULAR_FRENTE).toBe(5)
    avanzar(4)
    expect(await anulables()).toEqual([primera.id])
    avanzar(2)
    expect(await anulables()).toEqual([])
    const tarde = await anular(cajero, primera.id)
    expect(tarde.status).toBe(403)
    expect(tarde.body.error.mensaje).toBe('Solo podés anular la última venta de la caja durante 5 minutos. Pedile al administrador que la anule.')

    // Una venta nueva en la misma caja, sea de quien sea, termina la oportunidad.
    const segunda = await vender(cajero)
    const otro = await p.pedir<Usuario>(admin, 'POST', '/usuarios', { nombre: 'Caja tarde', usuario: 'cajero2', clave: 'clave1234', rol: 'vendedor', puntos: ['frente'] })
    expect(otro.status, JSON.stringify(otro.body)).toBe(200)
    const tercera = await vender(await p.entrar('cajero2', 'clave1234'))
    expect(await anulables()).toEqual([])
    expect((await anular(cajero, segunda.id)).status).toBe(403)
    expect((await anular(cajero, tercera.id)).status).toBe(403)

    const cuarta = await vender(cajero)
    expect(await anulables()).toEqual([cuarta.id])
    expect((await anular(cajero, cuarta.id)).body).toMatchObject({ anulada: true })
    // Anulada la última, la anterior no pasa a ser anulable.
    expect(await anulables()).toEqual([])
  })

  it('el tiempo que queda para anular se muestra en minutos y segundos', () => {
    const hasta = '2026-12-20T14:05:00.000Z'
    const a = (s: number) => Date.parse(hasta) - s * 1000
    expect([300, 299.2, 61, 60, 9, 0, -5].map((s) => restoParaAnular(hasta, a(s)))).toEqual(['5:00', '5:00', '1:01', '1:00', '0:09', '0:00', '0:00'])
  })
})
