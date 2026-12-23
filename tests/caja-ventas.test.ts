import { beforeEach, describe, expect, it, vi } from 'vitest'
import { calcularCobroFrente } from '../src/cliente/cobro-frente'
import type { Caja, CajaSinImportes, ConfigFactura, ProductoVenta, ReporteDetallado, Venta } from '../src/shared/tipos'
import { nuevaPrueba } from './ayuda'

const CHIPA = 'prod-chiperia-01'
const unaChipa = { items: [{ productoId: CHIPA, cantidad: 1 }], medio: 'efectivo' }

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-20T14:00:00Z') })
})


async function cajas() {
  const p = await nuevaPrueba()
  const admin = await p.entrar('admin')
  const frente = await p.entrar('cajero')
  await p.pedir(admin, 'PATCH', `/productos/${CHIPA}`, { precioVenta: 3000, precioComedor: 4000 })
  return { ...p, admin, frente }
}

describe('caja, ventas y facturación', () => {
  it('administración puede cerrar en cero cada punto, sin cerrar una apertura distinta de la confirmada', async () => {
    const { pedir, admin, frente } = await cajas()
    for (const punto of ['frente', 'comedor', 'comedor-2']) {
      const ruta = `?punto=${punto}`
      const apertura = await pedir<Caja>(punto === 'frente' ? frente : admin, 'POST', '/caja/abrir' + ruta, { fondoInicial: 0 })
      expect(apertura.status).toBe(200)
      const cierre = { cajaId: apertura.body.id, esperadoEfectivo: 0, contado: 0 }
      expect((await pedir(admin, 'POST', '/caja/cerrar' + ruta, { ...cierre, cajaId: 'otra' })).status).toBe(409)
      expect((await pedir(admin, 'POST', '/caja/cerrar' + ruta, { ...cierre, esperadoEfectivo: 5000 })).status).toBe(409)
      expect((await pedir(admin, 'POST', '/caja/cerrar' + ruta, cierre)).body).toMatchObject({
        id: apertura.body.id, abierta: false, esperadoEfectivo: 0, contadoEfectivo: 0, diferencia: 0,
        arqueos: [{ contado: 0, esCierre: true }],
      })
      expect((await pedir(admin, 'GET', '/caja' + ruta)).body).toBeNull()
    }
  })

  it('al cambiar el día exige cerrar: el vendedor declara efectivo sin ver el esperado ni la diferencia', async () => {
    vi.setSystemTime(new Date('2026-12-20T23:59:00-03:00'))
    const { pedir, admin, frente } = await cajas()
    const abierta = await pedir<CajaSinImportes>(frente, 'POST', '/caja/abrir', { fondoInicial: 50_000 })
    await pedir(frente, 'POST', '/ventas', unaChipa)
    expect((await pedir<Caja>(admin, 'GET', '/caja?punto=frente')).body.esperadoEfectivo).toBe(53_000)

    vi.setSystemTime(new Date('2026-12-21T00:01:00-03:00'))
    const ayer = await pedir<CajaSinImportes>(frente, 'GET', '/caja')
    expect(ayer.body).toMatchObject({ dia: '2026-12-20', deOtroDia: true })
    expect(await pedir(frente, 'POST', '/ventas', unaChipa)).toMatchObject({
      status: 409, body: { error: { codigo: 'caja_de_otro_dia' } },
    })
    expect((await pedir(frente, 'POST', '/caja/cerrar', {})).status).toBe(400)
    expect((await pedir(frente, 'POST', '/caja/cerrar', { contado: 0, cajaId: 'otra' })).status).toBe(409)
    const cierre = await pedir<CajaSinImportes>(frente, 'POST', '/caja/cerrar', { contado: 52_500, entregado: 50_000 })
    expect(cierre.body).toMatchObject({ id: abierta.body.id, abierta: false })
    const privados = ['fondoInicial', 'totalVentas', 'totales', 'esperadoEfectivo', 'contadoEfectivo', 'entregadoEfectivo', 'diferencia', 'movimientos', 'arqueos']
    for (const caja of [abierta, ayer, cierre]) {
      expect(Object.keys(caja.body).filter((campo) => privados.includes(campo))).toEqual([])
    }
    expect((await pedir<Caja>(admin, 'GET', `/cajas/${abierta.body.id}`)).body).toMatchObject({
      esperadoEfectivo: 53_000, contadoEfectivo: 52_500, diferencia: -500, entregadoEfectivo: null,
    })
    const detalle = (await pedir<ReporteDetallado>(admin, 'GET', '/reportes/detallado')).body
    expect(detalle.diferenciasCaja).toBe(-500)
    expect(detalle.cajas[0].totales).toMatchObject([{ medio: 'efectivo', esperado: 53_000 }])
    expect((await pedir<Venta[]>(admin, 'GET', '/ventas')).body[0]).toMatchObject({ cajaCerrada: true })

    await pedir(frente, 'POST', '/caja/abrir', { fondoInicial: 10_000 })
    expect((await pedir<Venta>(frente, 'POST', '/ventas', unaChipa)).body.dia).toBe('2026-12-21')
    expect((await pedir(admin, 'POST', '/caja/cerrar?punto=frente', {})).status).toBe(400)
    const contado = await pedir<Caja>(admin, 'POST', '/caja/cerrar?punto=frente', { contado: 12_000 })
    expect(contado.body).toMatchObject({ abierta: false, esperadoEfectivo: 13_000, contadoEfectivo: 12_000, diferencia: -1000 })
    const mixto = (await pedir<ReporteDetallado>(admin, 'GET', '/reportes/detallado')).body
    expect(mixto.diferenciasCaja).toBe(-1500)
    expect(mixto.cajas.map((c) => c.diferencia)).toEqual([-1000, -500])
  })

  it('al cerrar conserva el desglose de los cinco medios y solo suma el fondo al efectivo', async () => {
    const { pedir, admin, frente } = await cajas()
    const apertura = await pedir<CajaSinImportes>(frente, 'POST', '/caja/abrir', { fondoInicial: 10_000 })
    const pagos = [
      { medio: 'efectivo', importe: 1000 }, { medio: 'transferencia', importe: 2000 },
      { medio: 'tarjeta', importe: 3000 }, { medio: 'qr', importe: 4000 },
      { medio: 'cheque', importe: 5000, banco: 'Banco de prueba', chequeNumero: '123' },
    ]
    const venta = await pedir<Venta>(frente, 'POST', '/ventas', { items: [{ productoId: CHIPA, cantidad: 5 }], pagos })
    expect(venta.body.total).toBe(15_000)
    const cierre = await pedir<CajaSinImportes>(frente, 'POST', '/caja/cerrar', { contado: 11_000 })
    expect(cierre.body).toMatchObject({ id: apertura.body.id, abierta: false })
    expect(cierre.body).not.toHaveProperty('totales')
    const detalle = (await pedir<ReporteDetallado>(admin, 'GET', '/reportes/detallado')).body
    const [caja] = detalle.cajas
    expect(caja).toMatchObject({ id: apertura.body.id, esperadoEfectivo: 11_000, diferencia: 0, contadoEfectivo: 11_000 })
    expect(caja.totales).toMatchObject(pagos.map(({ medio, importe }) => ({
      medio, ventas: importe, esperado: medio === 'efectivo' ? 11_000 : importe,
    })))
    expect(detalle.ie).toMatchObject({ ingresos: 15_000, egresos: 0, resultado: 15_000 })
    expect(detalle.ie.porMedio).toMatchObject(pagos.map(({ medio, importe }) => ({ medio, ingresos: importe, egresos: 0 })))
    expect(detalle.ventas).toMatchObject({ cantidad: 1, ticketPromedio: 15_000 })
  })

  it('Ventas por origen suma las aperturas cerradas y abiertas de ambos comedores, sin incluir Frente', async () => {
    const { pedir, entrar, admin, frente } = await cajas()
    const uno = await entrar('comedor')
    const dos = await entrar('comedor2')
    for (const vendedor of [frente, uno, dos, uno]) {
      expect((await pedir(vendedor, 'POST', '/caja/abrir', {})).status).toBe(200)
      expect((await pedir(vendedor, 'POST', '/ventas', unaChipa)).status).toBe(200)
      if (vendedor === uno) {
        expect((await pedir(uno, 'POST', '/caja/cerrar', { contado: 4000 })).status).toBe(200)
        vi.setSystemTime(new Date('2026-12-21T14:00:00Z'))
      }
    }
    const ventas = async (filtro: string) => (await pedir<Venta[]>(admin, 'GET', `/ventas?${filtro}`)).body
    expect(await ventas('cajaDe=comedor')).toMatchObject([
      { puntoNombre: 'Comedor Caja 1', cajaCerrada: true }, { puntoNombre: 'Comedor Caja 1', cajaCerrada: true },
    ])
    expect(await ventas('tipoPunto=comedor')).toMatchObject([
      { punto: 'comedor' }, { puntoNombre: 'Comedor Caja 2', cajaCerrada: false }, { punto: 'comedor' },
    ])
    expect(await ventas('tipoPunto=comedor&hasta=2026-12-20')).toMatchObject([{ punto: 'comedor' }])
    expect(await ventas('')).toHaveLength(4)
    expect((await pedir(uno, 'GET', '/ventas?tipoPunto=comedor')).body).toEqual([])
  })

  it('cada punto cobra su precio y consume primero los lotes más viejos de su depósito', async () => {
    const { pedir, entrar, sql, admin, frente } = await cajas()
    const comedor = await entrar('comedor')
    const inicial = { sector: 'chiperia', productoId: CHIPA, tipo: 'stock_inicial', motivo: 'Inventario' }
    await pedir(admin, 'POST', '/ajustes', { ...inicial, depositoId: 'venta', lote: 'CH-261201-1', cantidad: 3 })
    await pedir(admin, 'POST', '/ajustes', { ...inicial, depositoId: 'venta', lote: 'CH-261202-1', cantidad: 6 })
    await pedir(admin, 'POST', '/ajustes', { ...inicial, depositoId: 'comedor', lote: 'CH-261201-1', cantidad: 5 })
    await pedir(frente, 'POST', '/caja/abrir', { fondoInicial: 0 })
    await pedir(comedor, 'POST', '/caja/abrir', { fondoInicial: 0 })

    const vender = (token: string, cantidad: number) => pedir<Venta>(token, 'POST', '/ventas', {
      items: [{ productoId: CHIPA, cantidad }], medio: 'efectivo',
    })
    expect((await vender(frente, 5)).body.total).toBe(15_000)
    expect((await vender(comedor, 2)).body.total).toBe(8000)
    const salidas = await sql(`SELECT deposito_id, lote, cantidad FROM movimientos
      WHERE tipo = 'venta' AND producto_id = ? ORDER BY deposito_id, lote`, CHIPA)
    expect(salidas).toEqual([
      { deposito_id: 'comedor', lote: 'CH-261201-1', cantidad: -2 },
      { deposito_id: 'venta', lote: 'CH-261201-1', cantidad: -3 },
      { deposito_id: 'venta', lote: 'CH-261202-1', cantidad: -2 },
    ])
    const catalogo = async (token: string) =>
      (await pedir<ProductoVenta[]>(token, 'GET', '/ventas/productos')).body.find((p) => p.id === CHIPA)
    expect(await catalogo(frente)).toMatchObject({ precio: 3000, stock: 4 })
    expect(await catalogo(comedor)).toMatchObject({ precio: 4000, stock: 3 })
  })

  it('cobra a un cliente único por RUC y descuenta el vuelto solo del efectivo', async () => {
    const { pedir, admin, frente } = await cajas()
    await pedir(frente, 'POST', '/caja/abrir', { fondoInicial: 10_000 })
    const cliente = { nombre: 'María Díaz', ruc: '001.234-5' }
    const alta = (ruc: string) => pedir(frente, 'POST', '/ventas/clientes/nuevo', { nombre: cliente.nombre, ruc })
    expect((await alta(cliente.ruc)).status).toBe(200)
    expect(await alta('0012345')).toMatchObject({ status: 409, body: { error: { codigo: 'cliente_duplicado' } } })

    const cobro = calcularCobroFrente([
      { medio: 'tarjeta', importe: 3000 }, { medio: 'efectivo', importe: 10_000 },
    ], 9000)
    expect(cobro).toMatchObject({ valido: true, vuelto: 4000 })
    const venta = await pedir<Venta>(frente, 'POST', '/ventas', {
      items: [{ productoId: CHIPA, cantidad: 3 }], clienteNombre: cliente.nombre, clienteRuc: cliente.ruc,
      pagos: cobro.pagos, recibido: cobro.recibido,
    })
    expect(venta.body).toMatchObject({
      total: 9000, recibido: 10_000, vuelto: 4000,
      pagos: [{ medio: 'tarjeta', importe: 3000 }, { medio: 'efectivo', importe: 6000 }],
    })
    expect((await pedir<Caja>(admin, 'GET', '/caja?punto=frente')).body.esperadoEfectivo).toBe(16_000)
    const encontrados = await pedir(frente, 'POST', '/ventas/clientes', { buscar: 'Diaz 0012345' })
    expect(encontrados.body).toMatchObject([cliente])
  })

  it('rechaza pagos, efectivo recibido o vuelto en una cortesía sin registrar ventas ni mover stock', async () => {
    const { pedir, frente, sql } = await cajas()
    await pedir(frente, 'POST', '/caja/abrir', { fondoInicial: 0 })
    const vender = (datos: object) => pedir<Venta>(frente, 'POST', '/ventas', {
      ...unaChipa, descuento: 3000, motivoDescuento: 'Cortesía', ...datos,
    })
    expect.soft((await vender({ pagos: [{ medio: 'efectivo', importe: 3000 }] })).status).toBe(400)
    expect.soft((await vender({ recibido: 3000 })).status).toBe(400)
    expect.soft((await vender({ vuelto: 3000 })).status).toBe(400)
    expect.soft((await vender({ recibido: 3000, vuelto: 3000 })).status).toBe(400)
    expect((await pedir(frente, 'GET', '/ventas')).body).toEqual([])
    expect(await sql("SELECT cantidad FROM movimientos WHERE tipo = 'venta' AND producto_id = ?", CHIPA)).toEqual([])
    expect((await vender({})).body).toMatchObject({ total: 0, pagos: [] })
    expect((await vender({ pagos: [], recibido: null, vuelto: 0 })).body).toMatchObject({ total: 0, pagos: [] })
    expect((await vender({ recibido: 0 })).body).toMatchObject({ total: 0, pagos: [] })
  })

  it('da vuelto en efectivo sobre una transferencia sin alterar ventas, arqueo ni anulación', async () => {
    const { pedir, frente, admin } = await cajas()
    await pedir(frente, 'POST', '/caja/abrir', { fondoInicial: 10_000 })
    const cobro = calcularCobroFrente([{ medio: 'transferencia', importe: 7000, banco: 'ueno' }], 3000)
    expect(cobro).toMatchObject({ valido: true, abonado: 7000, vuelto: 4000 })
    const pedido = { items: unaChipa.items, pagos: cobro.pagos, recibido: cobro.recibido }
    // No entregar dinero por un total desactualizado ni aceptar importes negativos del cliente.
    expect((await pedir(frente, 'POST', '/ventas', pedido)).status).toBe(400)
    expect((await pedir(frente, 'POST', '/ventas', { ...pedido, vuelto: 5000 })).status).toBe(400)
    expect((await pedir(frente, 'POST', '/ventas', {
      ...pedido, pagos: [...pedido.pagos, { medio: 'efectivo', importe: -4000 }],
    })).status).toBe(400)
    const venta = await pedir<Venta>(frente, 'POST', '/ventas', { ...pedido, vuelto: cobro.vuelto })
    expect(venta.body).toMatchObject({
      total: 3000, recibido: 0, vuelto: 4000,
      pagos: [{ medio: 'transferencia', importe: 7000, banco: 'ueno' }, { medio: 'efectivo', importe: -4000 }],
    })
    const caja = async () => (await pedir<Caja>(admin, 'GET', '/caja?punto=frente')).body
    expect(await caja()).toMatchObject({ totalVentas: 3000, esperadoEfectivo: 6000 })
    const reporte = (await pedir<ReporteDetallado>(admin, 'GET', '/reportes/detallado')).body
    expect(reporte.ventas.total).toBe(3000)
    expect(reporte.ie.resultado).toBe(3000)
    expect(reporte.ventas.porMedio.find((p) => p.medio === 'efectivo')?.importe).toBe(-4000)
    expect((await pedir(frente, 'POST', `/ventas/${venta.body.id}/anular`, { motivo: 'Cobro errado' })).status).toBe(200)
    expect(await caja()).toMatchObject({ totalVentas: 0, esperadoEfectivo: 10_000 })
  })

  it('Comedor registra y busca clientes y ve las cinco facturas recientes de su propio punto', async () => {
    const { pedir, entrar, frente } = await cajas()
    const comedor = await entrar('comedor')
    await pedir(comedor, 'POST', '/caja/abrir', { fondoInicial: 0 })
    const cliente = { nombre: 'Ana Gómez', ruc: '003.456-7' }
    expect((await pedir(comedor, 'POST', '/ventas/clientes/nuevo', cliente)).status).toBe(200)
    const buscar = { buscar: 'Gomez 0034567' }
    expect((await pedir(comedor, 'POST', '/ventas/clientes', buscar)).body).toMatchObject([cliente])
    expect((await pedir(frente, 'POST', '/ventas/clientes', buscar)).body).toEqual([])
    expect((await pedir(comedor, 'POST', '/ventas/clientes?punto=frente', buscar)).status).toBe(403)
    const ids = []
    for (let i = 0; i < 6; i++) ids.push((await pedir<Venta>(comedor, 'POST', '/ventas', unaChipa)).body.id)
    const recientes = (await pedir<Venta[]>(comedor, 'GET', '/ventas')).body
    expect(recientes.map((v) => v.id)).toEqual(ids.slice(1).reverse())
  })

  it('muestra las 5 recientes y limita la anulación propia a 5 minutos en Frente y Comedor', async () => {
    const { pedir, entrar, sql, admin, frente } = await cajas()
    const comedor = await entrar('comedor')
    await pedir(admin, 'POST', '/usuarios', {
      nombre: 'Relevo', usuario: 'relevo', clave: 'clave1234', rol: 'vendedor', puntos: ['frente'],
    })
    const relevo = await entrar('relevo', 'clave1234')
    await pedir(frente, 'POST', '/caja/abrir', { fondoInicial: 0 })
    await pedir(comedor, 'POST', '/caja/abrir', { fondoInicial: 0 })
    const vender = async (token: string) => (await pedir<Venta>(token, 'POST', '/ventas', unaChipa)).body
    const anular = (token: string, id: string) => pedir(token, 'POST', `/ventas/${id}/anular`, { motivo: 'Cobro errado' })
    const propias: string[] = []
    for (let i = 0; i < 5; i++) propias.push((await vender(frente)).id)
    const ultima = await vender(relevo)
    const otraCaja = await vender(comedor)
    const recientes = (await pedir<Venta[]>(relevo, 'GET', '/ventas')).body
    expect(recientes.map((v) => v.id)).toEqual([ultima.id, ...propias.slice(1).reverse()])
    expect(recientes[0].anulableHasta).toBe('2026-12-20T14:05:00.000Z')
    const recientesComedor = async () => (await pedir<Venta[]>(comedor, 'GET', '/ventas')).body
    expect((await recientesComedor())[0].anulableHasta).toBe('2026-12-20T14:05:00.000Z')
    expect((await anular(frente, propias[4])).status).toBe(403)
    expect((await anular(frente, ultima.id)).status).toBe(403)

    await pedir(relevo, 'POST', `/ventas/${ultima.id}/factura`)
    vi.setSystemTime(new Date('2026-12-20T14:05:00Z'))
    expect((await anular(comedor, otraCaja.id)).body.anulada).toBe(true)
    expect((await anular(relevo, ultima.id)).body).toMatchObject({ anulada: true, factura: { anulada: true } })
    expect(await sql('SELECT cantidad FROM movimientos WHERE venta_id = ? ORDER BY cantidad', ultima.id))
      .toEqual([{ cantidad: -1 }, { cantidad: 1 }])
    expect((await pedir<Caja>(admin, 'GET', '/caja?punto=frente')).body.totalVentas).toBe(15_000)
    expect((await anular(frente, propias[4])).status).toBe(403)

    const nueva = await vender(frente)
    const nuevaComedor = await vender(comedor)
    vi.setSystemTime(new Date('2026-12-20T14:10:00.001Z'))
    expect((await anular(frente, nueva.id)).status).toBe(403)
    expect((await recientesComedor())[0].anulableHasta).toBeNull()
    expect((await anular(comedor, nuevaComedor.id)).status).toBe(403)
    expect((await anular(admin, nuevaComedor.id)).body.anulada).toBe(true)
  })

  it('solo Dev calibra la factura; administración conserva la numeración sin alterar el formato', async () => {
    const { pedir, entrar, admin, frente } = await cajas()
    const dev = await entrar('dev')
    const ruta = '/factura/config?talonario=comedor'
    const formato = { margenIzquierdo: 2, fecha: { x: 40, y: 43 }, columnaPrecio: 144, tamanoLetra: 8, altoRenglon: 5, maxRenglones: 9 }
    const calibrada = await pedir<ConfigFactura>(dev, 'PUT', ruta, formato)
    expect(calibrada.status).toBe(200)
    expect(calibrada.body).toMatchObject(formato)

    const numeracion = { timbrado: '12345678', prefijo: '002-003', numeroInicial: 101, numeroFinal: 250, venceTimbrado: '2027-12-31' }
    expect((await pedir(frente, 'PUT', ruta, numeracion)).status).toBe(403)
    expect((await pedir(admin, 'PUT', ruta, numeracion)).status).toBe(200)
    const actual = { ...calibrada.body, ...numeracion, numeroInicial: 102 }
    expect((await pedir(admin, 'PUT', ruta, { ...actual, fecha: { y: 43, x: 40 } })).status).toBe(200)
    for (const cambio of [
      { margenSuperior: -1 }, { duplicado: { x: 1, y: 165 } }, { columnaCodigo: 10 }, { tamanoLetra: 10 },
      { altoRenglon: 6 }, { maxRenglones: 12 }, { anchoHoja: 210 }, { version: 1 },
      { ...actual, numeroInicial: 103, fecha: { x: 41, y: 43 } },
    ]) {
      expect((await pedir(admin, 'PUT', ruta, cambio)).status, JSON.stringify(cambio)).toBe(403)
    }
    expect((await pedir(admin, 'PUT', '/factura/config', { margenIzquierdo: 0 })).status).toBe(403)
    expect((await pedir(admin, 'PUT', '/factura/usos', { frente: 'comedor', margenSuperior: 1 })).status).toBe(403)
    expect((await pedir(admin, 'GET', '/factura/usos')).body.frente).toBe('frente')
    expect((await pedir(frente, 'GET', ruta)).body).toEqual(actual)
    expect((await pedir(admin, 'GET', '/factura/proxima?talonario=comedor')).body.numero).toBe(102)
  })

  it('la vista previa no emite y reimprimir conserva la factura aunque cambie el talonario', async () => {
    const { pedir, entrar, admin, frente } = await cajas()
    const comedor = await entrar('comedor')
    await pedir(admin, 'PUT', '/factura/config?talonario=comedor', { numeroInicial: 2000 })
    await pedir(frente, 'POST', '/caja/abrir', { fondoInicial: 0 })
    await pedir(comedor, 'POST', '/caja/abrir', { fondoInicial: 0 })
    const venta = (await pedir<Venta>(frente, 'POST', '/ventas', unaChipa)).body
    const ruta = `/ventas/${venta.id}/factura`
    const vista = await pedir<{ venta: Venta; config: ConfigFactura }>(frente, 'GET', ruta)
    expect(vista.body).toMatchObject({ config: { talonario: 'frente' }, venta: { factura: null } })
    expect((await pedir<Venta>(frente, 'GET', `/ventas/${venta.id}`)).body.factura).toBeNull()

    const imprimir = async (token: string, url: string) => (await pedir<{ venta: Venta }>(token, 'POST', url)).body.venta.factura!
    const original = await imprimir(frente, ruta)
    expect(original).toMatchObject({ talonario: 'frente', numeroCompleto: '001-001-0000001', impresiones: 1 })
    const almuerzo = (await pedir<Venta>(comedor, 'POST', '/ventas', unaChipa)).body
    expect(await imprimir(comedor, `/ventas/${almuerzo.id}/factura`)).toMatchObject({
      talonario: 'comedor', numeroCompleto: '001-002-0002000',
    })
    await pedir(admin, 'PUT', '/factura/usos', { frente: 'comedor' })
    expect(await imprimir(frente, ruta)).toMatchObject({ id: original.id, talonario: 'frente', numero: 1, impresiones: 2 })
    const siguiente = (await pedir<Venta>(frente, 'POST', '/ventas', unaChipa)).body
    expect(await imprimir(frente, `/ventas/${siguiente.id}/factura`)).toMatchObject({ talonario: 'comedor', numero: 2001 })

    const sticks = await entrar('sticks')
    const item = { productoId: 'prod-chipitas-01', cantidad: 3, lote: 'CS-261201-1' }
    await pedir(admin, 'PATCH', `/productos/${item.productoId}`, { precioMayorista: 6000 })
    await pedir(admin, 'POST', '/ajustes', { ...item, sector: 'chipitas', tipo: 'stock_inicial', motivo: 'Inicial', depositoId: 'frio' })
    const envio = await pedir(sticks, 'POST', '/envios', { sucursalId: 'suc-centro', desde: 'frio', items: [item] })
    expect(await imprimir(sticks, `/envios/${envio.body.envioId}/factura`)).toMatchObject({ talonario: 'chipasticks', numero: 828 })
  })
})
