import { expect, it, vi } from 'vitest'
import { CRON_COPIA, CRON_RESUMENES, tareasProgramadas } from '../src/server/programado'
import { diaPY, sumarDias } from '../src/shared/hora'
import type {
  AreaLimpieza, Caja, Compra, Copia, Exportacion, GastoFijo, GastoFijoMes, Lectura, Limpieza, Produccion, Producto,
  Reporte, ReporteCompras, ReporteDetallado, ResumenCorreo, ResumenIE, Venta,
} from '../src/shared/tipos'
import { JPEG_1PX, nuevaPrueba, ok } from './ayuda'

it('vende con saldo cero y negativo en ambas cajas; alerta cero nunca pide comprar', async () => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-21T15:00:00Z') })
  const { entrar, pedir } = await nuevaPrueba()
  const productoId = 'prod-chiperia-01'
  const admin = await entrar('admin')
  ok(await pedir(admin, 'PATCH', `/productos/${productoId}`, { precioVenta: 3000, precioComedor: 4000, cantidadAlerta: 0 }))
  for (const usuario of ['cajero', 'comedor']) {
    const token = await entrar(usuario)
    ok(await pedir(token, 'POST', '/caja/abrir', { fondoInicial: 0 }))
    const saldo = async () => ok(await pedir<{ id: string; stock: number }[]>(token, 'GET', '/ventas/productos')).find(p => p.id === productoId)?.stock
    expect(await saldo()).toBe(0)
    for (const esperado of [-1, -2]) {
      ok(await pedir(token, 'POST', '/ventas', { medio: 'efectivo', items: [{ productoId, cantidad: 1 }] }))
      expect(await saldo()).toBe(esperado)
    }
  }
  vi.setSystemTime(new Date('2026-12-22T15:00:00Z'))
  const compras = async () => ok(await pedir<Reporte>(admin, 'GET', '/reportes?desde=2026-12-21&hasta=2026-12-21')).productosAComprar
  expect(await compras()).toEqual([])
  const diario = ok(await pedir<ResumenCorreo>(admin, 'POST', '/reportes/enviar', { periodo: 'diario' }))
  expect(diario.html).not.toContain('Comprar los siguientes productos')
  ok(await pedir(admin, 'PATCH', `/productos/${productoId}`, { cantidadAlerta: 1 }))
  expect(await compras()).toMatchObject([{ productoId, saldo: -4, cantidadAlerta: 1 }])
  vi.useRealTimers()
})

it('el resumen diario y su reporte suman todos los depósitos al cierre, no al enviar', async () => {
  const { entrar, pedir, sql } = await nuevaPrueba()
  const admin = await entrar('admin')
  const supervisor = await entrar('supervisor')
  const hoy = diaPY()
  const ayer = sumarDias(hoy, -1)
  const productoId = 'prod-cocina-10'
  await sql('UPDATE productos SET cantidad_alerta = 6 WHERE id = ?', productoId)
  const entrada = (dia: string, deposito: string, cantidad: number) => sql(
    `INSERT INTO movimientos (id, sector, producto_id, deposito_id, tipo, cantidad, usuario_id, fecha, dia)
     SELECT ?, 'cocina', ?, ?, 'ajuste', ?, id, ?, ? FROM usuarios LIMIT 1`,
    `${dia}-${deposito}`, productoId, deposito, cantidad, `${dia}T12:00:00Z`, dia,
  )
  await entrada(sumarDias(ayer, -1), 'frio', 2)
  await entrada(ayer, 'venta', 3)
  await entrada(hoy, 'frio', 10)
  const ruta = `/reportes?desde=${ayer}&hasta=${ayer}`
  const reporte = async () => ok(await pedir<Reporte>(admin, 'GET', ruta))
  const diario = async () => ok(await pedir<ResumenCorreo>(admin, 'POST', '/reportes/enviar', { periodo: 'diario' })).html
  const r = await reporte()
  expect(r.stock.find((p) => p.productoId === productoId)?.total).toBe(15)
  expect(r.productosAComprar).toMatchObject([{ productoId, saldo: 5, cantidadAlerta: 6 }])
  expect(await diario()).toContain('Comprar los siguientes productos')
  expect(ok(await pedir<Reporte>(supervisor, 'GET', ruta))).not.toHaveProperty('productosAComprar')
  expect((await pedir(supervisor, 'POST', '/reportes/enviar', { periodo: 'diario' })).status).toBe(403)
  await entrada(ayer, 'sucursales', 1)
  expect((await reporte()).productosAComprar).toEqual([])
  expect(await diario()).not.toContain('Comprar los siguientes productos')
})

