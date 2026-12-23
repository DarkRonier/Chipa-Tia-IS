// D01–D07: stock por depósito y envíos a sucursales (Mati, 2026-11-21). El stock es la suma del libro `movimientos`,
// por producto, depósito y (en Chipería) lote. Los depósitos no se separan por sector: el sector es de quién produce
// (y quién puede mover) cada producto. Depósitos (migraciones 0014 y 0015):
// - Venta frente (`venta`) y Venta comedor (`comedor`): lo listo para vender. Las ventas de caja descuentan de acá.
// - Depósitos fríos (el usuario Dev crea y borra): lo guardado.
// - La materia prima comprada no es un depósito (Mati, 2026-11-23): su stock vive en `materia_prima`, que no se lista
//   ni se elige; solo lo mueven las compras (suman) y la producción (consume).
// - Las sucursales no son un depósito: un envío sale de un almacén y solo queda registrado lo que se mandó.
// Los productos «sin stock» (los productos por kilo del buffet) no tienen movimientos: solo se registran sus ventas.
// «Sacar para la venta» (`POST /salidas`) pasa unidades de un frío a un depósito de venta, y
// `POST /transferencias` las pasa de un frío a otro. De la venta solo se vende o se da de baja (merma, del admin o el supervisor). Los dos son un par de movimientos que no cambia el total.
// El trigger `movimientos_sin_stock_negativo` (D04) rechaza cualquier salida que deje negativo un producto o un lote en
// un depósito (menos las ventas de caja), y un envío de varias líneas va en un solo `batch`: si una línea no alcanza,
// no se registra ninguna.
import { Hono } from 'hono'
import {
  DEPOSITO, type BloqueAjuste,
  type EnvioResumen, type Movimiento, type ParteLote, type RespuestaSalida, type VendidoFila, type RespuestaEnvio, type SectorId, type StockCaja, type StockFila, type TipoAjuste, type TipoProducto, type TipoDeposito, type TipoMovimiento,
} from '../../shared/tipos'
import { cifra } from '../../shared/dinero'
import { limiteEnvios, puede } from '../../shared/permisos'
import { puntoDe, sqlEsComedor } from './puntos'
import { leerMovimientos, paginaMovimientos } from '../consultas'
import { agruparPorId, ahora, nuevoId, sentencia, todas, una } from '../db'
import type { BaseD1, Entorno, SentenciaD1, UsuarioSesion } from '../entorno'
import { conflicto, esStockInsuficiente, invalido, prohibido } from '../errores'
import { requiere, sectorPara } from '../sesion'
import { sqlDelSector } from '../productosDelSector'
import { cuerpo, diaOpcional, entero, texto } from '../validar'

export const rutasStock = new Hono<Entorno>()

const TIPOS_MOVIMIENTO: readonly TipoMovimiento[] = [
  'produccion', 'stock_inicial', 'salida_venta', 'envio', 'merma', 'vencimiento', 'ajuste', 'transferencia', 'compra', 'venta',
]
const TIPOS_AJUSTE: readonly TipoAjuste[] = ['merma', 'vencimiento', 'ajuste', 'stock_inicial']
const MAX_CANTIDAD = 1_000_000
const MAX_LINEAS_ENVIO = 100
const MAX_LOTE = 40

// ---------- Ayudas ----------

const vacio = (v: unknown) => v === undefined || v === null || v === ''

export interface DepositoElegido { id: string; nombre: string }

/**
 * Depósito por id (o `porDefecto` si no viene). Tiene que existir y no estar borrado; con `tipo`, ser de ese tipo.
 * `campo`: «el depósito», «de qué depósito sale»…
 */
export async function leerDeposito(
  db: BaseD1, v: unknown, porDefecto: string | null, campo = 'el depósito', tipo?: TipoDeposito, admiteMP = false,
): Promise<DepositoElegido> {
  if (vacio(v) && !porDefecto) throw invalido(`Elegí ${campo}.`)
  const id = vacio(v) ? porDefecto! : texto(v, campo, { max: 100 })
  const f = await una<{ id: string; nombre: string; activo: number; tipo: TipoDeposito }>(
    db, 'SELECT id, nombre, activo, tipo FROM depositos WHERE id = ?', id,
  )
  // La materia prima no es un depósito (Mati, 2026-11-23): la mueven las compras, la producción y los ajustes del admin
  // (`admiteMP`: stock inicial, merma).
  if (!f || (f.id === DEPOSITO.materiaPrima && !admiteMP)) throw invalido('Ese depósito no existe. Recargá la página y probá de nuevo.')
  if (!f.activo) throw invalido(`El depósito ${f.nombre} ya no existe. Elegí otro.`)
  if (tipo && f.tipo !== tipo) {
    throw invalido(tipo === 'venta' ? `«${f.nombre}» no es un depósito de venta. Elegí Venta frente o Venta comedor.` : `«${f.nombre}» no es un depósito frío. Elegí uno.`)
  }
  return { id: f.id, nombre: f.nombre }
}

/**
 * Un depósito de venta directa admite solo los productos de sus categorías (Mati, 2026-11-21): por ejemplo, el buffet
 * va a Venta comedor y no a Venta frente. Los productos sin categoría cuentan como «Otros». Los fríos admiten todo.
 */
async function controlarCategorias(db: BaseD1, deposito: DepositoElegido, ids: string[]) {
  const f = await una<{ nombre: string; categoria: string | null }>(db,
    `SELECT p.nombre, c.nombre AS categoria FROM productos p LEFT JOIN categorias c ON c.id = p.categoria_id
      WHERE p.id IN (SELECT value FROM json_each(?)) AND NOT EXISTS (
        SELECT 1 FROM deposito_categorias dc WHERE dc.deposito_id = ?
          AND dc.categoria_id = COALESCE(p.categoria_id, (SELECT id FROM categorias WHERE sistema = 1 ORDER BY orden LIMIT 1))
      ) LIMIT 1`, JSON.stringify(ids), deposito.id)
  if (f) {
    throw invalido(
      `«${deposito.nombre}» no recibe productos de la categoría ${f.categoria ?? 'Otros'}, así que ${f.nombre} no va ahí. ` +
      'Elegí otro depósito, o pedile al administrador que sume esa categoría al depósito.',
    )
  }
}

/** El almacén que se usa si no se elige otro: Frío, o el primero que quede. */
export async function almacenPorDefecto(db: BaseD1): Promise<string> {
  const f = await una<{ id: string }>(
    db, "SELECT id FROM depositos WHERE tipo = 'almacen' AND activo = 1 AND id <> ? ORDER BY id = ? DESC, orden LIMIT 1",
    DEPOSITO.materiaPrima, DEPOSITO.frio,
  )
  return f?.id ?? DEPOSITO.frio
}

