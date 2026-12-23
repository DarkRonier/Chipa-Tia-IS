// C01–C04, E02–E04: registros de producción. Un registro junta todos los productos de una carga;
// lo cocinado entra en un depósito de venta (Venta frente si no se elige), lo guardado en el almacén elegido (si no, Frío) y,
// en los sectores con lotes, cada registro es un lote CC-AAMMDD-N (Chipería CH, Chipitas CS, Panadería PN; Cocina sin
// lote). Lo usado sale de los lotes de materia prima (lote_mp_usos): los elegidos o, si se elige solo el producto, del
// lote más viejo con saldo.
import { Hono } from 'hono'
import { DEPOSITO, textoNoRecibeEnCorreccion, type Produccion, type ProduccionItem, type SectorId, type Turno } from '../../shared/tipos'
import { sentenciaAuditoria } from '../auditoria'
import { leerLotesMP, leerProducciones, paginaProducciones } from '../consultas'
import { ahora, nuevoId, sentencia, todas, todasPorTrozos, una } from '../db'
import type { BaseD1, Entorno, SentenciaD1 } from '../entorno'
import { conflicto, esSaldoLoteInsuficiente, esStockInsuficiente, invalido, noEncontrado, prohibido } from '../errores'
import { puede, puedeCorregirPropia, MINUTOS_CORRECCION_PROPIA } from '../../shared/permisos'
import { requiere, sectorPara } from '../sesion'
import { cuerpo, diaOpcional, entero, numero, opcion, texto } from '../validar'
import { almacenPorDefecto, leerDeposito } from './stock'

export const rutasProduccion = new Hono<Entorno>()

const TURNOS: readonly Turno[] = ['dia', 'noche']
const MAX_ITEMS = 300
const MAX_CANTIDAD_MP = 1_000_000
const MOTIVO_CORRECCION = 'Corrección de producción'

interface ItemPedido {
  productoId: string
  cocinado: number
  guardado: number
  /** Depósito al que va lo guardado. null = no lo indicaron (al registrar, Frío). */
  depositoId: string | null
  /** Depósito de venta al que va lo cocinado. null = el de la carga. */
  depositoVentaId: string | null
}

/** Valida la lista de productos con sus cantidades (enteros ≥ 0, cada producto una sola vez). */
function leerItems(v: unknown): ItemPedido[] {
  if (!Array.isArray(v) || v.length === 0) throw invalido('Cargá al menos una cantidad.')
  if (v.length > MAX_ITEMS) throw invalido('Son demasiados productos en un solo registro.')
  const vistos = new Set<string>()
  return v.map((x) => {
    const it = (x && typeof x === 'object' ? x : {}) as Record<string, unknown>
    const productoId = texto(it.productoId, 'el producto', { max: 100 })
    if (vistos.has(productoId)) throw invalido('Cada producto va una sola vez en el registro.')
    vistos.add(productoId)
    return {
      productoId,
      cocinado: entero(it.cocinado ?? 0, 'La cantidad cocinada'),
      guardado: entero(it.guardado ?? 0, 'La cantidad guardada'),
      depositoId: it.depositoId === undefined || it.depositoId === null || it.depositoId === '' ? null : texto(it.depositoId, 'el depósito', { max: 100 }),
      depositoVentaId: it.depositoVentaId === undefined || it.depositoVentaId === null || it.depositoVentaId === ''
        ? null : texto(it.depositoVentaId, 'el depósito de venta', { max: 100 }),
    }
  })
}

interface FilaProducto {
  id: string
  sector: SectorId
  nombre: string
  activo: number
  tipo: string
  sin_stock: number
}

/** Cada depósito elegido para lo guardado tiene que existir, no estar borrado y ser un almacén. */
async function controlarDepositos(db: BaseD1, ids: string[]) {
  const unicos = [...new Set(ids)]
  if (!unicos.length) return
  const filas = await todasPorTrozos<{ id: string; nombre: string; activo: number; tipo: string }>(
    db, unicos, (m) => `SELECT id, nombre, activo, tipo FROM depositos WHERE id IN (${m})`,
  )
  for (const id of unicos) {
    const d = filas.find((f) => f.id === id)
    if (!d) throw invalido('Ese depósito no existe. Recargá la página y probá de nuevo.')
    if (!d.activo) throw invalido(`El depósito ${d.nombre} ya no existe. Elegí otro.`)
    if (d.tipo !== 'almacen') throw invalido(`Lo guardado va a un almacén, no a «${d.nombre}».`)
  }
}

