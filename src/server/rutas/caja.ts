// M11–M13: caja, ventas y factura preimpresa. Lo usan el cajero y el administrador (que no vende).
// - Caja: dos cajas, la del frente (cajero) y la del comedor (Caja Comedor, Mati 2026-11-21); como mucho una abierta
//   de cada una (índice único por punto). El administrador elige cuál mira con ?punto=frente|comedor. Se abre con un fondo inicial en efectivo;
//   cada venta, ingreso y retiro suma o resta en su medio de pago; el arqueo compara el efectivo contado con el
//   esperado; el cierre guarda esperado, contado y diferencia.
// - Ventas: al contado, con productos, cantidades, precios del catálogo, descuento, medio de pago (o varias
//   partes de distintos medios: pago híbrido) y cliente opcional.
//   Solo con la caja abierta. Las registra solo el cajero (Mati, 2026-11-21: el administrador y el supervisor no
//   venden). Todo lo vendido descuenta del depósito Venta frente (en la caja del comedor, de Venta comedor) (en Chipería, de los lotes más viejos primero). La
//   venta nunca se frena por stock: si no estaba cargado, el depósito queda en negativo a la vista.
// - Factura preimpresa: tres talonarios (Chipa Tía frente, Comedor y ChipaSticks), cada uno con su numeración; una por
//   venta o por envío a sucursal; se puede reimprimir con el mismo número. Queda «facturada» recién cuando se confirma
//   la impresión (POST); antes se pide la vista (GET) sin registrar nada (revisión 2026-11-30, M8).
// - Los productos por kilo del comedor (marca `por_kilo`: Buffet general, Buffet Asados, Ensaladas) se cobran pesando el
//   plato (cantidad 1, precio del kilo y peso en el renglón; sin tara: la balanza ya la descuenta); las mesas del
//   comedor están en ./mesas.ts y al cobrarse registran una venta con la misma `sentenciasVenta`.
import { Hono, type Context, type MiddlewareHandler } from 'hono'
import type { Alerta } from '../../shared/alertas'
import { diaLegible, diaPY } from '../../shared/hora'
import { MAX_PESO_PLATO, montoPlato } from '../../shared/mesas'
import { anulablePropiaHasta, esDev, limiteEnvios, MINUTOS_ANULAR_PROPIA, puede } from '../../shared/permisos'
import {
  DEPOSITO, MEDIO_CON_BANCO, MEDIOS_PAGO, NOMBRE_TIPO_PUNTO, TALONARIOS, USOS_FACTURA, tipoDePunto,
  type Arqueo, type Caja, type CajaSinImportes, type ConfigFactura, type EnvioHoy, type Factura, type Iva, type MedioPago, type MovimientoCaja, type PartePago, type ProductoVenta,
  type PuntoCaja, type PuntoVenta, type SectorId, type TipoPunto, type TalonarioId, type TotalesMedio, type UsoFactura, type UsosFactura, type Venta, type VentaItem,
} from '../../shared/tipos'
import { sentenciaAuditoria, sentenciaAuditoriaSi } from '../auditoria'
import { agruparPorId, ahora, ejecutar, nuevoId, sentencia, todas, todasPorTrozos, una } from '../db'
import type { BaseD1, Entorno, SentenciaD1, UsuarioSesion, ValorSQL } from '../entorno'
import { conflicto, invalido, noEncontrado, prohibido } from '../errores'
import { sqlMovimientoDelSector } from '../productosDelSector'
import { requiere, sectorPara } from '../sesion'
import { cuerpo, diaOpcional, texto, textoOpcional } from '../validar'
import { leerPuntos, puntoDe, soloSuCaja } from './puntos'
import { repartirPorLotes, sentenciaMovimiento } from './stock'

export const rutasCaja = new Hono<Entorno>()

const MAX_RENGLONES = 100
const MAX_IMPORTE = 1_000_000_000_000
const vacio = (v: unknown) => v === undefined || v === null || v === ''
const gs = (n: number) => `Gs. ${Math.round(n).toLocaleString('es-PY')}`

// ---------- Ayudas comunes (también las usan compras e ingresos y egresos) ----------

export function importeGs(v: unknown, campo: string, min = 1): number {
  const Campo = campo[0].toUpperCase() + campo.slice(1)
  if (vacio(v)) throw invalido(`Falta ${campo}.`)
  if (typeof v !== 'number' || !Number.isInteger(v)) throw invalido(`${Campo} tiene que ser un número entero de guaraníes.`)
  if (v < min) throw invalido(min > 0 ? `${Campo} tiene que ser mayor que cero.` : `${Campo} no puede ser negativo.`)
  if (v > MAX_IMPORTE) throw invalido(`${Campo} es demasiado grande.`)
  return v
}

export function medioPago(v: unknown): MedioPago {
  if (vacio(v)) throw invalido('Elegí el medio de pago.')
  if (!(MEDIOS_PAGO as unknown[]).includes(v)) throw invalido('El medio de pago no es válido.')
  return v as MedioPago
}

const MAX_PARTES = 10

/**
 * Las partes de un pago híbrido (`partes`: [{ medio, importe, banco?, chequeNumero? }]). El cheque lleva banco
 * (obligatorio) y número (opcional); la transferencia, banco opcional; los demás medios no llevan ninguno.
 */
export function partesPago(v: unknown): PartePago[] {
  if (!Array.isArray(v) || v.length === 0) throw invalido('Cargá al menos una parte del pago (medio e importe).')
  if (v.length > MAX_PARTES) throw invalido(`Son demasiadas partes en un solo pago (como mucho ${MAX_PARTES}).`)
  return v.map((x, i) => {
    const o = (x && typeof x === 'object' ? x : {}) as Record<string, unknown>
    const cual = v.length > 1 ? ` de la parte ${i + 1}` : ''
    const medio = medioPago(o.medio)
    const importe = importeGs(o.importe, `el importe${cual}`)
    const banco = MEDIO_CON_BANCO[medio] ? textoOpcional(o.banco, `El banco${cual}`, 60) ?? '' : ''
    if (medio === 'cheque' && !banco) throw invalido(`Falta el banco del cheque${cual}.`)
    const chequeNumero = medio === 'cheque' ? textoOpcional(o.chequeNumero, `El número del cheque${cual}`, 30) ?? '' : ''
    return { medio, importe, banco, chequeNumero }
  })
}

/** El medio de la parte más grande (la primera si empatan). */
export const medioPrincipal = (partes: PartePago[]): MedioPago =>
  partes.reduce((a, b) => (b.importe > a.importe ? b : a), partes[0]).medio

export const esCajaCerrada = (e: unknown) => e instanceof Error && e.message.includes('CAJA_CERRADA')
export const cajaCerradaError = () => conflicto('caja_cerrada', 'La caja está cerrada. Abrila para seguir.')

/** Si la caja abierta es de un día anterior (se olvidaron de cerrarla a la noche). */
export const esDeOtroDia = (caja: { dia: string }) => caja.dia < ahora().dia

/**
 * Caja abierta otro día (evaluación ronda 4, hallazgo 1): no se vende ni se carga a las mesas hasta cerrarla, así cada
 * venta queda en la caja de su día y «Cajas» y «Ventas» del reporte coinciden. Las mesas que quedaron abiertas sí se
 * cobran, se liberan o se corrigen (si no, la caja del comedor no se podría cerrar).
 */
export function controlarCajaDelDia(caja: { dia: string }, para = 'vender hoy') {
  if (!esDeOtroDia(caja)) return
  throw conflicto('caja_de_otro_dia', `Esta caja se abrió el ${diaLegible(caja.dia).slice(0, 5)}. Cerrala y abrí una nueva para ${para}.`)
}

/** El punto de venta del pedido (?punto=<id>); ver `puntoDe`. */
const puntoDelPedido = (c: Context<Entorno>) => puntoDe(c.env.DB, c.get('usuario'), c.req.query('punto'))

/** Una apertura corresponde siempre a un punto de venta explícito. */
export async function cajaAbierta(db: BaseD1, punto: PuntoCaja): Promise<{ id: string; dia: string } | null> {
  return una<{ id: string; dia: string }>(db, 'SELECT id, dia FROM cajas WHERE cerrada_en IS NULL AND punto = ? LIMIT 1', punto)
}

/**
 * Anula el movimiento de caja que generó otro módulo (pago a proveedor, gasto). Solo si esa caja sigue abierta: una
 * caja cerrada ya se contó.
 */
export async function sentenciasAnularMovimientoCaja(db: BaseD1, id: string | null, usuarioId: string, fecha: string): Promise<SentenciaD1[]> {
  if (!id) return []
  const f = await una<{ cerrada_en: string | null }>(db, 'SELECT c.cerrada_en FROM caja_movimientos m JOIN cajas c ON c.id = m.caja_id WHERE m.id = ?', id)
  if (f?.cerrada_en) {
    throw conflicto('caja_cerrada', 'Ese movimiento salió de una caja que ya se cerró: no se puede anular. Cargá un ajuste en Ingresos y egresos.')
  }
  return [sentencia(db, 'UPDATE caja_movimientos SET anulado_por = ?, anulado_en = ? WHERE id = ? AND anulado_en IS NULL', usuarioId, fecha, id)]
}

// ---------- Caja ----------

interface FilaCaja {
  id: string
  punto: PuntoCaja
  punto_nombre: string | null
  abierta_por_nombre: string
  abierta_en: string
  dia: string
  fondo_inicial: number
  cerrada_por_nombre: string | null
  cerrada_en: string | null
  revisada_por_nombre: string | null
  revisada_en: string | null
  entregado_efectivo: number | null
  contado_efectivo: number | null
  esperado_efectivo: number | null
  diferencia: number | null
  nota_cierre: string
}

const SQL_CAJA = `SELECT c.id, c.punto, pv.nombre AS punto_nombre, a.nombre AS abierta_por_nombre, c.abierta_en, c.dia, c.fondo_inicial, z.nombre AS cerrada_por_nombre,
    c.cerrada_en, c.contado_efectivo, c.esperado_efectivo, c.diferencia, c.nota_cierre, c.revisada_en, r.nombre AS revisada_por_nombre, c.entregado_efectivo
  FROM cajas c JOIN usuarios a ON a.id = c.abierta_por LEFT JOIN usuarios z ON z.id = c.cerrada_por LEFT JOIN puntos_venta pv ON pv.id = c.punto
  LEFT JOIN usuarios r ON r.id = c.revisada_por`

/** Totales por medio de varias cajas: fondo (efectivo) + ventas + ingresos − retiros. */
async function totalesDe(db: BaseD1, cajas: FilaCaja[]): Promise<Map<string, { totales: TotalesMedio[]; cantidad: number; sinCobro: number; ventas: number }>> {
  const ids = cajas.map((c) => c.id)
  const [ventas, cantidades, movs] = await Promise.all([
    // Por medio, con cada parte de un cobro híbrido en su medio.
    todasPorTrozos<{ caja_id: string; medio: MedioPago; total: number }>(
      db, ids,
      (m) => `SELECT v.caja_id, p.medio, SUM(p.importe * p.signo) AS total
                FROM venta_pagos p JOIN ventas v ON v.id = p.venta_id
               WHERE v.anulada_en IS NULL AND v.caja_id IN (${m}) GROUP BY v.caja_id, p.medio`,
    ),
    // Se cuentan las ventas cobradas, como en Finanzas y en el reporte detallado (M7): sin las anuladas ni las de
    // Gs. 0 (descuento total con motivo), que van aparte.
    todasPorTrozos<{ caja_id: string; cantidad: number; sin_cobro: number; total: number }>(
      db, ids,
      (m) => `SELECT caja_id, SUM(CASE WHEN total > 0 THEN 1 ELSE 0 END) AS cantidad, SUM(CASE WHEN total > 0 THEN 0 ELSE 1 END) AS sin_cobro,
                     SUM(total) AS total FROM ventas
               WHERE anulada_en IS NULL AND caja_id IN (${m}) GROUP BY caja_id`,
    ),
    todasPorTrozos<{ caja_id: string; medio: MedioPago; tipo: 'ingreso' | 'retiro'; total: number }>(
      db, ids,
      (m) => `SELECT caja_id, medio, tipo, SUM(importe) AS total FROM caja_movimientos
               WHERE anulado_en IS NULL AND caja_id IN (${m}) GROUP BY caja_id, medio, tipo`,
    ),
  ])
  const r = new Map<string, { totales: TotalesMedio[]; cantidad: number; sinCobro: number; ventas: number }>()
  for (const c of cajas) {
    const totales = MEDIOS_PAGO.map((medio) => {
      const v = ventas.find((x) => x.caja_id === c.id && x.medio === medio)?.total ?? 0
      const ing = movs.find((x) => x.caja_id === c.id && x.medio === medio && x.tipo === 'ingreso')?.total ?? 0
      const ret = movs.find((x) => x.caja_id === c.id && x.medio === medio && x.tipo === 'retiro')?.total ?? 0
      return { medio, ventas: v, ingresos: ing, retiros: ret, esperado: (medio === 'efectivo' ? c.fondo_inicial : 0) + v + ing - ret }
    })
    const propias = cantidades.find((x) => x.caja_id === c.id)
    r.set(c.id, { totales, cantidad: propias?.cantidad ?? 0, sinCobro: propias?.sin_cobro ?? 0, ventas: propias?.total ?? 0 })
  }
  return r
}