it('incluye saldo cero sin movimientos y omite umbral cero, inactivos y productos sin control de stock', async () => {
  const { entrar, pedir, sql } = await nuevaPrueba()
  const admin = await entrar('admin')
  const ayer = sumarDias(diaPY(), -1)
  const productoId = 'prod-cocina-10'
  const ruta = `/reportes?desde=${ayer}`
  const lista = async () => ok(await pedir<Reporte>(admin, 'GET', ruta)).productosAComprar
  expect(await lista()).toEqual([])
  await sql('UPDATE productos SET cantidad_alerta = 1.5 WHERE id = ?', productoId)
  expect(await lista()).toMatchObject([{ productoId, saldo: 0, cantidadAlerta: 1.5 }])
  expect(ok(await pedir<Reporte>(admin, 'GET', `${ruta}&sector=chiperia`)).productosAComprar).toEqual([])
  expect(ok(await pedir<Reporte>(admin, 'GET', '/reportes'))).not.toHaveProperty('productosAComprar')
  await sql('UPDATE productos SET activo = 0 WHERE id = ?', productoId)
  expect(await lista()).toEqual([])
  await sql('UPDATE productos SET activo = 1, sin_stock = 1 WHERE id = ?', productoId)
  expect(await lista()).toEqual([])
})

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
  const movimientos = ok(await pedir(supervisor, 'GET', '/movimientos?pagina=1'))
  // El historial incluye la entrada y la reversa de los 5 kg duplicados; el reporte de consumo no.
  expect(movimientos.porUnidad).toEqual(expect.arrayContaining([
    expect.objectContaining({ unidad: 'kg', entraron: 10, salieron: 6.5 }), expect.objectContaining({ unidad: 'unidades' }),
  ]))
  expect(movimientos.registros).toContainEqual(expect.objectContaining({ productoId: harina.id, unidad: 'kg' }))
  expect(JSON.stringify(reporte)).not.toMatch(/"(ventas|ie|importe|monto|precio\w*|costo\w*)":/i)
  expect((await pedir(supervisor, 'GET', '/reportes/detallado')).status).toBe(403)
  expect((await pedir(cocina, 'GET', '/reportes')).status).toBe(403)
})