async function leerProductos(db: BaseD1, ids: string[]): Promise<Map<string, FilaProducto>> {
  const filas = await todasPorTrozos<FilaProducto>(db, ids, (m) => `SELECT id, sector, nombre, activo, tipo, sin_stock FROM productos WHERE id IN (${m})`)
  return new Map(filas.map((f) => [f.id, f]))
}

/** Exige que cada producto exista, sea del sector y esté activo (salvo los que ya estaban en el registro). */
function controlarProductos(items: ItemPedido[], productos: Map<string, FilaProducto>, sector: SectorId, yaEstaban = new Set<string>()) {
  for (const i of items) {
    const p = productos.get(i.productoId)
    if (!p) throw invalido('Uno de los productos no existe. Recargá la página y probá de nuevo.')
    if (p.sector !== sector) throw invalido(`${p.nombre} no es un producto de este sector.`)
    if (!p.activo && !yaEstaban.has(p.id)) throw invalido(`${p.nombre} está desactivado y no se puede cargar.`)
    if (p.tipo === 'insumo_interno' || (p.tipo !== 'elaborado' && !yaEstaban.has(p.id))) throw invalido(`${p.nombre} no se produce: es de compra.`)
  }
}

/**
 * Lo del horno entra en el depósito de venta elegido, que recibe solo los productos de sus categorías (sin categoría
 * cuenta como «Otros»). Si alguno no va ahí, se frena todo con un mensaje que dice adónde sí va (I4, revisión del
 * 30/11): «Venta comedor no recibe Cocina. Elegí Venta frente.». Los «sin stock» (buffet) no se controlan:
 * no tienen movimientos.
 */
async function controlarCategoriasVenta(db: BaseD1, venta: { id: string; nombre: string }, productoIds: string[], correccion?: { conLotes: boolean }) {
  if (!productoIds.length) return
  const filas = await todas<{ id: string; nombre: string; categoria: string; categoria_id: string; admite: number }>(db,
    `SELECT p.id, p.nombre, COALESCE(c.nombre, o.nombre, 'Otros') AS categoria, COALESCE(p.categoria_id, o.id) AS categoria_id,
            EXISTS (SELECT 1 FROM deposito_categorias dc WHERE dc.deposito_id = ? AND dc.categoria_id = COALESCE(p.categoria_id, o.id)) AS admite
       FROM productos p
       LEFT JOIN categorias c ON c.id = p.categoria_id
       LEFT JOIN (SELECT id, nombre FROM categorias WHERE sistema = 1 ORDER BY orden LIMIT 1) o ON 1 = 1
      WHERE p.id IN (SELECT value FROM json_each(?))`,
    venta.id, JSON.stringify(productoIds))
  const malo = filas.find((f) => !f.admite)
  if (!malo) return
  const fuera = [...new Set(filas.filter((f) => !f.admite).map((f) => f.categoria))]
  // Otro depósito de venta que reciba todo lo que no entra en el elegido.
  const necesarias = [...new Set(filas.filter((f) => !f.admite).map((f) => f.categoria_id))]
  const otros = await todas<{ nombre: string }>(db,
    `SELECT d.nombre FROM depositos d
      WHERE d.tipo = 'venta' AND d.activo = 1 AND d.id <> ?
        AND (SELECT COUNT(*) FROM deposito_categorias dc WHERE dc.deposito_id = d.id AND dc.categoria_id IN (SELECT value FROM json_each(?))) = ?
      ORDER BY d.orden`,
    venta.id, JSON.stringify(necesarias), necesarias.length)
  const lista = fuera.length === 1 ? fuera[0] : `${fuera.slice(0, -1).join(', ')} ni ${fuera[fuera.length - 1]}`
  // En la corrección el depósito de venta de la carga no se cambia: lo que no entra va como guardado o en otra carga
  // (ronda 3). El mismo texto lo muestra la pantalla en la fila, antes de guardar (`textoNoRecibeEnCorreccion`).
  if (correccion) throw invalido(textoNoRecibeEnCorreccion(venta.nombre, lista, filas.filter((f) => !f.admite).length, otros[0]?.nombre ?? null, correccion.conLotes))
  throw invalido(otros.length
    ? `${venta.nombre} no recibe ${lista}. Elegí ${otros[0].nombre}.`
    : `${venta.nombre} no recibe ${lista}, y ningún otro depósito de venta los recibe. Pedile al administrador que sume la categoría a un depósito de venta.`)
}