export async function leerCajas(db: BaseD1, where = '', ...params: ValorSQL[]): Promise<Caja[]> {
  const filas = await todas<FilaCaja>(db, `${SQL_CAJA} ${where} ORDER BY c.abierta_en DESC, c.id`, ...params)
  const tot = await totalesDe(db, filas)
  return filas.map((f) => {
    const t = tot.get(f.id)!
    const esperado = t.totales.find((x) => x.medio === 'efectivo')!.esperado
    return {
      id: f.id,
      punto: f.punto,
      puntoNombre: f.punto_nombre ?? f.punto,
      tipo: tipoDePunto(f.punto),
      abierta: f.cerrada_en === null,
      abiertaPorNombre: f.abierta_por_nombre,
      abiertaEn: f.abierta_en,
      dia: f.dia,
      fondoInicial: f.fondo_inicial,
      cerradaPorNombre: f.cerrada_por_nombre,
      cerradaEn: f.cerrada_en,
      revisadaPorNombre: f.revisada_por_nombre,
      revisadaEn: f.revisada_en,
      entregadoEfectivo: f.entregado_efectivo,
      cantidadVentas: t.cantidad,
      ventasSinCobro: t.sinCobro,
      totalVentas: t.ventas,
      totales: t.totales.filter((x) => x.medio === 'efectivo' || x.ventas || x.ingresos || x.retiros),
      esperadoEfectivo: f.esperado_efectivo ?? esperado,
      contadoEfectivo: f.contado_efectivo,
      diferencia: f.diferencia,
      notaCierre: f.nota_cierre,
    }
  })
}

async function detalleCaja(db: BaseD1, id: string): Promise<Caja> {
  const [caja] = await leerCajas(db, 'WHERE c.id = ?', id)
  if (!caja) throw noEncontrado('No se encontró esa caja.')
  const [movs, arqueos] = await Promise.all([
    todas<{ id: string; tipo: 'ingreso' | 'retiro'; medio: MedioPago; importe: number; concepto: string; origen: MovimientoCaja['origen']; usuario_nombre: string; fecha: string; anulado_en: string | null; motivo_anulacion: string | null }>(
      db,
      `SELECT m.id, m.tipo, m.medio, m.importe, m.concepto, m.origen, u.nombre AS usuario_nombre, m.fecha, m.anulado_en, m.motivo_anulacion
         FROM caja_movimientos m JOIN usuarios u ON u.id = m.usuario_id WHERE m.caja_id = ? ORDER BY m.fecha DESC`,
      id,
    ),
    todas<{ id: string; usuario_nombre: string; fecha: string; esperado: number; contado: number; diferencia: number; nota: string; es_cierre: number }>(
      db,
      `SELECT a.id, u.nombre AS usuario_nombre, a.fecha, a.esperado, a.contado, a.diferencia, a.nota, a.es_cierre
         FROM arqueos a JOIN usuarios u ON u.id = a.usuario_id WHERE a.caja_id = ? ORDER BY a.fecha DESC`,
      id,
    ),
  ])
  caja.movimientos = movs.map((m) => ({
    id: m.id, tipo: m.tipo, medio: m.medio, importe: m.importe, concepto: m.concepto, origen: m.origen, usuarioNombre: m.usuario_nombre,
    fecha: m.fecha, anulado: m.anulado_en !== null, motivoAnulacion: m.motivo_anulacion,
  }))
  caja.arqueos = arqueos.map((a): Arqueo => ({
    id: a.id, usuarioNombre: a.usuario_nombre, fecha: a.fecha, esperado: a.esperado, contado: a.contado, diferencia: a.diferencia,
    nota: a.nota, esCierre: !!a.es_cierre,
  }))
  return caja
}

async function cajaAbiertaObligatoria(db: BaseD1, punto: PuntoCaja | PuntoVenta) {
  const c = await cajaAbierta(db, typeof punto === 'string' ? punto : punto.id)
  if (!c) throw cajaCerradaError()
  return c
}

/** La mesa sigue abierta en el salón aunque cierren todas las cajas. Solo un cobro parcial
 * pendiente de facturar impide cerrar el cajón que recibió ese dinero. */
async function verificarPagosDeMesas(db: BaseD1, cajaId: string) {
  const conPagos = await todas<{ nombre: string; total: number; pagado: number }>(
    db,
    `SELECT m.nombre,
            COALESCE((SELECT SUM(i.subtotal) FROM mesa_items i WHERE i.cuenta_id = mc.id AND i.quitado_en IS NULL), 0) AS total,
            SUM(p.importe * p.signo) AS pagado
       FROM mesa_cuentas mc JOIN mesas m ON m.id = mc.mesa_id
       JOIN mesa_pagos p ON p.cuenta_id = mc.id AND p.anulado_en IS NULL
      WHERE mc.cerrada_en IS NULL AND p.caja_id = ?
      GROUP BY mc.id HAVING SUM(p.importe * p.signo) > 0
      ORDER BY m.orden, m.nombre`,
    cajaId,
  )
  if (conPagos.length) {
    const lista = conPagos.map((x) => x.nombre).join(', ')
    throw conflicto('mesas_abiertas', conPagos.length === 1
      ? `La ${lista} tiene un pago parcial de ${gs(conPagos[0].pagado)} en esta caja. Cobrá el saldo de ${gs(conPagos[0].total - conPagos[0].pagado)} o anulá el pago antes de cerrar.`
      : `No se puede cerrar la caja: ${conPagos.length} mesas (${lista}) siguen abiertas con pagos parciales cobrados en esta caja. Terminá de cobrarlas acá, o anulá esos pagos, antes de cerrar.`)
  }
}

const SOLO_CAJA = 'La caja la manejan los vendedores y el administrador.'
const SOLO_ADMIN = 'El dinero de la caja lo controla administración.'

/**
 * La caja como la ve quien pide (Mati, 20/12): cuánto dinero debería haber lo sabe solo administración (`caja.arquear`).
 * El vendedor recibe quién la abrió y cuándo, sin el fondo, lo vendido, lo esperado, los movimientos ni los arqueos.
 */
function paraQuien(u: UsuarioSesion, caja: Caja): Caja | CajaSinImportes {
  if (puede(u, 'caja.arquear')) return caja
  const { id, punto, puntoNombre, tipo, abierta, abiertaPorNombre, abiertaEn, dia, cerradaPorNombre, cerradaEn, deOtroDia } = caja
  return { id, punto, puntoNombre, tipo, abierta, abiertaPorNombre, abiertaEn, dia, cerradaPorNombre, cerradaEn, deOtroDia }
}

/** La caja abierta con sus movimientos y arqueos, o null si está cerrada. */
rutasCaja.get('/caja', requiere('caja.operar', SOLO_CAJA), async (c) => {
  const abierta = await cajaAbierta(c.env.DB, (await puntoDelPedido(c)).id)
  return c.json(abierta ? paraQuien(c.get('usuario'), { ...await detalleCaja(c.env.DB, abierta.id), deOtroDia: esDeOtroDia(abierta) }) : null)
})

rutasCaja.post('/caja/abrir', requiere('caja.operar', SOLO_CAJA), async (c) => {
  const db = c.env.DB
  const u = c.get('usuario')
  const b = await cuerpo(c)
  const fondo = importeGs(b.fondoInicial ?? 0, 'el fondo inicial', 0)
  const punto = await puntoDelPedido(c)
  if (!punto.activo) throw conflicto('punto_inactivo', `La caja ${punto.nombre} está desactivada.`)
  if (await cajaAbierta(db, punto.id)) throw conflicto('caja_abierta', 'La caja ya está abierta.')
  const id = nuevoId()
  const { fecha, dia } = ahora()
  try {
    await db.batch([
      sentencia(db, 'INSERT INTO cajas (id, punto, abierta_por, abierta_en, dia, fondo_inicial) VALUES (?, ?, ?, ?, ?, ?)', id, punto.id, u.id, fecha, dia, fondo),
    ])
  } catch (e) {
    if (e instanceof Error && /UNIQUE/i.test(e.message)) throw conflicto('caja_abierta', 'La caja ya está abierta.')
    throw e
  }
  return c.json(paraQuien(u, await detalleCaja(db, id)))
})

// Mati (20/12): en la caja no se cargan ingresos ni retiros a mano; los pagos van desde y hacia administración.
rutasCaja.post('/caja/movimientos', requiere('caja.operar', SOLO_CAJA), () => {
  throw prohibido('En la caja no se cargan ingresos ni retiros: los pagos se hacen desde administración.')
})

rutasCaja.post('/caja/movimientos/:id/anular', requiere('caja.arquear', SOLO_ADMIN), async (c) => {
  const db = c.env.DB
  const u = c.get('usuario')
  const m = await una<{ caja_id: string; origen: string; anulado_en: string | null; cerrada_en: string | null; punto: PuntoCaja; punto_nombre: string | null }>(
    db,
    `SELECT m.caja_id, m.origen, m.anulado_en, c.cerrada_en, c.punto, pv.nombre AS punto_nombre
       FROM caja_movimientos m JOIN cajas c ON c.id = m.caja_id LEFT JOIN puntos_venta pv ON pv.id = c.punto WHERE m.id = ?`,
    c.req.param('id'),
  )
  if (!m) throw noEncontrado('No se encontró ese movimiento.')
  soloSuCaja(u, { id: m.punto, nombre: m.punto_nombre ?? m.punto })
  if (m.origen !== 'manual') throw conflicto('movimiento_automatico', 'Ese movimiento viene de otro módulo: anulalo desde ahí (pago a proveedor o Ingresos y egresos).')
  if (m.cerrada_en) throw cajaCerradaError()
  if (m.anulado_en) throw conflicto('ya_anulado', 'Ese movimiento ya está anulado.')
  // Es plata: se anula con motivo (revisión 2026-11-30, I10).
  const motivo = texto((await cuerpo(c)).motivo, 'el motivo', { max: 300 })
  await db.batch([sentencia(db, 'UPDATE caja_movimientos SET anulado_por = ?, anulado_en = ?, motivo_anulacion = ? WHERE id = ? AND anulado_en IS NULL',
    u.id, ahora().fecha, motivo, c.req.param('id'))])
  return c.json<Caja>(await detalleCaja(db, m.caja_id))
})

