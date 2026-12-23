// Lecturas que comparten varios módulos (producción, stock, lotes, trazabilidad, reportes).
// Cada una arma el objeto de src/shared/tipos.ts listo para devolver por la API.
import type { Deposito, EstadoMaquina, LoteChipa, LoteMP, Movimiento, PaginaMovimientos, PaginaProducciones, Produccion, SectorId, TipoDeposito, TipoMovimiento, Turno } from '../shared/tipos'
import { todas, todasPorTrozos, una } from './db'
import { sqlMovimientoDelSector } from './productosDelSector'
import type { BaseD1, ValorSQL } from './entorno'

/** Arma "WHERE a AND b" con sus parámetros, salteando los filtros vacíos. */
class Filtro {
  partes: string[] = []
  params: ValorSQL[] = []
  si(condicion: boolean, sql: string, ...params: ValorSQL[]) {
    if (condicion) {
      this.partes.push(sql)
      this.params.push(...params)
    }
    return this
  }
  get where() {
    return this.partes.length ? `WHERE ${this.partes.join(' AND ')}` : ''
  }
}

const lleno = <T>(v: T | null | undefined): v is T => v !== undefined && v !== null && (v as unknown) !== ''

// ---------- Lotes de materia prima (E01, E07) ----------

interface FilaLoteMP {
  id: string
  insumo: string
  proveedor: string
  codigo: string | null
  fecha_ingreso: string
  cantidad: number
  unidad: string
  bloqueado: number
  creado_en: string
  producto_id: string | null
  compra_id: string | null
  proveedor_id: string | null
  /** Suma de lote_mp_usos.cantidad; solo viene en las lecturas de leerLotesMP. */
  consumido?: number
}

/** Evita que 0,1 + 0,2 deje un saldo de 0,0000000001 en vez de cero. */
const redondear = (n: number) => Math.round(n * 1000) / 1000

/** "Leche · LAC-261218-1" (el código del lote del proveedor; Mati, 2026-12-18). */
export function descripcionLoteMP(f: Pick<FilaLoteMP, 'insumo' | 'codigo' | 'proveedor'>): string {
  return `${f.insumo} · ${f.codigo ?? f.proveedor}`
}

function aLoteMP(f: FilaLoteMP): LoteMP {
  const bloqueado = !!f.bloqueado
  const consumido = redondear(f.consumido ?? 0)
  const saldo = Math.max(0, redondear(f.cantidad - consumido))
  return {
    id: f.id,
    codigo: f.codigo ?? '',
    insumo: f.insumo,
    proveedor: f.proveedor,
    proveedorId: f.proveedor_id ?? null,
    fechaIngreso: f.fecha_ingreso,
    cantidad: f.cantidad,
    unidad: f.unidad,
    bloqueado,
    consumido,
    saldo,
    agotado: saldo <= 0,
    disponible: !bloqueado && saldo > 0,
    descripcion: descripcionLoteMP(f),
    creadoEn: f.creado_en,
    productoId: f.producto_id ?? null,
    compraId: f.compra_id ?? null,
  }
}

/** Cada lote de materia prima con lo que ya usaron las producciones. */
const COLUMNAS_LOTE_MP = `SELECT mp.*, COALESCE((SELECT SUM(r.cantidad) FROM lote_mp_usos r WHERE r.lote_mp_id = mp.id), 0) AS consumido
    FROM lotes_mp mp`