interface UsoPedido {
  id: string
  cantidad: number
  /** Producto de materia prima del lote, para descontarlo del depósito Materia prima. */
  productoId: string | null
  codigo: string
  unidad: string
}

const formatoCantidad = new Intl.NumberFormat('es-PY', { maximumFractionDigits: 3 })
const conUnidad = (n: number, unidad: string) => `${formatoCantidad.format(n)} ${unidad}`

/**
 * Valida los lotes de materia prima del pedido, cada uno con su cantidad (> 0, en la unidad del lote): que existan,
 * estén disponibles y alcance el saldo. Cada lote va una sola vez.
 */
async function leerUsos(db: BaseD1, v: unknown): Promise<UsoPedido[]> {
  if (v !== undefined && v !== null && !Array.isArray(v)) throw invalido('Los lotes de materia prima no son válidos.')
  const lista = (v ?? []) as unknown[]
  if (!lista.length) return []
  if (lista.length > 50) throw invalido('Son demasiados lotes de materia prima.')
  const vistos = new Set<string>()
  const usos = lista.map((x) => {
    const it = (x && typeof x === 'object' ? x : {}) as Record<string, unknown>
    const id = texto(it.id, 'el lote de materia prima', { max: 100 })
    if (vistos.has(id)) throw invalido('Cada lote de materia prima va una sola vez en el registro.')
    vistos.add(id)
    if (it.cantidad === undefined || it.cantidad === null || it.cantidad === '') throw invalido('Cargá cuánto usaste de cada lote de materia prima.')
    if (typeof it.cantidad === 'number' && it.cantidad <= 0) throw invalido('La cantidad usada de cada lote tiene que ser mayor que cero.')
    return { id, cantidad: numero(it.cantidad, 'La cantidad usada de un lote de materia prima', { min: 0, max: MAX_CANTIDAD_MP }) }
  })
  const encontrados = new Map((await leerLotesMP(db, { ids: usos.map((u) => u.id) })).map((l) => [l.id, l]))
  if (encontrados.size !== usos.length) {
    throw conflicto('lote_mp_no_disponible', 'Uno de los lotes de materia prima ya no existe. Recargá la página y elegí de nuevo.')
  }
  return usos.map((u) => {
    const lote = encontrados.get(u.id)!
    if (!lote.disponible) {
      const porque = lote.bloqueado ? 'está bloqueado' : lote.agotado ? 'ya no tiene saldo' : 'está vencido'
      throw conflicto('lote_mp_no_disponible', `El lote ${lote.descripcion} ${porque}. Elegí otro.`)
    }
    if (u.cantidad > lote.saldo + 0.0005) {
      throw invalido(`Del lote ${lote.descripcion} solo quedan ${conUnidad(lote.saldo, lote.unidad)} y cargaste ${conUnidad(u.cantidad, lote.unidad)}.`)
    }
    return { id: lote.id, cantidad: u.cantidad, productoId: lote.productoId, codigo: lote.codigo, unidad: lote.unidad }
  })
}

/**
 * Materia prima usada en una producción sin lotes: cualquier materia prima (Mati, 2026-12-18: lo usado es obligatorio,
 * así que no depende de las categorías que el sector compra; Cocina no compra materia prima pero la usa), cada una una vez, con cantidad > 0 (hasta 3 decimales). No se controla el stock: lo usado ya se usó (ver
 * la migración 0016).
 */