/** Arqueo (o cierre): compara el efectivo contado con el esperado. */
async function arquear(db: BaseD1, punto: PuntoVenta, usuarioId: string, b: Record<string, unknown>, esCierre: boolean) {
  const caja = await cajaAbiertaObligatoria(db, punto)
  // Sin importe no se guarda un arqueo de Gs. 0 por un toque accidental (I10); contar 0 a propósito sí se puede.
  if (vacio(b.contado)) throw invalido('Cargá cuánto efectivo contaste.')
  const contado = importeGs(b.contado, 'el efectivo contado', 0)
  if (esCierre && punto.tipo === 'comedor') await verificarPagosDeMesas(db, caja.id)
  const nota = textoOpcional(b.nota, 'La nota', 300) ?? ''
  const [actual] = await leerCajas(db, 'WHERE c.id = ?', caja.id)
  const esperado = actual.esperadoEfectivo
  // Durante la confirmación pueden haber reabierto el punto o cobrado otra venta.
  if (esCierre && ((b.cajaId !== undefined && b.cajaId !== caja.id) ||
    (b.esperadoEfectivo !== undefined && b.esperadoEfectivo !== esperado))) {
    throw conflicto('caja_modificada', 'La caja cambió. Actualizá los datos y revisá el cierre.')
  }
  const diferencia = contado - esperado
  const { fecha } = ahora()
  const sentencias: SentenciaD1[] = [
    sentencia(db, 'INSERT INTO arqueos (id, caja_id, usuario_id, fecha, esperado, contado, diferencia, nota, es_cierre) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      nuevoId(), caja.id, usuarioId, fecha, esperado, contado, diferencia, nota, esCierre),
  ]
  if (esCierre) {
    sentencias.push(
      sentencia(db,
        `UPDATE cajas SET cerrada_por = ?, cerrada_en = ?, esperado_efectivo = ?, contado_efectivo = ?, diferencia = ?, resumen_cierre = ?, nota_cierre = ?
          WHERE id = ? AND cerrada_en IS NULL`,
        usuarioId, fecha, esperado, contado, diferencia, JSON.stringify(actual.totales), nota, caja.id),
      sentenciaAuditoria(db, { tabla: 'cajas', registroId: caja.id, accion: 'cerrar', usuarioId, antes: actual, despues: { esperado, contado, diferencia, nota } }),
    )
  }
  try {
    await db.batch(sentencias)
  } catch (e) {
    if (esCajaCerrada(e)) throw cajaCerradaError()
    throw e
  }
  return detalleCaja(db, caja.id)
}

rutasCaja.post('/caja/arqueos', requiere('caja.arquear', SOLO_ADMIN), async (c) => {
  return c.json<Caja>(await arquear(c.env.DB, await puntoDelPedido(c), c.get('usuario').id, await cuerpo(c), false))
})

rutasCaja.post('/caja/cerrar', requiere('caja.operar', SOLO_CAJA), async (c) => {
  const u = c.get('usuario')
  const punto = await puntoDelPedido(c)
  const b = await cuerpo(c)
  // Quien vende no puede consultar ni contrastar el esperado, solo declarar el efectivo.
  const cierre = puede(u, 'caja.arquear') ? b : { cajaId: b.cajaId, contado: b.contado }
  return c.json(paraQuien(u, await arquear(c.env.DB, punto, u.id, cierre, true)))
})

/** Historial de cajas (administrador). */
rutasCaja.get('/cajas', requiere('reportes.detallados', 'El historial de cajas lo ve el administrador.'), async (c) => {
  const q = c.req.query()
  const desde = diaOpcional(q.desde, 'La fecha desde')
  const hasta = diaOpcional(q.hasta, 'La fecha hasta')
  const partes: string[] = []
  const params: ValorSQL[] = []
  if (desde) { partes.push('c.dia >= ?'); params.push(desde) }
  if (hasta) { partes.push('c.dia <= ?'); params.push(hasta) }
  if (desde && hasta && desde > hasta) throw invalido('La fecha desde no puede ser posterior a la fecha hasta.')
  if (q.cerradas === '1') partes.push('c.cerrada_en IS NOT NULL')
  if (q.punto) { partes.push('c.punto = ?'); params.push(q.punto) }
  return c.json<Caja[]>(await leerCajas(c.env.DB, partes.length ? `WHERE ${partes.join(' AND ')}` : '', ...params))
})

rutasCaja.patch('/cajas/:id/revision', requiere('caja.revisar'), async (c) => {
  const b = await cuerpo(c)
  const { revisada } = b
  if (typeof revisada !== 'boolean') throw invalido('Indicá el estado de revisión.')
  if (revisada && b.confirmada !== true) throw invalido('Confirmá la recepción de la caja.')
  const entregado = revisada ? importeGs(b.entregado, 'el efectivo entregado', 0) : null
  const db = c.env.DB
  const id = c.req.param('id')
  const usuarioId = c.get('usuario').id
  const [caja] = await leerCajas(db, 'WHERE c.id = ?', id)
  if (!caja) throw noEncontrado('No se encontró esa caja.')
  if (caja.abierta) throw conflicto('caja_abierta', 'La caja todavía está abierta.')
  const condicion = `id = ? AND cerrada_en IS NOT NULL AND revisada_en IS ${revisada ? '' : 'NOT '}NULL`
  const [, cambio] = await db.batch([
    sentenciaAuditoriaSi(db, {
      tabla: 'cajas', registroId: id, usuarioId, accion: revisada ? 'revisar' : 'pendiente',
      antes: { puntoNombre: caja.puntoNombre, dia: caja.dia, revisada: !revisada, declarado: caja.contadoEfectivo, entregado: caja.entregadoEfectivo },
      despues: { revisada, entregado, confirmada: revisada },
    }, `SELECT 1 FROM cajas WHERE ${condicion}`, id),
    sentencia(db, `UPDATE cajas SET revisada_por = ?, revisada_en = ?, entregado_efectivo = ? WHERE ${condicion}`,
      revisada ? usuarioId : null, revisada ? ahora().fecha : null, entregado, id),
  ])
  if (!cambio.meta.changes) throw conflicto('revision_modificada', 'El estado de revisión ya cambió.')
  return c.json<Caja>(await detalleCaja(db, id))
})

rutasCaja.get('/cajas/:id', requiere('caja.arquear', SOLO_ADMIN), async (c) => {
  return c.json<Caja>(await detalleCaja(c.env.DB, c.req.param('id')))
})

/** Caja abierta desde un día anterior: aviso para quien la maneja (el administrador ve las dos). */
export async function alertasCaja(db: BaseD1, u: Pick<UsuarioSesion, 'rol' | 'puntos'>): Promise<Alerta[]> {
  const puntos = (await leerPuntos(db)).filter((p) => u.rol !== 'vendedor' || u.puntos.includes(p.id))
  const varias = puntos.length > 1
  const hoy = ahora().dia
  const r: Alerta[] = []
  for (const punto of puntos) {
    const c = await cajaAbierta(db, punto.id)
    if (!c || c.dia >= hoy) continue
    const cual = varias ? `La caja ${punto.nombre}` : 'La caja'
    r.push({
      tipo: 'caja_sin_cerrar', sector: null, texto: `${cual} está abierta desde el ${diaLegible(c.dia)}: cerrala.`,
      enlace: varias && punto.id !== puntos[0].id ? `/caja?punto=${encodeURIComponent(punto.id)}` : '/caja',
    })
  }
  return r
}

// ---------- Ventas (M11) ----------

export interface FilaProductoVenta {
  id: string
  codigo: string
  nombre: string
  sector: SectorId
  sector_nombre: string
  precio_venta: number | null
  precio_mayorista: number | null
  iva: Iva
  activo: number
  con_lotes: number
  sin_stock: number
  /** Producto por kilo del comedor: se cobra pesando el plato. */
  por_kilo: number
  /** Depósito del que sale al venderlo: Venta frente (o Venta comedor), o Materia prima para la materia prima que se vende (la leche). */
  deposito_id: string
  /** 0 = esta caja no lo vende nunca (la del frente no vende lo que se cobra por kilo). */
  en_esta_caja: number
  categoria: string | null
  categoria_id: string | null
  imagen_clave: string | null
  stock: number
}

// Cualquier producto con precio de venta se vende (Mati, 2026-11-21): también la materia prima, como la leche. La
// materia prima se compra al depósito Materia prima, así que al venderla sale de ahí; lo demás sale de Venta frente.
// En la caja del comedor, lo que no es materia prima sale de Venta comedor.
const depositoDeVenta = (tipo: TipoPunto) =>
  `CASE p.tipo WHEN 'materia_prima' THEN '${DEPOSITO.materiaPrima}' ELSE '${tipo === 'comedor' ? DEPOSITO.comedor : DEPOSITO.venta}' END`
// Cada tipo de caja tiene su precio (Mati, 2026-12-18): `precio_venta` es el del frente y `precio_comedor` el del
// comedor (todas las cajas del comedor cobran lo mismo); sin precio, ese tipo de caja no lo vende. Acá `precio_venta` es
// siempre el precio de la caja que pregunta. Las del frente no venden lo que se cobra por kilo (es del comedor).
const columnaPrecio = (tipo: TipoPunto) => (tipo === 'comedor' ? 'p.precio_comedor' : 'p.precio_venta')
const sqlProductoVenta = (tipo: TipoPunto) => `SELECT p.id, p.codigo, p.nombre, p.sector, s.nombre AS sector_nombre, ${columnaPrecio(tipo)} AS precio_venta, p.precio_mayorista, p.iva, p.activo, s.con_lotes, p.sin_stock, p.por_kilo,
    ${depositoDeVenta(tipo)} AS deposito_id,
    ${tipo === 'comedor' ? '1' : 'p.por_kilo = 0'} AS en_esta_caja,
    p.categoria_id, p.imagen_clave, (SELECT nombre FROM categorias WHERE id = p.categoria_id) AS categoria,
    COALESCE((SELECT SUM(m.cantidad) FROM movimientos m WHERE m.sector = p.sector AND m.producto_id = p.id AND m.deposito_id = ${depositoDeVenta(tipo)}), 0) AS stock
  FROM productos p JOIN sectores s ON s.id = p.sector`

/** Los productos pedidos, como los ve una caja de ese tipo (precio, depósito del que salen, si los vende). */
export async function productosDeVenta(db: BaseD1, tipo: TipoPunto, ids: string[]): Promise<Map<string, FilaProductoVenta>> {
  return new Map((await todasPorTrozos<FilaProductoVenta>(db, ids, (m) => `${sqlProductoVenta(tipo)} WHERE p.id IN (${m})`)).map((p) => [p.id, p]))
}

/** Que un producto se pueda vender en esta caja (activo y con precio en esta caja). */
export function controlarVendible(p: FilaProductoVenta, tipo: TipoPunto) {
  if (!p.activo) throw invalido(`${p.nombre} está desactivado.`)
  if (tipo === 'frente' && p.por_kilo) throw invalido(`${p.nombre} se cobra por kilo en la caja del comedor.`)
  if (p.precio_venta === null) {
    throw invalido(`${p.nombre} no tiene precio para las cajas del ${NOMBRE_TIPO_PUNTO[tipo].toLowerCase()}, así que no se vende acá. ` +
      'Pedile al administrador que lo cargue en Productos.')
  }
}

/**
 * Peso de un plato, en gramos: lo que marca la balanza, que ya descuenta el plato (el cajero pone en tara el tipo de
 * plato antes de pesar; Mati, 10/12). El sistema no resta nada. No hay integración con la balanza: se escribe a mano.
 */
export function pesoPlato(gramos: unknown): number {
  if (typeof gramos !== 'number' || !Number.isInteger(gramos) || gramos <= 0) throw invalido('Escribí el peso que marca la balanza, en gramos (por ejemplo 452) o en kilos (0,452).')
  if (gramos > MAX_PESO_PLATO) throw invalido(`Un plato de ${(gramos / 1000).toLocaleString('es-PY')} kg es demasiado. Revisá el peso (¿un cero de más?).`)
  return gramos
}

/** Un renglón de una venta: por unidad (cantidad y precio) o un plato pesado (cantidad 1, precio del kilo y peso). */
export interface LineaVenta {
  p: FilaProductoVenta
  cantidad: number
  precioUnitario: number
  subtotal: number
  pesoGramos: number | null
  comensal: string
  /** Nombre e IVA copiados cuando se cargó (en una mesa); si no, los del catálogo. */
  nombre?: string
  iva?: Iva
}

/** Las sentencias que registran una venta: la venta, sus partes de cobro, sus renglones y lo que sale del stock. */
export async function sentenciasVenta(db: BaseD1, v: {
  id: string; cajaId: string; usuarioId: string; fecha: string; dia: string; lineas: LineaVenta[]
  descuento: number; motivoDescuento: string; partes: PartePago[]; medio: MedioPago; recibido: number | null
  cliente: { nombre: string; ruc: string; direccion: string }
}): Promise<SentenciaD1[]> {
  const subtotal = v.lineas.reduce((s, l) => s + l.subtotal, 0)
  const total = subtotal - v.descuento
  // Lo vendido sale de Venta frente (o Venta comedor; la materia prima, de Materia prima); en un sector con lotes, de
  // los más viejos primero. Lo «sin stock» (el buffet) y los platos pesados solo quedan en la venta. Un producto en
  // varios renglones (en una mesa, uno por comensal) sale junto, así los lotes se reparten bien.
  const porProducto = new Map<string, { p: FilaProductoVenta; cantidad: number }>()
  for (const l of v.lineas) {
    if (l.p.sin_stock || l.pesoGramos !== null) continue
    const x = porProducto.get(l.p.id) ?? { p: l.p, cantidad: 0 }
    x.cantidad += l.cantidad
    porProducto.set(l.p.id, x)
  }
  const salidas = (await Promise.all([...porProducto.values()].map(async (l) => (
    l.p.con_lotes ? await repartirPorLotes(db, l.p.sector, l.p.id, l.p.deposito_id, l.cantidad) : [{ lote: null, cantidad: l.cantidad }]
  ).map((parte) => ({ p: l.p, ...parte }))))).flat()
  return [
    sentencia(
      db,
      `INSERT INTO ventas (id, numero, caja_id, cliente_nombre, cliente_ruc, cliente_direccion, subtotal, descuento, motivo_descuento, total, medio, recibido, usuario_id, fecha, dia)
       VALUES (?, (SELECT COALESCE(MAX(numero), 0) + 1 FROM ventas), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      v.id, v.cajaId, v.cliente.nombre, v.cliente.ruc, v.cliente.direccion, subtotal, v.descuento, v.motivoDescuento, total, v.medio, v.recibido, v.usuarioId, v.fecha, v.dia,
    ),
    ...v.partes.map((x, i) => sentencia(
      db,
      'INSERT INTO venta_pagos (id, venta_id, orden, medio, importe, signo, banco, cheque_numero) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      nuevoId(), v.id, i, x.medio, Math.abs(x.importe), Math.sign(x.importe), x.banco, x.chequeNumero,
    )),
    ...v.lineas.map((l, i) => sentencia(
      db,
      'INSERT INTO venta_items (id, venta_id, orden, producto_id, nombre, cantidad, precio_unitario, subtotal, iva, peso_gramos, comensal) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      nuevoId(), v.id, i, l.p.id, l.nombre ?? l.p.nombre, l.cantidad, l.precioUnitario, l.subtotal, l.iva ?? l.p.iva, l.pesoGramos, l.comensal,
    )),
    ...salidas.map((x) => sentenciaMovimiento(db, {
      id: nuevoId(), sector: x.p.sector, productoId: x.p.id, depositoId: x.p.deposito_id, lote: x.lote, tipo: 'venta', cantidad: -x.cantidad,
      motivo: 'Venta en caja', ventaId: v.id, usuarioId: v.usuarioId, fecha: v.fecha, dia: v.dia,
    })),
  ]
}

/** La misma regla de descuento al facturar en Caja y al saldar una mesa. */
export function leerDescuento(b: Record<string, unknown>, subtotal: number) {
  const descuento = vacio(b.descuento) ? 0 : importeGs(b.descuento, 'el descuento', 0)
  if (descuento > subtotal) throw invalido('El descuento no puede ser mayor que el total.')
  const total = subtotal - descuento
  // Un descuento (o una venta de Gs. 0) lleva su motivo: no se regala mercadería como si fuera una venta normal (I12).
  const motivoDescuento = textoOpcional(b.motivoDescuento, 'El motivo del descuento', 200) ?? ''
  if (total === 0 && !motivoDescuento) throw invalido('Una venta de Gs. 0 necesita un motivo (por ejemplo, «cortesía de la casa»).')
  if (descuento > 0 && !motivoDescuento) throw invalido('Escribí el motivo del descuento.')
  return { descuento, motivoDescuento, total }
}

/**
 * Las partes entran positivas, con el efectivo ya neto de vuelto. Si los otros medios
 * cubren de más, solo se acepta el excedente con el vuelto exacto confirmado por Caja.
 */
export function leerCobro(b: Record<string, unknown>, total: number): { partes: PartePago[]; medio: MedioPago; recibido: number | null } {
  if (total === 0) {
    // Si cambió la cuenta, no convertir un cobro en una cortesía.
    const sinPagos = b.pagos === undefined || (Array.isArray(b.pagos) && b.pagos.length === 0)
    if (!sinPagos || (b.recibido ?? 0) !== 0 || (b.vuelto !== undefined && b.vuelto !== 0)) {
      throw invalido('Una venta de Gs. 0 no admite pagos, dinero recibido ni vuelto. Revisá la cuenta.')
    }
    return { partes: [], medio: vacio(b.medio) ? 'efectivo' : medioPago(b.medio), recibido: null }
  }
  const partes = vacio(b.pagos)
    ? partesPago([{ medio: medioPago(b.medio), importe: total }])
    : partesPago(b.pagos)
  const cobrado = partes.reduce((s, x) => s + x.importe, 0)
  const exceso = cobrado - total
  if (exceso < 0) throw invalido(`Las partes del cobro suman ${gs(cobrado)}: faltan ${gs(-exceso)} para el total (${gs(total)}).`)
  const medio = medioPrincipal(partes)
  const efectivo = partes.filter((x) => x.medio === 'efectivo').reduce((s, x) => s + x.importe, 0)
  const vuelto = vacio(b.vuelto) ? null : importeGs(b.vuelto, 'el vuelto', 0)
  let recibido: number | null = null
  if ((efectivo > 0 || vuelto) && !vacio(b.recibido)) {
    recibido = importeGs(b.recibido, 'lo que entregó el cliente', 0)
    const que = efectivo === total ? 'el total' : 'la parte en efectivo'
    if (recibido < efectivo) throw invalido(`Lo que entregó el cliente (${gs(recibido)}) no alcanza para ${que} (${gs(efectivo)}).`)
  }
  if (exceso > 0 && (efectivo > 0 || vuelto === null)) {
    throw invalido(`Las partes del cobro suman ${gs(cobrado)}: pasan el total (${gs(total)}) por ${gs(exceso)}.`)
  }
  if (vuelto !== null && vuelto !== (recibido ?? efectivo) - efectivo + exceso) {
    throw invalido('El vuelto no coincide con el cobro. Revisá el total y los importes.')
  }
  if (exceso > 0) {
    recibido ??= 0
    partes.push({ medio: 'efectivo', importe: -exceso, banco: '', chequeNumero: '' })
  }
  return { partes, medio, recibido }
}

export const leerCliente = (b: Record<string, unknown>) => ({
  nombre: textoOpcional(b.clienteNombre, 'El nombre del cliente', 120) ?? '',
  ruc: textoOpcional(b.clienteRuc, 'El RUC o CI del cliente', 30) ?? '',
  direccion: textoOpcional(b.clienteDireccion, 'La dirección del cliente', 120) ?? '',
})

/** Ver las ventas: el cajero (las de la caja abierta) y quien ve los reportes detallados (el administrador). */
const verVentas: MiddlewareHandler<Entorno> = async (c, next) => {
  const u = c.get('usuario')
  if (!puede(u, 'ventas.registrar') && !puede(u, 'reportes.detallados')) throw prohibido()
  await next()
}

/**
 * Lo que vende la caja, con lo que queda en SU depósito (Venta frente o Venta comedor) para el «Quedan N»: las cajas
 * no tienen `stock.ver` (no ven Depósitos), así que el stock que necesitan para vender se lo da esta ruta.
 */
rutasCaja.get('/ventas/productos', requiere('ventas.registrar'), async (c) => {
  const { tipo } = await puntoDelPedido(c)
  const filas = await todas<FilaProductoVenta>(
    c.env.DB, `${sqlProductoVenta(tipo)} WHERE p.activo = 1 AND ${columnaPrecio(tipo)} IS NOT NULL AND en_esta_caja ORDER BY s.orden, p.orden, p.nombre`,
  )
  return c.json<ProductoVenta[]>(filas.map((f) => ({
    id: f.id, codigo: f.codigo, nombre: f.nombre, sector: f.sector, sectorNombre: f.sector_nombre, precio: f.precio_venta!, iva: f.iva,
    categoriaId: f.categoria_id, imagen: f.imagen_clave, stock: f.stock,
    sinStock: !!f.sin_stock,
    porKilo: !!f.por_kilo,
  })))
})

async function puntoClientes(c: Context<Entorno>) {
  const punto = await puntoDelPedido(c)
  if (!punto.activo) throw prohibido('Solo para cajas activas.')
  return punto.id
}

const documentoVenta = "replace(replace(replace(v.cliente_ruc, '-', ''), '.', ''), ' ', '')"

function documentoCliente(valor: unknown) {
  const ruc = texto(valor, 'el RUC o CI', { max: 30 })
  const documento = ruc.replace(/[. -]/g, '')
  if (!/^\d+$/.test(documento)) throw invalido('RUC o CI inválido.')
  if (documento === '1') throw conflicto('documento_reservado', 'El RUC 1 está reservado para Varios.')
  return { ruc, documento }
}

function datosCliente(b: Record<string, unknown>) {
  const nombre = texto(b.nombre, 'el nombre', { max: 120 })
  const direccion = textoOpcional(b.direccion, 'La dirección', 120) ?? ''
  return { nombre, direccion, ...documentoCliente(b.ruc) }
}

const clienteDuplicado = () => conflicto('cliente_duplicado', 'El RUC o CI ya está registrado.')

function tarifaCliente(c: Context<Entorno>, b: Record<string, unknown>) {
  if (!('mayorista' in b)) return null
  if (!puede(c.get('usuario'), 'clientes.mayorista')) throw prohibido('La tarifa la asigna Administración.')
  if (typeof b.mayorista !== 'boolean') throw invalido('Indicá si el cliente es mayorista.')
  return Number(b.mayorista)
}

// Un documento histórico sigue ocupado salvo que haya sido retirado explícitamente del padrón.
const libreEnHistorial = `(EXISTS (SELECT 1 FROM clientes_retirados WHERE documento = ?)
  OR NOT EXISTS (SELECT 1 FROM ventas v
    WHERE v.anulada_en IS NULL AND v.cliente_nombre <> '' AND ${documentoVenta} = ?))`

async function crearCliente(c: Context<Entorno>) {
  const punto = await puntoClientes(c)
  const b = await cuerpo(c)
  const mayorista = tarifaCliente(c, b) ?? 0
  const { nombre, ruc, documento, direccion } = datosCliente(b)
  const resultado = await ejecutar(c.env.DB, `
    INSERT INTO clientes (documento, nombre, ruc, direccion, punto, usuario_id, creado_en, mayorista)
    SELECT ?, ?, ?, ?, ?, ?, ?, ? WHERE ${libreEnHistorial} ON CONFLICT(documento) DO NOTHING`,
    documento, nombre, ruc, direccion, punto, c.get('usuario').id, ahora().fecha, mayorista, documento, documento)
  if (!resultado.meta.changes) throw clienteDuplicado()
  return c.json({ nombre, ruc, direccion })
}

rutasCaja.post('/ventas/clientes/nuevo', requiere('ventas.registrar'), crearCliente)
rutasCaja.post('/clientes', requiere('clientes.gestionar'), crearCliente)

// El punto de origen no cambia. Sin permiso de tarifa tampoco se puede trasladar un precio
// mayorista a otro documento. Validar todo en la escritura por si otra caja acaba de darlo de alta.
rutasCaja.patch('/clientes', requiere('clientes.gestionar'), async (c) => {
  const b = await cuerpo(c)
  const mayorista = tarifaCliente(c, b)
  const anterior = documentoCliente(b.rucAnterior).documento
  const { nombre, ruc, documento, direccion } = datosCliente(b)
  const puedeTrasladar = anterior === documento || puede(c.get('usuario'), 'clientes.mayorista')
  const cambio = await ejecutar(c.env.DB, `
    UPDATE clientes SET nombre = ?, ruc = ?, documento = ?, direccion = ?, mayorista = coalesce(?, mayorista)
    WHERE documento = ? AND (? OR mayorista = 0)
      AND (documento = ? OR (NOT EXISTS (SELECT 1 FROM clientes WHERE documento = ?) AND ${libreEnHistorial}))`,
    nombre, ruc, documento, direccion, mayorista, anterior, puedeTrasladar, documento, documento, documento, documento)
  if (!cambio.meta.changes) {
    const actual = await una<{ mayorista: number }>(c.env.DB, 'SELECT mayorista FROM clientes WHERE documento = ?', anterior)
    if (!actual) throw noEncontrado('No se encontró ese cliente.')
    if (!puedeTrasladar && actual.mayorista) throw prohibido('Pedile a Administración que cambie este RUC o CI.')
    throw clienteDuplicado()
  }
  return c.json({ nombre, ruc, direccion })
})

rutasCaja.delete('/clientes', requiere('clientes.gestionar'), async (c) => {
  const { documento } = documentoCliente((await cuerpo(c)).ruc)
  const cambio = await ejecutar(c.env.DB, 'DELETE FROM clientes WHERE documento = ?', documento)
  if (!cambio.meta.changes) throw noEncontrado('No se encontró ese cliente.')
  return c.json({ borrado: true })
})

// POST para no dejar documentos en la URL. SQLite solo pasa a minúsculas las letras ASCII.
const nombreBuscable = [...'áéíóúüñÁÉÍÓÚÜÑ'].reduce((sql, letra) =>
  `replace(${sql}, '${letra}', '${letra.normalize('NFD')[0]}')`, 'nombre')

rutasCaja.get('/clientes', requiere('clientes.gestionar'), async (c) => {
  const tarifa = puede(c.get('usuario'), 'clientes.mayorista')
  const filas = await todas<{ nombre: string; ruc: string; direccion: string; punto: string; mayorista: number }>(c.env.DB, `
    SELECT nombre, ruc, direccion, punto, mayorista FROM clientes ORDER BY lower(${nombreBuscable}), documento`)
  return c.json(filas.map(({ mayorista, ...cliente }) => tarifa ? { ...cliente, mayorista: !!mayorista } : cliente))
})

// Padrón global: el documento es único incluso entre puntos. No exponer la marca en la búsqueda del vendedor.
rutasCaja.post('/clientes/buscar', requiere('clientes.mayorista'), async (c) => {
  const buscar = texto((await cuerpo(c)).buscar, 'la búsqueda', { max: 150 })
    .normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[.\-]/g, '')
  if (buscar.length < 2) return c.json([])
  const filas = await todas<{ nombre: string; ruc: string; mayorista: number }>(c.env.DB, `
    SELECT nombre, ruc, mayorista FROM clientes
    WHERE instr(lower(${nombreBuscable}), ?) OR instr(documento, ?)
    ORDER BY nombre, documento LIMIT 25`, buscar, buscar.replace(/ /g, '') || '-')
  return c.json(filas.map((f) => ({ ...f, mayorista: !!f.mayorista })))
})

rutasCaja.patch('/clientes/mayorista', requiere('clientes.mayorista'), async (c) => {
  const b = await cuerpo(c)
  const documento = texto(b.ruc, 'el RUC o CI', { max: 30 }).replace(/[. -]/g, '')
  if (typeof b.mayorista !== 'boolean') throw invalido('Indicá si el cliente es mayorista.')
  const cambio = await ejecutar(c.env.DB, 'UPDATE clientes SET mayorista = ? WHERE documento = ?', Number(b.mayorista), documento)
  if (!cambio.meta.changes) throw noEncontrado('No se encontró ese cliente.')
  return c.json({ mayorista: b.mayorista })
})

rutasCaja.post('/ventas/clientes', requiere('ventas.registrar'), async (c) => {
  const punto = await puntoClientes(c)
  const buscar = textoOpcional((await cuerpo(c)).buscar, 'La búsqueda', 150) ?? ''
  const palabras = buscar.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[.\-]/g, '').split(/\s+/).filter(Boolean)
  if (palabras.join('').length < 2) return c.json([])
  const clientes = await todas<ReturnType<typeof leerCliente>>(c.env.DB, `
    WITH datos AS (
      SELECT nombre, ruc, direccion, documento, 1 AS registrado, 0 AS numero FROM clientes WHERE punto = ?
      UNION ALL
      SELECT v.cliente_nombre, v.cliente_ruc, v.cliente_direccion, ${documentoVenta}, 0, v.numero
      FROM ventas v JOIN cajas k ON k.id = v.caja_id
      WHERE k.punto = ? AND v.anulada_en IS NULL AND v.cliente_nombre <> ''
        AND (lower(v.cliente_nombre) <> 'varios' OR v.cliente_ruc <> '')
        AND NOT EXISTS (SELECT 1 FROM clientes_retirados r WHERE r.documento = ${documentoVenta})
    ), ultimos AS (
      SELECT *, lower(${nombreBuscable}) AS nombre_busca, row_number() OVER (
        PARTITION BY coalesce(nullif(documento, ''), 'nombre:' || nombre || direccion)
        ORDER BY registrado DESC, numero DESC
      ) AS fila FROM datos
    )
    SELECT nombre, ruc, direccion FROM ultimos WHERE fila = 1 AND documento <> '1'
      AND ${palabras.map(() => "instr(nombre_busca || ' ' || documento, ?) > 0").join(' AND ')}
    ORDER BY registrado DESC, numero DESC, nombre LIMIT 12`, punto, punto, ...palabras)
  return c.json(clientes)
})

interface FilaVenta {
  id: string
  numero: number
  caja_id: string
  caja_cerrada: number
  cliente_nombre: string
  cliente_ruc: string
  cliente_direccion: string
  subtotal: number
  descuento: number
  motivo_descuento: string
  total: number
  medio: MedioPago
  recibido: number | null
  usuario_id: string
  usuario_nombre: string
  punto: string
  punto_nombre: string | null
  fecha: string
  dia: string
  anulada_en: string | null
  motivo_anulacion: string | null
  mesa: string | null
}

const SQL_VENTA = `SELECT v.id, v.numero, v.caja_id, k.cerrada_en IS NOT NULL AS caja_cerrada, v.cliente_nombre, v.cliente_ruc, v.cliente_direccion, v.subtotal, v.descuento, v.motivo_descuento, v.total, v.medio, v.recibido,
    v.usuario_id, u.nombre AS usuario_nombre, k.punto, pv.nombre AS punto_nombre, v.fecha, v.dia, v.anulada_en, v.motivo_anulacion,
    (SELECT me.nombre FROM mesa_cuentas mc JOIN mesas me ON me.id = mc.mesa_id WHERE mc.venta_id = v.id) AS mesa
  FROM ventas v JOIN usuarios u ON u.id = v.usuario_id JOIN cajas k ON k.id = v.caja_id LEFT JOIN puntos_venta pv ON pv.id = k.punto`

export const numeroFactura = (prefijo: string, numero: number) => `${prefijo}-${String(numero).padStart(7, '0')}`

export async function leerVentas(db: BaseD1, where = '', ...params: ValorSQL[]): Promise<Venta[]> {
  const filas = await todas<FilaVenta>(db, `${SQL_VENTA} ${where} ORDER BY v.numero DESC`, ...params)
  const ids = filas.map((f) => f.id)
  const [items, facturas, pagos] = await Promise.all([
    todasPorTrozos<{ venta_id: string; producto_id: string; nombre: string; cantidad: number; precio_unitario: number; subtotal: number; iva: Iva; codigo: string | null; peso_gramos: number | null; comensal: string }>(
      db, ids, (m) => `SELECT i.venta_id, i.producto_id, i.nombre, i.cantidad, i.precio_unitario, i.subtotal, i.iva, p.codigo, i.peso_gramos, i.comensal
        FROM venta_items i LEFT JOIN productos p ON p.id = i.producto_id WHERE i.venta_id IN (${m}) ORDER BY i.orden`,
    ),
    todasPorTrozos<FilaFactura>(db, ids, (m) => `${SQL_FACTURA} WHERE venta_id IN (${m})`),
    todasPorTrozos<{ venta_id: string; medio: MedioPago; importe: number; banco: string; cheque_numero: string }>(
      db, ids, (m) => `SELECT venta_id, medio, importe * signo AS importe, banco, cheque_numero FROM venta_pagos WHERE venta_id IN (${m}) ORDER BY venta_id, orden`,
    ),
  ])
  const porVenta = agruparPorId(items, (i) => i.venta_id)
  const cobros = agruparPorId(pagos, (p) => p.venta_id)
  const comprobantes = new Map(facturas.map((x) => [x.venta_id, x]))
  return filas.map((f) => {
    const fac = comprobantes.get(f.id)
    const partes = cobros.get(f.id) ?? []
    return {
      id: f.id,
      numero: f.numero,
      cajaId: f.caja_id,
      cajaCerrada: !!f.caja_cerrada,
      clienteNombre: f.cliente_nombre,
      clienteRuc: f.cliente_ruc,
      clienteDireccion: f.cliente_direccion,
      subtotal: f.subtotal,
      descuento: f.descuento,
      motivoDescuento: f.motivo_descuento,
      total: f.total,
      medio: f.medio,
      pagos: partes.map((x) => ({ medio: x.medio, importe: x.importe, banco: x.banco, chequeNumero: x.cheque_numero })),
      recibido: f.recibido,
      // El efectivo neto es negativo cuando el cajón financió parte del vuelto.
      vuelto: f.recibido !== null
        ? f.recibido - (partes.length
          ? partes.filter((x) => x.medio === 'efectivo').reduce((s, x) => s + x.importe, 0)
          : f.total)
        : null,
      usuarioId: f.usuario_id,
      usuarioNombre: f.usuario_nombre,
      punto: f.punto,
      puntoNombre: f.punto_nombre ?? f.punto,
      fecha: f.fecha,
      dia: f.dia,
      anulada: f.anulada_en !== null,
      anuladaEn: f.anulada_en,
      motivoAnulacion: f.motivo_anulacion,
      mesa: f.mesa,
      items: (porVenta.get(f.id) ?? []).map((i): VentaItem => ({
        productoId: i.producto_id, nombre: i.nombre, cantidad: i.cantidad, precioUnitario: i.precio_unitario, subtotal: i.subtotal, iva: i.iva, codigo: i.codigo ?? '',
        pesoGramos: i.peso_gramos, comensal: i.comensal,
      })),
      factura: fac ? aFactura(fac) : null,
    }
  })
}

export async function unaVenta(db: BaseD1, id: string): Promise<Venta> {
  const [v] = await leerVentas(db, 'WHERE v.id = ?', id)
  if (!v) throw noEncontrado('No se encontró esa venta.')
  return v
}

rutasCaja.get('/ventas', verVentas, async (c) => {
  const q = c.req.query()
  const db = c.env.DB
  const u = c.get('usuario')
  const todasLasCajas = puede(u, 'reportes.detallados')
  const partes: string[] = []
  const params: ValorSQL[] = []
  // El vendedor ve las últimas cinco de la caja abierta de su punto y de ninguna otra.
  let suCaja: { id: string; tipo: TipoPunto } | null = null
  if (!todasLasCajas) {
    const punto = await puntoDelPedido(c)
    const abierta = await cajaAbierta(db, punto.id)
    if (!abierta) return c.json<Venta[]>([])
    suCaja = { id: abierta.id, tipo: punto.tipo }
    partes.push(`v.id IN (SELECT id FROM ventas WHERE caja_id = ? ORDER BY numero DESC LIMIT ${VENTAS_RECIENTES})`)
    params.push(abierta.id)
  } else if (!vacio(q.caja)) {
    partes.push('v.caja_id = ?')
    params.push(texto(q.caja, 'la caja', { max: 100 }))
  }
  const desde = diaOpcional(q.desde, 'La fecha desde')
  const hasta = diaOpcional(q.hasta, 'La fecha hasta')
  if (desde) { partes.push('v.dia >= ?'); params.push(desde) }
  if (hasta) { partes.push('v.dia <= ?'); params.push(hasta) }
  // El origen abarca todas las aperturas del período, también las ya cerradas.
  if (todasLasCajas) {
    if (!vacio(q.tipoPunto)) {
      if (q.tipoPunto !== 'comedor' && q.tipoPunto !== 'frente') throw invalido('Origen incorrecto.')
      partes.push('pv.tipo = ?')
      params.push(q.tipoPunto)
    }
    if (!vacio(q.usuario)) { partes.push('v.usuario_id = ?'); params.push(texto(q.usuario, 'el usuario', { max: 100 })) }
    if (!vacio(q.cajaDe)) { partes.push('k.punto = ?'); params.push(texto(q.cajaDe, 'la caja', { max: 100 })) }
  }
  const ventas = await leerVentas(db, partes.length ? `WHERE ${partes.join(' AND ')}` : '', ...params)
  // Las cajas: hasta cuándo pueden anular ellas mismas la venta que les toca (ver `anulablePorLaCaja`).
  if (suCaja && puede(u, 'ventas.anular_propia') && !puede(u, 'ventas.anular')) {
    const ultima = await anulablePorLaCaja(db, suCaja.id, suCaja.tipo, u.id)
    for (const v of ventas) v.anulableHasta = anulablePropiaHasta(v, ultima)
  }
  return c.json<Venta[]>(ventas)
})

/** Cuántas ventas ve el vendedor al lado de la venta en curso. */
const VENTAS_RECIENTES = 5

/**
 * Comedor: la última venta del usuario. En Frente además tiene que ser la última de la caja.
 * Cuentan también las anuladas: anulada la última, la anterior no pasa a ser anulable.
 */
async function anulablePorLaCaja(db: BaseD1, cajaId: string, tipo: TipoPunto, usuarioId: string) {
  if (tipo !== 'frente') {
    const f = await una<{ id: string }>(db, 'SELECT id FROM ventas WHERE caja_id = ? AND usuario_id = ? ORDER BY numero DESC LIMIT 1', cajaId, usuarioId)
    return f?.id ?? null
  }
  const f = await una<{ id: string; usuario_id: string }>(db, 'SELECT id, usuario_id FROM ventas WHERE caja_id = ? ORDER BY numero DESC LIMIT 1', cajaId)
  return f?.usuario_id === usuarioId ? f.id : null
}

const mensajeAnularPropia = (tipo: TipoPunto) => tipo === 'frente'
  ? `Solo podés anular la última venta de la caja durante ${MINUTOS_ANULAR_PROPIA} minutos. Pedile al administrador que la anule.`
  : `Solo podés anular tu última venta durante ${MINUTOS_ANULAR_PROPIA} minutos. Pedile al administrador que la anule.`

/** Anular: el administrador cualquier venta (`ventas.anular`); las cajas, solo su última y por poco tiempo (`ventas.anular_propia`). */
const puedeAnular: MiddlewareHandler<Entorno> = async (c, next) => {
  const u = c.get('usuario')
  if (!puede(u, 'ventas.anular') && !puede(u, 'ventas.anular_propia')) throw prohibido('Una venta mal hecha la anula el administrador: pedíselo.')
  await next()
}

rutasCaja.get('/ventas/:id', verVentas, async (c) => c.json<Venta>(await unaVenta(c.env.DB, c.req.param('id'))))

// La cotización y el cobro consultan el padrón independientemente. No se acepta una tarifa del navegador.
async function cotizarVenta(db: BaseD1, punto: PuntoVenta, b: Record<string, unknown>) {
  const cliente = leerCliente(b)
  const documento = cliente.ruc.replace(/[. -]/g, '')
  const mayorista = documento && documento !== '1' && await una<{ nombre: string }>(db,
    'SELECT nombre FROM clientes WHERE documento = ? AND punto = ? AND mayorista = 1', documento, punto.id)
  if (mayorista && mayorista.nombre !== cliente.nombre) throw invalido('El nombre no coincide con el documento. Volvé a seleccionar al cliente.')
  if (!Array.isArray(b.items) || b.items.length === 0) throw invalido('Agregá al menos un producto a la venta.')
  if (b.items.length > MAX_RENGLONES) throw invalido('Son demasiados productos en una sola venta.')
  const crudos = (b.items as unknown[]).map((x) => (x && typeof x === 'object' ? x : {}) as Record<string, unknown>)
  const ids = crudos.map((x) => texto(x.productoId, 'el producto', { max: 100 }))
  const productos = await productosDeVenta(db, punto.tipo, ids)
  // Cada renglón se factura por separado. Solo la salida de stock se agrupa en sentenciasVenta.
  const lineas = crudos.map((x, i): LineaVenta => {
    const p = productos.get(ids[i])
    if (!p) throw invalido('Ese producto no existe. Recargá la página y probá de nuevo.')
    controlarVendible(p, punto.tipo)
    const precioUnitario = mayorista ? p.precio_mayorista : p.precio_venta
    if (precioUnitario === null) throw invalido(`Falta definir el precio de «${p.nombre}» para este cliente. Consultá con Administración.`)
    if (p.por_kilo) {
      const gramos = pesoPlato(x.pesoGramos)
      return { p, cantidad: 1, precioUnitario, subtotal: montoPlato(gramos, precioUnitario), pesoGramos: gramos, comensal: '' }
    }
    if (!vacio(x.pesoGramos)) throw invalido(`${p.nombre} se vende por unidad, no por peso.`)
    const n = x.cantidad
    if (typeof n !== 'number' || !Number.isInteger(n) || n < 1 || n > 100_000) throw invalido(`La cantidad de ${p.nombre} tiene que ser un número entero mayor que cero.`)
    return { p, cantidad: n, precioUnitario, subtotal: n * precioUnitario, pesoGramos: null, comensal: '' }
  })
  const subtotal = lineas.reduce((s, l) => s + l.subtotal, 0)
  return { cliente, lineas, subtotal }
}

rutasCaja.post('/ventas/cotizar', requiere('ventas.registrar'), async (c) => {
  const punto = await puntoDelPedido(c)
  if (!punto.activo) throw prohibido('Solo para cajas activas.')
  const { subtotal } = await cotizarVenta(c.env.DB, punto, await cuerpo(c))
  return c.json({ subtotal })
})

rutasCaja.post('/ventas', requiere('ventas.registrar'), async (c) => {
  const db = c.env.DB
  const u = c.get('usuario')
  const b = await cuerpo(c)
  const punto = await puntoDelPedido(c)
  const caja = await cajaAbiertaObligatoria(db, punto)
  controlarCajaDelDia(caja)
  const { cliente, lineas, subtotal } = await cotizarVenta(db, punto, b)
  if (b.subtotalEsperado !== undefined && b.subtotalEsperado !== subtotal) {
    throw conflicto('precio_modificado', 'Cambió el importe. Volvé a la venta y abrí Facturación de nuevo.')
  }
  const { descuento, motivoDescuento, total } = leerDescuento(b, subtotal)
  const { partes, medio, recibido } = leerCobro(b, total)
  const id = nuevoId()
  const { fecha, dia } = ahora()
  const sentencias = await sentenciasVenta(db, {
    id, cajaId: caja.id, usuarioId: u.id, fecha, dia, lineas, descuento, motivoDescuento, partes, medio, recibido, cliente,
  })
  try {
    await db.batch(sentencias)
  } catch (e) {
    if (esCajaCerrada(e)) throw cajaCerradaError()
    throw e
  }
  return c.json<Venta>(await unaVenta(db, id))
})

// Con la caja abierta, el vendedor puede anular su última venta dentro del plazo; cualquier otra se la pide
// al administrador. La anulación devuelve el stock y anula la factura. Una venta de mesa se anula entera
// y la mesa no se reabre.
rutasCaja.post('/ventas/:id/anular', puedeAnular, async (c) => {
  const db = c.env.DB
  const u = c.get('usuario')
  const b = await cuerpo(c)
  const motivo = texto(b.motivo, 'el motivo', { max: 300 })
  const venta = await unaVenta(db, c.req.param('id'))
  if (venta.anulada) throw conflicto('venta_anulada', 'Esa venta ya está anulada.')
  const caja = await una<{ cerrada_en: string | null; punto: PuntoCaja; punto_nombre: string | null }>(
    db, 'SELECT c.cerrada_en, c.punto, pv.nombre AS punto_nombre FROM cajas c LEFT JOIN puntos_venta pv ON pv.id = c.punto WHERE c.id = ?', venta.cajaId,
  )
  if (caja) soloSuCaja(u, { id: caja.punto, nombre: caja.punto_nombre ?? caja.punto })
  if (caja?.cerrada_en) throw conflicto('caja_cerrada', 'Esa venta es de una caja que ya se cerró: no se puede anular.')
  if (!puede(u, 'ventas.anular')) {
    const tipo = tipoDePunto(venta.punto)
    const ultima = await anulablePorLaCaja(db, venta.cajaId, tipo, u.id)
    if (!anulablePropiaHasta(venta, ultima)) throw prohibido(mensajeAnularPropia(tipo))
  }
  const movs = await todas<{ sector: SectorId; producto_id: string; deposito_id: string; lote: string | null; cantidad: number }>(
    db, `SELECT sector, producto_id, deposito_id, lote, cantidad FROM movimientos WHERE venta_id = ? AND tipo = 'venta'`, venta.id,
  )
  const { fecha, dia } = ahora()
  await db.batch([
    // Vuelve al stock lo que la venta había descontado (con el mismo tipo, en positivo), solo si la venta sigue sin
    // anular: el UPDATE que la anula va después en el mismo batch. Con dos anulaciones a la vez (doble clic, reintento)
    // las dos pasan el control de arriba, pero la segunda ya no devuelve el stock otra vez (M15).
    ...movs.filter((m) => m.cantidad < 0).map((m) => sentencia(
      db,
      `INSERT INTO movimientos (id, sector, producto_id, deposito_id, lote, tipo, cantidad, motivo, venta_id, usuario_id, fecha, dia)
       SELECT ?, ?, ?, ?, ?, 'venta', ?, ?, ?, ?, ?, ?
        WHERE EXISTS (SELECT 1 FROM ventas WHERE id = ? AND anulada_en IS NULL)`,
      nuevoId(), m.sector, m.producto_id, m.deposito_id, m.lote, -m.cantidad, `Anulación de la venta N° ${venta.numero}`, venta.id, u.id, fecha, dia,
      venta.id,
    )),
    sentencia(db, 'UPDATE ventas SET anulada_por = ?, anulada_en = ?, motivo_anulacion = ? WHERE id = ? AND anulada_en IS NULL', u.id, fecha, motivo, venta.id),
    sentencia(db, 'UPDATE facturas SET anulada_en = ? WHERE venta_id = ? AND anulada_en IS NULL', fecha, venta.id),
    sentenciaAuditoria(db, { tabla: 'ventas', registroId: venta.id, accion: 'anular', usuarioId: u.id, antes: venta, despues: { anulada: true, motivo } }),
  ])
  return c.json<Venta>(await unaVenta(db, venta.id))
})

// ---------- Factura preimpresa (M12): tres talonarios ----------

/**
 * Formato de la hoja de la imprenta Kike, el mismo en los tres talonarios (Chipa Tía, Chipa Tía Comedor y ChipaSticks
 * tienen las mismas columnas): OFICIO (216 × 330 mm) con original arriba y duplicado abajo, cada copia en media hoja
 * (165 mm). Medidas sacadas de la foto de la hoja vacía enderezada (perspectiva corregida, líneas rectas) y llevadas a
 * oficio (Mati, 2026-11-24: la hoja es oficio, no A4): la tabla va de x 9,6 a 206,4 mm y de y 65,2 a 157,7 mm en cada
 * copia. Se afinan en Caja → Factura con una hoja de prueba, talonario por talonario.
 */
const FORMATO_OFICIO = {
  version: 4,
  anchoHoja: 216,
  altoHoja: 330,
  margenIzquierdo: 0,
  margenSuperior: 0,
  tamanoLetra: 9,
  duplicado: { x: 0, y: 165 },
  contado: { x: 163, y: 41.6 },
  fecha: { x: 42.7, y: 41.8 },
  ruc: { x: 168.7, y: 51.1 },
  cliente: { x: 30.9, y: 50.9 },
  direccion: { x: 31.9, y: 58.4 },
  detalle: { x: 0, y: 76.3 },
  altoRenglon: 4.8,
  maxRenglones: 10,
  columnaCodigo: 11.1,
  columnaCantidad: 35.4,
  columnaDescripcion: 38.5,
  columnaPrecio: 145.7,
  columnaExentas: 165.6,
  columna5: 185.5,
  columna10: 204.9,
  subtotales: { x: 0, y: 125.1 },
  total: { x: 204.9, y: 132.3 },
  totalLetras: { x: 65.3, y: 132.3 },
  iva5: { x: 76.1, y: 140.1 },
  iva10: { x: 119.8, y: 140.1 },
  totalIva: { x: 176.4, y: 140.1 },
} satisfies Omit<ConfigFactura, 'talonario' | 'timbrado' | 'prefijo' | 'numeroInicial' | 'numeroFinal' | 'venceTimbrado'>

/**
 * Numeración de cada talonario. Comedor: Chipa Tía E.A.S. unipersonal, timbrado 18980642, 001-002 del 1501 al 2000
 * (la hoja de la foto era la 1775). ChipaSticks E.A.S.: timbrado 18116748, 001-001 del 601 al 900, vigente hasta el
 * 30/06/2026 según la hoja, pero Mati (2026-11-24) pidió no frenar por eso: sin fecha de vencimiento cargada (la 827
 * se usó de prueba). Chipa Tía (frente): sin timbrado todavía; se puede cargar en Caja → Factura, pero no hace falta.
 */
export const FACTURA_POR_DEFECTO: Record<TalonarioId, ConfigFactura> = {
  frente: { ...FORMATO_OFICIO, talonario: 'frente', timbrado: '', prefijo: '001-001', numeroInicial: 1, numeroFinal: 0, venceTimbrado: '' },
  comedor: { ...FORMATO_OFICIO, talonario: 'comedor', timbrado: '18980642', prefijo: '001-002', numeroInicial: 1775, numeroFinal: 2000, venceTimbrado: '2027-07-31' },
  // En la hoja de ChipaSticks (foto de Mati, oficio) «CONTADO» y «C.I. o RUC:» terminan unos 4 mm más a la derecha.
  chipasticks: { ...FORMATO_OFICIO, contado: { x: 167.5, y: 41.6 }, ruc: { x: 173, y: 51.1 }, talonario: 'chipasticks', timbrado: '18116748', prefijo: '001-001', numeroInicial: 828, numeroFinal: 900, venceTimbrado: '' },
}

/** Qué talonario usa cada lugar (se cambia en Caja → Factura). */
export const USOS_POR_DEFECTO: UsosFactura = { frente: 'frente', comedor: 'comedor', chipitas: 'chipasticks', envios: 'frente' }

/** La hoja es siempre oficio 216 × 330 partida a la mitad (Mati, 2026-11-30): no se elige el tamaño. */
const HOJA = { anchoHoja: 216, altoHoja: 330 } as const

/** El talonario Comedor quedó en la clave de siempre ('factura'), así no se pierde lo que ya estaba guardado. */
const claveFactura = (t: TalonarioId) => (t === 'comedor' ? 'factura' : `factura:${t}`)
const CLAVE_USOS = 'factura:usos'

export function leerTalonario(v: unknown): TalonarioId {
  if (v === undefined || v === null || v === '') return 'comedor'
  if (!(TALONARIOS as readonly unknown[]).includes(v)) throw invalido('Ese talonario no existe.')
  return v as TalonarioId
}

export async function leerConfigFactura(db: BaseD1, talonario: TalonarioId = 'comedor'): Promise<ConfigFactura> {
  return { ...(await configGuardada(db, talonario)), ...HOJA }
}

async function configGuardada(db: BaseD1, talonario: TalonarioId): Promise<ConfigFactura> {
  const base = FACTURA_POR_DEFECTO[talonario]
  const f = await una<{ valor: string }>(db, 'SELECT valor FROM configuracion WHERE clave = ?', claveFactura(talonario))
  if (!f) return { ...base }
  try {
    const guardada = JSON.parse(f.valor) as Partial<ConfigFactura>
    if ((guardada.version ?? 1) >= base.version) return { ...base, ...guardada, talonario }
    // Formato viejo (genérico A5, oficio estimado sin enderezar la foto, o A4): las posiciones no sirven para la hoja
    // oficio; solo se respeta la numeración si se cargó.
    if (!guardada.timbrado) return { ...base }
    const numeracion = { timbrado: guardada.timbrado, prefijo: guardada.prefijo, numeroInicial: guardada.numeroInicial, numeroFinal: guardada.numeroFinal, venceTimbrado: guardada.venceTimbrado }
    return { ...base, ...Object.fromEntries(Object.entries(numeracion).filter(([, v]) => v !== undefined)), talonario }
  } catch {
    return { ...base }
  }
}

export async function leerUsosFactura(db: BaseD1): Promise<UsosFactura> {
  const f = await una<{ valor: string }>(db, 'SELECT valor FROM configuracion WHERE clave = ?', CLAVE_USOS)
  const r = { ...USOS_POR_DEFECTO }
  if (!f) return r
  try {
    const guardado = JSON.parse(f.valor) as Partial<Record<UsoFactura, unknown>>
    for (const uso of USOS_FACTURA) if ((TALONARIOS as readonly unknown[]).includes(guardado[uso])) r[uso] = guardado[uso] as TalonarioId
  } catch { /* se queda con lo de siempre */ }
  return r
}

/** El número que le tocaría a la próxima factura del talonario (sin reservarlo). */
async function proximoNumero(db: BaseD1, config: ConfigFactura): Promise<number> {
  const f = await una<{ n: number | null }>(db, 'SELECT MAX(numero) AS n FROM facturas WHERE talonario = ? AND prefijo = ?', config.talonario, config.prefijo)
  return Math.max(f?.n ?? 0, config.numeroInicial - 1) + 1
}

function mm(v: unknown, campo: string, max = 400): number {
  if (typeof v !== 'number' || !Number.isFinite(v) || v < -50 || v > max) throw invalido(`${campo} tiene que ser un número de milímetros entre -50 y ${max}.`)
  return Math.round(v * 10) / 10
}

/** Administración puede reenviar la configuración completa si solo cambia la numeración. */
function exigirFormatoSinCambios(b: Record<string, unknown>, actual?: ConfigFactura) {
  for (const k of Object.keys(FORMATO_OFICIO) as (keyof typeof FORMATO_OFICIO)[]) {
    const enviado = b[k]
    const guardado = actual?.[k]
    if (enviado === undefined || enviado === guardado) continue
    if (typeof guardado === 'object' && enviado && typeof enviado === 'object' && 'x' in enviado && 'y' in enviado &&
      enviado.x === guardado.x && enviado.y === guardado.y) continue
    throw prohibido('Solo Dev puede calibrar la impresión de facturas.')
  }
}

function leerConfig(b: Record<string, unknown>, actual: ConfigFactura, puedeCalibrar: boolean): ConfigFactura {
  if (!puedeCalibrar) exigirFormatoSinCambios(b, actual)
  const r: ConfigFactura = { ...actual }
  if (b.timbrado !== undefined) r.timbrado = textoOpcional(b.timbrado, 'El timbrado', 20) ?? ''
  if (b.prefijo !== undefined) {
    const p = texto(b.prefijo, 'el establecimiento y punto de expedición', { max: 7 })
    if (!/^\d{3}-\d{3}$/.test(p)) throw invalido('El establecimiento y punto de expedición va como 001-001.')
    r.prefijo = p
  }
  if (b.numeroInicial !== undefined) {
    if (typeof b.numeroInicial !== 'number' || !Number.isInteger(b.numeroInicial) || b.numeroInicial < 1 || b.numeroInicial > 9_999_999) {
      throw invalido('El número inicial tiene que estar entre 1 y 9.999.999.')
    }
    r.numeroInicial = b.numeroInicial
  }
  if (b.numeroFinal !== undefined) {
    if (typeof b.numeroFinal !== 'number' || !Number.isInteger(b.numeroFinal) || b.numeroFinal < 0 || b.numeroFinal > 9_999_999) {
      throw invalido('El último número del talonario tiene que estar entre 0 (sin límite) y 9.999.999.')
    }
    r.numeroFinal = b.numeroFinal
  }
  if (b.venceTimbrado !== undefined) {
    const v = textoOpcional(b.venceTimbrado, 'El vencimiento del timbrado', 10) ?? ''
    if (v && !/^\d{4}-\d{2}-\d{2}$/.test(v)) throw invalido('El vencimiento del timbrado va como fecha (AAAA-MM-DD).')
    r.venceTimbrado = v
  }
  if (!puedeCalibrar) return r
  for (const k of ['margenIzquierdo', 'margenSuperior', 'altoRenglon', 'columnaCodigo', 'columnaCantidad', 'columnaDescripcion',
    'columnaPrecio', 'columnaExentas', 'columna5', 'columna10'] as const) {
    if (b[k] !== undefined) r[k] = mm(b[k], k)
  }
  if (b.tamanoLetra !== undefined) r.tamanoLetra = mm(b.tamanoLetra, 'El tamaño de letra', 30)
  if (b.maxRenglones !== undefined) {
    if (typeof b.maxRenglones !== 'number' || !Number.isInteger(b.maxRenglones) || b.maxRenglones < 1 || b.maxRenglones > 60) throw invalido('Los renglones tienen que estar entre 1 y 60.')
    r.maxRenglones = b.maxRenglones
  }
  for (const k of ['duplicado', 'fecha', 'contado', 'cliente', 'ruc', 'direccion', 'detalle', 'subtotales', 'total', 'totalLetras', 'iva5', 'iva10', 'totalIva'] as const) {
    if (b[k] === undefined) continue
    const p = (b[k] && typeof b[k] === 'object' ? b[k] : {}) as Record<string, unknown>
    r[k] = { x: mm(p.x, `${k} x`), y: mm(p.y, `${k} y`) }
  }
  r.version = FORMATO_OFICIO.version
  return r
}

const talonarioDelPedido = (c: Context<Entorno>) => leerTalonario(c.req.query('talonario'))

rutasCaja.get('/factura/config', requiere('facturas.generar'), async (c) => c.json<ConfigFactura>(await leerConfigFactura(c.env.DB, talonarioDelPedido(c))))

/** La próxima factura que va a salir, para que el administrador la compare con la hoja que sigue en el talonario. */
rutasCaja.get('/factura/proxima', requiere('facturas.configurar'), async (c) => {
  const config = await leerConfigFactura(c.env.DB, talonarioDelPedido(c))
  const numero = await proximoNumero(c.env.DB, config)
  return c.json({ numero, numeroCompleto: numeroFactura(config.prefijo, numero) })
})

rutasCaja.put('/factura/config', requiere('facturas.configurar', 'La numeración de la factura la configura Administración.'), async (c) => {
  const db = c.env.DB
  const talonario = talonarioDelPedido(c)
  const antes = await leerConfigFactura(db, talonario)
  const despues = leerConfig(await cuerpo(c), antes, esDev(c.get('usuario')))
  despues.talonario = talonario
  const clave = claveFactura(talonario)
  await db.batch([
    sentencia(db, 'INSERT INTO configuracion (clave, valor) VALUES (?, ?) ON CONFLICT(clave) DO UPDATE SET valor = excluded.valor', clave, JSON.stringify(despues)),
    sentenciaAuditoria(db, { tabla: 'configuracion', registroId: clave, accion: 'editar', usuarioId: c.get('usuario').id, antes, despues }),
  ])
  return c.json<ConfigFactura>(despues)
})

rutasCaja.get('/factura/usos', requiere('facturas.generar'), async (c) => c.json<UsosFactura>(await leerUsosFactura(c.env.DB)))

rutasCaja.put('/factura/usos', requiere('facturas.configurar', 'Qué talonario usa cada caja lo elige el administrador.'), async (c) => {
  const db = c.env.DB
  const b = await cuerpo(c)
  if (!esDev(c.get('usuario'))) exigirFormatoSinCambios(b)
  const antes = await leerUsosFactura(db)
  const despues = { ...antes }
  for (const uso of USOS_FACTURA) if (b[uso] !== undefined) despues[uso] = leerTalonario(b[uso])
  await db.batch([
    sentencia(db, 'INSERT INTO configuracion (clave, valor) VALUES (?, ?) ON CONFLICT(clave) DO UPDATE SET valor = excluded.valor', CLAVE_USOS, JSON.stringify(despues)),
    sentenciaAuditoria(db, { tabla: 'configuracion', registroId: CLAVE_USOS, accion: 'editar', usuarioId: c.get('usuario').id, antes, despues }),
  ])
  return c.json<UsosFactura>(despues)
})

/**
 * Deja registrada la factura de una venta o de un envío (de qué talonario y cuántas veces se imprimió). El número es
 * solo interno: Mati (2026-11-30) no quiere que el sistema controle la numeración de las hojas (no todas las facturas se
 * imprimen y se usan distintos talonarios), así que no frena por vencimiento ni por hojas. Dos a la vez: la segunda
 * toma el número siguiente.
 */
async function emitirFactura(db: BaseD1, config: ConfigFactura, de: { ventaId: string } | { envioId: string; items: VentaItem[] }, usuarioId: string) {
  const { fecha } = ahora()
  const ventaId = 'ventaId' in de ? de.ventaId : null
  const envioId = 'envioId' in de ? de.envioId : null
  for (let intento = 0; ; intento++) {
    try {
      await db.batch([sentencia(
        db,
        `INSERT INTO facturas (id, talonario, venta_id, envio_id, prefijo, numero, timbrado, usuario_id, fecha, items_envio)
         VALUES (?, ?, ?, ?, ?, MAX(COALESCE((SELECT MAX(numero) FROM facturas WHERE talonario = ? AND prefijo = ?), 0), ? - 1) + 1, ?, ?, ?, ?)`,
        nuevoId(), config.talonario, ventaId, envioId, config.prefijo, config.talonario, config.prefijo, config.numeroInicial, config.timbrado, usuarioId, fecha,
        'items' in de ? JSON.stringify(de.items) : null,
      )])
      return
    } catch (e) {
      if (intento < 2 && e instanceof Error && /UNIQUE/i.test(e.message) && !/venta_id|envio_id/.test(e.message)) continue
      // Otro pedido (doble clic en «Imprimir») ya la registró recién: es la misma factura, no un error (M15).
      if (e instanceof Error && /UNIQUE/i.test(e.message) && /venta_id|envio_id/.test(e.message)) return
      throw e
    }
  }
}

/**
 * Factura de una venta: la primera vez le asigna el número siguiente del talonario de su caja (o el inicial
 * configurado); las siguientes la reimprimen con el mismo número y el mismo talonario.
 */
/** Con qué talonario sale (o salió) la factura de una venta: el de su caja, o el que ya tiene. */
async function configDeVenta(db: BaseD1, venta: Venta): Promise<ConfigFactura> {
  if (venta.factura) return leerConfigFactura(db, venta.factura.talonario)
  const caja = await una<{ punto: PuntoCaja }>(db, 'SELECT punto FROM cajas WHERE id = ?', venta.cajaId)
  return leerConfigFactura(db, (await leerUsosFactura(db))[tipoDePunto(caja?.punto ?? 'frente')])
}

/**
 * La factura de una venta lista para imprimir, sin registrar nada (M8): la venta queda «facturada» recién cuando se
 * confirma la impresión con el POST.
 */
rutasCaja.get('/ventas/:id/factura', requiere('facturas.generar'), async (c) => {
  const venta = await unaVenta(c.env.DB, c.req.param('id'))
  if (venta.anulada) throw conflicto('venta_anulada', 'Esa venta está anulada: no se le puede imprimir factura.')
  return c.json<{ venta: Venta; config: ConfigFactura }>({ venta, config: await configDeVenta(c.env.DB, venta) })
})

rutasCaja.post('/ventas/:id/factura', requiere('facturas.generar'), async (c) => {
  const db = c.env.DB
  const u = c.get('usuario')
  const venta = await unaVenta(db, c.req.param('id'))
  if (venta.anulada) throw conflicto('venta_anulada', 'Esa venta está anulada: no se le puede imprimir factura.')
  const config = await configDeVenta(db, venta)
  if (venta.factura) await db.batch([sentencia(db, 'UPDATE facturas SET impresiones = impresiones + 1 WHERE id = ?', venta.factura.id)])
  else await emitirFactura(db, config, { ventaId: venta.id }, u.id)
  return c.json<{ venta: Venta; config: ConfigFactura }>({ venta: await unaVenta(db, venta.id), config })
})

/**
 * Factura de un envío a sucursal: sale a nombre de la sucursal, con el precio mayorista de cada
 * producto: si es de Chipitas, con su talonario (ChipaSticks); si no, con el de los envíos (Chipa Tía). Se arma como una venta para
 * imprimirla con la misma hoja.
 */
const facturaEnvios: MiddlewareHandler<Entorno> = async (c, next) => {
  const u = c.get('usuario')
  if (!puede(u, 'stock.mover') && !puede(u, 'facturas.generar')) throw prohibido('No tenés permiso para facturar envíos.')
  await next()
}

/** Un resumen por comprobante, incluso cuando se repartió un producto entre varios lotes. */
rutasCaja.get('/envios/hoy', requiere('stock.mover'), async (c) => {
  const sector = sectorPara(c.get('usuario'), c.req.query('sector'), true)
  const alcance = sqlMovimientoDelSector('p', 'u', sector)
  const filas = await todas<Omit<EnvioHoy, 'factura'> & { prefijo: string | null; numero: number | null }>(
    c.env.DB, `SELECT m.envio_id AS envioId, MAX(m.fecha) AS fecha, su.nombre AS sucursal, d.nombre AS deposito,
        COUNT(DISTINCT m.producto_id) AS productos, -SUM(m.cantidad) AS unidades, f.prefijo, f.numero
      FROM movimientos m
      JOIN productos p ON p.id = m.producto_id JOIN usuarios u ON u.id = m.usuario_id
      JOIN sucursales su ON su.id = m.sucursal_id JOIN depositos d ON d.id = m.deposito_id
      LEFT JOIN facturas f ON f.envio_id = m.envio_id
      WHERE m.tipo = 'envio' AND m.dia = ? AND m.envio_id IS NOT NULL AND ${alcance.sql}
      GROUP BY m.envio_id ORDER BY MAX(m.fecha) DESC, MAX(m.rowid) DESC`,
    diaPY(), ...alcance.params,
  )
  return c.json<EnvioHoy[]>(filas.map(({ prefijo, numero, ...envio }) => ({
    ...envio, factura: prefijo !== null && numero !== null ? numeroFactura(prefijo, numero) : null,
  })))
})

/** Talonario de la factura de un envío: el que ya tiene, el de Chipitas (ChipaSticks) o el de los demás envíos. */
async function configDeEnvio(db: BaseD1, envioId: string, doc: Venta): Promise<ConfigFactura> {
  if (doc.factura) return leerConfigFactura(db, doc.factura.talonario)
  const usos = await leerUsosFactura(db)
  const sectores = await todas<{ sector: SectorId }>(db, "SELECT DISTINCT sector FROM movimientos WHERE envio_id = ? AND tipo = 'envio'", envioId)
  return leerConfigFactura(db, sectores.length && sectores.every((x) => x.sector === 'chipitas') ? usos.chipitas : usos.envios)
}

/** La factura de un envío lista para imprimir, sin registrarla (M8). */
rutasCaja.get('/envios/:id/factura', facturaEnvios, async (c) => {
  const doc = await documentoEnvio(c.env.DB, c.req.param('id'), c.get('usuario'))
  return c.json<{ venta: Venta; config: ConfigFactura }>({ venta: doc, config: await configDeEnvio(c.env.DB, c.req.param('id'), doc) })
})

rutasCaja.post('/envios/:id/factura', facturaEnvios, async (c) => {
  const db = c.env.DB
  const u = c.get('usuario')
  const envioId = c.req.param('id')
  let doc = await documentoEnvio(db, envioId, u)
  const config = await configDeEnvio(db, envioId, doc)
  if (doc.factura) await db.batch([sentencia(db, 'UPDATE facturas SET impresiones = impresiones + 1 WHERE id = ?', doc.factura.id)])
  else await emitirFactura(db, config, { envioId, items: doc.items }, u.id)
  doc = await documentoEnvio(db, envioId, u)
  return c.json<{ venta: Venta; config: ConfigFactura }>({ venta: doc, config })
})

interface FilaFactura { id: string; talonario: TalonarioId; venta_id: string | null; envio_id: string | null; prefijo: string; numero: number; timbrado: string; fecha: string; impresiones: number; anulada_en: string | null }
const SQL_FACTURA = 'SELECT id, talonario, venta_id, envio_id, prefijo, numero, timbrado, fecha, impresiones, anulada_en FROM facturas'
const aFactura = (fac: FilaFactura): Factura => ({
  id: fac.id, talonario: fac.talonario, prefijo: fac.prefijo, numero: fac.numero, numeroCompleto: numeroFactura(fac.prefijo, fac.numero), timbrado: fac.timbrado,
  fecha: fac.fecha, impresiones: fac.impresiones, anulada: fac.anulada_en !== null,
})

/** Un renglón por producto. Las reimpresiones utilizan el detalle guardado al emitir. */
async function documentoEnvio(db: BaseD1, envioId: string, u: UsuarioSesion): Promise<Venta> {
  const filas = await todas<{ producto_id: string; nombre: string; codigo: string | null; precio_venta: number | null; precio_mayorista: number | null; iva: Iva; cantidad: number; sucursal: string; usuario: string; fecha: string; dia: string }>(
    db,
    `SELECT m.producto_id, p.nombre, p.codigo, p.precio_venta, p.precio_mayorista, p.iva, -SUM(m.cantidad) AS cantidad, su.nombre AS sucursal, us.nombre AS usuario, MIN(m.fecha) AS fecha, MIN(m.dia) AS dia
       FROM movimientos m JOIN productos p ON p.id = m.producto_id JOIN sucursales su ON su.id = m.sucursal_id JOIN usuarios us ON us.id = m.usuario_id
      WHERE m.envio_id = ? AND m.tipo = 'envio'
      GROUP BY m.producto_id ORDER BY MIN(m.rowid)`,
    envioId,
  )
  if (!filas.length) throw noEncontrado('No se encontró ese envío.')
  const limite = limiteEnvios(u)
  if (limite && filas.some((f) => f.dia < limite.desde || f.dia > limite.hasta)) {
    throw prohibido('Solo podés consultar los envíos de los últimos 7 días.')
  }
  const fac = await una<FilaFactura & { items_envio: string | null }>(db, 'SELECT * FROM facturas WHERE envio_id = ?', envioId)
  const items: VentaItem[] = fac?.items_envio ? JSON.parse(fac.items_envio) : filas.map((f) => {
    const precio = fac ? (f.precio_venta ?? 0) : f.precio_mayorista
    if (precio === null) throw invalido(`Falta el precio mayorista de «${f.nombre}». Cargalo en Productos antes de facturar el envío.`)
    return { productoId: f.producto_id, nombre: f.nombre, codigo: f.codigo ?? '', cantidad: f.cantidad, precioUnitario: precio, subtotal: Math.round(precio * f.cantidad), iva: f.iva }
  })
  const total = items.reduce((s, i) => s + i.subtotal, 0)

  return {
    id: envioId, numero: 0, cajaId: '', clienteNombre: filas[0].sucursal, clienteRuc: '', clienteDireccion: '',
    subtotal: total, descuento: 0, total, medio: 'efectivo', pagos: [], recibido: null, vuelto: null,
    usuarioId: '', usuarioNombre: filas[0].usuario, punto: '', puntoNombre: '', fecha: filas[0].fecha, dia: filas[0].dia, anulada: false, anuladaEn: null, motivoAnulacion: null,
    items, factura: fac ? aFactura(fac) : null,
  }
}