/** Sector con lotes (Chipería): exige lote en salidas, envíos y ajustes, y muestra el stock por lote. */
export async function sectorConLotes(db: BaseD1, sector: SectorId): Promise<boolean> {
  const f = await una<{ con_lotes: number }>(db, 'SELECT con_lotes FROM sectores WHERE id = ?', sector)
  return !!f?.con_lotes
}

/** Entero > 0. El servidor pone el signo según el tipo de movimiento. */
function cantidadPositiva(v: unknown, campo = 'La cantidad'): number {
  if (vacio(v) || v === 0) throw invalido('Cargá una cantidad mayor que cero.')
  if (typeof v !== 'number' || !Number.isInteger(v)) throw invalido(`${campo} tiene que ser un número entero.`)
  if (v < 1) throw invalido('Cargá una cantidad mayor que cero.')
  if (v > MAX_CANTIDAD) throw invalido(`${campo} es demasiado grande.`)
  return v
}

interface FilaProducto {
  id: string
  sector: SectorId
  nombre: string
  activo: number
  sin_stock: number
  tipo: TipoProducto
  /** 1 si lo usa el sector de quien mueve (ver productosDelSector.ts); sin sector, siempre 1. */
  del_sector: number
}

/** Los productos `ids`; con `sector`, marca cuáles usa ese sector. */
async function leerProductos(db: BaseD1, ids: string[], sector: SectorId | null): Promise<Map<string, FilaProducto>> {
  const unicos = [...new Set(ids)]
  const c = sector ? sqlDelSector('p', sector) : { sql: '1', params: [] }
  if (!unicos.length) return new Map()
  const filas = await todas<FilaProducto>(db,
    `SELECT p.id, p.sector, p.nombre, p.activo, p.sin_stock, p.tipo, CASE WHEN ${c.sql} THEN 1 ELSE 0 END AS del_sector
       FROM productos p WHERE p.id IN (SELECT value FROM json_each(?))`,
    ...c.params, JSON.stringify(unicos))
  return new Map(filas.map((f) => [f.id, f]))
}

/**
 * Producto a mover: tiene que existir, llevar stock y ser de los que usa el sector (lo elaborado, el sector que lo
 * elabora; lo comprado, los sectores con su categoría habilitada). El movimiento va con el sector guardado en el
 * producto, el del libro de stock. Se aceptan desactivados: puede quedarles stock.
 */
function productoParaMover(productos: Map<string, FilaProducto>, id: string, comercial = false): FilaProducto {
  const p = productos.get(id)
  if (!p) throw invalido('Ese producto no existe. Recargá la página y probá de nuevo.')
  if (!p.del_sector) throw prohibido(`${p.nombre} no es de tu sector: lo mueve el sector que lo usa o el administrador.`)
  if (comercial && p.tipo === 'insumo_interno') throw invalido(`${p.nombre} es un insumo interno: no se vende ni se envía a sucursal.`)
  if (p.sin_stock) throw invalido(`${p.nombre} no lleva stock: solo se registran sus ventas.`)
  return p
}

/**
 * Sector de quien mueve: el del operador (que no puede pedir otro: `403`). El administrador y el supervisor mueven
 * cualquier producto; si mandan `sector`, solo se valida que exista.
 */
const sectorQueMueve = (u: UsuarioSesion, v: unknown): SectorId | null => {
  if (!vacio(v)) sectorPara(u, v)
  return u.sector
}

function leerProductoId(v: unknown): string {
  if (vacio(v)) throw invalido('Elegí el producto.')
  return texto(v, 'el producto', { max: 100 })
}

/**
 * Lote: en sectores sin lotes se ignora; en Chipería es obligatorio (`siFalta` = mensaje) para lo que se elabora. La
 * materia prima y la venta directa de Chipería pueden no tener lote (se compraron sin número).
 * Se guarda sin espacios y en mayúsculas, así un lote escrito "ch-261009-1 " encuentra su stock.
 */
function leerLote(v: unknown, conLotes: boolean, siFalta: string, producto?: { tipo: TipoProducto }): string | null {
  if (!conLotes) return null
  if (vacio(v)) {
    if (producto && producto.tipo !== 'elaborado') return null
    throw invalido(siFalta)
  }
  if (typeof v !== 'string' || !v.trim()) throw invalido(siFalta)
  return texto(v, 'El lote', { max: MAX_LOTE }).toUpperCase()
}

/** Lo que hay de un producto (y lote, si se indica) en un depósito; sin depósito, en todos. */
export async function stockActual(db: BaseD1, sector: SectorId, productoId: string, lote: string | null, depositoId?: string): Promise<number> {
  const f = await una<{ total: number }>(
    db,
    `SELECT COALESCE(SUM(cantidad), 0) AS total FROM movimientos
      WHERE sector = ? AND producto_id = ? ${lote === null ? '' : 'AND lote = ?'} ${depositoId ? 'AND deposito_id = ?' : ''}`,
    sector, productoId, ...(lote === null ? [] : [lote]), ...(depositoId ? [depositoId] : []),
  )
  return f?.total ?? 0
}

const enLote = (lote: string | null) => (lote ? ` del lote ${lote}` : '')

/**
 * Corre el batch y, si el trigger de D04 lo rechaza, busca qué línea no alcanza para decirlo claro
 * ("No hay stock suficiente en Frío: de Empanada frita (carne) hay 3…"). Si en otro depósito hay, lo dice.
 * Siempre responde 409 stock_insuficiente.
 */