/** Lotes de materia prima, el ingreso más nuevo primero. `disponibles`: ni bloqueados ni agotados (E07). */
export async function leerLotesMP(db: BaseD1, filtro: {
  ids?: string[]
  disponibles?: boolean
  /** Solo los de este producto, el más viejo primero (para descontar de a uno, Cocina). */
  productoId?: string
} = {}): Promise<LoteMP[]> {
  if (filtro.ids) {
    if (!filtro.ids.length) return []
    const filas = await todasPorTrozos<FilaLoteMP>(db, filtro.ids, (m) => `${COLUMNAS_LOTE_MP} WHERE mp.id IN (${m})`)
    return filas.map(aLoteMP).filter((l) => !filtro.disponibles || l.disponible)
      .sort((a, b) => b.fechaIngreso.localeCompare(a.fechaIngreso) || b.creadoEn.localeCompare(a.creadoEn))
  }
  const w = new Filtro()
    .si(!!filtro.disponibles, 'mp.bloqueado = 0')
    .si(lleno(filtro.productoId), 'mp.producto_id = ?', filtro.productoId ?? null)
  const orden = filtro.productoId ? 'ORDER BY mp.fecha_ingreso, mp.creado_en' : 'ORDER BY mp.fecha_ingreso DESC, mp.creado_en DESC'
  const filas = await todas<FilaLoteMP>(db, `${COLUMNAS_LOTE_MP} ${w.where} ${orden}`, ...w.params)
  return filas.map(aLoteMP).filter((l) => !filtro.disponibles || l.disponible)
}

// ---------- Lotes de chipa (E03–E05) ----------

interface FilaLoteChipa {
  id: string
  codigo: string
  produccion_id: string | null
  amasada: number
  dia: string
  sector: SectorId
  horno: number
  congelador: number
  stock: number
}

/**
 * Lotes de chipa con lo que fue al horno (cocinado), al congelador (guardado), lo que queda en stock
 * y los lotes de materia prima usados. El más nuevo primero.
 */
export async function leerLotesChipa(db: BaseD1, filtro: {
  ids?: string[]
  codigos?: string[]
  produccionIds?: string[]
  /** Lotes que usaron este lote de materia prima. */
  loteMpId?: string
  desde?: string | null
  hasta?: string | null
} = {}): Promise<LoteChipa[]> {
  const columnas = `SELECT l.id, l.codigo, l.produccion_id, l.amasada, l.dia, l.sector,
      COALESCE((SELECT SUM(i.cocinado) FROM produccion_items i WHERE i.produccion_id = l.produccion_id), 0) AS horno,
      COALESCE((SELECT SUM(i.guardado) FROM produccion_items i WHERE i.produccion_id = l.produccion_id), 0) AS congelador,
      COALESCE((SELECT SUM(m.cantidad) FROM movimientos m WHERE m.sector = l.sector AND m.lote = l.codigo
         AND m.deposito_id IN (SELECT id FROM depositos WHERE tipo = 'almacen')), 0) AS stock
    FROM lotes_chipa l`
  const orden = 'ORDER BY l.dia DESC, l.amasada DESC'
  let filas: FilaLoteChipa[]
  const lista = filtro.ids ? ['l.id', filtro.ids] : filtro.codigos ? ['l.codigo', filtro.codigos] : filtro.produccionIds ? ['l.produccion_id', filtro.produccionIds] : null
  if (lista) {
    const [col, ids] = lista as [string, string[]]
    if (!ids.length) return []
    filas = await todasPorTrozos<FilaLoteChipa>(db, ids, (m) => `${columnas} WHERE ${col} IN (${m})`)
    filas.sort((a, b) => b.dia.localeCompare(a.dia) || b.amasada - a.amasada)
  } else {
    const w = new Filtro()
      .si(lleno(filtro.loteMpId), 'l.produccion_id IN (SELECT produccion_id FROM lote_mp_usos WHERE lote_mp_id = ?)', filtro.loteMpId ?? null)
      .si(lleno(filtro.desde), 'l.dia >= ?', filtro.desde ?? null)
      .si(lleno(filtro.hasta), 'l.dia <= ?', filtro.hasta ?? null)
    filas = await todas<FilaLoteChipa>(db, `${columnas} ${w.where} ${orden}`, ...w.params)
  }
  if (!filas.length) return []
  const conProduccion = filas.map((f) => f.produccion_id).filter((x): x is string => !!x)
  const usados = conProduccion.length ? await todasPorTrozos<FilaLoteMP & { produccion_id: string; uso: number }>(
    db, conProduccion,
    (m) => `SELECT r.produccion_id, r.cantidad AS uso, mp.* FROM lote_mp_usos r JOIN lotes_mp mp ON mp.id = r.lote_mp_id
             WHERE r.produccion_id IN (${m}) ORDER BY mp.insumo, mp.fecha_ingreso`,
  ) : []
  return filas.map((f) => ({
    id: f.id,
    codigo: f.codigo,
    produccionId: f.produccion_id,
    amasada: f.amasada,
    dia: f.dia,
    horno: f.horno,
    congelador: f.congelador,
    stock: f.stock,
    sector: f.sector,
    lotesMP: usados.filter((u) => u.produccion_id === f.produccion_id)
      .map((u) => ({ id: u.id, descripcion: descripcionLoteMP(u), cantidad: u.uso, unidad: u.unidad })),
  }))
}

