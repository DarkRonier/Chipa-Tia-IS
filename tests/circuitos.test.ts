// M15 «Integración y pruebas»: los circuitos completos por la API, con cada rol en su sesión. Compra–pago (sector compra,
// supervisor paga en partes, una sale de la caja), venta–cobro–factura–anulación–arqueo–cierre en la caja del frente, la
// mesa del comedor con su caja aparte, y pedidos repetidos. En cada paso se controla que el mismo hecho dé el mismo número
// en Stock, Caja, Compras, Proveedores, Finanzas (I/E) y el reporte detallado, sin cargarlo dos veces.
import { describe, expect, it } from 'vitest'
import { diaPY } from '../src/shared/hora'
import { PRODUCTOS_KILO, type Mesa, type ResultadoPagoMesa } from '../src/shared/mesas'
import type {
  Caja, Categoria, Compra, CuentaProveedor, Producto, Proveedor, ReporteCompras, ReporteDetallado, ResumenIE, StockFila, Venta,
} from '../src/shared/tipos'
import { nuevaPrueba, type Prueba } from './ayuda'

const CHIPA = 'prod-chiperia-01'
const LOTE_CHIPA = 'CH-261201-1'
const hoy = () => diaPY()

/** Stock de un producto en un depósito (venta = Venta frente, comedor = Venta comedor, materia_prima). */
const stock = async (p: Prueba, admin: string, producto: string, deposito: string) =>
  (await p.pedir<StockFila[]>(admin, 'GET', '/stock?todos=1')).body.find((f) => f.productoId === producto)?.porDeposito[deposito] ?? 0

/** Todo lo que hay de un producto, en cualquier depósito. */
const stockTotal = async (p: Prueba, admin: string, producto: string) =>
  Object.values((await p.pedir<StockFila[]>(admin, 'GET', '/stock?todos=1')).body.find((f) => f.productoId === producto)?.porDeposito ?? {})
    .reduce((s, n) => s + n, 0)

const contar = async (p: Prueba, consulta: string, ...params: (string | number)[]) => (await p.sql<{ n: number }>(consulta, ...params))[0].n

const ok = <T>(r: { status: number; body: T }) => {
  expect(r.status, JSON.stringify(r.body)).toBe(200)
  return r.body
}

/**
 * Queso Paraguay (materia prima de Cocina, en kg, categoría Lácteos) y gaseosa (venta directa, Bebidas, Gs. 7.000), las dos
 * categorías habilitadas para Cocina. Un proveedor cargado por el supervisor.
 */
async function catalogo() {
  const p = await nuevaPrueba()
  const admin = await p.entrar('admin')
  const bebidas = (await p.pedir<Categoria[]>(admin, 'GET', '/categorias')).body.find((k) => k.nombre === 'Bebidas')!
  ok(await p.pedir(admin, 'PATCH', `/categorias/${bebidas.id}`, { sectores: ['cocina'] }))
  const lacteos = ok(await p.pedir<Categoria>(admin, 'POST', '/categorias', { nombre: 'Lácteos', sectores: ['cocina'] }))
  const queso = ok(await p.pedir<Producto>(admin, 'POST', '/productos', {
    sector: 'cocina', nombre: 'Queso Paraguay', unidad: 'kg', tipo: 'materia_prima', categoriaId: lacteos.id,
  }))
  const gaseosa = ok(await p.pedir<Producto>(admin, 'POST', '/productos', {
    sector: 'cocina', nombre: 'Gaseosa 500 ml', tipo: 'reventa', categoriaId: bebidas.id, precioVenta: 7000, precioComedor: 7000,
  }))
  const sup = await p.entrar('supervisor')
  const proveedor = ok(await p.pedir<Proveedor>(sup, 'POST', '/proveedores', { nombre: 'Lácteos del Sur' }))
  return { p, admin, sup, queso, gaseosa, proveedor }
}

