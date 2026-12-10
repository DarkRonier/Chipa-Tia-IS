// Ronda 4 del evaluador: la caja abierta del día anterior no sigue vendiendo (las mesas que quedaron abiertas se cobran
// igual para poder cerrar), el aviso de sesión vencida y el borrador local de la venta en curso.
import { afterEach, describe, expect, it, vi } from 'vitest'
import { claveBorradorVenta, guardarBorradorVenta, leerBorradorVenta } from '../src/cliente/borrador-venta'
import { MENSAJE_SESION_VENCIDA } from '../src/cliente/sesion'
import type { CuentaMesa, Mesa, ResultadoPagoMesa } from '../src/shared/mesas'
import type { Caja, ReporteDetallado, Venta } from '../src/shared/tipos'
import { nuevaPrueba } from './ayuda'

afterEach(() => {
  vi.useRealTimers()
})

// 20:00 del 10/12 y 08:00 del 11/12 en Paraguay.
const NOCHE = new Date('2026-12-10T23:00:00Z')
const MANANA = new Date('2026-12-11T11:00:00Z')
const MENSAJE_VENDER = 'Esta caja se abrió el 10/12. Cerrala (contá el efectivo) y abrí una nueva para vender hoy.'

async function escenario() {
  vi.useFakeTimers({ toFake: ['Date'], now: NOCHE })
  const p = await nuevaPrueba()
  const admin = await p.entrar('admin')
  await p.pedir(admin, 'PATCH', '/productos/prod-chiperia-01', { precioVenta: 3000 })
  await p.pedir(admin, 'PATCH', '/productos/prod-kilo-buffet', { precioVenta: 60_000 })
  // Dos mesas (las crea el administrador en modo super).
  await p.sql("UPDATE sesiones SET super_hasta = ? WHERE usuario_id = 'usr-admin'", new Date(Date.now() + 600_000).toISOString())
  for (const nombre of ['Mesa 1', 'Mesa 2']) expect((await p.pedir<Mesa>(admin, 'POST', '/mesas', { nombre })).status).toBe(200)
  return { p, admin, cajero: await p.entrar('cajero'), comedor: await p.entrar('comedor') }
}

describe('caja abierta del día anterior (ronda 4, hallazgo 1)', () => {
  it('no deja vender hasta cerrarla; cerrada, la venta de hoy va a la caja de hoy', async () => {
    const { p, admin, cajero } = await escenario()
    const venta = { items: [{ productoId: 'prod-chiperia-01', cantidad: 2 }], medio: 'efectivo' }
    expect((await p.pedir(cajero, 'POST', '/caja/abrir', { fondoInicial: 10_000 })).status).toBe(200)
    expect((await p.pedir(cajero, 'POST', '/ventas', venta)).status).toBe(200)
    expect((await p.pedir<Caja>(cajero, 'GET', '/caja')).body.deOtroDia).toBe(false)

    vi.setSystemTime(MANANA)
    const caja = (await p.pedir<Caja>(cajero, 'GET', '/caja')).body
    expect(caja.dia).toBe('2026-12-10')
    expect(caja.deOtroDia).toBe(true)
    const r = await p.pedir(cajero, 'POST', '/ventas', venta)
    expect(r.status).toBe(409)
    expect(r.body.error).toEqual({ codigo: 'caja_de_otro_dia', mensaje: MENSAJE_VENDER })
    // Lo que hace falta para cerrarla sigue andando: un retiro, el arqueo y el cierre.
    expect((await p.pedir(cajero, 'POST', '/caja/movimientos', { tipo: 'retiro', importe: 1000, concepto: 'Banco' })).status).toBe(200)
    expect((await p.pedir(cajero, 'POST', '/caja/arqueos', { contado: 15_000 })).status).toBe(200)
    const cierre = await p.pedir<Caja>(cajero, 'POST', '/caja/cerrar', { contado: 15_000 })
    expect(cierre.status, JSON.stringify(cierre.body)).toBe(200)
    expect(cierre.body.diferencia).toBe(0)

    // Caja nueva: se vende y cada día cuadra con su caja en el reporte detallado.
    expect((await p.pedir<Caja>(cajero, 'POST', '/caja/abrir', { fondoInicial: 0 })).body.dia).toBe('2026-12-11')
    expect((await p.pedir(cajero, 'POST', '/ventas', { ...venta, items: [{ productoId: 'prod-chiperia-01', cantidad: 4 }] })).status).toBe(200)
    for (const [dia, total] of [['2026-12-10', 6000], ['2026-12-11', 12_000]] as const) {
      const d = (await p.pedir<ReporteDetallado>(admin, 'GET', `/reportes/detallado?desde=${dia}&hasta=${dia}`)).body
      expect(d.ventas.total).toBe(total)
      expect(d.cajas.map((c) => c.totalVentas)).toEqual([total])
    }
  })

  it('caja del comedor: no carga ni vende, pero la mesa de anoche se cobra (a la caja de ese día) y después cierra', async () => {
    const { p, admin, comedor } = await escenario()
    expect((await p.pedir(comedor, 'POST', '/caja/abrir', { fondoInicial: 0 })).status).toBe(200)
    const [mesa, otra] = (await p.pedir<Mesa[]>(comedor, 'GET', '/mesas')).body
    const plato = await p.pedir<CuentaMesa>(comedor, 'POST', `/mesas/${mesa.id}/items`, { productoId: 'prod-kilo-buffet', pesoGramos: 700 })
    expect(plato.status, JSON.stringify(plato.body)).toBe(200)
    await p.pedir(comedor, 'POST', `/mesas/${mesa.id}/items`, { productoId: 'prod-kilo-buffet', pesoGramos: 600 })

    vi.setSystemTime(MANANA)
    const cargar = await p.pedir(comedor, 'POST', `/mesas/${otra.id}/items`, { productoId: 'prod-kilo-buffet', pesoGramos: 500 })
    expect(cargar.status).toBe(409)
    expect(cargar.body.error.mensaje).toBe('Esta caja se abrió el 10/12. Cerrala (contá el efectivo) y abrí una nueva para cargar las mesas de hoy.')
    expect((await p.pedir(comedor, 'POST', `/mesas/${mesa.id}/items`, { productoId: 'prod-kilo-buffet', pesoGramos: 500 })).status).toBe(409)
    expect((await p.pedir(comedor, 'POST', '/ventas', { items: [{ productoId: 'prod-kilo-buffet', pesoGramos: 500 }], medio: 'efectivo' })).body.error?.codigo)
      .toBe('caja_de_otro_dia')
    // Con la mesa abierta no cierra (regla de siempre); la mesa se corrige y se cobra igual.
    expect((await p.pedir(comedor, 'POST', '/caja/cerrar', { contado: 0 })).body.error.codigo).toBe('mesas_abiertas')
    const cuenta = (await p.pedir<CuentaMesa>(comedor, 'GET', `/mesas/${mesa.id}/cuenta`)).body
    expect((await p.pedir(comedor, 'POST', `/mesas/${mesa.id}/items/${cuenta.items[1].id}/quitar`)).status).toBe(200)
    const cobro = await p.pedir<ResultadoPagoMesa>(comedor, 'POST', `/mesas/${mesa.id}/pagos`, { medio: 'efectivo' })
    expect(cobro.status, JSON.stringify(cobro.body)).toBe(200)
    const v = cobro.body.venta as Venta
    expect(v.dia).toBe('2026-12-10')
    const cerrar = await p.pedir<Caja>(comedor, 'POST', '/caja/cerrar', { contado: v.total })
    expect(cerrar.status, JSON.stringify(cerrar.body)).toBe(200)
    // La venta de la mesa queda en el día de su caja: «Cajas» y «Ventas» del 10/12 coinciden.
    const d = (await p.pedir<ReporteDetallado>(admin, 'GET', '/reportes/detallado?desde=2026-12-10&hasta=2026-12-10')).body
    expect(d.ventas.total).toBe(v.total)
    expect(d.cajas.map((c) => c.totalVentas)).toEqual([v.total])
  })

  it('una mesa vacía que quedó abierta de ayer se libera', async () => {
    const { p, comedor } = await escenario()
    await p.pedir(comedor, 'POST', '/caja/abrir', { fondoInicial: 0 })
    const [mesa] = (await p.pedir<Mesa[]>(comedor, 'GET', '/mesas')).body
    const cuenta = (await p.pedir<CuentaMesa>(comedor, 'POST', `/mesas/${mesa.id}/items`, { productoId: 'prod-kilo-buffet', pesoGramos: 700 })).body
    vi.setSystemTime(MANANA)
    expect((await p.pedir(comedor, 'POST', `/mesas/${mesa.id}/items/${cuenta.items[0].id}/quitar`)).status).toBe(200)
    expect((await p.pedir(comedor, 'POST', `/mesas/${mesa.id}/liberar`)).status).toBe(200)
    expect((await p.pedir(comedor, 'POST', '/caja/cerrar', { contado: 0 })).status).toBe(200)
  })
})

