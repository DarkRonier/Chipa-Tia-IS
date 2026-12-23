// M10: proveedores, compras y pagos a proveedores.
// - Proveedores: los cargan y editan el administrador y el supervisor. Los sectores solo los eligen al cargar una compra.
// - Compras: con fecha, comprobante, detalle, importe y vencimiento. Cada renglón con producto suma a su stock (tipo
//   'compra' en el libro de movimientos, en el sector del producto: la venta directa entra en el depósito de venta que
//   se elige entre los que reciben su categoría (por defecto Venta frente) y la materia prima en el depósito Materia prima). Toda la materia prima además crea su lote de materia prima
//   (E01) con el código del lote del proveedor (PPP-AAMMDD-N, uno por factura; ver lotesProveedor.ts), listo para elegir en la producción. El administrador y el supervisor compran
//   cualquier producto y pueden agregar renglones de texto libre (flete, servicio…), que no tocan el stock. Un sector
//   compra los productos cuya categoría el administrador habilitó para ese sector (solo cuenta la categoría).
// - Administración registra y anula pagos en efectivo o por transferencia, sin movimientos de caja.
//   El supervisor consulta el saldo. El trigger pagos_proveedor_sin_exceso protege los pagos simultáneos.
// - Anular: una compra sin pagos (y con sus lotes de materia prima sin usar) se anula y su stock se descuenta; un pago se anula y vuelve a quedar como saldo.
import { Hono } from 'hono'
import type { Alerta } from '../../shared/alertas'
import { gs } from '../../shared/dinero'
import { diaLegible, sumarDias } from '../../shared/hora'
import { puede } from '../../shared/permisos'
import {
  DEPOSITO, MEDIOS_PAGO, MEDIOS_PROVEEDOR, NOMBRE_MEDIO_PAGO, describirParte,
  type Compra, type CompraItem, type CuentaProveedor, type DepositoCompra, type EstadoCompra, type MedioPago, type PagoProveedor, type PartePago, type ProductoCompra,
  type CompraOperativa, type CompraVisible, type Proveedor, type ReporteCompras, type SectorId, type TipoProducto,
} from '../../shared/tipos'
import { sentenciaAuditoria, sentenciaAuditoriaSi } from '../auditoria'
import { agruparPorId, ahora, nuevoId, sentencia, todas, todasPorTrozos, una } from '../db'
import type { BaseD1, Entorno, SentenciaD1, UsuarioSesion, ValorSQL } from '../entorno'
import { conflicto, esStockInsuficiente, invalido, noEncontrado, prohibido } from '../errores'
import { esSector, requiere } from '../sesion'
import { CODIGO_VARIOS, esLoteProveedorRepetido, loteProveedorRepetido, nuevoLoteProveedor, SIN_PROVEEDOR } from '../lotesProveedor'
import { partesPago, sentenciasAnularMovimientoCaja } from './caja'
import { booleano, cuerpo, dia, diaOpcional, texto, textoOpcional } from '../validar'

export const rutasCompras = new Hono<Entorno>()

const MAX_RENGLONES = 100
const MAX_PRECIO = 1_000_000_000
const MAX_CANTIDAD = 1_000_000
const SOLO_PAGOS = 'Solo Administración puede registrar y anular pagos a proveedores.'

const vacio = (v: unknown) => v === undefined || v === null || v === ''
const igualNombre = (a: string, b: string) => a.localeCompare(b, 'es', { sensitivity: 'base' }) === 0
const guaranies = (n: number) => gs(n)

/** Lanza 400 si el cuerpo de un PATCH no trae ninguno de los campos editables. */
function algoParaCambiar(b: Record<string, unknown>, campos: string[]) {
  if (!campos.some((k) => b[k] !== undefined)) throw invalido('No hay nada para cambiar.')
}

/** Importe en guaraníes: entero ≥ `min`. */
function importe(v: unknown, campo: string, min = 0): number {
  if (vacio(v)) throw invalido(`Falta ${campo}.`)
  if (typeof v !== 'number' || !Number.isInteger(v)) throw invalido(`${campo[0].toUpperCase()}${campo.slice(1)} tiene que ser un número entero de guaraníes.`)
  if (v < min) throw invalido(min > 0 ? `${campo[0].toUpperCase()}${campo.slice(1)} tiene que ser mayor que cero.` : `${campo[0].toUpperCase()}${campo.slice(1)} no puede ser negativo.`)
  if (v > MAX_PRECIO * 1000) throw invalido(`${campo[0].toUpperCase()}${campo.slice(1)} es demasiado grande.`)
  return v
}

function medio(v: unknown): MedioPago {
  if (vacio(v)) throw invalido('Elegí el medio de pago.')
  if (!(MEDIOS_PAGO as unknown[]).includes(v)) throw invalido('El medio de pago no es válido.')
  return v as MedioPago
}

/** Fecha que no puede ser posterior a hoy. Vacía = hoy. */
function diaHastaHoy(v: unknown, campo: string, hoy: string): string {
  const d = diaOpcional(v, campo) ?? hoy
  if (d > hoy) throw invalido(`${campo} no puede ser posterior a hoy.`)
  return d
}

// ---------- Proveedores ----------

interface FilaProveedor {
  id: string
  nombre: string
  codigo: string | null
  ruc: string
  telefono: string
  notas: string
  activo: number
  saldo?: number
}

const aProveedor = (f: FilaProveedor, conSaldo: boolean): Proveedor => ({
  id: f.id, nombre: f.nombre, codigo: f.codigo ?? '', ruc: f.ruc, telefono: f.telefono, notas: f.notas, activo: !!f.activo,
  saldo: conSaldo ? f.saldo ?? 0 : null,
})

/** Lo que se debe de cada compra sin anular: total menos pagos sin anular. */
const SQL_SALDO_COMPRA = `(c.total - COALESCE((SELECT SUM(g.importe) FROM pagos_proveedor g WHERE g.compra_id = c.id AND g.anulado_en IS NULL), 0))`

const SQL_PROVEEDOR = `SELECT p.id, p.nombre, p.codigo, p.ruc, p.telefono, p.notas, p.activo,
    COALESCE((SELECT SUM(${SQL_SALDO_COMPRA}) FROM compras c WHERE c.proveedor_id = p.id AND c.anulada_en IS NULL), 0) AS saldo
  FROM proveedores p`

async function leerProveedor(db: BaseD1, id: string): Promise<FilaProveedor> {
  const f = await una<FilaProveedor>(db, `${SQL_PROVEEDOR} WHERE p.id = ?`, id)
  if (!f) throw noEncontrado('No se encontró ese proveedor.')
  return f
}

async function proveedorSinRepetir(db: BaseD1, nombre: string, propio: string | null) {
  const otro = (await todas<FilaProveedor>(db, 'SELECT id, nombre, activo FROM proveedores')).find((p) => p.id !== propio && igualNombre(p.nombre, nombre))
  if (!otro) return
  throw conflicto(
    'nombre_repetido',
    otro.activo ? `Ya hay un proveedor «${otro.nombre}».` : `Ya hay un proveedor «${otro.nombre}», desactivado. Activalo en vez de crear otro.`,
  )
}

/** Proveedor fijo para las compras sin proveedor identificado (migración 0012; lote VAR). No se lista ni se edita. */
export { SIN_PROVEEDOR }

const puedeVerProveedores = (u: UsuarioSesion) => puede(u, 'compras.registrar') || puede(u, 'proveedores.gestionar')

rutasCompras.get('/proveedores', async (c) => {
  const u = c.get('usuario')
  if (!puedeVerProveedores(u)) throw prohibido()
  const gestiona = puede(u, 'proveedores.gestionar')
  const todos = gestiona && ['1', 'true'].includes(c.req.query('todos') ?? '')
  const filas = await todas<FilaProveedor>(db(c), `${SQL_PROVEEDOR} WHERE p.id <> ? ${todos ? '' : 'AND p.activo = 1'}`, SIN_PROVEEDOR)
  filas.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
  return c.json<Proveedor[]>(filas.map((f) => aProveedor(f, puede(u, 'reportes.compras'))))
})