describe('circuito compra–pago', () => {
  it('el sector compra (kilos con decimales y venta directa), el supervisor paga en dos partes y todo coincide; anular un pago revierte una sola vez', async () => {
    const { p, admin, sup, queso, gaseosa, proveedor } = await catalogo()
    const cocina = await p.entrar('cocina')
    const cajero = await p.entrar('cajero')
    ok(await p.pedir(cajero, 'POST', '/caja/abrir', { fondoInicial: 100_000 }))

    // 1) Cocina carga la compra: 10,5 kg de queso a 30.000 y 24 gaseosas a 5.000 = 435.000, pendiente.
    const compra = ok(await p.pedir<Compra>(cocina, 'POST', '/compras', {
      proveedorId: proveedor.id, comprobante: '001-001-0000777',
      items: [{ productoId: queso.id, cantidad: 10.5, precioUnitario: 30_000 }, { productoId: gaseosa.id, cantidad: 24, precioUnitario: 5000 }],
    }))
    expect(compra).toMatchObject({ sector: 'cocina', total: 435_000 })
    expect(compra).not.toHaveProperty('estado')
    expect(ok(await p.pedir<Compra>(sup, 'GET', `/compras/${compra.id}`))).toMatchObject({ pagado: 0, saldo: 435_000, estado: 'pendiente' })

    // El stock sube una sola vez y en el lugar correcto: el queso como materia prima, la gaseosa en Venta frente.
    expect(await stock(p, admin, queso.id, 'materia_prima')).toBe(10.5)
    expect(await stockTotal(p, admin, queso.id)).toBe(10.5)
    expect(await stock(p, admin, gaseosa.id, 'venta')).toBe(24)
    expect(await stockTotal(p, admin, gaseosa.id)).toBe(24)
    expect(await contar(p, 'SELECT COUNT(*) AS n FROM movimientos WHERE compra_id = ?', compra.id)).toBe(2)

    // El proveedor debe la compra entera; Finanzas todavía no tiene egresos.
    const saldoProveedor = async () => (await p.pedir<Proveedor[]>(sup, 'GET', '/proveedores')).body.find((x) => x.id === proveedor.id)!.saldo
    const egresosProveedores = async () => (await p.pedir<ResumenIE>(sup, 'GET', `/ie?desde=${hoy()}&hasta=${hoy()}`)).body
    expect(await saldoProveedor()).toBe(435_000)
    expect((await egresosProveedores()).egresos).toBe(0)

    // 2) Primer pago: 35.000 en efectivo que salen de la caja abierta (un retiro automático, no una segunda carga).
    const pago1 = ok(await p.pedir<Compra>(sup, 'POST', `/compras/${compra.id}/pagos`, { importe: 35_000, medio: 'efectivo', desdeCaja: true }))
    expect(pago1).toMatchObject({ pagado: 35_000, saldo: 400_000, estado: 'parcial' })
    let caja = ok(await p.pedir<Caja>(admin, 'GET', '/caja'))
    expect(caja.esperadoEfectivo).toBe(65_000)
    expect(caja.movimientos!.filter((m) => !m.anulado)).toEqual([
      expect.objectContaining({ tipo: 'retiro', medio: 'efectivo', importe: 35_000, origen: 'proveedor', concepto: 'Pago a Lácteos del Sur' }),
    ])
    // Desde la caja no se anula: viene de Compras.
    expect((await p.pedir(admin, 'POST', `/caja/movimientos/${caja.movimientos![0].id}/anular`, { motivo: 'x' })).status).toBe(409)

    // Segundo pago: 150.000 por transferencia (no toca la caja aunque se marque «sale de la caja»).
    const pago2 = ok(await p.pedir<Compra>(sup, 'POST', `/compras/${compra.id}/pagos`, { importe: 150_000, medio: 'transferencia', desdeCaja: true }))
    expect(pago2).toMatchObject({ pagado: 185_000, saldo: 250_000, estado: 'parcial' })
    expect(ok(await p.pedir<Caja>(admin, 'GET', '/caja')).esperadoEfectivo).toBe(65_000)

    // Los mismos 185.000 en el saldo del proveedor, su cuenta, Finanzas (egresos a proveedores) y el reporte de compras.
    expect(await saldoProveedor()).toBe(250_000)
    const cuenta = ok(await p.pedir<CuentaProveedor>(sup, 'GET', `/proveedores/${proveedor.id}/cuenta`))
    expect(cuenta.movimientos.map((m) => [m.tipo, m.saldo])).toEqual([['compra', 435_000], ['pago', 400_000], ['pago', 250_000]])
    let ie = await egresosProveedores()
    expect(ie).toMatchObject({ soloProveedores: true, ingresos: 0, egresos: 185_000 })
    expect(ie.porMedio).toEqual(expect.arrayContaining([
      { medio: 'efectivo', ingresos: 0, egresos: 35_000 }, { medio: 'transferencia', ingresos: 0, egresos: 150_000 },
    ]))
    const rep = ok(await p.pedir<ReporteCompras>(sup, 'GET', `/reportes/compras?desde=${hoy()}&hasta=${hoy()}`))
    expect(rep).toMatchObject({ cantidadCompras: 1, totalComprado: 435_000, totalPagado: 185_000, deudaTotal: 250_000 })
    // Pagar no mueve el stock.
    expect(await contar(p, 'SELECT COUNT(*) AS n FROM movimientos')).toBe(2)

    // 3) Se anula el pago en efectivo: vuelve a ser deuda, sale de Finanzas y el retiro de la caja queda anulado. Una vez.
    const idPago1 = pago2.pagos!.find((g) => g.medio === 'efectivo')!.id
    const anulado = ok(await p.pedir<Compra>(sup, 'POST', `/pagos-proveedor/${idPago1}/anular`, { motivo: 'Se pagó con otra plata' }))
    expect(anulado).toMatchObject({ pagado: 150_000, saldo: 285_000, estado: 'parcial' })
    expect((await p.pedir(sup, 'POST', `/pagos-proveedor/${idPago1}/anular`, { motivo: 'otra vez' })).status).toBe(409)
    caja = ok(await p.pedir<Caja>(admin, 'GET', '/caja'))
    expect(caja.esperadoEfectivo).toBe(100_000)
    expect(caja.movimientos!.map((m) => m.anulado)).toEqual([true])
    expect(await saldoProveedor()).toBe(285_000)
    ie = await egresosProveedores()
    expect(ie.egresos).toBe(150_000)
    expect(ie.movimientos).toHaveLength(1)

    // 4) Se termina de pagar: queda pagada, el proveedor en cero y Finanzas con lo pagado de verdad.
    const pagada = ok(await p.pedir<Compra>(sup, 'POST', `/compras/${compra.id}/pagos`, { total: true, medio: 'transferencia' }))
    expect(pagada).toMatchObject({ pagado: 435_000, saldo: 0, estado: 'pagada' })
    expect((await p.pedir(sup, 'POST', `/compras/${compra.id}/pagos`, { importe: 1, medio: 'efectivo' })).status).toBe(409)
    expect(await saldoProveedor()).toBe(0)
    expect((await egresosProveedores()).egresos).toBe(435_000)
    // El admin ve lo mismo en el reporte detallado.
    const det = ok(await p.pedir<ReporteDetallado>(admin, 'GET', `/reportes/detallado?desde=${hoy()}&hasta=${hoy()}`))
    expect(det.compras).toEqual({ total: 435_000, pagado: 435_000, deudaTotal: 0 })
    expect(det.ie.egresos).toBe(435_000)
    // El stock sigue igual: comprar y pagar son dos pasos de un mismo hecho, el stock entró una vez.
    expect(await stockTotal(p, admin, queso.id)).toBe(10.5)
    expect(await stockTotal(p, admin, gaseosa.id)).toBe(24)
  })

  it('con la caja cerrada, el pago «desde la caja» en efectivo no se guarda a medias', async () => {
    const { p, sup, gaseosa, proveedor } = await catalogo()
    const compra = ok(await p.pedir<Compra>(sup, 'POST', '/compras', { proveedorId: proveedor.id, items: [{ productoId: gaseosa.id, cantidad: 2, precioUnitario: 5000 }] }))
    const r = await p.pedir(sup, 'POST', `/compras/${compra.id}/pagos`, { importe: 5000, medio: 'efectivo', desdeCaja: true })
    expect(r.status).toBe(409)
    expect(await contar(p, 'SELECT COUNT(*) AS n FROM pagos_proveedor')).toBe(0)
    expect(await contar(p, 'SELECT COUNT(*) AS n FROM caja_movimientos')).toBe(0)
  })
})