it('sueldos y movimientos manuales no afectan cajas ni los totales de ventas y proveedores', async () => {
  const { entrar, pedir } = await nuevaPrueba()
  const admin = await entrar('admin')
  const cajero = await entrar('cajero')
  const periodo = diaPY().slice(0, 7)
  ok(await pedir(cajero, 'POST', '/caja/abrir', { fondoInicial: 3_000_000 }))
  const sueldo = ok(await pedir<GastoFijo>(admin, 'POST', '/gastos-fijos', {
    nombre: 'Sueldo de Ana', importe: 2_500_000, diaDelMes: 1, esSueldo: true,
  }))
  const rutaPago = `/gastos-fijos/${sueldo.id}/pagar`
  const pago = { periodo, medio: 'efectivo' }
  expect((await pedir(admin, 'POST', rutaPago, { ...pago, desdeCaja: true })).status).toBe(400)
  for (const tipo of ['ingreso', 'egreso']) {
    const mov = { tipo, categoria: 'Otros', concepto: 'Prueba', importe: 10_000, medio: 'efectivo' }
    expect((await pedir(admin, 'POST', '/ie', { ...mov, desdeCaja: true })).status).toBe(400)
    ok(await pedir(admin, 'POST', '/ie', mov))
  }
  const [pagado] = ok(await pedir<GastoFijoMes[]>(admin, 'POST', rutaPago, pago))
  expect(pagado).toMatchObject({ id: sueldo.id, pagado: true, importePagado: 2_500_000 })
  expect((await pedir(admin, 'POST', rutaPago, pago)).status).toBe(409)

  const caja = ok(await pedir<Caja>(admin, 'GET', '/caja'))
  expect(caja.esperadoEfectivo).toBe(3_000_000)
  expect(caja.movimientos).toEqual([])
  const ie = ok(await pedir<ResumenIE>(admin, 'GET', '/ie'))
  expect(ie).toMatchObject({ ingresos: 0, egresos: 0, resultado: 0, porCategoria: [], porMedio: [] })
  expect(ie.movimientos).toHaveLength(3)
  expect(ie.movimientos).toContainEqual(expect.objectContaining({ origen: 'gasto_fijo', importe: 2_500_000, desdeCaja: false }))
  const reporte = ok(await pedir<ReporteDetallado>(admin, 'GET', '/reportes/detallado'))
  expect(reporte.sueldos.pagados).toBe(2_500_000)
  expect(reporte.ie).toMatchObject({ ingresos: 0, egresos: 0, resultado: 0 })

  ok(await pedir(admin, 'POST', `/ie/${pagado.movimientoId}/anular`, { motivo: 'Pago equivocado' }))
  const actual = ok(await pedir<Caja>(admin, 'GET', '/caja'))
  expect(actual.esperadoEfectivo).toBe(3_000_000)
  expect(actual.movimientos).toEqual([])
  const detalle = ok(await pedir<ReporteDetallado>(admin, 'GET', '/reportes/detallado'))
  expect(detalle.sueldos).toMatchObject({ pagados: 0, pendientes: 2_500_000 })
  expect(detalle.ie.egresos).toBe(0)
})

it('ventas, ingresos y caja coinciden después de 2.000 comprobantes', async () => {
  const { entrar, pedir, d1 } = await nuevaPrueba()
  const admin = await entrar('admin')
  const cajero = await entrar('cajero')
  const productoId = 'prod-chiperia-01'
  ok(await pedir(admin, 'PATCH', `/productos/${productoId}`, { precioVenta: 3000 }))
  ok(await pedir(cajero, 'POST', '/caja/abrir', { fondoInicial: 0 }))
  ok(await pedir(cajero, 'POST', '/ventas', { items: [{ productoId, cantidad: 1 }], medio: 'efectivo' }))
  d1.db.run(`WITH RECURSIVE n(i) AS (VALUES(2) UNION ALL SELECT i+1 FROM n WHERE i<2001)
    INSERT INTO ventas (id, numero, caja_id, subtotal, descuento, total, medio, usuario_id, fecha, dia)
    SELECT 'v-'||i, i, caja_id, subtotal, descuento, total, medio, usuario_id, fecha, dia FROM ventas,n WHERE numero=1`)
  d1.db.run(`INSERT INTO venta_pagos (id, venta_id, orden, medio, importe, signo)
    SELECT 'vp-'||numero, id, 0, 'efectivo', total, 1 FROM ventas WHERE numero>1`)
  d1.db.run(`INSERT INTO venta_items (id, venta_id, orden, producto_id, nombre, cantidad, precio_unitario, subtotal, iva)
    SELECT 'vi-'||v.numero, v.id, 0, t.producto_id, t.nombre, t.cantidad, t.precio_unitario, t.subtotal, t.iva
      FROM ventas v CROSS JOIN venta_items t WHERE v.numero>1 AND t.venta_id=(SELECT id FROM ventas WHERE numero=1)`)
  const r = ok(await pedir<ReporteDetallado>(admin, 'GET', '/reportes/detallado'))
  expect(r.ventas).toMatchObject({ cantidad: 2001, total: 6_003_000, porProducto: [{ productoId, cantidad: 2001 }] })
  expect(r.cajas[0].totalVentas).toBe(r.ventas.total)
  expect(r.ie.ingresos).toBe(r.ventas.total)
  expect(ok(await pedir<Venta[]>(admin, 'GET', `/ventas?desde=${diaPY()}`))).toHaveLength(2001)
  expect(ok(await pedir<Venta[]>(cajero, 'GET', '/ventas'))).toHaveLength(5)
})