async function conControlDeStock(
  db: BaseD1,
  sentencias: SentenciaD1[],
  lineas: { sector: SectorId; productoId: string; nombre: string; lote: string | null; deposito: DepositoElegido; sale: number }[],
) {
  try {
    await db.batch(sentencias)
  } catch (e) {
    if (!esStockInsuficiente(e)) throw e
    for (const l of lineas) {
      // Lo que piden de un mismo producto y lote en varias líneas se suma.
      const pedido = lineas
        .filter((o) => o.productoId === l.productoId && o.deposito.id === l.deposito.id && (l.lote === null || o.lote === l.lote))
        .reduce((s, o) => s + o.sale, 0)
      const hay = Math.max(0, await stockActual(db, l.sector, l.productoId, l.lote, l.deposito.id))
      if (pedido > hay) {
        // Solo se sugieren los depósitos fríos (I6, ronda 2): lo que está en un depósito de venta no se transfiere, y la
        // materia prima no se mueve a mano. Desde un frío se pasa con «Transferir»; a la venta, con «Sacar para la venta».
        const origen = await una<{ tipo: TipoDeposito }>(db, 'SELECT tipo FROM depositos WHERE id = ?', l.deposito.id)
        const otros = l.deposito.id === DEPOSITO.materiaPrima ? [] : await todas<{ nombre: string; total: number }>(
          db,
          `SELECT d.nombre, SUM(m.cantidad) AS total FROM movimientos m JOIN depositos d ON d.id = m.deposito_id
            WHERE m.sector = ? AND m.producto_id = ? ${l.lote === null ? '' : 'AND m.lote = ?'} AND m.deposito_id <> ?
              AND d.tipo = 'almacen' AND d.id <> '${DEPOSITO.materiaPrima}'
            GROUP BY d.id HAVING SUM(m.cantidad) > 0 ORDER BY d.orden`,
          l.sector, l.productoId, ...(l.lote === null ? [] : [l.lote]), l.deposito.id,
        )
        const como = origen?.tipo === 'venta' ? 'pasalo a la venta con «Sacar para la venta»' : 'pasalo con «Transferir» en Depósitos'
        const aclaracion = otros.length
          ? ` En ${otros.map((o) => `«${o.nombre}» hay ${cifra(o.total)}`).join(' y en ')}: ${como} si querés usarlo.`
          : ''
        throw conflicto(
          'stock_insuficiente',
          (hay === 0
            ? `No hay stock de ${l.nombre}${enLote(l.lote)} en «${l.deposito.nombre}».`
            : `No hay stock suficiente en «${l.deposito.nombre}»: de ${l.nombre}${enLote(l.lote)} hay ${cifra(hay)} y querés sacar ${cifra(pedido)}.`) + aclaracion,
        )
      }
    }
    throw conflicto('stock_insuficiente', 'No hay stock suficiente para esa salida.')
  }
}