// ---------- Producciones (C01–C04) ----------

interface FilaProduccion {
  id: string
  sector: SectorId
  usuario_id: string
  usuario_nombre: string
  fecha: string
  dia: string
  turno: Turno
  corregido_por: string | null
  corregido_por_nombre: string | null
  corregido_en: string | null
  deposito_venta_id: string
}

interface FiltroProducciones {
  sector?: SectorId | null
  desde?: string | null
  hasta?: string | null
}

function condicionesProduccion(filtro: FiltroProducciones) {
  return new Filtro()
    .si(lleno(filtro.sector), 'p.sector = ?', filtro.sector ?? null)
    .si(lleno(filtro.desde), 'p.dia >= ?', filtro.desde ?? null)
    .si(lleno(filtro.hasta), 'p.dia <= ?', filtro.hasta ?? null)
}

/** El historial puede superar el límite de una sola consulta al reunir todos los sectores. */
export async function paginaProducciones(db: BaseD1, filtro: FiltroProducciones, pagina: number): Promise<PaginaProducciones> {
  const limite = 50
  const w = condicionesProduccion(filtro)
  const cuenta = await una<{ total: number }>(db, `SELECT COUNT(*) AS total FROM producciones p ${w.where}`, ...w.params)
  const total = cuenta?.total ?? 0
  const registros = await leerProducciones(db, { ...filtro, limite, offset: (pagina - 1) * limite })
  return { registros, total, paginas: Math.ceil(total / limite) }
}