/** Chipa a Gs. 3.000 con 50 en Venta frente, gaseosa con 20 en Venta frente y la caja del frente abierta con 200.000. */
async function frente() {
  const c = await catalogo()
  const { p, admin, gaseosa } = c
  ok(await p.pedir(admin, 'PATCH', `/productos/${CHIPA}`, { precioVenta: 3000 }))
  ok(await p.pedir(admin, 'POST', '/ajustes', { sector: 'chiperia', tipo: 'stock_inicial', productoId: CHIPA, lote: LOTE_CHIPA, cantidad: 50, motivo: 'Inicial', depositoId: 'venta' }))
  ok(await p.pedir(admin, 'POST', '/ajustes', { sector: 'cocina', tipo: 'stock_inicial', productoId: gaseosa.id, cantidad: 20, motivo: 'Inicial', depositoId: 'venta' }))
  const cajero = await p.entrar('cajero')
  ok(await p.pedir(cajero, 'POST', '/caja/abrir', { fondoInicial: 200_000 }))
  return { ...c, cajero }
}

describe('circuito venta–cobro–factura–cierre de caja', () => {
  it('fondo, ventas con descuento y cobro partido, factura única, anulación, arqueo y cierre: caja, Finanzas, reporte y stock coinciden', async () => {
    const { p, admin, cajero, gaseosa } = await frente()

    // Venta 1: 10 chipas + 2 gaseosas = 44.000 − 4.000 de descuento = 40.000; 20.000 en efectivo (paga con 50.000) y 20.000 con tarjeta.
    const v1 = ok(await p.pedir<Venta>(cajero, 'POST', '/ventas', {
      items: [{ productoId: CHIPA, cantidad: 10 }, { productoId: gaseosa.id, cantidad: 2 }],
      descuento: 4000, motivoDescuento: 'Cliente de siempre', recibido: 50_000,
      pagos: [{ medio: 'efectivo', importe: 20_000 }, { medio: 'tarjeta', importe: 20_000 }],
    }))
    expect(v1).toMatchObject({ subtotal: 44_000, descuento: 4000, motivoDescuento: 'Cliente de siempre', total: 40_000, vuelto: 30_000 })
    // Venta 2: 5 chipas en efectivo. Venta 3: 3 gaseosas por QR (se va a anular).
    const v2 = ok(await p.pedir<Venta>(cajero, 'POST', '/ventas', { items: [{ productoId: CHIPA, cantidad: 5 }], medio: 'efectivo' }))
    const v3 = ok(await p.pedir<Venta>(cajero, 'POST', '/ventas', { items: [{ productoId: gaseosa.id, cantidad: 3 }], medio: 'qr' }))
    expect(v2.total).toBe(15_000)
    expect(v3.total).toBe(21_000)
    // Cada venta descuenta una vez de Venta frente.
    expect(await stock(p, admin, CHIPA, 'venta')).toBe(35)
    expect(await stock(p, admin, gaseosa.id, 'venta')).toBe(15)

    // Factura de la venta 1: una sola por venta; reimprimir no crea otra ni otro número.
    const f1 = ok(await p.pedir<{ venta: Venta }>(cajero, 'POST', `/ventas/${v1.id}/factura`)).venta.factura!
    expect(f1).toMatchObject({ talonario: 'frente', impresiones: 1 })
    const f1b = ok(await p.pedir<{ venta: Venta }>(cajero, 'POST', `/ventas/${v1.id}/factura`)).venta.factura!
    expect(f1b).toMatchObject({ id: f1.id, numeroCompleto: f1.numeroCompleto, impresiones: 2 })
    // Ver la factura antes de imprimir no registra nada.
    ok(await p.pedir(cajero, 'GET', `/ventas/${v2.id}/factura`))
    expect(await contar(p, 'SELECT COUNT(*) AS n FROM facturas')).toBe(1)
    const f3 = ok(await p.pedir<{ venta: Venta }>(cajero, 'POST', `/ventas/${v3.id}/factura`)).venta.factura!
    expect(f3.numero).toBe(f1.numero + 1)

    // El cajero no anula una venta que no es su última (Mati, 10/12: solo la última, 15 min); el administrador anula
    // cualquiera, con motivo, y el stock vuelve una sola vez.
    expect((await p.pedir(cajero, 'POST', `/ventas/${v2.id}/anular`, { motivo: 'x' })).status).toBe(403)
    expect((await p.pedir(admin, 'POST', `/ventas/${v3.id}/anular`, {})).status).toBe(400)
    const a3 = ok(await p.pedir<Venta>(admin, 'POST', `/ventas/${v3.id}/anular`, { motivo: 'Se cobró dos veces' }))
    expect(a3).toMatchObject({ anulada: true, motivoAnulacion: 'Se cobró dos veces' })
    expect(a3.factura?.anulada).toBe(true)
    expect((await p.pedir(admin, 'POST', `/ventas/${v3.id}/anular`, { motivo: 'otra vez' })).status).toBe(409)
    expect(await stock(p, admin, gaseosa.id, 'venta')).toBe(18)
    expect(await contar(p, 'SELECT COALESCE(SUM(cantidad), 0) AS n FROM movimientos WHERE venta_id = ?', v3.id)).toBe(0)
    expect((await p.pedir(cajero, 'POST', `/ventas/${v3.id}/factura`)).status).toBe(409)

    // Arqueo de administración: esperado = 200.000 + 20.000 + 15.000 = 235.000.
    let caja = ok(await p.pedir<Caja>(admin, 'POST', '/caja/arqueos', { contado: 234_000, nota: 'Falta cambio' }))
    expect(caja.arqueos![0]).toMatchObject({ esperado: 235_000, contado: 234_000, diferencia: -1000, esCierre: false })
    expect(caja).toMatchObject({ cantidadVentas: 2, totalVentas: 55_000, esperadoEfectivo: 235_000 })
    const medio = (c: Caja, m: string) => c.totales.find((t) => t.medio === m)
    expect(medio(caja, 'efectivo')).toMatchObject({ ventas: 35_000, retiros: 0, esperado: 235_000 })
    expect(medio(caja, 'tarjeta')).toMatchObject({ ventas: 20_000 })
    expect(medio(caja, 'qr')).toBeUndefined()

    // Cierre.
    caja = ok(await p.pedir<Caja>(admin, 'POST', '/caja/cerrar', { contado: 235_000 }))
    expect(caja).toMatchObject({ abierta: false, esperadoEfectivo: 235_000, contadoEfectivo: 235_000, diferencia: 0 })
    expect((await p.pedir(admin, 'POST', '/caja/cerrar', { contado: 235_000 })).status).toBe(409)
    // Con la caja cerrada la venta ya no se anula (se contó).
    expect((await p.pedir(admin, 'POST', `/ventas/${v2.id}/anular`, { motivo: 'tarde' })).status).toBe(409)

    // Finanzas: ingresos por ventas del día = lo cobrado no anulado, repartido igual que en la caja.
    const ie = ok(await p.pedir<ResumenIE>(admin, 'GET', `/ie?desde=${hoy()}&hasta=${hoy()}`))
    expect(ie.ingresos).toBe(55_000)
    expect(ie.porCategoria).toEqual([{ tipo: 'ingreso', categoria: 'Ventas', importe: 55_000 }])
    expect(ie.porMedio).toEqual([
      { medio: 'efectivo', ingresos: 35_000, egresos: 0 }, { medio: 'tarjeta', ingresos: 20_000, egresos: 0 },
    ])
    // No se cargó ningún gasto.
    expect(ie.egresos).toBe(0)

    // Reporte detallado: mismos totales, la caja cerrada con su diferencia y la factura vigente.
    const rep = ok(await p.pedir<ReporteDetallado>(admin, 'GET', `/reportes/detallado?desde=${hoy()}&hasta=${hoy()}`))
    expect(rep.ventas).toMatchObject({ cantidad: 2, bruto: 59_000, descuentos: 4000, total: 55_000, anuladas: 1, facturas: 1 })
    expect(rep.ventas.porMedio).toEqual([
      { medio: 'efectivo', cantidad: 2, importe: 35_000 }, { medio: 'tarjeta', cantidad: 1, importe: 20_000 },
    ])
    expect(rep.ventas.porProducto).toEqual([
      expect.objectContaining({ productoId: CHIPA, cantidad: 15 }), expect.objectContaining({ productoId: gaseosa.id, cantidad: 2, importe: 14_000 }),
    ])
    expect(rep.cajas).toHaveLength(1)
    expect(rep.cajas[0]).toMatchObject({ totalVentas: 55_000, esperadoEfectivo: 235_000, diferencia: 0 })
    expect(rep.ie.ingresos).toBe(ie.ingresos)

    // Stock: Venta frente bajó exactamente lo vendido no anulado (15 chipas, 2 gaseosas).
    expect(await stock(p, admin, CHIPA, 'venta')).toBe(50 - 15)
    expect(await stock(p, admin, gaseosa.id, 'venta')).toBe(20 - 2)
    expect(rep.ventas.porProducto.find((x) => x.productoId === CHIPA)!.cantidad).toBe(50 - (await stock(p, admin, CHIPA, 'venta')))
  })
})