export function sentenciaMovimiento(db: BaseD1, m: {
  id: string
  sector: SectorId
  productoId: string
  depositoId: string
  lote: string | null
  tipo: TipoMovimiento
  cantidad: number
  motivo: string | null
  sucursalId?: string | null
  envioId?: string | null
  produccionId?: string | null
  compraId?: string | null
  ventaId?: string | null
  usuarioId: string
  fecha: string
  dia: string
}): SentenciaD1 {
  return sentencia(
    db,
    `INSERT INTO movimientos (id, sector, producto_id, deposito_id, lote, tipo, cantidad, motivo, sucursal_id, envio_id, produccion_id,
                              compra_id, venta_id, usuario_id, fecha, dia)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    m.id, m.sector, m.productoId, m.depositoId, m.lote, m.tipo, m.cantidad, m.motivo, m.sucursalId ?? null, m.envioId ?? null,
    m.produccionId ?? null, m.compraId ?? null, m.ventaId ?? null, m.usuarioId, m.fecha, m.dia,
  )
}

/** Los movimientos recién creados, en el mismo orden en que se cargaron. */
async function movimientosEnOrden(db: BaseD1, ids: string[]): Promise<Movimiento[]> {
  const leidos = new Map((await leerMovimientos(db, { ids })).map((m) => [m.id, m]))
  return ids.map((id) => leidos.get(id)!).filter(Boolean)
}

/** Orden de los lotes, el más viejo primero: día y número del lote (o de su código CH/CS/PN-AAMMDD-N). */
function claveLote(f: { lote: string; lote_dia: string | null; amasada: number | null; primera_dia: string; primera: string }) {
  let dia = f.lote_dia
  let amasada = f.amasada
  if (!dia) {
    const m = /^[A-Z]{2}-(\d{2})(\d{2})(\d{2})-(\d+)$/i.exec(f.lote)
    if (m) {
      dia = `20${m[1]}-${m[2]}-${m[3]}`
      amasada = Number(m[4])
    }
  }
  return { dia: dia ?? f.primera_dia, amasada: amasada ?? 0, primera: f.primera }
}

// ---------- Stock (D01, D07) ----------

interface FilaLoteDeposito {
  producto_id: string
  lote: string
  deposito_id: string
  cantidad: number
  lote_dia: string | null
  amasada: number | null
  primera_dia: string
  primera: string
}

/** Lotes de un sector con stock, por depósito, el más viejo primero. */
async function lotesConStock(db: BaseD1, sector: SectorId, productoId?: string) {
  const filas = await todas<FilaLoteDeposito>(
    db,
    `SELECT m.producto_id, m.lote, m.deposito_id, SUM(m.cantidad) AS cantidad, MIN(m.dia) AS primera_dia, MIN(m.fecha) AS primera,
            (SELECT l.dia FROM lotes_chipa l WHERE l.codigo = m.lote) AS lote_dia,
            (SELECT l.amasada FROM lotes_chipa l WHERE l.codigo = m.lote) AS amasada
       FROM movimientos m
      WHERE m.sector = ? AND m.lote IS NOT NULL ${productoId ? 'AND m.producto_id = ?' : ''}
      GROUP BY m.producto_id, m.lote, m.deposito_id`,
    sector, ...(productoId ? [productoId] : []),
  )
  const porLote = new Map<string, FilaLoteDeposito & { porDeposito: Record<string, number> }>()
  for (const f of filas) {
    const clave = `${f.producto_id}|${f.lote}`
    const l = porLote.get(clave) ?? { ...f, cantidad: 0, porDeposito: {} }
    l.cantidad += f.cantidad
    if (f.cantidad !== 0) l.porDeposito[f.deposito_id] = f.cantidad
    if (f.primera_dia < l.primera_dia) l.primera_dia = f.primera_dia
    if (f.primera < l.primera) l.primera = f.primera
    porLote.set(clave, l)
  }
  return [...porLote.values()]
    .filter((l) => l.cantidad > 0)
    .map((f) => ({ f, k: claveLote(f) }))
    .sort((a, b) =>
      a.k.dia.localeCompare(b.k.dia) || a.k.amasada - b.k.amasada || a.k.primera.localeCompare(b.k.primera) || a.f.lote.localeCompare(b.f.lote))
    .map(({ f }) => f)
}

/**
 * Para la venta en caja en un sector con lotes: de qué lotes sale `cantidad` en un depósito, el más viejo primero.
 * Lo que no alcanza a cubrir ningún lote sale sin lote (y deja el depósito en negativo).
 */
export async function repartirPorLotes(db: BaseD1, sector: SectorId, productoId: string, depositoId: string, cantidad: number) {
  const partes: { lote: string | null; cantidad: number }[] = []
  let falta = cantidad
  for (const l of await lotesConStock(db, sector, productoId)) {
    const hay = l.porDeposito[depositoId] ?? 0
    if (hay <= 0 || falta <= 0) continue
    const sale = Math.min(hay, falta)
    partes.push({ lote: l.lote, cantidad: sale })
    falta -= sale
  }
  if (falta > 0) partes.push({ lote: null, cantidad: falta })
  return partes
}

/**
 * M1: de qué lotes sale `cantidad` de un almacén cuando el lote elegido no alcanza: primero `primero` (si viene) y después
 * los demás, el más viejo primero. `tomado` (producto|lote → cantidad) es lo que ya se lleva otra línea del mismo pedido.
 * Si entre todos no alcanza, responde 409 diciendo cuánto hay.
 */
async function repartirSiguiendo(
  db: BaseD1, l: { sector: SectorId; productoId: string; nombre: string; deposito: DepositoElegido; cantidad: number; primero: string | null },
  tomado = new Map<string, number>(),
): Promise<ParteLote[]> {
  const lotes = (await lotesConStock(db, l.sector, l.productoId))
    .map((x) => ({ lote: x.lote, hay: (x.porDeposito[l.deposito.id] ?? 0) - (tomado.get(`${l.productoId}|${x.lote}`) ?? 0) }))
    .filter((x) => x.hay > 0)
  if (l.primero) {
    const i = lotes.findIndex((x) => x.lote === l.primero)
    if (i < 0) throw conflicto('stock_insuficiente', `No hay stock de ${l.nombre} del lote ${l.primero} en «${l.deposito.nombre}».`)
    lotes.unshift(...lotes.splice(i, 1))
  }
  const partes: ParteLote[] = []
  let falta = l.cantidad
  for (const x of lotes) {
    if (falta <= 0) break
    const sale = Math.min(x.hay, falta)
    partes.push({ lote: x.lote, cantidad: sale })
    falta -= sale
  }
  if (falta > 0) {
    const hay = l.cantidad - falta
    throw conflicto('stock_insuficiente', hay === 0
      ? `No hay stock de ${l.nombre} en «${l.deposito.nombre}».`
      : `No hay stock suficiente en «${l.deposito.nombre}»: de ${l.nombre} hay ${cifra(hay)} sumando todos los lotes y querés sacar ${cifra(l.cantidad)}.`)
  }
  for (const p of partes) tomado.set(`${l.productoId}|${p.lote}`, (tomado.get(`${l.productoId}|${p.lote}`) ?? 0) + p.cantidad)
  return partes
}

/**
 * Stock por producto y depósito. Sin `sector` (o con `todos=1`), el de todos los productos: los depósitos no se separan
 * por sector. Con `sector`, solo los que usa ese sector (lo que un operador puede mover). Los «sin stock» no van.
 */
rutasStock.get('/stock', requiere('stock.ver'), async (c) => {
  const db = c.env.DB
  const u = c.get('usuario')
  const q = c.req.query()
  // Sin sector, todos los productos: los depósitos no se separan por sector (Mati, 2026-11-21).
  const sector = q.todos === '1' || vacio(q.sector) ? null : sectorPara(u, q.sector)
  const delSector = sector ? sqlDelSector('p', sector) : null

  const [productos, saldos, sectoresConLotes] = await Promise.all([
    todas<{ id: string; nombre: string; activo: number; sector: SectorId; tipo: TipoProducto; categoria_id: string | null; subcategoria: string; unidad: string }>(
      db,
      `SELECT p.id, p.nombre, p.activo, p.sector, p.tipo, p.categoria_id, p.subcategoria, p.unidad
         FROM productos p JOIN sectores s ON s.id = p.sector
        WHERE p.sin_stock = 0 ${delSector ? `AND ${delSector.sql}` : ''}
        ORDER BY s.orden, p.orden, p.nombre`,
      ...(delSector?.params ?? []),
    ),
    todas<{ producto_id: string; deposito_id: string; total: number }>(
      db,
      `SELECT m.producto_id, m.deposito_id, SUM(m.cantidad) AS total FROM movimientos m
        ${delSector ? `JOIN productos p ON p.id = m.producto_id WHERE ${delSector.sql}` : ''}
        GROUP BY m.producto_id, m.deposito_id HAVING SUM(m.cantidad) <> 0`,
      ...(delSector?.params ?? []),
    ),
    todas<{ id: SectorId }>(db, `SELECT id FROM sectores WHERE con_lotes = 1 ${sector ? 'AND id = ?' : ''}`, ...(sector ? [sector] : [])),
  ])
  const lotes = (await Promise.all(sectoresConLotes.map((x) => lotesConStock(db, x.id)))).flat()

  const filas: StockFila[] = productos
    .map((p) => {
      const porDeposito: Record<string, number> = {}
      for (const s of saldos) if (s.producto_id === p.id) porDeposito[s.deposito_id] = s.total
      return { p, porDeposito, total: Object.values(porDeposito).reduce((a, n) => a + n, 0) }
    })
    .filter(({ p, porDeposito }) => p.activo || Object.keys(porDeposito).length > 0)
    .map(({ p, porDeposito, total }) => ({
      productoId: p.id,
      productoNombre: p.nombre,
      sector: p.sector,
      categoriaId: p.categoria_id,
      tipoProducto: p.tipo,
      subcategoria: p.subcategoria,
      unidad: p.unidad,
      activo: !!p.activo,
      total,
      porDeposito,
      lotes: lotes.filter((l) => l.producto_id === p.id).map((l) => ({ lote: l.lote, cantidad: l.cantidad, porDeposito: l.porDeposito })),
    }))
  return c.json<StockFila[]>(filas)
})

/**
 * Stock del depósito de la caja, en solo lectura (Mati, 10/12): el cajero ve Venta frente y la caja del comedor, Venta
 * comedor; nada más (ni otros depósitos, ni lotes, ni movimientos). El administrador elige con ?punto=<id> (cada tipo, su depósito).
 * Van los productos que tienen algo (o deben algo) en ese depósito y los activos de las categorías que recibe, en cero.
 * Los «sin stock» (buffet por kilo) no van.
 */
rutasStock.get('/stock/caja', requiere('stock.ver_caja'), async (c) => {
  const db = c.env.DB
  const deposito = (await puntoDe(db, c.get('usuario'), c.req.query('punto'))).tipo === 'comedor' ? DEPOSITO.comedor : DEPOSITO.venta
  const [dep, filas] = await Promise.all([
    una<{ id: string; nombre: string }>(db, 'SELECT id, nombre FROM depositos WHERE id = ?', deposito),
    todas<{ id: string; nombre: string; categoria: string | null; unidad: string; cantidad: number }>(
      db,
      `SELECT * FROM (
         SELECT p.id, p.nombre, c.nombre AS categoria, p.unidad, s.orden AS so, p.orden AS po, p.activo,
                COALESCE((SELECT SUM(m.cantidad) FROM movimientos m WHERE m.producto_id = p.id AND m.deposito_id = ?), 0) AS cantidad,
                EXISTS (SELECT 1 FROM deposito_categorias dc WHERE dc.deposito_id = ?
                  AND dc.categoria_id = COALESCE(p.categoria_id, (SELECT id FROM categorias WHERE sistema = 1 ORDER BY orden LIMIT 1))) AS recibe
           FROM productos p JOIN sectores s ON s.id = p.sector LEFT JOIN categorias c ON c.id = p.categoria_id
          WHERE p.sin_stock = 0 AND p.tipo NOT IN ('materia_prima', 'insumo_interno')
       ) WHERE cantidad <> 0 OR (activo = 1 AND recibe)
       ORDER BY so, po, nombre`,
      deposito, deposito,
    ),
  ])
  return c.json<StockCaja>({
    deposito: { id: deposito, nombre: dep?.nombre ?? deposito },
    filas: filas.map((f) => ({ productoId: f.id, productoNombre: f.nombre, categoria: f.categoria, unidad: f.unidad, cantidad: f.cantidad })),
  })
})

/**
 * Lo vendido por producto y depósito de venta en un período (por defecto, hoy). Cada caja descuenta de su depósito: la
 * del frente de Venta frente y la del comedor de Venta comedor (I2, ronda 2). Incluye los productos «sin stock» (el
 * buffet), que solo registran ventas.
 */
rutasStock.get('/stock/vendido', requiere('stock.ver'), async (c) => {
  const q = c.req.query()
  const hoy = ahora().dia
  const desde = diaOpcional(q.desde, 'La fecha desde') ?? hoy
  const hasta = diaOpcional(q.hasta, 'La fecha hasta') ?? hoy
  if (desde > hasta) throw invalido('La fecha desde no puede ser posterior a la fecha hasta.')
  const filas = await todas<{ producto_id: string; producto_nombre: string; deposito_id: string; cantidad: number }>(
    c.env.DB,
    `SELECT i.producto_id, p.nombre AS producto_nombre,
            CASE WHEN ${sqlEsComedor('k.punto')} THEN '${DEPOSITO.comedor}' ELSE '${DEPOSITO.venta}' END AS deposito_id,
            SUM(i.cantidad) AS cantidad
       FROM venta_items i JOIN ventas v ON v.id = i.venta_id JOIN cajas k ON k.id = v.caja_id JOIN productos p ON p.id = i.producto_id
      WHERE v.anulada_en IS NULL AND v.dia >= ? AND v.dia <= ?
      GROUP BY i.producto_id, deposito_id`,
    desde, hasta,
  )
  return c.json<VendidoFila[]>(filas.map((f) => ({
    productoId: f.producto_id, productoNombre: f.producto_nombre, depositoId: f.deposito_id, cantidad: f.cantidad,
  })))
})

/** Sucursales: no tienen stock en el sistema; solo se registra lo que se les envió (por sucursal y producto). */
rutasStock.get('/envios', requiere('stock.ver'), async (c) => {
  const q = c.req.query()
  const desde = diaOpcional(q.desde, 'La fecha desde')
  const hasta = diaOpcional(q.hasta, 'La fecha hasta')
  if (desde && hasta && desde > hasta) throw invalido('La fecha desde no puede ser posterior a la fecha hasta.')
  const limite = limiteEnvios(c.get('usuario'))
  const filas = await todas<{ sucursal_id: string; sucursal_nombre: string; producto_id: string; producto_nombre: string; cantidad: number; envios: number; ultimo: string }>(
    c.env.DB,
    `SELECT m.sucursal_id, su.nombre AS sucursal_nombre, m.producto_id, p.nombre AS producto_nombre, -SUM(m.cantidad) AS cantidad,
            COUNT(DISTINCT m.envio_id) AS envios, MAX(m.dia) AS ultimo
       FROM movimientos m JOIN sucursales su ON su.id = m.sucursal_id JOIN productos p ON p.id = m.producto_id
      WHERE m.tipo = 'envio' ${desde ? 'AND m.dia >= ?' : ''} ${hasta ? 'AND m.dia <= ?' : ''}
        ${limite ? 'AND m.dia BETWEEN ? AND ?' : ''}
      GROUP BY m.sucursal_id, m.producto_id
      ORDER BY su.nombre, p.nombre`,
    ...(desde ? [desde] : []), ...(hasta ? [hasta] : []), ...(limite ? [limite.desde, limite.hasta] : []),
  )
  return c.json<EnvioResumen[]>(filas.map((f) => ({
    sucursalId: f.sucursal_id, sucursalNombre: f.sucursal_nombre, productoId: f.producto_id, productoNombre: f.producto_nombre,
    cantidad: f.cantidad, envios: f.envios, ultimo: f.ultimo,
  })))
})

// ---------- Sacar para la venta (D02, D04): de un almacén a Venta frente (o Venta comedor) ----------

rutasStock.post('/salidas', requiere('stock.mover'), async (c) => {
  const db = c.env.DB
  const u = c.get('usuario')
  const b = await cuerpo(c)
  // El formulario envía una lista; conservar el contrato de salida individual.
  const multiple = b.items !== undefined
  const items = multiple ? b.items : [b]
  if (!Array.isArray(items) || !items.length || items.length > MAX_LINEAS_ENVIO) throw invalido('Revisá la lista de productos para sacar.')
  const crudos = items.map((x) => (x && typeof x === 'object' ? x : {}) as Record<string, unknown>)
  const ids = crudos.map((it) => leerProductoId(it.productoId))
  if (new Set(ids).size !== ids.length) throw invalido('Juntá las cantidades de cada producto en una sola fila.')
  const catalogo = await leerProductos(db, ids, sectorQueMueve(u, b.sector))
  const productos = ids.map((id) => productoParaMover(catalogo, id, true))
  const desde = await leerDeposito(db, b.desde, multiple ? null : await almacenPorDefecto(db), 'de qué depósito sale', 'almacen')
  const venta = await leerDeposito(db, b.hacia, DEPOSITO.venta, 'a qué venta va', 'venta')
  await controlarCategorias(db, venta, ids)
  const sectores = new Set((await todas<{ id: SectorId }>(db, 'SELECT id FROM sectores WHERE con_lotes = 1')).map((s) => s.id))
  const { fecha, dia } = ahora()
  const sentencias: SentenciaD1[] = []
  const controles: Parameters<typeof conControlDeStock>[2] = []
  const salidas: { id: string; partes: ParteLote[] }[] = []
  for (const [i, producto] of productos.entries()) {
    const { sector, id: productoId, nombre } = producto
    const it = crudos[i]
    const conLotes = sectores.has(sector)
    const seguir = conLotes && it.seguir === true && producto.tipo === 'elaborado'
    const lote = seguir && vacio(it.lote) ? null : leerLote(it.lote, conLotes, 'Elegí de qué lote sale.', producto)
    const cantidad = cantidadPositiva(it.cantidad)
    const partes = seguir
      ? await repartirSiguiendo(db, { sector, productoId, nombre, deposito: desde, cantidad, primero: lote })
      : [{ lote, cantidad }]
    const base = { sector, productoId, tipo: 'salida_venta' as const, motivo: `De «${desde.nombre}» a «${venta.nombre}»`, usuarioId: u.id, fecha, dia }
    for (const [n, parte] of partes.entries()) {
      const id = nuevoId()
      if (n === 0) salidas.push({ id, partes })
      sentencias.push(
        sentenciaMovimiento(db, { ...base, lote: parte.lote, id, depositoId: desde.id, cantidad: -parte.cantidad }),
        sentenciaMovimiento(db, { ...base, lote: parte.lote, id: nuevoId(), depositoId: venta.id, cantidad: parte.cantidad }),
      )
      controles.push({ sector, productoId, nombre, lote: parte.lote, deposito: desde, sale: parte.cantidad })
    }
  }
  await conControlDeStock(db, sentencias, controles)
  if (multiple) return c.json({ productos: salidas.length })
  const [m] = await movimientosEnOrden(db, [salidas[0].id])
  return c.json<RespuestaSalida>({ ...m, partes: salidas[0].partes })
})

// ---------- Envío a sucursal (D03, D04, E05): sale de un almacén (Frío si no se elige otro) ----------

rutasStock.post('/envios', requiere('stock.mover'), async (c) => {
  const db = c.env.DB
  const u = c.get('usuario')
  const b = await cuerpo(c)
  const sector = sectorQueMueve(u, b.sector)

  if (vacio(b.sucursalId)) throw invalido('Elegí la sucursal.')
  const sucursalId = texto(b.sucursalId, 'la sucursal', { max: 100 })
  const sucursal = await una<{ nombre: string; activo: number }>(db, 'SELECT nombre, activo FROM sucursales WHERE id = ?', sucursalId)
  if (!sucursal) throw invalido('Esa sucursal no existe. Recargá la página y probá de nuevo.')
  if (!sucursal.activo) throw invalido(`La sucursal ${sucursal.nombre} está desactivada. Elegí otra.`)
  const deposito = await leerDeposito(db, b.desde, await almacenPorDefecto(db), 'de qué depósito sale', 'almacen')

  if (!Array.isArray(b.items) || b.items.length === 0) throw invalido('Cargá al menos un producto para enviar.')
  if (b.items.length > MAX_LINEAS_ENVIO) throw invalido('Son demasiados productos en un solo envío.')
  const crudos = (b.items as unknown[]).map((x) => (x && typeof x === 'object' ? x : {}) as Record<string, unknown>)
  const productos = await leerProductos(db, crudos.map((it) => leerProductoId(it.productoId)), sector)
  const sectoresConLotes = new Set((await todas<{ id: SectorId }>(db, 'SELECT id FROM sectores WHERE con_lotes = 1')).map((x) => x.id))

  const vistos = new Set<string>()
  const pedidas = crudos.map((it) => {
    const productoId = leerProductoId(it.productoId)
    const producto = productoParaMover(productos, productoId, true)
    const sector = producto.sector
    // M1: con `seguir`, si el lote no alcanza sigue con los siguientes (el lote es opcional: arranca del más viejo).
    const seguir = sectoresConLotes.has(sector) && it.seguir === true && producto.tipo === 'elaborado'
    const lote = seguir && vacio(it.lote) ? null : leerLote(it.lote, sectoresConLotes.has(sector), `Elegí el lote de ${producto.nombre}.`, producto)
    const cantidad = cantidadPositiva(it.cantidad, `La cantidad de ${producto.nombre}`)
    const clave = seguir ? `${productoId}|*` : `${productoId}|${lote ?? ''}`
    if (vistos.has(clave)) {
      throw invalido(`${producto.nombre}${seguir ? '' : enLote(lote)} está repetido en el envío: juntá las cantidades en una sola línea.`)
    }
    vistos.add(clave)
    return { sector, productoId, nombre: producto.nombre, lote, cantidad, seguir }
  })
  // Las líneas con lote fijo se llevan lo suyo primero; las que siguen de lote en lote reparten lo que queda.
  const tomado = new Map<string, number>()
  for (const l of pedidas) if (!l.seguir && l.lote) tomado.set(`${l.productoId}|${l.lote}`, (tomado.get(`${l.productoId}|${l.lote}`) ?? 0) + l.cantidad)
  const lineas: { sector: SectorId; productoId: string; nombre: string; lote: string | null; cantidad: number }[] = []
  for (const l of pedidas) {
    if (!l.seguir) { lineas.push(l); continue }
    const partes = await repartirSiguiendo(db, { ...l, deposito, primero: l.lote }, tomado)
    for (const p of partes) lineas.push({ ...l, lote: p.lote, cantidad: p.cantidad })
  }

  const envioId = nuevoId()
  const { fecha, dia } = ahora()
  const ids = lineas.map(() => nuevoId())
  await conControlDeStock(
    db,
    lineas.map((l, i) => sentenciaMovimiento(db, {
      id: ids[i], sector: l.sector, productoId: l.productoId, depositoId: deposito.id, lote: l.lote, tipo: 'envio', cantidad: -l.cantidad, motivo: null,
      sucursalId, envioId, usuarioId: u.id, fecha, dia,
    })),
    lineas.map((l) => ({ sector: l.sector, productoId: l.productoId, nombre: l.nombre, lote: l.lote, deposito, sale: l.cantidad })),
  )
  return c.json<RespuestaEnvio>({ envioId, movimientos: await movimientosEnOrden(db, ids) })
})

// ---------- Mermas, vencimientos, ajustes y stock inicial (D06, D07) ----------
// Mermas y vencimientos (pérdidas): administrador y supervisor (`stock.merma`; Mati, 10/12). Ajustes libres y stock
// inicial: solo el administrador (`stock.ajustar`).

rutasStock.post('/ajustes', async (c, next) => {
  if (!puede(c.get('usuario'), 'stock.merma') && !puede(c.get('usuario'), 'stock.ajustar')) throw prohibido('Las mermas las registran el administrador y el supervisor.')
  await next()
}, async (c) => {
  const db = c.env.DB
  const u = c.get('usuario')
  const b = await cuerpo(c)
  if (vacio(b.tipo)) throw invalido('Elegí si es merma, vencimiento, ajuste o stock inicial.')
  const consumo = b.tipo === 'consumo_interno'
  if (!consumo && !(TIPOS_AJUSTE as readonly unknown[]).includes(b.tipo)) throw invalido('El tipo de ajuste no es válido.')
  const tipo: TipoAjuste = consumo ? 'ajuste' : b.tipo as TipoAjuste
  const esPerdida = tipo === 'merma' || tipo === 'vencimiento'
  if (!puede(u, esPerdida ? 'stock.merma' : 'stock.ajustar')) {
    throw prohibido('Los ajustes y el stock inicial los hace el administrador. Vos podés registrar mermas y vencimientos.')
  }
  // Los clientes anteriores y el consumo interno continúan enviando una sola línea.
  const bloque = b.items !== undefined
  const items = bloque ? b.items : [b]
  if (!Array.isArray(items) || !items.length || items.length > 1000) throw invalido('Cargá entre 1 y 1.000 líneas.')
  const crudos = (items as unknown[]).map((item) => {
    if (!item || typeof item !== 'object') throw invalido('Revisá los productos del ajuste.')
    return item as Record<string, unknown>
  })
  const productos = await leerProductos(db, crudos.map((it) => leerProductoId(it.productoId)), sectorQueMueve(u, b.sector))
  const conLotes = new Set((await todas<{ id: SectorId }>(db, 'SELECT id FROM sectores WHERE con_lotes = 1')).map((s) => s.id))
  const interno = [...productos.values()].some((p) => p.tipo === 'insumo_interno')
  const deposito = interno
    ? await leerDeposito(db, b.depositoId, null, 'el almacén', 'almacen')
    : await leerDeposito(db, b.depositoId, vacio(b.depositoId) ? await almacenPorDefecto(db) : null, 'el depósito', undefined, true)
  const vistos = new Set<string>()
  const lineas = crudos.map((it) => {
    const productoId = leerProductoId(it.productoId)
    const producto = productoParaMover(productos, productoId)
    const { sector, nombre } = producto
    const lote = leerLote(it.lote, conLotes.has(sector), `Indicá el lote de ${nombre}.`, producto)
    const clave = JSON.stringify([productoId, lote])
    if (vistos.has(clave)) throw invalido(`${nombre}${enLote(lote)} está repetido en el ajuste.`)
    vistos.add(clave)
    const cantidad = consumo ? it.cantidad : cantidadPositiva(it.cantidad)
    if (typeof cantidad !== 'number' || !Number.isFinite(cantidad) || cantidad <= 0 || cantidad > MAX_CANTIDAD || Math.round(cantidad * 1000) / 1000 !== cantidad) {
      throw invalido('Indicá una cantidad positiva con hasta tres decimales.')
    }
    let signo = tipo === 'stock_inicial' ? 1 : -1
    if (consumo) {
      if (producto.tipo !== 'insumo_interno') throw invalido('El consumo interno es solo para insumos internos.')
      if (it.sentido !== undefined || lote) throw invalido('El consumo interno siempre resta y no usa lote.')
    } else if (tipo === 'ajuste') {
      if (it.sentido !== 1 && it.sentido !== -1) throw invalido('Elegí si el ajuste suma o resta.')
      signo = it.sentido
    }
    if (signo > 0 && (producto.tipo === 'materia_prima' || deposito.id === DEPOSITO.materiaPrima)) {
      throw invalido(producto.tipo === 'materia_prima'
        ? `${nombre} es materia prima: solo entra al stock con la factura de compra del proveedor. Cargala en Compras.`
        : 'Al depósito de materia prima solo se entra con la factura de compra del proveedor. Cargala en Compras.')
    }
    return { id: nuevoId(), auditoria: nuevoId(), sector, productoId, nombre, lote, delta: signo * cantidad }
  })
  if (vacio(b.motivo) || (typeof b.motivo === 'string' && !b.motivo.trim())) throw invalido('Escribí el motivo.')
  const motivo = consumo
    ? `Consumo interno: ${texto(b.motivo, 'El motivo', { max: 280 })}`
    : texto(b.motivo, 'El motivo', { max: 300 })

  const ajusteId = nuevoId()
  const { fecha, dia } = ahora()
  // Dos sentencias para todo el bloque. El saldo auditado se lee dentro de la misma transacción
  // que el movimiento: si el trigger rechaza una resta, tampoco queda su auditoría.
  const datos = JSON.stringify(lineas)
  const detalle = `WITH lineas AS (
    SELECT json_extract(value,'$.id') AS id, json_extract(value,'$.auditoria') AS auditoria,
           json_extract(value,'$.sector') AS sector, json_extract(value,'$.productoId') AS producto,
           json_extract(value,'$.nombre') AS nombre, json_extract(value,'$.lote') AS lote,
           json_extract(value,'$.delta') AS delta FROM json_each(?))`
  const campos = `'sector',sector,'productoId',producto,'producto',nombre,'lote',lote,'deposito',?`
  await conControlDeStock(db, [
    sentencia(db, `${detalle}, saldos AS (
      SELECT l.*, COALESCE((SELECT SUM(m.cantidad) FROM movimientos m WHERE m.deposito_id = ?
        AND m.sector = l.sector AND m.producto_id = l.producto
        AND (m.lote IS l.lote OR NOT EXISTS (SELECT 1 FROM sectores WHERE id = l.sector AND con_lotes = 1))), 0) AS saldo
      FROM lineas l)
      INSERT INTO auditoria (id, tabla, registro_id, accion, usuario_id, fecha, antes, despues)
      SELECT auditoria, 'movimientos', id, 'ajustar', ?, ?, json_object(${campos},'stock',saldo),
             json_object(${campos},'stock',saldo+delta,'tipo',?,'cantidad',delta,'motivo',?) FROM saldos`,
    datos, deposito.id, u.id, fecha, deposito.nombre, deposito.nombre, tipo, motivo),
    sentencia(db, `${detalle}
      INSERT INTO movimientos (id, sector, producto_id, deposito_id, lote, tipo, cantidad, motivo, usuario_id, fecha, dia, ajuste_id)
      SELECT id, sector, producto, ?, lote, ?, delta, ?, ?, ?, ?, ? FROM lineas`,
    datos, deposito.id, tipo, motivo, u.id, fecha, dia, ajusteId),
  ], lineas.filter((l) => l.delta < 0).map((l) => ({ ...l, deposito, sale: -l.delta })))
  if (bloque) return c.json({ ajusteId, fecha })
  const [m] = await movimientosEnOrden(db, [lineas[0].id])
  return c.json<Movimiento>(m)
})

// ---------- Transferencia entre depósitos · operador del sector y administrador ----------

rutasStock.post('/transferencias', requiere('stock.mover'), async (c) => {
  const db = c.env.DB
  const u = c.get('usuario')
  const b = await cuerpo(c)
  const productoId = leerProductoId(b.productoId)
  const producto = productoParaMover(await leerProductos(db, [productoId], sectorQueMueve(u, b.sector)), productoId)
  const sector = producto.sector
  const conLotes = await sectorConLotes(db, sector)
  const lote = leerLote(b.lote, conLotes, 'Elegí de qué lote.', producto)
  const cantidad = cantidadPositiva(b.cantidad)
  // Transferir es solo entre depósitos fríos (Mati, 2026-11-23). A la venta se pasa con «Sacar para la venta», a una
  // sucursal con «Envío a sucursal», y de la venta solo se vende o se da de baja (merma).
  const desde = await leerDeposito(db, b.desde, null, 'de qué depósito sale')
  const hacia = await leerDeposito(db, b.hacia, null, 'a qué depósito va')
  const tipos = await todas<{ id: string; tipo: TipoDeposito }>(db, 'SELECT id, tipo FROM depositos WHERE id IN (?, ?)', desde.id, hacia.id)
  const tipoDe = (id: string) => tipos.find((t) => t.id === id)?.tipo
  if (tipoDe(desde.id) === 'venta') {
    throw invalido(`Lo que está en «${desde.nombre}» ya está a la venta: solo se vende o, si se perdió, se registra como merma.`)
  }
  if (tipoDe(hacia.id) === 'venta') {
    throw invalido(`Para pasar a «${hacia.nombre}» usá «Sacar para la venta».`)
  }
  if (desde.id === hacia.id) throw invalido('El depósito de origen y el de destino son el mismo. Elegí otro destino.')

  // Primero sale del depósito de origen: si no alcanza, el trigger frena todo el par.
  const motivo = `De «${desde.nombre}» a «${hacia.nombre}»`
  const ids = [nuevoId(), nuevoId()]
  const { fecha, dia } = ahora()
  const base = { sector, productoId, lote, tipo: 'transferencia' as const, motivo, usuarioId: u.id, fecha, dia }
  await conControlDeStock(
    db,
    [
      sentenciaMovimiento(db, { ...base, id: ids[0], depositoId: desde.id, cantidad: -cantidad }),
      sentenciaMovimiento(db, { ...base, id: ids[1], depositoId: hacia.id, cantidad }),
    ],
    [{ sector, productoId, nombre: producto.nombre, lote, deposito: desde, sale: cantidad }],
  )
  return c.json<Movimiento[]>(await movimientosEnOrden(db, ids))
})

// ---------- Historial (D05) ----------

// Limitar las operaciones, no los productos. Antes de ajuste_id la apertura del catálogo
// y las correcciones compartían el instante exacto de la operación, no solo el minuto visible.
rutasStock.get('/movimientos/ajustes', requiere('historial.ver'), requiere('stock.merma'), async (c) => {
  const deposito = texto(c.req.query('deposito'), 'el depósito', { max: 100 })
  type Fila = Omit<BloqueAjuste, 'items' | 'id'> & BloqueAjuste['items'][number] & { bloque: string }
  const filas = await todas<Fila>(c.env.DB, `WITH lineas AS (
    SELECT rowid AS fila, id, producto_id, usuario_id, fecha, tipo, motivo, lote, cantidad,
           COALESCE(ajuste_id, json_array(fecha, usuario_id, tipo, motivo, produccion_id, compra_id, venta_id)) AS bloque
    FROM movimientos WHERE deposito_id = ? AND tipo IN ('ajuste', 'merma', 'vencimiento', 'stock_inicial')
  ), ultimos AS (
    SELECT bloque, MAX(fecha) AS momento, MAX(fila) AS orden FROM lineas
    GROUP BY bloque ORDER BY momento DESC, orden DESC LIMIT 10
  )
  SELECT l.bloque, l.id, l.fecha, l.tipo, l.motivo, u.nombre AS usuarioNombre, l.producto_id AS productoId,
         p.nombre AS productoNombre, p.unidad, l.lote, l.cantidad
    FROM ultimos a JOIN lineas l ON l.bloque = a.bloque
    JOIN productos p ON p.id = l.producto_id JOIN usuarios u ON u.id = l.usuario_id
    ORDER BY a.momento DESC, a.orden DESC, l.fila`, deposito)
  const grupos = agruparPorId(filas, (f) => f.bloque)
  return c.json<BloqueAjuste[]>([...grupos.values()].map((grupo) => {
    const { id, fecha, tipo, motivo, usuarioNombre } = grupo[0]
    const items = grupo.map(({ id, productoId, productoNombre, unidad, lote, cantidad }) =>
      ({ id, productoId, productoNombre, unidad, lote, cantidad }))
    return { id, fecha, tipo, motivo, usuarioNombre, items }
  }))
})

// Las cajas no ven el historial (revisión 2026-11-30, I6). `todos=1` (todos los sectores) es solo para quien no tiene
// sector propio: un sector siempre ve lo suyo.
rutasStock.get('/movimientos', requiere('historial.ver', 'El historial de salidas lo ven el administrador, el supervisor y cada sector.'), async (c) => {
  const q = c.req.query()
  const u = c.get('usuario')
  const sector = q.todos === '1' && !u.sector ? null : sectorPara(u, q.todos === '1' ? undefined : q.sector)
  const desde = diaOpcional(q.desde, 'La fecha desde')
  const hasta = diaOpcional(q.hasta, 'La fecha hasta')
  if (desde && hasta && desde > hasta) throw invalido('La fecha desde no puede ser posterior a la fecha hasta.')
  const tipos = (q.tipo ?? '').split(',').map((t) => t.trim()).filter(Boolean)
  for (const t of tipos) {
    if (!(TIPOS_MOVIMIENTO as readonly string[]).includes(t)) throw invalido('El tipo de movimiento no es válido.')
  }
  const corto = (v: string | undefined, campo: string) => {
    if (vacio(v)) return null
    if (v!.length > 100) throw invalido(`${campo} no es válido.`)
    return v!
  }
  const filtro = {
    sector,
    desde,
    hasta,
    limiteEnvios: limiteEnvios(u),
    sucursal: corto(q.sucursal, 'La sucursal'),
    producto: corto(q.producto, 'El producto'),
    tipos: tipos as TipoMovimiento[],
    lote: corto(q.lote, 'El lote'),
    deposito: corto(q.deposito, 'El depósito'),
    // De cada par (sacar para la venta, transferencia) se muestra la salida: su motivo dice de dónde a dónde.
    sinEntradasDePares: true,
  }
  if (q.pagina !== undefined) {
    const pagina = entero(Number(q.pagina), 'La página', { min: 1 })
    return c.json(await paginaMovimientos(c.env.DB, filtro, pagina))
  }
  return c.json<Movimiento[]>(await leerMovimientos(c.env.DB, filtro))
})