/** Registros con sus productos y lotes, del más nuevo al más antiguo. */
export async function leerProducciones(db: BaseD1, filtro: FiltroProducciones & {
  ids?: string[]
  limite?: number
  offset?: number
} = {}): Promise<Produccion[]> {
  const columnas = `SELECT p.id, p.sector, p.usuario_id, u.nombre AS usuario_nombre, p.fecha, p.dia, p.turno,
      p.corregido_por, c.nombre AS corregido_por_nombre, p.corregido_en, p.deposito_venta_id
    FROM producciones p JOIN usuarios u ON u.id = p.usuario_id LEFT JOIN usuarios c ON c.id = p.corregido_por`
  let filas: FilaProduccion[]
  if (filtro.ids) {
    if (!filtro.ids.length) return []
    filas = await todasPorTrozos<FilaProduccion>(db, filtro.ids, (m) => `${columnas} WHERE p.id IN (${m})`)
    filas.sort((a, b) => b.fecha.localeCompare(a.fecha))
  } else {
    const w = condicionesProduccion(filtro)
    filas = await todas<FilaProduccion>(db, `${columnas} ${w.where} ORDER BY p.fecha DESC, p.id DESC LIMIT ? OFFSET ?`,
      ...w.params, filtro.limite ?? 1000, filtro.offset ?? 0)
  }
  if (!filas.length) return []
  const ids = filas.map((f) => f.id)
  const items = await todasPorTrozos<{ produccion_id: string; producto_id: string; nombre: string; cocinado: number; guardado: number; deposito_id: string; deposito_venta_id: string | null }>(
    db, ids,
    (m) => `SELECT i.produccion_id, i.producto_id, pr.nombre, i.cocinado, i.guardado, i.deposito_id, i.deposito_venta_id
              FROM produccion_items i JOIN productos pr ON pr.id = i.producto_id
             WHERE i.produccion_id IN (${m}) ORDER BY pr.orden, pr.nombre`,
  )
  const usos = await todasPorTrozos<{ produccion_id: string; producto_id: string; nombre: string; unidad: string; cantidad: number }>(
    db, ids,
    (m) => `SELECT m.produccion_id, m.producto_id, pr.nombre, pr.unidad, -SUM(m.cantidad) AS cantidad
              FROM movimientos m JOIN productos pr ON pr.id = m.producto_id
             WHERE m.produccion_id IN (${m}) AND m.tipo = 'produccion' AND m.deposito_id = 'materia_prima'
             GROUP BY m.produccion_id, m.producto_id ORDER BY pr.nombre`,
  )
  const lotes = filas.length
    ? await leerLotesChipa(db, { produccionIds: filas.map((f) => f.id) })
    : []
  return filas.map((f) => ({
    id: f.id,
    sector: f.sector,
    usuarioId: f.usuario_id,
    usuarioNombre: f.usuario_nombre,
    fecha: f.fecha,
    dia: f.dia,
    turno: f.turno,
    items: items.filter((i) => i.produccion_id === f.id).map((i) => ({
      productoId: i.producto_id, productoNombre: i.nombre, cocinado: i.cocinado, guardado: i.guardado, depositoId: i.deposito_id,
      depositoVentaId: i.deposito_venta_id ?? f.deposito_venta_id,
    })),
    lote: lotes.find((l) => l.produccionId === f.id) ?? null,
    materiaPrima: usos.filter((x) => x.produccion_id === f.id && x.cantidad > 0).map((x) => ({
      productoId: x.producto_id, productoNombre: x.nombre, cantidad: Math.round(x.cantidad * 1000) / 1000, unidad: x.unidad,
    })),
    corregidoPor: f.corregido_por,
    corregidoPorNombre: f.corregido_por_nombre,
    corregidoEn: f.corregido_en,
    depositoVentaId: f.deposito_venta_id,
  }))
}

// ---------- Movimientos de stock (D01–D07) ----------

interface FilaMovimiento {
  id: string
  sector: SectorId
  producto_id: string
  producto_nombre: string
  unidad: string
  lote: string | null
  tipo: TipoMovimiento
  cantidad: number
  deposito_id: string
  deposito_nombre: string
  motivo: string | null
  sucursal_id: string | null
  sucursal_nombre: string | null
  envio_id: string | null
  produccion_id: string | null
  usuario_id: string
  usuario_nombre: string
  fecha: string
  dia: string
}

export interface FiltroMovimientos {
  ids?: string[]
  sector?: SectorId | null
  desde?: string | null
  hasta?: string | null
  limiteEnvios?: { desde: string; hasta: string } | null
  sucursal?: string | null
  producto?: string | null
  tipos?: TipoMovimiento[]
  lote?: string | null
  deposito?: string | null
  /** Sin la mitad que entra en el depósito de destino de «Sacar para la venta» y de las transferencias. */
  sinEntradasDePares?: boolean
  /** Movimientos de cualquiera de estos lotes de chipa. */
  lotes?: string[]
  envioId?: string | null
  produccionId?: string | null
  limite?: number
  offset?: number
}

const aMovimiento = (f: FilaMovimiento): Movimiento => ({
  id: f.id,
  sector: f.sector,
  productoId: f.producto_id,
  productoNombre: f.producto_nombre,
  unidad: f.unidad,
  lote: f.lote,
  tipo: f.tipo,
  cantidad: f.cantidad,
  depositoId: f.deposito_id,
  depositoNombre: f.deposito_nombre,
  motivo: f.motivo,
  sucursalId: f.sucursal_id,
  sucursalNombre: f.sucursal_nombre,
  envioId: f.envio_id,
  produccionId: f.produccion_id,
  usuarioId: f.usuario_id,
  usuarioNombre: f.usuario_nombre,
  fecha: f.fecha,
  dia: f.dia,
})