/** Código del lote del proveedor: 3 letras de la A a la Z (sin Ñ ni acentos). VAR es de las compras sin proveedor. */
function codigoProveedor(v: unknown): string {
  if (vacio(v)) throw invalido('Falta el código de 3 letras del proveedor (va en sus lotes: LAC-261218-1).')
  const codigo = texto(v, 'el código del proveedor', { max: 3 }).toUpperCase()
  if (!/^[A-Z]{3}$/.test(codigo)) throw invalido('El código del proveedor son 3 letras, de la A a la Z (sin Ñ ni acentos). Por ejemplo, LAC.')
  if (codigo === CODIGO_VARIOS) throw invalido('VAR es el código de las compras sin proveedor. Elegí otro.')
  return codigo
}

/** Sin código escrito: las 3 primeras letras del nombre y, si ya es de otro, cambia la última letra (LAC, LAA, LAB…). */
async function codigoLibre(db: BaseD1, nombre: string): Promise<string> {
  const letras = nombre.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z]/g, '')
  const base = (letras + 'XXX').slice(0, 3)
  const usados = new Set((await todas<{ codigo: string }>(db, 'SELECT codigo FROM proveedores WHERE codigo IS NOT NULL')).map((f) => f.codigo))
  usados.add(CODIGO_VARIOS)
  for (const c of [base, ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((x) => base.slice(0, 2) + x)]) if (!usados.has(c)) return c
  throw invalido('No se encontró un código libre para ese proveedor: escribí uno de 3 letras.')
}

async function codigoSinRepetir(db: BaseD1, codigo: string, propio: string | null) {
  const otro = await una<{ id: string; nombre: string }>(db, 'SELECT id, nombre FROM proveedores WHERE codigo = ? AND id <> ?', codigo, propio ?? '')
  if (otro) throw conflicto('codigo_repetido', `El código ${codigo} ya es de «${otro.nombre}». Elegí otro.`)
}

function datosProveedor(b: Record<string, unknown>, antes?: Proveedor) {
  return {
    nombre: b.nombre !== undefined || !antes ? texto(b.nombre, 'el nombre del proveedor', { max: 100 }) : antes.nombre,
    // Al crear sin código, se arma solo (ver codigoLibre); al editar, si se manda, se controla.
    codigo: !antes ? (vacio(b.codigo) ? '' : codigoProveedor(b.codigo)) : b.codigo !== undefined || !antes.codigo ? codigoProveedor(b.codigo) : antes.codigo,
    ruc: b.ruc !== undefined ? textoOpcional(b.ruc, 'El RUC', 30) ?? '' : antes?.ruc ?? '',
    telefono: b.telefono !== undefined ? textoOpcional(b.telefono, 'El teléfono', 40) ?? '' : antes?.telefono ?? '',
    notas: b.notas !== undefined ? textoOpcional(b.notas, 'Las notas', 300) ?? '' : antes?.notas ?? '',
  }
}

rutasCompras.post('/proveedores', requiere('proveedores.gestionar', 'Los proveedores los cargan el supervisor o el administrador.'), async (c) => {
  const b = await cuerpo(c)
  const base = db(c)
  const d = datosProveedor(b)
  await proveedorSinRepetir(base, d.nombre, null)
  if (!d.codigo) d.codigo = await codigoLibre(base, d.nombre)
  await codigoSinRepetir(base, d.codigo, null)
  const nuevo: Proveedor = { id: nuevoId(), ...d, activo: true, saldo: 0 }
  await base.batch([
    sentencia(base, 'INSERT INTO proveedores (id, nombre, codigo, ruc, telefono, notas, activo, creado_en) VALUES (?, ?, ?, ?, ?, ?, 1, ?)',
      nuevo.id, d.nombre, d.codigo, d.ruc, d.telefono, d.notas, ahora().fecha),
    sentenciaAuditoria(base, { tabla: 'proveedores', registroId: nuevo.id, accion: 'crear', usuarioId: c.get('usuario').id, despues: nuevo }),
  ])
  return c.json<Proveedor>(nuevo)
})

rutasCompras.patch('/proveedores/:id', requiere('proveedores.gestionar', 'Los proveedores los editan el supervisor o el administrador.'), async (c) => {
  const b = await cuerpo(c)
  const base = db(c)
  algoParaCambiar(b, ['nombre', 'codigo', 'ruc', 'telefono', 'notas', 'activo'])
  if (c.req.param('id') === SIN_PROVEEDOR) throw invalido('«Sin nombre» es fijo: no se puede editar.')
  const antes = aProveedor(await leerProveedor(base, c.req.param('id')), true)
  const despues: Proveedor = { ...antes, ...datosProveedor(b, antes) }
  if (b.activo !== undefined) despues.activo = booleano(b.activo, 'activo')
  if (despues.nombre !== antes.nombre) await proveedorSinRepetir(base, despues.nombre, antes.id)
  if (despues.codigo !== antes.codigo) await codigoSinRepetir(base, despues.codigo, antes.id)
  await base.batch([
    sentencia(base, 'UPDATE proveedores SET nombre = ?, codigo = ?, ruc = ?, telefono = ?, notas = ?, activo = ? WHERE id = ?',
      despues.nombre, despues.codigo, despues.ruc, despues.telefono, despues.notas, despues.activo, antes.id),
    sentenciaAuditoria(base, {
      tabla: 'proveedores', registroId: antes.id,
      accion: antes.activo && !despues.activo ? 'desactivar' : !antes.activo && despues.activo ? 'activar' : 'editar',
      usuarioId: c.get('usuario').id, antes, despues,
    }),
  ])
  return c.json<Proveedor>(despues)
})

// Historial de saldos de un proveedor: cada compra suma y cada pago resta.
rutasCompras.get('/proveedores/:id/cuenta', requiere('reportes.compras'), async (c) => {
  const base = db(c)
  const proveedor = aProveedor(await leerProveedor(base, c.req.param('id')), true)
  const [compras, pagos] = await Promise.all([
    todas<{ id: string; dia_compra: string; fecha: string; comprobante: string; total: number; renglones: number }>(
      base,
      `SELECT c.id, c.dia_compra, c.fecha, c.comprobante, c.total, (SELECT COUNT(*) FROM compra_items i WHERE i.compra_id = c.id) AS renglones
         FROM compras c WHERE c.proveedor_id = ? AND c.anulada_en IS NULL`,
      proveedor.id,
    ),
    todas<{ id: string; compra_id: string; dia_pago: string; fecha: string; comprobante: string; importe: number; medio: MedioPago; banco: string; cheque_numero: string }>(
      base,
      `SELECT g.id, g.compra_id, g.dia_pago, g.fecha, c.comprobante, g.importe, g.medio, g.banco, g.cheque_numero
         FROM pagos_proveedor g JOIN compras c ON c.id = g.compra_id
        WHERE g.proveedor_id = ? AND g.anulado_en IS NULL AND c.anulada_en IS NULL`,
      proveedor.id,
    ),
  ])
  const eventos = [
    ...compras.map((x) => ({
      tipo: 'compra' as const, id: x.id, compraId: x.id, dia: x.dia_compra, fecha: x.fecha, comprobante: x.comprobante,
      detalle: `Compra${x.comprobante ? ` ${x.comprobante}` : ''} (${x.renglones} ${x.renglones === 1 ? 'renglón' : 'renglones'})`,
      importe: x.total,
    })),
    ...pagos.map((x) => ({
      tipo: 'pago' as const, id: x.id, compraId: x.compra_id, dia: x.dia_pago, fecha: x.fecha, comprobante: x.comprobante,
      detalle: `Pago en ${describirParte({ medio: x.medio, banco: x.banco, chequeNumero: x.cheque_numero }).replace(NOMBRE_MEDIO_PAGO[x.medio], NOMBRE_MEDIO_PAGO[x.medio].toLowerCase())}${x.comprobante ? ` de la compra ${x.comprobante}` : ''}`,
      importe: x.importe,
    })),
  ].sort((a, b) => a.dia.localeCompare(b.dia) || (a.tipo === b.tipo ? 0 : a.tipo === 'compra' ? -1 : 1) || a.fecha.localeCompare(b.fecha))
  let saldo = 0
  const movimientos = eventos.map((e) => {
    saldo += e.tipo === 'compra' ? e.importe : -e.importe
    return { ...e, saldo }
  })
  const totalComprado = compras.reduce((s, x) => s + x.total, 0)
  const totalPagado = pagos.reduce((s, x) => s + x.importe, 0)
  return c.json<CuentaProveedor>({ proveedor, totalComprado, totalPagado, saldo: totalComprado - totalPagado, movimientos })
})

