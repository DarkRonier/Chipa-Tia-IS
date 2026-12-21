import { expect, it, vi } from 'vitest'
import { CRON_COPIA, CRON_RESUMENES, tareasProgramadas } from '../src/server/programado'
import { diaPY } from '../src/shared/hora'
import type {
  AreaLimpieza, Caja, Compra, GastoFijo, GastoFijoMes, Lectura, Limpieza, Produccion, Producto,
  Reporte, ReporteDetallado, ResumenIE, Venta,
} from '../src/shared/tipos'
import { JPEG_1PX, nuevaPrueba, ok } from './ayuda'

it('supervisión ve cantidades netas sin montos ni salidas por reversas en el reporte operativo', async () => {
  const { entrar, pedir } = await nuevaPrueba()
  const admin = await entrar('admin')
  const supervisor = await entrar('supervisor')
  const cocina = await entrar('cocina')
  const cajero = await entrar('cajero')
  const productoId = 'prod-cocina-10'
  ok(await pedir(admin, 'PATCH', `/productos/${productoId}`, { precioVenta: 3000 }))
  const harina = ok(await pedir<Producto>(admin, 'POST', '/productos', {
    sector: 'cocina', nombre: 'Harina de prueba', unidad: 'kg', tipo: 'materia_prima',
  }))
  const items = [{ productoId: harina.id, cantidad: 5, precioUnitario: 8000 }]
  ok(await pedir(supervisor, 'POST', '/compras', { items }))
  const duplicada = ok(await pedir<Compra>(supervisor, 'POST', '/compras', { items }))
  ok(await pedir(supervisor, 'POST', `/compras/${duplicada.id}/anular`, { motivo: 'Duplicada' }))
  const produccion = ok(await pedir<Produccion>(cocina, 'POST', '/producciones', {
    turno: 'dia', items: [{ productoId, cocinado: 10, guardado: 5 }],
    materiaPrima: [{ productoId: harina.id, cantidad: 1.5 }],
  }))
  ok(await pedir(cocina, 'PATCH', `/producciones/${produccion.id}`, {
    items: [{ productoId, cocinado: 7, guardado: 8 }],
  }))
  ok(await pedir(cajero, 'POST', '/caja/abrir', { fondoInicial: 0 }))
  const vender = (cantidad: number) => pedir<Venta>(cajero, 'POST', '/ventas', {
    items: [{ productoId, cantidad }], medio: 'efectivo',
  })
  ok(await vender(3))
  const anulada = ok(await vender(2))
  ok(await pedir(admin, 'POST', `/ventas/${anulada.id}/anular`, { motivo: 'Error' }))

  const reporte = ok(await pedir<Reporte>(supervisor, 'GET', '/reportes'))
  expect(reporte.produccion).toMatchObject([{ productoId, cocinado: 7, guardado: 8 }])
  expect(reporte.salidas).toMatchObject([
    { tipo: 'venta', cantidad: 3, unidad: 'unidades', materiaPrima: false },
    { tipo: 'produccion', cantidad: 1.5, unidad: 'kg', materiaPrima: true },
  ])
  expect(reporte.stock.find((s) => s.productoId === harina.id)).toMatchObject({ total: 3.5, unidad: 'kg' })
  expect(JSON.stringify(reporte)).not.toMatch(/"(ventas|ie|importe|monto|precio\w*|costo\w*)":/i)
  expect((await pedir(supervisor, 'GET', '/reportes/detallado')).status).toBe(403)
  expect((await pedir(cocina, 'GET', '/reportes')).status).toBe(403)
})