const TABLAS_MOVIMIENTOS = `FROM movimientos m
    JOIN productos p ON p.id = m.producto_id
    JOIN usuarios u ON u.id = m.usuario_id
    JOIN depositos d ON d.id = m.deposito_id
    LEFT JOIN sucursales s ON s.id = m.sucursal_id`

function condicionesMovimientos(filtro: FiltroMovimientos) {
  const tipos = filtro.tipos ?? []
  // Con sector: los movimientos de lo que elabora y, de lo comprado que usa (la harina comprada por Chipitas, aunque
  // figure en otro), solo lo que hizo el mismo sector (M9, ver productosDelSector.ts).
  const delSector = filtro.sector ? sqlMovimientoDelSector('p', 'u', filtro.sector) : { sql: '', params: [] }
  return new Filtro()
    .si(lleno(filtro.sector), delSector.sql, ...delSector.params)
    .si(lleno(filtro.desde), 'm.dia >= ?', filtro.desde ?? null)
    .si(lleno(filtro.hasta), 'm.dia <= ?', filtro.hasta ?? null)
    // Un historial mixto debe seguir mostrando, por ejemplo, salidas a venta de cualquier fecha.
    .si(!!filtro.limiteEnvios, "(m.tipo <> 'envio' OR m.dia BETWEEN ? AND ?)",
      filtro.limiteEnvios?.desde ?? null, filtro.limiteEnvios?.hasta ?? null)
    .si(lleno(filtro.sucursal), 'm.sucursal_id = ?', filtro.sucursal ?? null)
    .si(lleno(filtro.producto), 'm.producto_id = ?', filtro.producto ?? null)
    .si(tipos.length > 0, `m.tipo IN (${tipos.map(() => '?').join(', ')})`, ...tipos)
    .si(lleno(filtro.lote), 'm.lote = ?', filtro.lote ?? null)
    .si(lleno(filtro.deposito), 'm.deposito_id = ?', filtro.deposito ?? null)
    .si(!!filtro.sinEntradasDePares, "NOT (m.tipo IN ('salida_venta', 'transferencia') AND m.cantidad > 0)")
    .si(lleno(filtro.envioId), 'm.envio_id = ?', filtro.envioId ?? null)
    .si(lleno(filtro.produccionId), 'm.produccion_id = ?', filtro.produccionId ?? null)
}

/** Se totaliza sobre el mismo conjunto visible que se pagina, no solo sobre la página en pantalla. */
export async function paginaMovimientos(db: BaseD1, filtro: FiltroMovimientos, pagina: number): Promise<PaginaMovimientos> {
  const limite = 50
  const w = condicionesMovimientos(filtro)
  const totales = await todas<{ unidad: string; total: number; salieron: number; entraron: number }>(db, `SELECT p.unidad, COUNT(*) AS total,
    SUM(CASE WHEN m.tipo <> 'transferencia' AND m.cantidad < 0 THEN -m.cantidad ELSE 0 END) AS salieron,
    SUM(CASE WHEN m.tipo <> 'transferencia' AND m.cantidad > 0 THEN m.cantidad ELSE 0 END) AS entraron
    ${TABLAS_MOVIMIENTOS} ${w.where} GROUP BY p.unidad ORDER BY p.unidad`, ...w.params)
  const registros = await leerMovimientos(db, { ...filtro, limite, offset: (pagina - 1) * limite })
  const total = totales.reduce((s, grupo) => s + grupo.total, 0)
  const porUnidad = totales.map(({ unidad, salieron, entraron }) => ({ unidad, salieron, entraron }))
  return { registros, total, porUnidad, paginas: Math.ceil(total / limite) }
}