// ---------- Productos que se pueden comprar ----------

/**
 * Depósitos de venta directa (activos) que reciben la categoría de cada producto (sin categoría cuenta como «Otros»),
 * en el orden de los depósitos: Venta frente primero. Una compra de venta directa entra en uno de ellos (I1, ronda 2:
 * las bebidas también van a Venta comedor).
 */
async function depositosVentaDe(base: BaseD1, productoIds: string[]): Promise<Map<string, DepositoCompra[]>> {
  const mapa = new Map<string, DepositoCompra[]>()
  if (!productoIds.length) return mapa
  const filas = await todas<{ producto_id: string; id: string; nombre: string }>(base,
    `SELECT p.id AS producto_id, d.id, d.nombre
       FROM productos p
       LEFT JOIN (SELECT id FROM categorias WHERE sistema = 1 ORDER BY orden LIMIT 1) o ON 1 = 1
       JOIN deposito_categorias dc ON dc.categoria_id = COALESCE(p.categoria_id, o.id)
       JOIN depositos d ON d.id = dc.deposito_id AND d.tipo = 'venta' AND d.activo = 1
      WHERE p.id IN (SELECT value FROM json_each(?))
      ORDER BY d.orden, d.nombre`,
    JSON.stringify([...new Set(productoIds)]))
  for (const f of filas) mapa.set(f.producto_id, [...(mapa.get(f.producto_id) ?? []), { id: f.id, nombre: f.nombre }])
  return mapa
}

/** Depósito por defecto de una compra de venta directa: Venta frente si la recibe; si no, el primero que la recibe. */
const depositoPorDefecto = (posibles: DepositoCompra[]) => posibles.find((d) => d.id === DEPOSITO.venta)?.id ?? posibles[0]?.id ?? DEPOSITO.venta

/** Toda materia prima, de cualquier sector (Mati, 2026-12-18): al comprarla se crea su lote de materia prima (E01). */
const esLoteMP = (p: { tipo: TipoProducto }) => p.tipo === 'materia_prima'

interface FilaProductoCompra {
  id: string
  nombre: string
  unidad: string
  codigo: string
  sector: SectorId
  con_lotes: number
  activo: number
  deposito_default_id: string | null
  tipo: TipoProducto
  categoria_id: string | null
  categoria_nombre: string | null
  /** 1 si la categoría está activa y habilitada para el sector de quien compra (o si compra admin/supervisor). */
  habilitado: number
}

/**
 * Productos que `u` puede comprar. Un sector: los activos cuya categoría (activa) habilitó el administrador para ese
 * sector, sin importar qué sector figura en el producto. Administrador y supervisor: todos los productos activos.
 */
async function productosComprables(base: BaseD1, u: UsuarioSesion, ids?: string[]): Promise<FilaProductoCompra[]> {
  const sql = `SELECT p.id, p.nombre, p.unidad, p.codigo, p.sector, s.con_lotes, p.activo, p.tipo, p.categoria_id, p.deposito_default_id,
        k.nombre AS categoria_nombre,
        ${u.sector
          ? `CASE WHEN k.activo = 1 AND EXISTS (
               SELECT 1 FROM categorias_sectores x WHERE x.categoria_id = p.categoria_id AND x.sector = ?) THEN 1 ELSE 0 END`
          : '1'} AS habilitado
      FROM productos p
      JOIN sectores s ON s.id = p.sector
      LEFT JOIN categorias k ON k.id = p.categoria_id`
  const params: ValorSQL[] = u.sector ? [u.sector] : []
  if (ids) {
    if (!ids.length) return []
    return todas<FilaProductoCompra>(base, `${sql} WHERE p.id IN (SELECT value FROM json_each(?))`, ...params, JSON.stringify([...new Set(ids)]))
  }
  const filas = await todas<FilaProductoCompra>(base, `${sql} WHERE p.activo = 1 AND p.tipo <> 'elaborado' ORDER BY s.orden, k.orden, p.orden, p.nombre`, ...params)
  return filas.filter((f) => f.habilitado)
}

async function destinosCompra(base: BaseD1, productos: FilaProductoCompra[]) {
  const mapa = await depositosVentaDe(base, productos.filter((p) => p.tipo === 'reventa').map((p) => p.id))
  const internos = productos.filter((p) => p.tipo === 'insumo_interno')
  if (internos.length) {
    const almacenes = await todas<DepositoCompra>(base,
      `SELECT id, nombre FROM depositos WHERE tipo = 'almacen' AND activo = 1 AND borrado_en IS NULL
         AND id <> ? ORDER BY orden, nombre`, DEPOSITO.materiaPrima)
    for (const p of internos) {
      mapa.set(p.id, p.deposito_default_id ? almacenes.filter((d) => d.id === p.deposito_default_id) : almacenes)
    }
  }
  return mapa
}

rutasCompras.get('/compras/productos', requiere('compras.registrar'), async (c) => {
  const base = db(c)
  const filas = await productosComprables(base, c.get('usuario'))
  const depositos = await destinosCompra(base, filas)
  return c.json<ProductoCompra[]>(filas.map((f) => ({
    id: f.id, nombre: f.nombre, unidad: f.unidad, codigo: f.codigo, conLotes: esLoteMP(f),
    loteMP: esLoteMP(f), tipo: f.tipo,
    categoriaId: f.categoria_id, categoriaNombre: f.categoria_nombre,
    ...(f.tipo === 'insumo_interno' ? { depositoDefaultId: f.deposito_default_id, almacenes: depositos.get(f.id) ?? [] } : {}),
    ...(f.tipo === 'reventa' ? { depositosVenta: depositos.get(f.id) ?? [] } : {}),
  })))
})

// ---------- Lectura de compras ----------

interface FilaCompra {
  id: string
  proveedor_id: string
  proveedor_nombre: string
  sector: SectorId | null
  comprobante: string
  dia_compra: string
  vencimiento: string | null
  total: number
  pagado: number
  nota: string
  usuario_id: string
  usuario_nombre: string
  fecha: string
  anulada_en: string | null
  anulada_por_nombre: string | null
  motivo_anulacion: string | null
}

interface FilaItem {
  id: string
  compra_id: string
  producto_id: string | null
  producto_nombre: string | null
  sector: SectorId | null
  detalle: string
  cantidad: number
  precio_unitario: number
  subtotal: number
  lote: string | null
  vencimiento: string | null
  reventa: number | null
  /** Venta directa: depósito de venta en el que entró (lo pone `ponerDepositoVenta`). */
  deposito_venta: string | null
}

/**
 * En qué depósito de venta entró cada renglón de venta directa, según su movimiento de entrada. El mismo producto puede ir
 * en dos renglones a depósitos distintos (ronda 3): cada renglón toma, en orden, la entrada de su producto con su misma
 * cantidad (o, si no hay, la siguiente sin usar).
 */