describe('sesión vencida y venta en curso (ronda 4, hallazgo 2)', () => {
  it('la entrada dice lo mismo que la API cuando la sesión venció', async () => {
    const p = await nuevaPrueba()
    const cajero = await p.entrar('cajero')
    await p.pedir(cajero, 'POST', '/auth/logout')
    const r = await p.pedir(cajero, 'GET', '/caja')
    expect(r.status).toBe(401)
    expect(r.body.error.mensaje).toBe(MENSAJE_SESION_VENCIDA)
  })

  it('el borrador se guarda por usuario y caja, y se descarta vacío o roto', () => {
    const datos = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => datos.get(k) ?? null,
      setItem: (k: string, v: string) => void datos.set(k, v),
      removeItem: (k: string) => void datos.delete(k),
    })
    const frente = claveBorradorVenta('u1', 'frente')
    expect(frente).not.toBe(claveBorradorVenta('u1', 'comedor'))
    expect(frente).not.toBe(claveBorradorVenta('u2', 'frente'))
    const b = {
      carrito: [['prod-chiperia-01', 2]] as [string, number][], platos: [{ clave: 3, productoId: 'prod-kilo-asados', nombre: 'Buffet Asados', gramos: 452, monto: 49_720 }],
      descuento: 1000, motivoDescuento: 'Cliente de siempre', cliente: { nombre: 'Ana', ruc: '123', direccion: '' }, conCliente: true,
    }
    guardarBorradorVenta(frente, b)
    expect(leerBorradorVenta(frente)).toEqual(b)
    expect(leerBorradorVenta(claveBorradorVenta('u1', 'comedor'))).toBeNull()
    guardarBorradorVenta(frente, null)
    expect(leerBorradorVenta(frente)).toBeNull()
    datos.set(frente, '{roto')
    expect(leerBorradorVenta(frente)).toBeNull()
    datos.set(frente, JSON.stringify({ carrito: [['x', -1], ['y', 'dos']], platos: [] }))
    expect(leerBorradorVenta(frente)).toBeNull()
    // Un plato guardado con la forma vieja (con tara: bruto y neto, sin el tipo) no se recupera.
    datos.set(frente, JSON.stringify({ carrito: [], platos: [{ clave: 1, bruto: 700, neto: 450, monto: 22_500 }] }))
    expect(leerBorradorVenta(frente)).toBeNull()
  })
})