async function leerMateriaPrima(db: BaseD1, v: unknown): Promise<{ productoId: string; cantidad: number; sector: SectorId; nombre: string }[]> {
  if (v === undefined || v === null) return []
  if (!Array.isArray(v)) throw invalido('La materia prima usada no es válida.')
  if (v.length > 50) throw invalido('Son demasiadas materias primas.')
  const lista = v.map((x) => {
    const it = (x && typeof x === 'object' ? x : {}) as Record<string, unknown>
    const productoId = texto(it.productoId, 'la materia prima', { max: 100 })
    if (it.cantidad === undefined || it.cantidad === null || it.cantidad === '') throw invalido('Cargá cuánto usaste de cada materia prima.')
    const cantidad = numero(it.cantidad, 'La cantidad de materia prima usada', { min: 0, max: MAX_CANTIDAD_MP })
    return { productoId, cantidad: Math.round(cantidad * 1000) / 1000 }
  }).filter((x) => x.cantidad > 0)
  if (new Set(lista.map((x) => x.productoId)).size !== lista.length) throw invalido('Cada materia prima va una sola vez.')
  if (!lista.length) return []
  const filas = await todas<{ id: string; nombre: string; sector: SectorId; tipo: string }>(db,
    'SELECT id, nombre, sector, tipo FROM productos WHERE id IN (SELECT value FROM json_each(?))', JSON.stringify(lista.map((x) => x.productoId)))
  const porId = new Map(filas.map((f) => [f.id, f]))
  return lista.map((x) => {
    const p = porId.get(x.productoId)
    if (!p) throw invalido('Esa materia prima no existe. Recargá la página y probá de nuevo.')
    if (p.tipo !== 'materia_prima') throw invalido(`${p.nombre} no es materia prima.`)
    return { ...x, sector: p.sector, nombre: p.nombre }
  })
}

/**
 * Materia prima elegida por producto (Cocina, Mati 2026-12-18): sale de los lotes de ese producto, el más viejo primero,
 * hasta donde alcance su saldo. Lo que no alcanza a cubrir ningún lote sale igual, sin lote (lo usado ya se usó).
 */
async function repartirEnLotes(db: BaseD1, productoId: string, cantidad: number, yaUsado: Map<string, number>): Promise<{ loteId: string | null; codigo: string | null; cantidad: number }[]> {
  const lotes = await leerLotesMP(db, { productoId, disponibles: true })
  const partes: { loteId: string | null; codigo: string | null; cantidad: number }[] = []
  let falta = cantidad
  for (const l of lotes) {
    if (falta <= 0.0005) break
    const libre = Math.round((l.saldo - (yaUsado.get(l.id) ?? 0)) * 1000) / 1000
    if (libre <= 0) continue
    const usa = Math.min(libre, falta)
    partes.push({ loteId: l.id, codigo: l.codigo, cantidad: Math.round(usa * 1000) / 1000 })
    yaUsado.set(l.id, (yaUsado.get(l.id) ?? 0) + usa)
    falta = Math.round((falta - usa) * 1000) / 1000
  }
  if (falta > 0.0005) partes.push({ loteId: null, codigo: null, cantidad: falta })
  return partes
}

/** Prefijo del lote de lo que produce el sector (CH, CS, PN) o null si no hace lotes. */
async function prefijoLote(db: BaseD1, sector: SectorId): Promise<string | null> {
  const f = await una<{ prefijo_lote: string | null }>(db, 'SELECT prefijo_lote FROM sectores WHERE id = ?', sector)
  return f?.prefijo_lote ?? null
}

const sentenciaMovimiento = (db: BaseD1, m: {
  sector: SectorId
  productoId: string
  lote: string | null
  tipo: 'produccion' | 'ajuste'
  cantidad: number
  depositoId: string
  motivo: string | null
  produccionId: string
  usuarioId: string
  fecha: string
  dia: string
}) =>
  sentencia(
    db,
    `INSERT INTO movimientos (id, sector, producto_id, lote, tipo, cantidad, deposito_id, motivo, sucursal_id, envio_id, produccion_id, usuario_id, fecha, dia)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL, NULL, ?, ?, ?, ?)`,
    nuevoId(), m.sector, m.productoId, m.lote, m.tipo, m.cantidad, m.depositoId, m.motivo, m.produccionId, m.usuarioId, m.fecha, m.dia,
  )