async function ponerDepositoVenta(base: BaseD1, items: FilaItem[]) {
  const deVenta = items.filter((i) => i.reventa && i.producto_id)
  if (!deVenta.length) return
  const entradas = await todasPorTrozos<{ compra_id: string; producto_id: string; cantidad: number; nombre: string }>(
    base, [...new Set(deVenta.map((i) => i.compra_id))],
    (m) => `SELECT m.compra_id, m.producto_id, m.cantidad, d.nombre FROM movimientos m JOIN depositos d ON d.id = m.deposito_id
             WHERE m.compra_id IN (${m}) AND m.tipo = 'compra' AND m.cantidad > 0 ORDER BY m.rowid`,
  )
  const libres = new Map<string, { cantidad: number; nombre: string }[]>()
  for (const e of entradas) {
    const k = `${e.compra_id}|${e.producto_id}`
    libres.set(k, [...(libres.get(k) ?? []), { cantidad: e.cantidad, nombre: e.nombre }])
  }
  for (const i of deVenta) {
    const xs = libres.get(`${i.compra_id}|${i.producto_id}`) ?? []
    const j = Math.max(xs.findIndex((x) => x.cantidad === i.cantidad), 0)
    if (!xs.length) continue
    i.deposito_venta = xs[j].nombre
    xs.splice(j, 1)
  }
}

interface FilaPago {
  id: string
  compra_id: string
  proveedor_id: string
  proveedor_nombre: string
  comprobante: string
  dia_pago: string
  importe: number
  medio: MedioPago
  banco: string
  cheque_numero: string
  registro: string | null
  nota: string
  usuario_id: string
  usuario_nombre: string
  fecha: string
  anulado_en: string | null
  motivo_anulacion: string | null
}

const SQL_COMPRA = `SELECT c.id, c.proveedor_id, p.nombre AS proveedor_nombre, c.sector, c.comprobante, c.dia_compra, c.vencimiento,
    c.total, COALESCE((SELECT SUM(g.importe) FROM pagos_proveedor g WHERE g.compra_id = c.id AND g.anulado_en IS NULL), 0) AS pagado,
    c.nota, c.usuario_id, u.nombre AS usuario_nombre, c.fecha, c.anulada_en, a.nombre AS anulada_por_nombre, c.motivo_anulacion
  FROM compras c
  JOIN proveedores p ON p.id = c.proveedor_id
  JOIN usuarios u ON u.id = c.usuario_id
  LEFT JOIN usuarios a ON a.id = c.anulada_por`

const SQL_PAGO = `SELECT g.id, g.compra_id, g.proveedor_id, p.nombre AS proveedor_nombre, c.comprobante, g.dia_pago, g.importe, g.medio,
    g.banco, g.cheque_numero, g.registro, g.nota, g.usuario_id, u.nombre AS usuario_nombre, g.fecha, g.anulado_en, g.motivo_anulacion
  FROM pagos_proveedor g
  JOIN compras c ON c.id = g.compra_id
  JOIN proveedores p ON p.id = g.proveedor_id
  JOIN usuarios u ON u.id = g.usuario_id`

export const aPago = (f: FilaPago): PagoProveedor => ({
  id: f.id, compraId: f.compra_id, proveedorId: f.proveedor_id, proveedorNombre: f.proveedor_nombre, comprobante: f.comprobante,
  diaPago: f.dia_pago, importe: f.importe, medio: f.medio, banco: f.banco, chequeNumero: f.cheque_numero,
  registro: f.registro ?? f.id, nota: f.nota, usuarioId: f.usuario_id, usuarioNombre: f.usuario_nombre,
  fecha: f.fecha, anulado: f.anulado_en !== null, motivoAnulacion: f.motivo_anulacion,
})

function estadoDe(f: Pick<FilaCompra, 'anulada_en' | 'total' | 'pagado'>): EstadoCompra {
  if (f.anulada_en) return 'anulada'
  if (f.pagado >= f.total) return 'pagada'
  return f.pagado > 0 ? 'parcial' : 'pendiente'
}

function aCompra(f: FilaCompra, items: FilaItem[], hoy: string): Compra {
  const estado = estadoDe(f)
  const saldo = estado === 'anulada' ? 0 : f.total - f.pagado
  return {
    id: f.id,
    proveedorId: f.proveedor_id,
    proveedorNombre: f.proveedor_nombre,
    sector: f.sector,
    comprobante: f.comprobante,
    diaCompra: f.dia_compra,
    vencimiento: f.vencimiento,
    total: f.total,
    pagado: f.pagado,
    saldo,
    estado,
    vencida: saldo > 0 && f.vencimiento !== null && f.vencimiento < hoy,
    nota: f.nota,
    usuarioId: f.usuario_id,
    usuarioNombre: f.usuario_nombre,
    fecha: f.fecha,
    anuladaEn: f.anulada_en,
    anuladaPorNombre: f.anulada_por_nombre,
    motivoAnulacion: f.motivo_anulacion,
    items: items.map((i): CompraItem => ({
      id: i.id, productoId: i.producto_id, productoNombre: i.producto_nombre, sector: i.sector, detalle: i.detalle,
      cantidad: i.cantidad, precioUnitario: i.precio_unitario, subtotal: i.subtotal, lote: i.lote, vencimiento: i.vencimiento,
      depositoVenta: i.deposito_venta ?? null,
    })),
  }
}

export interface FiltroCompras {
  ids?: string[]
  /** Sector que la cargó. */
  sector?: SectorId | null
  desde?: string | null
  hasta?: string | null
  venceHasta?: string
  proveedor?: string | null
  estados?: EstadoCompra[]
}

export async function leerCompras(base: BaseD1, filtro: FiltroCompras = {}): Promise<Compra[]> {
  const partes: string[] = []
  const params: ValorSQL[] = []
  const si = (cond: boolean, sql: string, ...ps: ValorSQL[]) => {
    if (!cond) return
    partes.push(sql)
    params.push(...ps)
  }
  if (filtro.ids) {
    if (!filtro.ids.length) return []
    si(true, 'c.id IN (SELECT value FROM json_each(?))', JSON.stringify(filtro.ids))
  }
  si(!!filtro.sector, 'c.sector = ?', filtro.sector ?? null)
  si(!!filtro.desde, 'c.dia_compra >= ?', filtro.desde ?? null)
  si(!!filtro.hasta, 'c.dia_compra <= ?', filtro.hasta ?? null)
  si(!!filtro.venceHasta, 'c.vencimiento <= ?', filtro.venceHasta ?? null)
  si(!!filtro.proveedor, 'c.proveedor_id = ?', filtro.proveedor ?? null)
  const where = partes.length ? `WHERE ${partes.join(' AND ')}` : ''
  let filas = await todas<FilaCompra>(base, `${SQL_COMPRA} ${where} ORDER BY c.dia_compra DESC, c.fecha DESC, c.id`, ...params)
  if (filtro.estados?.length) filas = filas.filter((f) => filtro.estados!.includes(estadoDe(f)))
  const items = await todasPorTrozos<FilaItem>(
    base, filas.map((f) => f.id),
    (m) => `SELECT i.id, i.compra_id, i.producto_id, p.nombre AS producto_nombre, p.sector, i.detalle, i.cantidad, i.precio_unitario,
                   i.subtotal, i.lote, i.vencimiento, p.tipo IN ('reventa', 'insumo_interno') AS reventa, NULL AS deposito_venta
              FROM compra_items i LEFT JOIN productos p ON p.id = i.producto_id
             WHERE i.compra_id IN (${m}) ORDER BY i.compra_id, i.orden`,
  )
  await ponerDepositoVenta(base, items)
  const hoy = ahora().dia
  const detalle = agruparPorId(items, (i) => i.compra_id)
  return filas.map((f) => aCompra(f, detalle.get(f.id) ?? [], hoy))
}

async function leerPagos(base: BaseD1, where: string, ...params: ValorSQL[]): Promise<PagoProveedor[]> {
  return (await todas<FilaPago>(base, `${SQL_PAGO} ${where} ORDER BY g.dia_pago DESC, g.fecha DESC`, ...params)).map(aPago)
}