describe('caja del comedor junto a la del frente', () => {
  it('mesa con platos pesados y bebida, cada uno paga lo suyo: una venta, una factura, la bebida baja una vez; cada caja cierra por su lado y Finanzas suma las dos', async () => {
    const { p, admin, cajero, gaseosa } = await frente()
    // Buffet general y Buffet Asados a 60.000 el kilo (los precios se cambian en Productos); sin tara en el sistema.
    const [BUFFET, ASADOS] = PRODUCTOS_KILO
    for (const id of [BUFFET, ASADOS]) ok(await p.pedir(admin, 'PATCH', `/productos/${id}`, { precioComedor: 60_000 }))
    ok(await p.pedir(admin, 'POST', '/ajustes', { sector: 'cocina', tipo: 'stock_inicial', productoId: gaseosa.id, cantidad: 10, motivo: 'Inicial', depositoId: 'comedor' }))
    await p.sql("UPDATE usuarios SET rol = 'dev' WHERE id = 'usr-admin'") // lo que antes era el modo super-administrador
    const mesa = ok(await p.pedir<Mesa>(admin, 'POST', '/mesas', { nombre: 'Mesa 1' }))
    const comedor = await p.entrar('comedor')
    ok(await p.pedir(comedor, 'POST', '/caja/abrir', { fondoInicial: 50_000 }))

    // En el frente, una venta de 2 gaseosas en efectivo (sale de Venta frente).
    const vf = ok(await p.pedir<Venta>(cajero, 'POST', '/ventas', { items: [{ productoId: gaseosa.id, cantidad: 2 }], medio: 'efectivo' }))
    expect(vf.total).toBe(14_000)

    // En el comedor: Ana 452 g de buffet (27.120), Beto 600 g de asados (36.000) y una gaseosa (7.000).
    ok(await p.pedir(comedor, 'POST', `/mesas/${mesa.id}/items`, { productoId: BUFFET, pesoGramos: 452, comensal: 'Ana' }))
    ok(await p.pedir(comedor, 'POST', `/mesas/${mesa.id}/items`, { productoId: ASADOS, pesoGramos: 600, comensal: 'Beto' }))
    ok(await p.pedir(comedor, 'POST', `/mesas/${mesa.id}/items`, { productoId: gaseosa.id, cantidad: 1, comensal: 'Beto' }))
    // Cargar a la mesa todavía no vende ni mueve stock.
    expect(await stock(p, admin, gaseosa.id, 'comedor')).toBe(10)
    const pAna = ok(await p.pedir<ResultadoPagoMesa>(comedor, 'POST', `/mesas/${mesa.id}/pagos`, { comensal: 'Ana', medio: 'efectivo' }))
    expect(pAna.venta).toBeNull()
    expect(await contar(p, 'SELECT COUNT(*) AS n FROM ventas')).toBe(1)
    const pBeto = ok(await p.pedir<ResultadoPagoMesa>(comedor, 'POST', `/mesas/${mesa.id}/pagos`, { comensal: 'Beto', medio: 'tarjeta' }))
    const vm = pBeto.venta!
    expect(vm).toMatchObject({ total: 27_120 + 36_000 + 7000, mesa: 'Mesa 1' })
    expect(vm.pagos).toEqual([
      { medio: 'efectivo', importe: 27_120, banco: '', chequeNumero: '' }, { medio: 'tarjeta', importe: 43_000, banco: '', chequeNumero: '' },
    ])
    // Una sola venta en la caja del comedor, con los tres renglones.
    const cajaComedorId = (await p.sql<{ id: string }>("SELECT id FROM cajas WHERE punto = 'comedor'"))[0].id
    expect(await contar(p, 'SELECT COUNT(*) AS n FROM ventas WHERE caja_id = ?', cajaComedorId)).toBe(1)
    expect(vm.items).toHaveLength(3)
    // La gaseosa salió una vez de Venta comedor; Venta frente solo bajó por la venta del frente; el buffet no mueve stock.
    expect(await stock(p, admin, gaseosa.id, 'comedor')).toBe(9)
    expect(await stock(p, admin, gaseosa.id, 'venta')).toBe(18)
    expect(await contar(p, 'SELECT COUNT(*) AS n FROM movimientos WHERE producto_id IN (?, ?)', BUFFET, ASADOS)).toBe(0)
    expect(await contar(p, 'SELECT COUNT(*) AS n FROM movimientos WHERE venta_id = ?', vm.id)).toBe(1)

    // Una factura por mesa, del talonario del comedor; reimprimir no la duplica.
    const f = ok(await p.pedir<{ venta: Venta }>(comedor, 'POST', `/ventas/${vm.id}/factura`)).venta.factura!
    expect(f.talonario).toBe('comedor')
    expect(ok(await p.pedir<{ venta: Venta }>(comedor, 'POST', `/ventas/${vm.id}/factura`)).venta.factura).toMatchObject({ id: f.id, impresiones: 2 })
    expect(await contar(p, 'SELECT COUNT(*) AS n FROM facturas WHERE venta_id = ?', vm.id)).toBe(1)

    // Cada caja ve solo lo suyo.
    const cComedor = ok(await p.pedir<Caja>(admin, 'GET', '/caja?punto=comedor'))
    expect(cComedor).toMatchObject({ cantidadVentas: 1, totalVentas: 70_120, esperadoEfectivo: 50_000 + 27_120 })
    const cFrente = ok(await p.pedir<Caja>(admin, 'GET', '/caja'))
    expect(cFrente).toMatchObject({ cantidadVentas: 1, totalVentas: 14_000, esperadoEfectivo: 214_000 })
    // El cajero del frente no ve las ventas del comedor.
    expect(ok(await p.pedir<Venta[]>(cajero, 'GET', '/ventas')).map((v) => v.id)).toEqual([vf.id])

    // Se cierra el comedor; el frente sigue abierto y vendiendo.
    expect(ok(await p.pedir<Caja>(admin, 'POST', '/caja/cerrar?punto=comedor', { contado: 77_120 }))).toMatchObject({ abierta: false, diferencia: 0 })
    expect(ok(await p.pedir<Caja>(cajero, 'GET', '/caja')).abierta).toBe(true)
    ok(await p.pedir<Venta>(cajero, 'POST', '/ventas', { items: [{ productoId: CHIPA, cantidad: 2 }], medio: 'qr' }))
    expect((await p.pedir(comedor, 'POST', '/ventas', { items: [{ productoId: gaseosa.id, cantidad: 1 }], medio: 'efectivo' })).status).toBe(409)
    expect(ok(await p.pedir<Caja>(admin, 'POST', '/caja/cerrar', { contado: 214_000 }))).toMatchObject({ abierta: false, totalVentas: 20_000, diferencia: 0 })

    // Finanzas suma las dos cajas sin duplicar: 70.120 + 14.000 + 6.000.
    const ie = ok(await p.pedir<ResumenIE>(admin, 'GET', `/ie?desde=${hoy()}&hasta=${hoy()}`))
    expect(ie.ingresos).toBe(70_120 + 14_000 + 6000)
    expect(ie.porMedio).toEqual([
      { medio: 'efectivo', ingresos: 27_120 + 14_000, egresos: 0 },
      { medio: 'tarjeta', ingresos: 43_000, egresos: 0 },
      { medio: 'qr', ingresos: 6000, egresos: 0 },
    ])
    const rep = ok(await p.pedir<ReporteDetallado>(admin, 'GET', `/reportes/detallado?desde=${hoy()}&hasta=${hoy()}`))
    expect(rep.ventas).toMatchObject({ cantidad: 3, total: ie.ingresos, facturas: 1 })
    expect(rep.cajas.map((c) => c.punto).sort()).toEqual(['comedor', 'frente'])
    expect(rep.cajas.reduce((s, c) => s + c.totalVentas, 0)).toBe(ie.ingresos)
  })
})