async function unaProduccion(db: BaseD1, id: string): Promise<Produccion> {
  const [p] = await leerProducciones(db, { ids: [id] })
  if (!p) throw noEncontrado('No se encontró ese registro de producción.')
  return p
}

// ---------- Listado ----------

rutasProduccion.get('/producciones', requiere('produccion.ver'), async (c) => {
  const u = c.get('usuario')
  const q = c.req.query()
  const sector = sectorPara(u, q.sector)
  const desde = diaOpcional(q.desde, 'La fecha desde')
  const hasta = diaOpcional(q.hasta, 'La fecha hasta')
  if (desde && hasta && desde > hasta) throw invalido('La fecha desde no puede ser posterior a la fecha hasta.')
  if (q.pagina !== undefined) {
    const pagina = entero(Number(q.pagina), 'La página', { min: 1 })
    return c.json(await paginaProducciones(c.env.DB, { sector, desde, hasta }, pagina))
  }
  return c.json<Produccion[]>(await leerProducciones(c.env.DB, { sector, desde, hasta }))
})

// ---------- Registrar (C01–C03, E02–E04) ----------

// Solo los sectores, cada uno la suya: el administrador ya no carga en nombre de otro (Mati, 2026-11-30).
rutasProduccion.post('/producciones', requiere('produccion.cargar', 'La producción la registra cada sector con su usuario.'), async (c) => {
  const db = c.env.DB
  const u = c.get('usuario')
  const b = await cuerpo(c)
  const sector = sectorPara(u, b.sector, true)
  if (b.turno === undefined || b.turno === null || b.turno === '') throw invalido('Elegí el turno.')
  const turno = opcion(b.turno, TURNOS, 'El turno')
  // Lo que viene vacío (0 y 0) no se registra.
  const almacen = await almacenPorDefecto(db)
  const items = leerItems(b.items)
    .filter((i) => i.cocinado + i.guardado > 0)
    .map((i) => ({ ...i, depositoId: i.depositoId ?? almacen }))
  if (!items.length) throw invalido('Cargá al menos una cantidad.')
  // Lo cocinado de cada producto va a su depósito de venta (Mati, 2026-12-18: en «Sale» cada fila elige su destino); el
  // que no dice el suyo, al de la carga (Venta frente si no se elige).
  const ventaCarga = await leerDeposito(db, b.depositoVentaId, DEPOSITO.venta, 'a qué venta va lo del horno', 'venta')
  const ventas = new Map([[ventaCarga.id, ventaCarga]])
  for (const id of new Set(items.filter((i) => i.cocinado > 0).map((i) => i.depositoVentaId).filter((x): x is string => !!x))) {
    if (!ventas.has(id)) ventas.set(id, await leerDeposito(db, id, null, 'a qué venta va lo del horno', 'venta'))
  }
  const ventaDe = (i: { cocinado: number; depositoVentaId: string | null }) => (i.cocinado > 0 && i.depositoVentaId) || ventaCarga.id
  // El depósito de venta de la carga: el del primer producto que va a la venta.
  const venta = ventas.get(ventaDe(items.find((i) => i.cocinado > 0) ?? { cocinado: 0, depositoVentaId: null }))!
  await controlarDepositos(db, items.filter((i) => i.guardado > 0).map((i) => i.depositoId))

  const productos = await leerProductos(db, items.map((i) => i.productoId))
  controlarProductos(items, productos, sector)
  for (const d of ventas.values()) {
    await controlarCategoriasVenta(db, d, items.filter((i) => i.cocinado > 0 && ventaDe(i) === d.id && !productos.get(i.productoId)!.sin_stock).map((i) => i.productoId))
  }

  // E02/E03: lo usado. Los sectores con lotes eligen los lotes de materia prima y cuánto de cada uno (disponibles,
  // E07, y sin pasar del saldo). Cualquier sector puede elegir solo el producto (Cocina siempre): sale del lote más viejo.
  const prefijo = await prefijoLote(db, sector)
  const usos = await leerUsos(db, b.lotesMP)
  const materiaPrima = await leerMateriaPrima(db, b.materiaPrima)
  if (!usos.length && !materiaPrima.length) {
    throw invalido(prefijo ? 'Elegí los lotes de materia prima usados.' : 'Cargá lo usado: al menos una materia prima con su cantidad.')
  }
  const yaUsado = new Map(usos.map((x) => [x.id, x.cantidad]))
  const repartos = []
  for (const m of materiaPrima) repartos.push({ ...m, partes: await repartirEnLotes(db, m.productoId, m.cantidad, yaUsado) })

  const id = nuevoId()
  const { fecha, dia } = ahora()
  const sentencias: SentenciaD1[] = [
    sentencia(db, 'INSERT INTO producciones (id, sector, usuario_id, fecha, dia, turno, deposito_venta_id) VALUES (?, ?, ?, ?, ?, ?, ?)',
      id, sector, u.id, fecha, dia, turno, venta.id),
    ...items.map((i) =>
      sentencia(db, 'INSERT INTO produccion_items (produccion_id, producto_id, cocinado, guardado, deposito_id, deposito_venta_id) VALUES (?, ?, ?, ?, ?, ?)',
        id, i.productoId, i.cocinado, i.guardado, i.depositoId, ventaDe(i))),
  ]

  // E03: el lote CC-AAMMDD-N se numera dentro de la misma transacción (N = número de lote del sector en el día),
  // así dos cargas simultáneas no pueden tomar el mismo número.
  const loteId = prefijo ? nuevoId() : null
  if (loteId) {
    sentencias.push(sentencia(db,
      `INSERT INTO lotes_chipa (id, codigo, produccion_id, amasada, dia, sector)
       SELECT ?, ? || n, ?, n, ?, ? FROM (SELECT COALESCE(MAX(amasada), 0) + 1 AS n FROM lotes_chipa WHERE dia = ? AND sector = ?)`,
      loteId, `${prefijo}-${dia.slice(2).replaceAll('-', '')}-`, id, dia, sector, dia, sector))
  }
  const motivoUso = loteId ? `'Usado en el lote ' || (SELECT codigo FROM lotes_chipa WHERE id = '${loteId}')` : `'Usado en la producción'`
  // Lo usado de cada lote queda anotado (para el saldo del lote y la trazabilidad) y sale del depósito Materia prima con
  // el código del lote. No se frena si el depósito no alcanza (ver la migración 0016): el saldo del lote ya se controló.
  const usoDeLote = (loteMpId: string, cantidad: number) =>
    sentencia(db, 'INSERT INTO lote_mp_usos (produccion_id, lote_mp_id, cantidad) VALUES (?, ?, ?)', id, loteMpId, cantidad)
  const salidaMP = (productoId: string, codigo: string | null, cantidad: number) => sentencia(db,
    `INSERT INTO movimientos (id, sector, producto_id, lote, tipo, cantidad, deposito_id, motivo, produccion_id, usuario_id, fecha, dia)
     SELECT ?, p.sector, p.id, ?, 'produccion', ?, '${DEPOSITO.materiaPrima}', ${motivoUso}, ?, ?, ?, ?
       FROM productos p WHERE p.id = ?`,
    nuevoId(), codigo, -cantidad, id, u.id, fecha, dia, productoId)
  for (const x of usos) {
    sentencias.push(usoDeLote(x.id, x.cantidad))
    if (x.productoId) sentencias.push(salidaMP(x.productoId, x.codigo || null, x.cantidad))
  }
  for (const m of repartos) {
    for (const parte of m.partes) {
      if (parte.loteId) sentencias.push(usoDeLote(parte.loteId, parte.cantidad))
      sentencias.push(salidaMP(m.productoId, parte.codigo, parte.cantidad))
    }
  }

  // D01/E05: lo cocinado (en Chipería, lo que va al horno) va directo a la venta: entra en el depósito de venta elegido
  // (Venta frente si no se elige; la cocina puede mandarlo a Venta comedor), de donde lo descuenta la caja. Lo guardado
  // entra en el almacén elegido (por defecto, Frío). En Chipería, los dos con el código de su lote. Los productos «sin
  // stock» (el buffet por kilo) no tienen movimientos.
  const entrada = (productoId: string, cantidad: number, depositoId: string) =>
    sentencia(db,
      `INSERT INTO movimientos (id, sector, producto_id, lote, tipo, cantidad, deposito_id, motivo, sucursal_id, envio_id, produccion_id, usuario_id, fecha, dia)
       VALUES (?, ?, ?, ${loteId ? '(SELECT codigo FROM lotes_chipa WHERE id = ?)' : '?'}, 'produccion', ?, ?, NULL, NULL, NULL, ?, ?, ?, ?)`,
      nuevoId(), sector, productoId, loteId, cantidad, depositoId, id, u.id, fecha, dia)
  for (const i of items) {
    if (productos.get(i.productoId)!.sin_stock) continue
    if (i.cocinado > 0) sentencias.push(entrada(i.productoId, i.cocinado, ventaDe(i)))
    if (i.guardado > 0) sentencias.push(entrada(i.productoId, i.guardado, i.depositoId))
  }

  try {
    await db.batch(sentencias)
  } catch (e) {
    // Otra carga se llevó el saldo entre el control y el guardado: el trigger de la base lo frena.
    if (esSaldoLoteInsuficiente(e)) {
      throw conflicto('lote_mp_sin_saldo', 'Otra carga acaba de usar parte de ese lote y ya no alcanza. Recargá la página y revisá las cantidades.')
    }
    throw e
  }
  return c.json<Produccion>(await unaProduccion(db, id))
})