/** Lista explícita: un campo financiero nuevo no debe llegar al sector por defecto. */
function sinPagos(c: Compra): CompraOperativa {
  return {
    id: c.id, proveedorId: c.proveedorId, proveedorNombre: c.proveedorNombre, sector: c.sector,
    comprobante: c.comprobante, diaCompra: c.diaCompra, total: c.total, nota: c.nota,
    usuarioId: c.usuarioId, usuarioNombre: c.usuarioNombre, fecha: c.fecha, items: c.items,
    anuladaEn: c.anuladaEn, anuladaPorNombre: c.anuladaPorNombre, motivoAnulacion: c.motivoAnulacion,
  }
}

/** Detalle de una compra. Un sector solo ve las que cargó; los pagos requieren acceso a reportes de compras. */
async function compraVisible(base: BaseD1, u: UsuarioSesion, id: string): Promise<CompraVisible> {
  const [compra] = await leerCompras(base, { ids: [id] })
  if (!compra || (u.sector && compra.sector !== u.sector)) throw noEncontrado('No se encontró esa compra.')
  if (!puede(u, 'reportes.compras')) return sinPagos(compra)
  compra.pagos = await leerPagos(base, 'WHERE g.compra_id = ?', id)
  return compra
}

const ESTADOS: EstadoCompra[] = ['pendiente', 'parcial', 'pagada', 'anulada']

rutasCompras.get('/compras', requiere('compras.registrar'), async (c) => {
  const u = c.get('usuario')
  const q = c.req.query()
  const desde = diaOpcional(q.desde, 'La fecha desde')
  const hasta = diaOpcional(q.hasta, 'La fecha hasta')
  if (desde && hasta && desde > hasta) throw invalido('La fecha desde no puede ser posterior a la fecha hasta.')
  const estados = (q.estado ?? '').split(',').map((e) => e.trim()).filter(Boolean)
  const conPagos = puede(u, 'reportes.compras')
  if (estados.length && !conPagos) throw prohibido('No podés filtrar compras por estado de pago.')
  if (!estados.every((e) => (ESTADOS as string[]).includes(e))) throw invalido('El estado no es válido.')
  let sector: SectorId | null = null
  if (u.sector) {
    if (!vacio(q.sector) && q.sector !== u.sector) throw prohibido('Solo podés ver las compras de tu sector.')
    sector = u.sector
  } else if (!vacio(q.sector)) {
    if (!esSector(q.sector)) throw invalido('Sector desconocido.')
    sector = q.sector
  }
  const proveedor = vacio(q.proveedor) ? null : texto(q.proveedor, 'el proveedor', { max: 100 })
  const compras = await leerCompras(db(c), { sector, desde, hasta, proveedor, estados: estados as EstadoCompra[] })
  return c.json<CompraVisible[]>(conPagos ? compras : compras.map(sinPagos))
})

rutasCompras.get('/compras/:id', requiere('compras.registrar'), async (c) => {
  return c.json(await compraVisible(db(c), c.get('usuario'), c.req.param('id')))
})

// ---------- Cargar una compra ----------

/**
 * Cantidad de un renglón. La materia prima y el texto libre aceptan hasta 3 decimales (10,5 kg de queso, 2,25 l de
 * leche); lo de venta directa se vende por unidad, así que va entero (`entera`).
 */
function cantidadRenglon(v: unknown, entera: boolean, nombre: string): number {
  if (vacio(v) || v === 0) throw invalido(`Cargá la cantidad de ${nombre}.`)
  if (typeof v !== 'number' || !Number.isFinite(v)) throw invalido(`La cantidad de ${nombre} tiene que ser un número.`)
  if (v <= 0) throw invalido(`La cantidad de ${nombre} tiene que ser mayor que cero.`)
  if (v > MAX_CANTIDAD) throw invalido(`La cantidad de ${nombre} es demasiado grande.`)
  if (entera && !Number.isInteger(v)) throw invalido(`${nombre} se vende por unidad: la cantidad tiene que ser un número entero.`)
  const redondeada = Math.round(v * 1000) / 1000
  if (redondeada <= 0) throw invalido(`La cantidad de ${nombre} tiene que ser mayor que cero.`)
  return redondeada
}

function precioRenglon(v: unknown, nombre: string): number {
  if (vacio(v)) throw invalido(`Cargá el precio de ${nombre}.`)
  if (typeof v !== 'number' || !Number.isInteger(v)) throw invalido(`El precio de ${nombre} tiene que ser un número entero de guaraníes.`)
  if (v < 0) throw invalido(`El precio de ${nombre} no puede ser negativo.`)
  if (v > MAX_PRECIO) throw invalido(`El precio de ${nombre} es demasiado grande.`)
  return v
}

interface Renglon {
  id: string
  productoId: string | null
  sector: SectorId | null
  nombre: string
  detalle: string
  cantidad: number
  precio: number
  subtotal: number
  /** El código del lote del proveedor (solo materia prima); se completa al guardar la compra. */
  lote: string | null
  /** Materia prima: unidad, para crear su lote de materia prima. */
  loteMP: { unidad: string } | null
  /** Venta directa: depósito de venta en el que entra (validado contra las categorías que recibe). */
  depositoId: string | null
}

/** Valida los renglones según quién compra (ver el comentario de arriba del archivo). */
async function leerRenglones(base: BaseD1, u: UsuarioSesion, v: unknown): Promise<Renglon[]> {
  if (!Array.isArray(v) || v.length === 0) throw invalido('Cargá al menos un renglón en la compra.')
  if (v.length > MAX_RENGLONES) throw invalido('Son demasiados renglones en una sola compra.')
  const crudos = v.map((x) => (x && typeof x === 'object' ? x : {}) as Record<string, unknown>)
  const ids = crudos.filter((x) => !vacio(x.productoId)).map((x) => texto(x.productoId, 'el producto', { max: 100 }))
  const productos = new Map((await productosComprables(base, u, ids)).map((p) => [p.id, p]))
  const depositos = await destinosCompra(base, [...productos.values()])
  const vistos = new Set<string>()
  return crudos.map((x, i) => {
    const libre = vacio(x.productoId)
    if (libre) {
      if (u.sector) throw invalido('Elegí un producto en cada renglón.')
      const detalle = texto(x.detalle, `el detalle del renglón ${i + 1}`, { max: 200 })
      const cantidad = cantidadRenglon(x.cantidad ?? 1, false, detalle)
      const precio = precioRenglon(x.precioUnitario, detalle)
      return { id: nuevoId(), productoId: null, sector: null, nombre: detalle, detalle, cantidad, precio, subtotal: Math.round(cantidad * precio), lote: null, loteMP: null, depositoId: null }
    }
    const p = productos.get(x.productoId as string)
    if (!p) throw invalido('Ese producto no existe. Recargá la página y probá de nuevo.')
    if (!p.activo) throw invalido(`${p.nombre} está desactivado.`)
    if (p.tipo === 'elaborado') {
      throw invalido(`${p.nombre} se elabora, no se compra. Solo se compran materias primas, insumos internos y productos de venta directa (se marca en Catálogos).`)
    }
    if (!p.habilitado) {
      throw prohibido(p.categoria_nombre
        ? `Tu sector no tiene habilitadas las compras de «${p.categoria_nombre}». Pedíselo al administrador o al supervisor.`
        : `${p.nombre} no tiene categoría de compras: lo compran el supervisor o el administrador.`)
    }
    const cantidad = cantidadRenglon(x.cantidad, p.tipo === 'reventa', p.nombre)
    const precio = precioRenglon(x.precioUnitario, p.nombre)
    const detalle = textoOpcional(x.detalle, 'El detalle', 200) ?? ''
    const loteMP: Renglon['loteMP'] = esLoteMP(p) ? { unidad: p.unidad } : null
    let depositoId: string | null = null
    if (p.tipo === 'reventa') {
      const posibles = depositos.get(p.id) ?? []
      if (vacio(x.depositoId)) depositoId = depositoPorDefecto(posibles)
      else {
        const elegido = posibles.find((d) => d.id === x.depositoId)
        if (!elegido) {
          throw invalido(posibles.length
            ? `${p.nombre} no puede entrar en ese depósito: elegí ${posibles.map((d) => d.nombre).join(' o ')}.`
            : `${p.nombre} no puede entrar en ese depósito: ningún depósito de venta recibe su categoría.`)
        }
        depositoId = elegido.id
      }
    } else if (p.tipo === 'insumo_interno') {
      const destino = vacio(x.depositoId) ? p.deposito_default_id : x.depositoId
      const elegido = depositos.get(p.id)?.find((d) => d.id === destino)
      if (!elegido) throw invalido(`Elegí un almacén activo para ${p.nombre}.`)
      depositoId = elegido.id
    } else if (!vacio(x.depositoId)) {
      throw invalido(`${p.nombre} es materia prima: entra en el depósito de materia prima, no se elige.`)
    }
    // El mismo producto puede ir en dos renglones si entra en depósitos de venta distintos (repartir entre el frente y el
    // comedor, ronda 3). Al mismo depósito, se juntan.
    const clave = `${p.id}|${depositoId ?? ''}`
    if (vistos.has(clave)) {
      const varios = (depositos.get(p.id)?.length ?? 0) > 1
      const destino = varios ? depositos.get(p.id)!.find((d) => d.id === depositoId)?.nombre : null
      throw invalido(destino
        ? `${p.nombre} está dos veces para ${destino}: juntá las cantidades en un solo renglón o elegí otro depósito en «Entra en».`
        : `${p.nombre} está repetido en la compra: juntá las cantidades en un solo renglón.`)
    }
    vistos.add(clave)
    return { id: nuevoId(), productoId: p.id, sector: p.sector, nombre: p.nombre, detalle, cantidad, precio, subtotal: Math.round(cantidad * precio), lote: null, loteMP, depositoId }
  })
}