it('una deuda vieja se incluye en pendientes y vencimientos aunque haya más de 500 compras', async () => {
  const { entrar, pedir, d1 } = await nuevaPrueba()
  const supervisor = await entrar('supervisor')
  const ayer = sumarDias(diaPY(), -1)
  const compra = ok(await pedir<Compra>(supervisor, 'POST', '/compras', {
    diaCompra: ayer, vencimiento: ayer, items: [{ detalle: 'Flete', precioUnitario: 1000 }],
  }))
  d1.db.run(`WITH RECURSIVE n(i) AS (VALUES(2) UNION ALL SELECT i+1 FROM n WHERE i<501)
    INSERT INTO compras (id, proveedor_id, sector, comprobante, dia_compra, total, nota, usuario_id, fecha, dia)
    SELECT 'c-'||i, proveedor_id, sector, 'QA-'||i, dia, total, nota, usuario_id, fecha, dia FROM compras,n WHERE id=?`, [compra.id])
  const r = ok(await pedir<ReporteCompras>(supervisor, 'GET', `/reportes/compras?desde=${ayer}`))
  expect(r).toMatchObject({ cantidadCompras: 501, totalComprado: 501_000, pendientePeriodo: 501_000,
    deudaTotal: 501_000, deudaVencida: 1000, porVencer: [{ id: compra.id }] })
  expect(ok(await pedir<Compra[]>(supervisor, 'GET', '/compras?estado=pendiente,parcial'))).toHaveLength(501)
  const avisos = ok(await pedir(supervisor, 'GET', '/alertas'))
  expect(avisos).toContainEqual(expect.objectContaining({ tipo: 'compra_vencida', enlace: `/compras?ver=pendientes&compra=${compra.id}` }))
})

it('el sueldo se informa desde su alta y no aparece pagado antes de su fecha', async () => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-15T15:00:00Z') })
  const { entrar, pedir } = await nuevaPrueba()
  const admin = await entrar('admin')
  const sueldo = ok(await pedir<GastoFijo>(admin, 'POST', '/gastos-fijos', {
    nombre: 'Sueldo nuevo', importe: 150_000, diaDelMes: 15, esSueldo: true,
  }))
  vi.setSystemTime(new Date('2026-12-21T15:00:00Z'))
  ok(await pedir(admin, 'POST', `/gastos-fijos/${sueldo.id}/pagar`, { periodo: '2026-12' }))
  const corte = async (dia: string) => ok(await pedir<ReporteDetallado>(admin, 'GET', `/reportes/detallado?desde=${dia}&hasta=${dia}`)).sueldos
  expect(await corte('2026-11-30')).toMatchObject({ pendientes: 0, pagados: 0 })
  expect(await corte('2026-12-14')).toMatchObject({ pendientes: 0, pagados: 0 })
  expect(await corte('2026-12-20')).toMatchObject({ pendientes: 150_000, pagados: 0 })
  expect(await corte('2026-12-21')).toMatchObject({ pendientes: 0, pagados: 150_000 })
  expect(await corte('2026-12-22')).toMatchObject({ pendientes: 0, pagados: 0 })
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
  const [guardada] = ok(await pedir<Copia[]>(admin, 'GET', '/copias'))
  const respaldo = ok(await pedir<Exportacion>(admin, 'GET', `/copias/${encodeURIComponent(guardada.clave)}`))
  expect(respaldo.tablas.lecturas).toContainEqual(expect.objectContaining({ id: lectura.id }))
  expect(respaldo.tablas.limpiezas).toContainEqual(expect.objectContaining({ id: limpieza.id }))
  expect(respaldo.tablas.archivos.every((f) => !Object.hasOwn(f, 'datos'))).toBe(true)
  expect(JSON.stringify(respaldo)).not.toContain(JPEG_1PX.split(',')[1])
  expect(ok(await pedir(admin, 'GET', `/lecturas/${lectura.id}/foto`)).dataUrl).toBe(JPEG_1PX)
  expect(ok(await pedir(admin, 'GET', `/limpiezas/${limpieza.id}/foto`)).dataUrl).toBe(JPEG_1PX)
})