/** Movimientos del libro de stock con nombres de producto, sucursal y usuario. El más nuevo primero. */
export async function leerMovimientos(db: BaseD1, filtro: FiltroMovimientos = {}): Promise<Movimiento[]> {
  const columnas = `SELECT m.id, m.sector, m.producto_id, p.nombre AS producto_nombre, p.unidad, m.lote, m.tipo, m.cantidad, m.deposito_id, d.nombre AS deposito_nombre, m.motivo,
      m.sucursal_id, s.nombre AS sucursal_nombre, m.envio_id, m.produccion_id, m.usuario_id, u.nombre AS usuario_nombre,
      m.fecha, m.dia
    ${TABLAS_MOVIMIENTOS}`
  if (filtro.ids || filtro.lotes) {
    const [col, ids] = filtro.ids ? ['m.id', filtro.ids] : ['m.lote', filtro.lotes!]
    if (!ids.length) return []
    const filas = await todasPorTrozos<FilaMovimiento>(db, ids, (m) => `${columnas} WHERE ${col} IN (${m})`)
    return filas.sort((a, b) => b.fecha.localeCompare(a.fecha)).map(aMovimiento)
  }
  const w = condicionesMovimientos(filtro)
  const filas = await todas<FilaMovimiento>(
    db, `${columnas} ${w.where} ORDER BY m.fecha DESC, m.id LIMIT ? OFFSET ?`, ...w.params, filtro.limite ?? 2000, filtro.offset ?? 0,
  )
  return filas.map(aMovimiento)
}

/**
 * Depósitos que existen, en su orden: los de venta (frente, comedor) y los fríos (Materia prima, cámaras…). De cada
 * frío con máquina vinculada trae la última medición; de cada uno de venta, las categorías que admite.
 */
/** Depósitos vigentes. La materia prima no es un depósito: solo viene con `conMP` (el reporte, para su columna). */
export async function leerDepositos(db: BaseD1, conMP = false): Promise<Deposito[]> {
  const [filas, cats] = await Promise.all([
    todas<{
      id: string; nombre: string; codigo: string | null; descripcion: string; sistema: number; activo: number; tipo: TipoDeposito
      maquina_id: string | null; maquina_nombre: string | null; temp_min: number | null; temp_max: number | null
      l_fecha: string | null; l_temperatura: number | null; l_estado: EstadoMaquina | null; l_fuera: number | null; l_usuario: string | null
    }>(
      db,
      `SELECT d.id, d.nombre, d.codigo, d.descripcion, d.sistema, d.activo, d.tipo, d.maquina_id, m.nombre AS maquina_nombre, m.temp_min, m.temp_max,
              l.fecha AS l_fecha, l.temperatura AS l_temperatura, l.estado AS l_estado, l.fuera_de_rango AS l_fuera, u.nombre AS l_usuario
         FROM depositos d
         LEFT JOIN maquinas m ON m.id = d.maquina_id
         LEFT JOIN lecturas l ON l.id = (SELECT x.id FROM lecturas x WHERE x.maquina_id = d.maquina_id ORDER BY x.fecha DESC, x.id LIMIT 1)
         LEFT JOIN usuarios u ON u.id = l.usuario_id
        WHERE d.borrado_en IS NULL AND (? OR d.id <> 'materia_prima')
        ORDER BY d.orden, d.nombre`,
      conMP ? 1 : 0,
    ),
    todas<{ deposito_id: string; categoria_id: string }>(
      db,
      `SELECT dc.deposito_id, dc.categoria_id FROM deposito_categorias dc JOIN categorias c ON c.id = dc.categoria_id
        ORDER BY c.orden, c.nombre`,
    ),
  ])
  return filas.map((f) => ({
    id: f.id, nombre: f.nombre, codigo: f.codigo, descripcion: f.descripcion, sistema: !!f.sistema, activo: !!f.activo, tipo: f.tipo,
    maquina: f.maquina_id
      ? {
          id: f.maquina_id, nombre: f.maquina_nombre ?? '', tempMin: f.temp_min, tempMax: f.temp_max,
          ultima: f.l_fecha
            ? { fecha: f.l_fecha, temperatura: f.l_temperatura, estado: f.l_estado!, fueraDeRango: !!f.l_fuera, usuarioNombre: f.l_usuario ?? '' }
            : null,
        }
      : null,
    categorias: f.tipo === 'venta' ? cats.filter((c) => c.deposito_id === f.id).map((c) => c.categoria_id) : [],
  }))
}