/**
 * Lo comprado entra al stock: lo de venta directa en el depósito de venta elegido (`r.depositoId`; si falta, Venta
 * frente) y la materia prima en Materia prima. Un movimiento por renglón.
 */
const sentenciaMovimientoCompra = (base: BaseD1, r: Renglon, compraId: string, motivo: string, usuarioId: string, fecha: string, dia: string) =>
  sentencia(
    base,
    `INSERT INTO movimientos (id, sector, producto_id, lote, tipo, cantidad, deposito_id, motivo, usuario_id, fecha, dia, compra_id)
     SELECT ?, ?, ?, ?, 'compra', ?,
             COALESCE(?, CASE (SELECT p.tipo FROM productos p WHERE p.id = ?) WHEN 'reventa' THEN '${DEPOSITO.venta}' ELSE '${DEPOSITO.materiaPrima}' END),
             ?, ?, ?, ?, ?`,
    nuevoId(), r.sector, r.productoId, r.lote, r.cantidad, r.depositoId, r.productoId, motivo, usuarioId, fecha, dia, compraId,
  )

/**
 * Al anular, sale lo mismo que entró: un movimiento negativo por cada entrada de la compra, del mismo depósito y con el
 * mismo lote (aunque el producto vaya en dos renglones a depósitos distintos, o después cambien las categorías del
 * depósito). Solo si la compra sigue sin anular: el UPDATE que la anula va después en el mismo batch, así que con dos
 * anulaciones a la vez (doble clic, reintento) la segunda no baja el stock otra vez (M15).
 */
async function sentenciasAnulacionCompra(base: BaseD1, compraId: string, motivo: string, usuarioId: string, fecha: string, dia: string): Promise<SentenciaD1[]> {
  const entradas = await todas<{ sector: SectorId; producto_id: string; lote: string | null; cantidad: number; deposito_id: string }>(base,
    `SELECT sector, producto_id, lote, cantidad, deposito_id FROM movimientos
      WHERE compra_id = ? AND tipo = 'compra' AND cantidad > 0 ORDER BY rowid`, compraId)
  return entradas.map((m) => sentencia(
    base,
    `INSERT INTO movimientos (id, sector, producto_id, lote, tipo, cantidad, deposito_id, motivo, usuario_id, fecha, dia, compra_id)
     SELECT ?, ?, ?, ?, 'compra', ?, ?, ?, ?, ?, ?, ?
      WHERE EXISTS (SELECT 1 FROM compras WHERE id = ? AND anulada_en IS NULL)`,
    nuevoId(), m.sector, m.producto_id, m.lote, -m.cantidad, m.deposito_id, motivo, usuarioId, fecha, dia, compraId, compraId,
  ))
}

/** El proveedor de la compra; sin proveedor, queda como «Sin nombre». */
async function proveedorActivo(base: BaseD1, v: unknown) {
  const id = vacio(v) ? SIN_PROVEEDOR : texto(v, 'el proveedor', { max: 100 })
  const p = await una<{ id: string; nombre: string; activo: number }>(base, 'SELECT id, nombre, activo FROM proveedores WHERE id = ?', id)
  if (!p) throw invalido('Ese proveedor no existe. Recargá la página y probá de nuevo.')
  if (!p.activo) throw invalido(`El proveedor ${p.nombre} está desactivado.`)
  return p
}