it('anular un sueldo pagado desde caja repone el efectivo y deja el mes pendiente en Finanzas', async () => {
  const { entrar, pedir } = await nuevaPrueba()
  const admin = await entrar('admin')
  const cajero = await entrar('cajero')
  const periodo = diaPY().slice(0, 7)
  ok(await pedir(cajero, 'POST', '/caja/abrir', { fondoInicial: 3_000_000 }))
  const sueldo = ok(await pedir<GastoFijo>(admin, 'POST', '/gastos-fijos', {
    nombre: 'Sueldo de Ana', importe: 2_500_000, diaDelMes: 1, esSueldo: true,
  }))
  const rutaPago = `/gastos-fijos/${sueldo.id}/pagar`
  const pago = { periodo, medio: 'efectivo', desdeCaja: true }
  const [pagado] = ok(await pedir<GastoFijoMes[]>(admin, 'POST', rutaPago, pago))
  expect(pagado).toMatchObject({ id: sueldo.id, pagado: true, importePagado: 2_500_000 })
  expect((await pedir(admin, 'POST', rutaPago, pago)).status).toBe(409)

  const caja = ok(await pedir<Caja>(admin, 'GET', '/caja'))
  expect(caja.esperadoEfectivo).toBe(500_000)
  expect(caja.movimientos).toMatchObject([{ tipo: 'retiro', origen: 'ie', importe: 2_500_000 }])
  const ie = ok(await pedir<ResumenIE>(admin, 'GET', '/ie'))
  expect(ie.egresos).toBe(2_500_000)
  expect(ie.porCategoria).toMatchObject([{ tipo: 'egreso', categoria: 'Sueldos', importe: 2_500_000 }])

  ok(await pedir(admin, 'POST', `/ie/${pagado.movimientoId}/anular`, { motivo: 'Pago equivocado' }))
  const actual = ok(await pedir<Caja>(admin, 'GET', '/caja'))
  expect(actual.esperadoEfectivo).toBe(3_000_000)
  expect(actual.movimientos).toMatchObject([{ anulado: true }])
  const detalle = ok(await pedir<ReporteDetallado>(admin, 'GET', '/reportes/detallado'))
  expect(detalle.sueldos).toMatchObject({ pagados: 0, pendientes: 2_500_000 })
  expect(detalle.ie.egresos).toBe(0)
})

it('cada cron de un lunes día 1 usa menos de 50 consultas y conserva las fotos antiguas', async () => {
  const correo = vi.fn(async () => Response.json({ id: 'correo-de-prueba' }))
  vi.stubGlobal('fetch', correo)
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2025-09-01T12:00:00Z'))
  const { entrar, pedir, sql, d1, env } = await nuevaPrueba({
    RESEND_API_KEY: 'prueba', CORREO_REMITENTE: 'Reportes <reportes@example.org>',
  })
  const cocina = await entrar('cocina')
  const lectura = ok(await pedir<Lectura>(cocina, 'POST', '/lecturas', {
    maquinaId: 'maq-cocina-1', momento: 'inicio', estado: 'funciona', temperatura: 3, foto: JPEG_1PX,
  }))
  const areas = ok(await pedir<AreaLimpieza[]>(cocina, 'GET', '/areas'))
  const buffet = areas.find((a) => a.id === 'buffet')!
  const limpieza = ok(await pedir<Limpieza>(cocina, 'POST', '/limpiezas', {
    areaId: buffet.id, foto: JPEG_1PX, marcas: buffet.tareas.map((t) => ({ tareaId: t.id, marca: 'X' })),
  }))
  await sql("INSERT INTO configuracion (clave, valor) VALUES ('correoReportes', 'admin@example.org')")

  const lunesPrimero = new Date('2026-06-01T09:00:00Z')
  vi.setSystemTime(lunesPrimero)
  // El adaptador prepara en SQLite cada sentencia al ejecutarla, incluidas las de batch.
  const consultas = vi.spyOn(d1.db, 'prepare')
  const resumenes = await tareasProgramadas(env, lunesPrimero, CRON_RESUMENES)
  expect(resumenes.errores).toEqual([])
  expect(correo).toHaveBeenCalledTimes(3)
  expect(consultas.mock.calls.length).toBeGreaterThan(0)
  expect(consultas.mock.calls.length).toBeLessThan(50)

  consultas.mockClear()
  const copia = await tareasProgramadas(env, lunesPrimero, CRON_COPIA)
  expect(copia.errores).toEqual([])
  expect(consultas.mock.calls.length).toBeGreaterThan(0)
  expect(consultas.mock.calls.length).toBeLessThan(50)
  expect(await sql('SELECT origen FROM copias')).toEqual([{ origen: 'automatica' }])

  const admin = await entrar('admin')
  expect(ok(await pedir(admin, 'GET', `/lecturas/${lectura.id}/foto`)).dataUrl).toBe(JPEG_1PX)
  expect(ok(await pedir(admin, 'GET', `/limpiezas/${limpieza.id}/foto`)).dataUrl).toBe(JPEG_1PX)
})