/**
 * Dos pedidos iguales «a la vez», como un doble clic o un reintento contra D1: los dos leen todo antes de que el primero
 * escriba (el primer batch de cada uno espera al del otro, o a que el otro termine sin escribir). Sin esto, en las
 * pruebas un pedido suele terminar antes de que el otro lea, y el control «¿ya está anulada?» lo frena sin probar nada.
 */
async function aLaVez<T>(p: Prueba, pedido: () => Promise<T>): Promise<T[]> {
  const original = p.d1.batch.bind(p.d1)
  const esperando: (() => void)[] = []
  let frenados = 0
  let abierto = false
  const abrir = () => {
    abierto = true
    esperando.splice(0).forEach((r) => r())
  }
  p.d1.batch = async (sentencias) => {
    if (!abierto && frenados < 2) {
      frenados++
      await new Promise<void>((r) => {
        esperando.push(r)
        if (esperando.length === 2) abrir()
      })
    }
    return original(sentencias)
  }
  try {
    return await Promise.all([1, 2].map(() => pedido().finally(abrir)))
  } finally {
    p.d1.batch = original
  }
}

const estados = (rs: { status: number }[]) => rs.map((r) => r.status).sort()

describe('pedidos repetidos (doble clic, reintento)', () => {
  it('pagar todo dos veces: un solo pago y un solo retiro de la caja; anular el pago dos veces: la deuda y la caja vuelven una vez', async () => {
    const { p, admin, sup, gaseosa, proveedor } = await frente()
    const compra = ok(await p.pedir<Compra>(sup, 'POST', '/compras', { proveedorId: proveedor.id, items: [{ productoId: gaseosa.id, cantidad: 6, precioUnitario: 5000 }] }))
    const pagos = await aLaVez(p, () => p.pedir(sup, 'POST', `/compras/${compra.id}/pagos`, { total: true, medio: 'efectivo', desdeCaja: true }))
    expect(estados(pagos)).toEqual([200, 409])
    expect(await contar(p, 'SELECT COUNT(*) AS n FROM pagos_proveedor WHERE compra_id = ?', compra.id)).toBe(1)
    // El retiro va en el mismo batch que el pago: el rechazado no deja un retiro suelto.
    expect(await contar(p, "SELECT COUNT(*) AS n FROM caja_movimientos WHERE origen = 'proveedor'")).toBe(1)
    expect(ok(await p.pedir<Caja>(admin, 'GET', '/caja')).esperadoEfectivo).toBe(170_000)

    const pago = (await p.sql<{ id: string }>('SELECT id FROM pagos_proveedor WHERE compra_id = ?', compra.id))[0].id
    // Las dos vieron el pago vigente, pero solo una lo cambia: la otra responde 409 y no deja otra línea de auditoría.
    const anulaciones = await aLaVez(p, () => p.pedir<{ error?: { codigo: string } }>(sup, 'POST', `/pagos-proveedor/${pago}/anular`, { motivo: 'Doble clic' }))
    expect(estados(anulaciones)).toEqual([200, 409])
    expect(anulaciones.find((r) => r.status === 409)!.body.error?.codigo).toBe('pago_anulado')
    expect(await contar(p, "SELECT COUNT(*) AS n FROM auditoria WHERE tabla = 'pagos_proveedor' AND registro_id = ? AND accion = 'anular'", pago)).toBe(1)
    expect(ok(await p.pedir<Compra>(sup, 'GET', `/compras/${compra.id}`))).toMatchObject({ pagado: 0, saldo: 30_000, estado: 'pendiente' })
    expect(ok(await p.pedir<Caja>(admin, 'GET', '/caja')).esperadoEfectivo).toBe(200_000)
    expect((await p.pedir<ResumenIE>(sup, 'GET', `/ie?desde=${hoy()}&hasta=${hoy()}`)).body.egresos).toBe(0)
  })

  it('imprimir la factura dos veces a la vez: una sola factura y sin error', async () => {
    const { p, cajero } = await frente()
    const v = ok(await p.pedir<Venta>(cajero, 'POST', '/ventas', { items: [{ productoId: CHIPA, cantidad: 4 }], medio: 'efectivo' }))
    const fs = await aLaVez(p, () => p.pedir<{ venta: Venta }>(cajero, 'POST', `/ventas/${v.id}/factura`))
    expect(fs.map((r) => r.status), JSON.stringify(fs.map((r) => r.body))).toEqual([200, 200])
    expect(fs[0].body.venta.factura!.id).toBe(fs[1].body.venta.factura!.id)
    expect(await contar(p, 'SELECT COUNT(*) AS n FROM facturas WHERE venta_id = ?', v.id)).toBe(1)
  })

  it('anular la misma venta dos veces a la vez: el stock vuelve una sola vez', async () => {
    const { p, admin, cajero, gaseosa } = await frente()
    const v = ok(await p.pedir<Venta>(cajero, 'POST', '/ventas', { items: [{ productoId: CHIPA, cantidad: 4 }, { productoId: gaseosa.id, cantidad: 3 }], medio: 'efectivo' }))
    expect(await stock(p, admin, CHIPA, 'venta')).toBe(46)
    await aLaVez(p, () => p.pedir(admin, 'POST', `/ventas/${v.id}/anular`, { motivo: 'Doble clic' }))
    expect(await stock(p, admin, CHIPA, 'venta')).toBe(50)
    expect(await stock(p, admin, gaseosa.id, 'venta')).toBe(20)
    expect(await contar(p, 'SELECT COALESCE(SUM(cantidad), 0) AS n FROM movimientos WHERE venta_id = ?', v.id)).toBe(0)
    expect(ok(await p.pedir<Caja>(admin, 'GET', '/caja'))).toMatchObject({ cantidadVentas: 0, esperadoEfectivo: 200_000 })
  })

  it('anular la misma compra dos veces a la vez: el stock baja una sola vez', async () => {
    const { p, admin, sup, gaseosa, proveedor } = await frente()
    const compra = ok(await p.pedir<Compra>(sup, 'POST', '/compras', { proveedorId: proveedor.id, items: [{ productoId: gaseosa.id, cantidad: 6, precioUnitario: 5000 }] }))
    expect(await stock(p, admin, gaseosa.id, 'venta')).toBe(26)
    await aLaVez(p, () => p.pedir(sup, 'POST', `/compras/${compra.id}/anular`, { motivo: 'Doble clic' }))
    expect(await stock(p, admin, gaseosa.id, 'venta')).toBe(20)
    expect(await contar(p, 'SELECT COALESCE(SUM(cantidad), 0) AS n FROM movimientos WHERE compra_id = ?', compra.id)).toBe(0)
    expect(ok(await p.pedir<Compra>(sup, 'GET', `/compras/${compra.id}`)).estado).toBe('anulada')
  })

  it('abrir y cerrar la caja dos veces a la vez: una apertura y un cierre', async () => {
    const { p, admin, cajero } = await frente()
    // El vendedor cierra marcando la hora: un solo cierre y una sola línea en el registro.
    const cierres = await aLaVez(p, () => p.pedir(cajero, 'POST', '/caja/cerrar', {}))
    expect(estados(cierres)).toEqual([200, 409])
    expect(await contar(p, "SELECT COUNT(*) AS n FROM auditoria WHERE tabla = 'cajas' AND accion = 'cerrar'")).toBe(1)
    const aperturas = await aLaVez(p, () => p.pedir(cajero, 'POST', '/caja/abrir', { fondoInicial: 0 }))
    expect(estados(aperturas)).toEqual([200, 409])
    expect(await contar(p, "SELECT COUNT(*) AS n FROM cajas WHERE punto = 'frente' AND cerrada_en IS NULL")).toBe(1)
    // Administración cierra contando el efectivo: también una sola vez.
    const contados = await aLaVez(p, () => p.pedir(admin, 'POST', '/caja/cerrar', { contado: 0 }))
    expect(estados(contados)).toEqual([200, 409])
    expect(await contar(p, 'SELECT COUNT(*) AS n FROM arqueos WHERE es_cierre = 1')).toBe(1)
  })

  it('lo que el sistema no puede distinguir: dos ventas o dos compras iguales seguidas son dos (no hay clave de idempotencia)', async () => {
    const { p, admin, sup, cajero, gaseosa, proveedor } = await frente()
    const venta = { items: [{ productoId: CHIPA, cantidad: 1 }], medio: 'efectivo' }
    const vs = await aLaVez(p, () => p.pedir<Venta>(cajero, 'POST', '/ventas', venta))
    expect(vs.map((r) => r.status)).toEqual([200, 200])
    // Quedan con números distintos y cada una descuenta lo suyo: el stock y la caja siguen cuadrando entre sí.
    expect(new Set(vs.map((r) => r.body.numero)).size).toBe(2)
    expect(await stock(p, admin, CHIPA, 'venta')).toBe(48)
    expect(ok(await p.pedir<Caja>(admin, 'GET', '/caja'))).toMatchObject({ cantidadVentas: 2, totalVentas: 6000 })
    const compra = { proveedorId: proveedor.id, items: [{ productoId: gaseosa.id, cantidad: 1, precioUnitario: 5000 }] }
    const cs = await aLaVez(p, () => p.pedir<Compra>(sup, 'POST', '/compras', compra))
    expect(cs.map((r) => r.status)).toEqual([200, 200])
    expect(await stock(p, admin, gaseosa.id, 'venta')).toBe(22)
  })
})