/** Todas las partes comparten registro y se guardan juntas; ninguna afecta la caja de ventas. */
function sentenciasPago(base: BaseD1, p: {
  compraId: string; proveedorId: string; diaPago: string; partes: PartePago[]; nota: string
  usuarioId: string; fecha: string; dia: string
}): SentenciaD1[] {
  const registro = nuevoId()
  return p.partes.map((x) => sentencia(
    base,
    `INSERT INTO pagos_proveedor (id, compra_id, proveedor_id, dia_pago, importe, medio, banco, cheque_numero, registro, nota, usuario_id, fecha, dia)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    nuevoId(), p.compraId, p.proveedorId, p.diaPago, x.importe, x.medio, x.banco, x.chequeNumero, registro, p.nota, p.usuarioId, p.fecha, p.dia,
  ))
}

const esPagoExcedido = (e: unknown) => e instanceof Error && e.message.includes('PAGO_EXCEDE_SALDO')

rutasCompras.post('/compras', requiere('compras.registrar'), async (c) => {
  const u = c.get('usuario')
  const base = db(c)
  const b = await cuerpo(c)
  const { fecha, dia: hoy } = ahora()
  const proveedor = await proveedorActivo(base, b.proveedorId)
  const comprobante = textoOpcional(b.comprobante, 'El comprobante', 60) ?? ''
  const diaCompra = diaHastaHoy(b.diaCompra, 'La fecha de la compra', hoy)
  const vencimiento = diaOpcional(b.vencimiento, 'El vencimiento')
  if (vencimiento && vencimiento < diaCompra) throw invalido('El vencimiento no puede ser anterior a la fecha de la compra.')
  const nota = textoOpcional(b.nota, 'La nota', 300) ?? ''
  const renglones = await leerRenglones(base, u, b.items)
  // La materia prima de la factura entra con el lote del proveedor del día de la carga (todos los renglones, el mismo).
  const loteProveedor = renglones.some((r) => r.loteMP) ? await nuevoLoteProveedor(base, proveedor.id, hoy) : null
  for (const r of renglones) if (r.loteMP) r.lote = loteProveedor!.codigo
  const total = renglones.reduce((s, r) => s + r.subtotal, 0)
  if (total <= 0) throw invalido('El total de la compra tiene que ser mayor que cero.')

  // La compra se carga siempre pendiente; el pago lo registra después Administración (Pendientes de pago).
  if (!vacio(b.pago)) throw invalido('La compra se carga sin pago. El pago se marca después, en Pendientes de pago.')

  const id = nuevoId()
  const motivo = `Compra a ${proveedor.nombre}${comprobante ? ` (${comprobante})` : ''}`
  const sentencias: SentenciaD1[] = [
    sentencia(
      base,
      `INSERT INTO compras (id, proveedor_id, sector, comprobante, dia_compra, vencimiento, total, nota, usuario_id, fecha, dia)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      id, proveedor.id, u.sector, comprobante, diaCompra, vencimiento, total, nota, u.id, fecha, hoy,
    ),
    ...(loteProveedor?.sentencias ?? []),
    ...renglones.map((r, i) => sentencia(
      base,
      `INSERT INTO compra_items (id, compra_id, orden, producto_id, detalle, cantidad, precio_unitario, subtotal, lote, vencimiento)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      r.id, id, i, r.productoId, r.detalle, r.cantidad, r.precio, r.subtotal, r.lote, null,
    )),
    // E01: la materia prima entra también como lote de materia prima, listo para elegir en la producción.
    ...renglones.filter((r) => r.loteMP).map((r) => sentencia(
      base,
      `INSERT INTO lotes_mp (id, codigo, insumo, proveedor, proveedor_id, numero_lote, fecha_ingreso, cantidad, unidad, vencimiento, bloqueado,
                             usuario_id, creado_en, producto_id, compra_id)
       VALUES (?, ?, ?, ?, ?, '', ?, ?, ?, '', 0, ?, ?, ?, ?)`,
      nuevoId(), r.lote, r.nombre, proveedor.id === SIN_PROVEEDOR ? 'Varios' : proveedor.nombre, proveedor.id, hoy, r.cantidad, r.loteMP!.unidad,
      u.id, fecha, r.productoId, id,
    )),
    ...renglones.filter((r) => r.productoId).map((r) => sentenciaMovimientoCompra(base, r, id, motivo, u.id, fecha, hoy)),
  ]
  try {
    await base.batch(sentencias)
  } catch (e) {
    if (esLoteProveedorRepetido(e)) throw loteProveedorRepetido()
    throw e
  }
  return c.json(await compraVisible(base, u, id))
})

// ---------- Pagos ----------

async function compraParaPagar(base: BaseD1, id: string) {
  const [compra] = await leerCompras(base, { ids: [id] })
  if (!compra) throw noEncontrado('No se encontró esa compra.')
  return compra
}

rutasCompras.post('/compras/:id/pagos', requiere('compras.pagar', SOLO_PAGOS), async (c) => {
  const u = c.get('usuario')
  const base = db(c)
  const b = await cuerpo(c)
  const compra = await compraParaPagar(base, c.req.param('id'))
  if (compra.estado === 'anulada') throw conflicto('compra_anulada', 'Esa compra está anulada: no se le pueden cargar pagos.')
  if (compra.saldo <= 0) throw conflicto('compra_pagada', 'Esa compra ya está pagada.')
  const { fecha, dia: hoy } = ahora()
  // Pago híbrido: `partes` con varias partes de distintos medios. Forma corta (un solo medio): `importe` y `medio`;
  // Por compatibilidad, la forma corta acepta `total: true` en lugar del importe.
  const partes = b.partes !== undefined
    ? partesPago(b.partes)
    : partesPago([{ medio: medio(b.medio), importe: b.total === true ? compra.saldo : importe(b.importe, 'el importe', 1), banco: b.banco, chequeNumero: b.chequeNumero }])
  if (b.desdeCaja) throw invalido('El pago a proveedores no puede salir de una caja de ventas.')
  if (partes.some((x) => !MEDIOS_PROVEEDOR.includes(x.medio))) {
    throw invalido('Para pagar a proveedores usá efectivo o transferencia de la empresa.')
  }
  const monto = partes.reduce((s, x) => s + x.importe, 0)
  if (monto > compra.saldo) {
    throw invalido(`Estás pagando ${guaranies(monto - compra.saldo)} de más: la deuda es de ${guaranies(compra.saldo)}.`)
  }
  const diaPago = diaHastaHoy(b.diaPago, 'La fecha del pago', hoy)
  try {
    await base.batch(sentenciasPago(base, {
      compraId: compra.id, proveedorId: compra.proveedorId, diaPago, partes,
      nota: textoOpcional(b.nota, 'La nota', 300) ?? '', usuarioId: u.id, fecha, dia: hoy,
    }))
  } catch (e) {
    if (esPagoExcedido(e)) throw conflicto('pago_excede_saldo', 'Ese pago supera lo que falta pagar. Recargá la página: puede que otro pago se haya cargado recién.')
    throw e
  }
  return c.json(await compraVisible(base, u, compra.id))
})

rutasCompras.post('/pagos-proveedor/:id/anular', requiere('compras.pagar', SOLO_PAGOS), async (c) => {
  const u = c.get('usuario')
  const base = db(c)
  const b = await cuerpo(c)
  const motivo = texto(b.motivo, 'el motivo', { max: 300 })
  const [pago] = await leerPagos(base, 'WHERE g.id = ?', c.req.param('id'))
  if (!pago) throw noEncontrado('No se encontró ese pago.')
  if (pago.anulado) throw conflicto('pago_anulado', 'Ese pago ya está anulado.')
  const { fecha } = ahora()
  const cajaMov = await una<{ caja_movimiento_id: string | null }>(base, 'SELECT caja_movimiento_id FROM pagos_proveedor WHERE id = ?', pago.id)
  // Dos anulaciones a la vez (doble clic): las dos leyeron el pago vigente, pero el batch es una transacción. La auditoría
  // va antes y solo si el pago sigue sin anular; el UPDATE dice cuántas filas cambió. La segunda no cambia nada y da 409.
  const resultados = await base.batch([
    sentenciaAuditoriaSi(base, { tabla: 'pagos_proveedor', registroId: pago.id, accion: 'anular', usuarioId: u.id, antes: pago, despues: { ...pago, anulado: true, motivoAnulacion: motivo } },
      'SELECT 1 FROM pagos_proveedor WHERE id = ? AND anulado_en IS NULL', pago.id),
    sentencia(base, 'UPDATE pagos_proveedor SET anulado_por = ?, anulado_en = ?, motivo_anulacion = ? WHERE id = ? AND anulado_en IS NULL', u.id, fecha, motivo, pago.id),
    ...(await sentenciasAnularMovimientoCaja(base, cajaMov?.caja_movimiento_id ?? null, u.id, fecha)),
  ])
  if (resultados[1].meta.changes === 0) throw conflicto('pago_anulado', 'Ese pago ya está anulado.')
  return c.json(await compraVisible(base, u, pago.compraId))
})

// ---------- Anular una compra ----------

rutasCompras.post('/compras/:id/anular', requiere('compras.anular', 'Las compras las anulan el supervisor o el administrador.'), async (c) => {
  const u = c.get('usuario')
  const base = db(c)
  const b = await cuerpo(c)
  const motivo = texto(b.motivo, 'el motivo', { max: 300 })
  const compra = await compraParaPagar(base, c.req.param('id'))
  if (compra.estado === 'anulada') throw conflicto('compra_anulada', 'Esa compra ya está anulada.')
  if (compra.pagado > 0) throw conflicto('compra_con_pagos', 'Esa compra tiene pagos: anulá primero los pagos y después la compra.')
  const usado = await una<{ descripcion: string }>(base,
    `SELECT mp.insumo AS descripcion FROM lotes_mp mp WHERE mp.compra_id = ?
        AND EXISTS (SELECT 1 FROM lote_mp_usos r WHERE r.lote_mp_id = mp.id) LIMIT 1`, compra.id)
  if (usado) {
    throw conflicto('lote_mp_usado',
      `No se puede anular: el lote de ${usado.descripcion} de esta compra ya se usó en una producción. Si hay que sacarlo, que el administrador lo bloquee en «Materia prima y lotes».`)
  }
  const { fecha, dia: hoy } = ahora()
  const texto_ = `Anulación de la compra a ${compra.proveedorNombre}${compra.comprobante ? ` (${compra.comprobante})` : ''}`
  const salidas = await sentenciasAnulacionCompra(base, compra.id, texto_, u.id, fecha, hoy)
  try {
    await base.batch([
      ...salidas,
      sentencia(base, 'UPDATE compras SET anulada_por = ?, anulada_en = ?, motivo_anulacion = ? WHERE id = ? AND anulada_en IS NULL', u.id, fecha, motivo, compra.id),
      // Los lotes de materia prima que creó la compra (sin usar, controlado arriba) se van con ella.
      sentencia(base, 'DELETE FROM lotes_mp WHERE compra_id = ? AND NOT EXISTS (SELECT 1 FROM lote_mp_usos r WHERE r.lote_mp_id = lotes_mp.id)', compra.id),
      sentenciaAuditoria(base, { tabla: 'compras', registroId: compra.id, accion: 'anular', usuarioId: u.id, antes: compra, despues: { estado: 'anulada', motivo } }),
    ])
  } catch (e) {
    if (!esStockInsuficiente(e)) throw e
    throw conflicto(
      'stock_insuficiente',
      'No se puede anular: ya se usó parte de lo comprado y el stock quedaría en negativo. Corregí el stock con un ajuste y después anulá la compra.',
    )
  }
  return c.json(await compraVisible(base, u, compra.id))
})

// ---------- Avisos de vencimiento ----------

/** Días antes del vencimiento en que empieza el aviso. */
export const DIAS_AVISO_VENCIMIENTO = 3

/** Compras con saldo que vencen dentro de los próximos días o ya vencieron (para quienes consultan saldos). */
export async function alertasCompras(base: BaseD1): Promise<Alerta[]> {
  const hoy = ahora().dia
  const filas = await todas<{ id: string; proveedor: string; comprobante: string; vencimiento: string; saldo: number }>(
    base,
    `SELECT * FROM (
       SELECT c.id, p.nombre AS proveedor, c.comprobante, c.vencimiento, ${SQL_SALDO_COMPRA} AS saldo
         FROM compras c JOIN proveedores p ON p.id = c.proveedor_id
        WHERE c.anulada_en IS NULL AND c.vencimiento IS NOT NULL AND c.vencimiento <= ?
     ) WHERE saldo > 0 ORDER BY vencimiento, proveedor`,
    sumarDias(hoy, DIAS_AVISO_VENCIMIENTO),
  )
  return filas.map((f) => {
    const vencida = f.vencimiento < hoy
    const cuando = vencida ? `venció el ${diaLegible(f.vencimiento)}` : f.vencimiento === hoy ? 'vence hoy' : `vence el ${diaLegible(f.vencimiento)}`
    return {
      tipo: vencida ? 'compra_vencida' as const : 'compra_por_vencer' as const,
      sector: null,
      texto: `Compra a ${f.proveedor}${f.comprobante ? ` (${f.comprobante})` : ''} ${cuando}: faltan ${guaranies(f.saldo)}.`,
      enlace: `/compras?ver=pendientes&compra=${encodeURIComponent(f.id)}`,
    }
  })
}

// ---------- Reporte simple de compras y pagos ----------

export async function reporteCompras(base: BaseD1, desde: string, hasta: string): Promise<ReporteCompras> {
  const hoy = ahora().dia
  // Las sumas no dependen de la cantidad de comprobantes que se muestren en la lista.
  const compras = await todas<{ proveedorId: string; proveedorNombre: string; cantidad: number; total: number; saldo: number }>(
    base, `SELECT c.proveedor_id AS proveedorId, p.nombre AS proveedorNombre, COUNT(*) AS cantidad,
                  SUM(c.total) AS total, SUM(${SQL_SALDO_COMPRA}) AS saldo
             FROM compras c JOIN proveedores p ON p.id = c.proveedor_id
            WHERE c.anulada_en IS NULL AND c.dia_compra BETWEEN ? AND ? GROUP BY c.proveedor_id, p.nombre`, desde, hasta,
  )
  const pagos = (await leerPagos(base, 'WHERE g.dia_pago >= ? AND g.dia_pago <= ? AND g.anulado_en IS NULL AND c.anulada_en IS NULL', desde, hasta))
  const deudas = await todas<{ saldo: number; vencimiento: string | null }>(
    base, `SELECT ${SQL_SALDO_COMPRA} AS saldo, c.vencimiento FROM compras c WHERE c.anulada_en IS NULL`,
  )
  const categorias = await todas<{ categoria_id: string | null; categoria_nombre: string | null; importe: number }>(
    base,
    `SELECT p.categoria_id, k.nombre AS categoria_nombre, SUM(i.subtotal) AS importe
       FROM compra_items i
       JOIN compras c ON c.id = i.compra_id
       LEFT JOIN productos p ON p.id = i.producto_id
       LEFT JOIN categorias k ON k.id = p.categoria_id
      WHERE c.anulada_en IS NULL AND c.dia_compra >= ? AND c.dia_compra <= ?
      GROUP BY p.categoria_id ORDER BY importe DESC`,
    desde, hasta,
  )
  const porProveedor = new Map<string, ReporteCompras['porProveedor'][number]>()
  const fila = (id: string, nombre: string) => {
    if (!porProveedor.has(id)) porProveedor.set(id, { proveedorId: id, proveedorNombre: nombre, comprado: 0, pagado: 0, saldo: 0 })
    return porProveedor.get(id)!
  }
  for (const x of compras) {
    const f = fila(x.proveedorId, x.proveedorNombre)
    f.comprado += x.total
    f.saldo += x.saldo
  }
  for (const g of pagos) fila(g.proveedorId, g.proveedorNombre).pagado += g.importe
  const porMedio = MEDIOS_PAGO
    .map((m) => ({ medio: m, importe: pagos.filter((g) => g.medio === m).reduce((s, g) => s + g.importe, 0) }))
    .filter((m) => m.importe > 0)
  const limite = sumarDias(hoy, 7)
  const porVencer = (await leerCompras(base, { venceHasta: limite, estados: ['pendiente', 'parcial'] }))
    .sort((a, b) => a.vencimiento!.localeCompare(b.vencimiento!))
  return {
    desde,
    hasta,
    cantidadCompras: compras.reduce((s, x) => s + x.cantidad, 0),
    totalComprado: compras.reduce((s, x) => s + x.total, 0),
    totalPagado: pagos.reduce((s, g) => s + g.importe, 0),
    pendientePeriodo: compras.reduce((s, x) => s + x.saldo, 0),
    deudaTotal: deudas.reduce((s, d) => s + Math.max(0, d.saldo), 0),
    deudaVencida: deudas.filter((d) => d.vencimiento !== null && d.vencimiento < hoy).reduce((s, d) => s + Math.max(0, d.saldo), 0),
    porProveedor: [...porProveedor.values()].sort((a, b) => b.comprado - a.comprado || a.proveedorNombre.localeCompare(b.proveedorNombre, 'es')),
    porCategoria: categorias.map((k) => ({
      categoriaId: k.categoria_id,
      categoriaNombre: k.categoria_nombre ?? 'Sin categoría (texto libre o producto sin categoría)',
      importe: k.importe,
    })),
    porMedio,
    pagos,
    porVencer,
  }
}

rutasCompras.get('/reportes/compras', requiere('reportes.compras', 'Este reporte lo ven el supervisor y el administrador.'), async (c) => {
  const q = c.req.query()
  const hoy = ahora().dia
  const desde = vacio(q.desde) ? `${hoy.slice(0, 8)}01` : dia(q.desde, 'La fecha desde')
  const hasta = vacio(q.hasta) ? hoy : dia(q.hasta, 'La fecha hasta')
  if (desde > hasta) throw invalido('La fecha desde no puede ser posterior a la fecha hasta.')
  return c.json<ReporteCompras>(await reporteCompras(db(c), desde, hasta))
})

function db(c: { env: { DB: BaseD1 } }): BaseD1 {
  return c.env.DB
}