// ---------- Corregir (C04): el administrador y, lo propio y reciente, cada sector ----------

// El administrador corrige cualquier carga. Un sector, solo lo que cargó él mismo, el mismo día y dentro del plazo
// (revisión 2026-11-30: «a definir» del mapa de funciones). Queda anotado quién corrigió y cuándo, con el antes y el
// después en el registro de cambios.
rutasProduccion.patch('/producciones/:id', async (c) => {
  if (!puede(c.get('usuario'), 'produccion.corregir') && !puede(c.get('usuario'), 'produccion.corregir_propia')) throw prohibido('Solo el administrador puede hacer esto.')
  const db = c.env.DB
  const u = c.get('usuario')
  const id = c.req.param('id')
  const b = await cuerpo(c)
  const original = await unaProduccion(db, id)
  if (!puede(u, 'produccion.corregir')) {
    if (original.sector !== u.sector || original.usuarioId !== u.id) {
      throw prohibido('Solo podés corregir lo que cargaste vos. Para corregir otra carga, avisale al administrador.')
    }
    if (!puedeCorregirPropia(original, u.id)) {
      throw prohibido(`Pasó el plazo para corregir esta carga (el mismo día, hasta ${MINUTOS_CORRECCION_PROPIA} minutos después de cargarla). Avisale al administrador.`)
    }
  }
  const pedidos = leerItems(b.items)

  const antes = new Map(original.items.map((i) => [i.productoId, i]))
  const productos = await leerProductos(db, pedidos.map((i) => i.productoId))
  controlarProductos(pedidos, productos, original.sector, new Set(antes.keys()))
  // Lo que se agrega con cocinado (un producto nuevo, o uno que solo tenía guardado) tiene que poder entrar en el depósito
  // de venta de la carga, como al registrar (I5, ronda 2).
  // Cada producto sigue en su depósito de venta; uno nuevo va al de la carga.
  const ventaDe = (productoId: string) => antes.get(productoId)?.depositoVentaId ?? original.depositoVentaId
  const nuevosAlHorno = pedidos.filter((i) => !antes.get(i.productoId)?.cocinado && i.cocinado > 0 && !productos.get(i.productoId)!.sin_stock)
  for (const ventaId of new Set(nuevosAlHorno.map((i) => ventaDe(i.productoId)))) {
    const venta = await una<{ id: string; nombre: string }>(db, 'SELECT id, nombre FROM depositos WHERE id = ?', ventaId)
    await controlarCategoriasVenta(db, venta ?? { id: ventaId, nombre: 'El depósito de venta' },
      nuevosAlHorno.filter((i) => ventaDe(i.productoId) === ventaId).map((i) => i.productoId), { conLotes: !!original.lote })
  }

  // El depósito de lo que ya estaba guardado no se cambia desde acá (para eso está «Transferir» en Stock).
  // Solo cuenta el del pedido cuando no había nada guardado todavía.
  const depositoFinal = (i: ItemPedido): string => {
    const a = antes.get(i.productoId)
    return a && a.guardado > 0 ? a.depositoId : (i.depositoId ?? a?.depositoId ?? almacen)
  }
  const almacen = await almacenPorDefecto(db)
  await controlarDepositos(db, pedidos.filter((i) => !(antes.get(i.productoId)?.guardado)).filter((i) => i.guardado > 0).map(depositoFinal))

  // Los productos que no vienen en el pedido quedan como estaban.
  const despues = new Map<string, ProduccionItem>(antes)
  for (const i of pedidos) {
    despues.set(i.productoId, {
      productoId: i.productoId,
      productoNombre: productos.get(i.productoId)!.nombre,
      cocinado: i.cocinado,
      guardado: i.guardado,
      depositoId: depositoFinal(i),
      depositoVentaId: ventaDe(i.productoId),
    })
  }
  const cambios = pedidos.filter((i) => {
    const a = antes.get(i.productoId)
    return a ? a.cocinado !== i.cocinado || a.guardado !== i.guardado : i.cocinado + i.guardado > 0
  })
  if (!cambios.length) throw invalido('No hay cambios para guardar.')
  if (![...despues.values()].some((i) => i.cocinado + i.guardado > 0)) {
    throw invalido('El registro tiene que quedar con al menos una cantidad.')
  }

  const { fecha, dia } = ahora()
  const lote = original.lote?.codigo ?? null
  const sentencias: SentenciaD1[] = []
  for (const i of cambios) {
    const a = antes.get(i.productoId)
    sentencias.push(a
      ? sentencia(db, 'UPDATE produccion_items SET cocinado = ?, guardado = ?, deposito_id = ? WHERE produccion_id = ? AND producto_id = ?',
        i.cocinado, i.guardado, depositoFinal(i), id, i.productoId)
      : sentencia(db, 'INSERT INTO produccion_items (produccion_id, producto_id, cocinado, guardado, deposito_id, deposito_venta_id) VALUES (?, ?, ?, ?, ?, ?)',
        id, i.productoId, i.cocinado, i.guardado, depositoFinal(i), ventaDe(i.productoId)))
    // La diferencia corrige el stock con un movimiento compensatorio: la de lo cocinado en su depósito de venta y la de lo
    // guardado en su depósito.
    const diferencias: [number, string][] = [
      [i.cocinado - (a?.cocinado ?? 0), ventaDe(i.productoId)],
      [i.guardado - (a?.guardado ?? 0), depositoFinal(i)],
    ]
    for (const [diferencia, depositoId] of diferencias) {
      if (diferencia === 0 || productos.get(i.productoId)?.sin_stock) continue
      sentencias.push(sentenciaMovimiento(db, {
        sector: original.sector, productoId: i.productoId, lote, tipo: 'ajuste', cantidad: diferencia, depositoId,
        motivo: MOTIVO_CORRECCION, produccionId: id, usuarioId: u.id, fecha, dia,
      }))
    }
  }
  sentencias.push(
    sentencia(db, 'UPDATE producciones SET corregido_por = ?, corregido_en = ? WHERE id = ?', u.id, fecha, id),
    sentenciaAuditoria(db, {
      tabla: 'producciones',
      registroId: id,
      accion: 'corregir',
      usuarioId: u.id,
      antes: { items: original.items },
      despues: { items: [...despues.values()] },
    }),
  )

  try {
    await db.batch(sentencias)
  } catch (e) {
    if (esStockInsuficiente(e)) {
      throw conflicto('stock_insuficiente',
        'No se puede bajar esa cantidad: parte de esa producción ya salió del stock (se vendió, se envió o se pasó a otro depósito). Revisá el stock antes de corregir.')
    }
    throw e
  }
  return c.json<Produccion>(await unaProduccion(db, id))
})
