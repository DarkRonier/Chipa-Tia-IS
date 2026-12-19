// E01, E05–E07: lotes de materia prima, lotes de lo producido y trazabilidad.
// Lote de materia prima = lote del proveedor, PPP-AAMMDD-N (ver lotesProveedor.ts); entra con una compra o, a mano, acá.
// Nunca se borra: el administrador lo bloquea (E07). Sin vencimiento (Mati, 2026-12-18).
// Lote de lo producido: CH (Chipería), CS (Chipitas) o PN (Panadería)-AAMMDD-N. La trazabilidad sigue la cadena lote de
// materia prima → producciones que lo usaron (lote_mp_usos) → sus lotes → envíos a sucursales, y al revés.
import { Hono } from 'hono'
import { DEPOSITO } from '../../shared/tipos'
import type {
  LoteChipa, LoteMP, LoteParaTrazar, SectorId, Sucursal, TrazabilidadLote, TrazabilidadMP, TrazabilidadSucursal,
} from '../../shared/tipos'
import { sentenciaAuditoria } from '../auditoria'
import { leerLotesChipa, leerLotesMP, leerMovimientos, leerProducciones } from '../consultas'
import { ahora, nuevoId, sentencia, todas, una } from '../db'
import type { BaseD1, Entorno } from '../entorno'
import { invalido, noEncontrado } from '../errores'
import { esLoteProveedorRepetido, loteProveedorRepetido, nuevoLoteProveedor, SIN_PROVEEDOR } from '../lotesProveedor'
import { requiere } from '../sesion'
import { booleano, cuerpo, diaOpcional, numero, texto } from '../validar'

export const rutasLotes = new Hono<Entorno>()

const MAX_CANTIDAD = 1_000_000

/** El acceso operativo a los lotes no habilita la trazabilidad. */
const SOLO_CON_LOTES = 'Los lotes son de Chipería, Chipitas y Panadería.'
const verLotes = requiere('lotes.ver', SOLO_CON_LOTES)
const trazabilidad = requiere('trazabilidad.ver', 'No tenés permiso para ver la trazabilidad.')
const cargaLotes = requiere('lotes.cargar', 'Los lotes de materia prima los cargan los sectores con lotes.')

const vacio = (v: unknown) => v === undefined || v === null || v === ''

/** `?disponibles=1` (o `true`). */
const siFiltro = (v: string | undefined) => v === '1' || v === 'true'

function rango(q: Record<string, string>): { desde: string | null; hasta: string | null } {
  const desde = diaOpcional(q.desde, 'La fecha desde')
  const hasta = diaOpcional(q.hasta, 'La fecha hasta')
  if (desde && hasta && desde > hasta) throw invalido('La fecha desde no puede ser posterior a la fecha hasta.')
  return { desde, hasta }
}

async function unLoteMP(db: BaseD1, id: string): Promise<LoteMP> {
  const [l] = await leerLotesMP(db, { ids: [id] })
  if (!l) throw noEncontrado('No se encontró ese lote de materia prima.')
  return l
}

/** Sectores que hacen lotes de lo que producen (CH, CS, PN). */
const sectoresConLotes = async (db: BaseD1) =>
  new Set((await todas<{ id: SectorId }>(db, 'SELECT id FROM sectores WHERE prefijo_lote IS NOT NULL')).map((f) => f.id))

// ---------- Lotes de materia prima (E01, E07) ----------

rutasLotes.get('/lotes-mp', verLotes, async (c) => {
  return c.json<LoteMP[]>(await leerLotesMP(c.env.DB, { disponibles: siFiltro(c.req.query('disponibles')) }))
})

// A mano (lo que entró sin compra): un producto de materia prima, su proveedor (vacío = VAR) y la cantidad. Recibe el
// código del día como si fuera una factura más de ese proveedor, y suma al stock de materia prima.
rutasLotes.post('/lotes-mp', verLotes, cargaLotes, async (c) => {
  const db = c.env.DB
  const u = c.get('usuario')
  const b = await cuerpo(c)

  if (vacio(b.productoId)) throw invalido('Elegí la materia prima.')
  const producto = await una<{ id: string; nombre: string; sector: string; unidad: string; tipo: string; activo: number }>(db,
    'SELECT id, nombre, sector, unidad, tipo, activo FROM productos WHERE id = ?', texto(b.productoId, 'la materia prima', { max: 100 }))
  if (!producto) throw invalido('Esa materia prima no existe. Recargá la página y probá de nuevo.')
  if (producto.tipo !== 'materia_prima') throw invalido(`${producto.nombre} no es materia prima.`)
  if (!producto.activo) throw invalido(`${producto.nombre} está desactivado.`)
  const proveedorId = vacio(b.proveedorId) ? SIN_PROVEEDOR : texto(b.proveedorId, 'el proveedor', { max: 100 })
  const proveedor = await una<{ id: string; nombre: string; activo: number }>(db, 'SELECT id, nombre, activo FROM proveedores WHERE id = ?', proveedorId)
  if (!proveedor) throw invalido('Ese proveedor no existe. Recargá la página y probá de nuevo.')
  if (!proveedor.activo) throw invalido(`El proveedor ${proveedor.nombre} está desactivado.`)
  if (vacio(b.cantidad)) throw invalido('Cargá la cantidad que ingresó.')
  if (typeof b.cantidad === 'number' && b.cantidad <= 0) throw invalido('La cantidad tiene que ser mayor que cero.')
  const cantidad = numero(b.cantidad, 'La cantidad', { min: 0, max: MAX_CANTIDAD })

  const { fecha, dia } = ahora()
  const lote = await nuevoLoteProveedor(db, proveedor.id, dia)
  const id = nuevoId()
  const nombreProveedor = proveedor.id === SIN_PROVEEDOR ? 'Varios' : proveedor.nombre
  try {
    await db.batch([
      ...lote.sentencias,
      sentencia(db,
        `INSERT INTO lotes_mp (id, codigo, insumo, proveedor, proveedor_id, numero_lote, fecha_ingreso, cantidad, unidad, vencimiento, bloqueado,
                               usuario_id, creado_en, producto_id)
         VALUES (?, ?, ?, ?, ?, '', ?, ?, ?, '', 0, ?, ?, ?)`,
        id, lote.codigo, producto.nombre, nombreProveedor, proveedor.id, dia, cantidad, producto.unidad, u.id, fecha, producto.id),
      sentencia(db,
        `INSERT INTO movimientos (id, sector, producto_id, lote, tipo, cantidad, deposito_id, motivo, usuario_id, fecha, dia)
         VALUES (?, ?, ?, ?, 'stock_inicial', ?, '${DEPOSITO.materiaPrima}', ?, ?, ?, ?)`,
        nuevoId(), producto.sector, producto.id, lote.codigo, cantidad, `Lote ${lote.codigo} de ${nombreProveedor}`, u.id, fecha, dia),
    ])
  } catch (e) {
    if (esLoteProveedorRepetido(e)) throw loteProveedorRepetido()
    throw e
  }
  return c.json<LoteMP>(await unLoteMP(db, id))
})

// E07: el administrador bloquea o desbloquea un lote; queda en la auditoría.
rutasLotes.patch('/lotes-mp/:id', verLotes, requiere('lotes.bloquear', 'Solo el administrador puede hacer esto.'), async (c) => {
  const db = c.env.DB
  const u = c.get('usuario')
  const b = await cuerpo(c)
  const antes = await unLoteMP(db, c.req.param('id'))
  if (b.bloqueado === undefined) throw invalido('No hay nada para cambiar.')
  const bloqueado = booleano(b.bloqueado, 'El bloqueo')
  if (bloqueado === antes.bloqueado) return c.json<LoteMP>(antes)
  await db.batch([
    sentencia(db, 'UPDATE lotes_mp SET bloqueado = ? WHERE id = ?', bloqueado, antes.id),
    sentenciaAuditoria(db, {
      tabla: 'lotes_mp',
      registroId: antes.id,
      accion: bloqueado ? 'bloquear' : 'desbloquear',
      usuarioId: u.id,
      antes: { lote: antes.descripcion, bloqueado: antes.bloqueado },
      despues: { lote: antes.descripcion, bloqueado },
    }),
  ])
  return c.json<LoteMP>(await unLoteMP(db, antes.id))
})

// ---------- Lotes de chipa (E03–E05) ----------

rutasLotes.get('/lotes-chipa', verLotes, async (c) => {
  return c.json<LoteChipa[]>(await leerLotesChipa(c.env.DB, rango(c.req.query())))
})

// ---------- Trazabilidad (E06) ----------

/** Solo el índice: el detalle se consulta al elegir un código. Incluye registros históricos sin autor. */
rutasLotes.get('/trazabilidad/lotes', trazabilidad, async (c) => {
  return c.json(await todas<LoteParaTrazar>(c.env.DB, `
    SELECT l.codigo, l.dia, l.sector, s.nombre AS sectorNombre,
           p.usuario_id AS usuarioId, u.nombre AS usuarioNombre
    FROM lotes_chipa l JOIN sectores s ON s.id = l.sector
    LEFT JOIN producciones p ON p.id = l.produccion_id
    LEFT JOIN usuarios u ON u.id = p.usuario_id
    ORDER BY l.dia DESC, l.amasada DESC, l.codigo`))
})

/** Hacia adelante: el lote de materia prima, los lotes producidos que lo usaron y sus envíos. */
rutasLotes.get('/trazabilidad/mp/:id', trazabilidad, async (c) => {
  const db = c.env.DB
  const loteMP = await unLoteMP(db, c.req.param('id'))
  const lotesChipa = await leerLotesChipa(db, { loteMpId: loteMP.id })
  const movimientos = await leerMovimientos(db, { lotes: lotesChipa.map((l) => l.codigo) })
  const conLotes = await sectoresConLotes(db)
  return c.json<TrazabilidadMP>({
    loteMP,
    lotesChipa,
    envios: movimientos.filter((m) => conLotes.has(m.sector) && m.tipo === 'envio'),
  })
})

/** Un lote producido (CH, CS, PN): su producción y materia prima (hacia atrás) y adónde fue (hacia adelante). */
rutasLotes.get('/trazabilidad/lote/:codigo', trazabilidad, async (c) => {
  const db = c.env.DB
  const pedido = c.req.param('codigo').trim()
  if (!pedido) throw invalido('Escribí el código del lote.')
  const codigos = [...new Set([pedido, pedido.toUpperCase()])]
  const [encontrado] = await leerLotesChipa(db, { codigos })
  const codigo = encontrado?.codigo ?? pedido
  const conLotes = await sectoresConLotes(db)
  const movimientos = (await leerMovimientos(db, { lotes: encontrado ? [codigo] : codigos }))
    .filter((m) => (encontrado ? m.sector === encontrado.sector : conLotes.has(m.sector)))
  let lote = encontrado
  if (!lote) {
    // Lote que solo existe en el stock (por ejemplo, cargado como stock inicial): sin producción ni materia prima.
    if (!movimientos.length) throw noEncontrado(`No hay ningún lote con el código ${pedido}.`)
    const primero = movimientos[movimientos.length - 1]
    lote = {
      id: '',
      codigo: primero.lote ?? pedido,
      produccionId: null,
      amasada: 0,
      dia: primero.dia,
      sector: primero.sector,
      horno: 0,
      congelador: 0,
      stock: movimientos.reduce((s, m) => s + m.cantidad, 0),
      lotesMP: [],
    }
  }
  const [produccion] = lote.produccionId ? await leerProducciones(db, { ids: [lote.produccionId] }) : []
  return c.json<TrazabilidadLote>({
    lote,
    produccion: produccion ?? null,
    envios: movimientos.filter((m) => m.tipo === 'envio'),
    otrosMovimientos: movimientos.filter((m) => m.tipo !== 'envio' && m.tipo !== 'produccion' && m.tipo !== 'transferencia' && !(m.tipo === 'salida_venta' && m.cantidad > 0)),
  })
})

/** Hacia atrás: lo que recibió una sucursal de los sectores con lotes, de qué lotes y de qué materia prima. */
rutasLotes.get('/trazabilidad/sucursal/:id', trazabilidad, async (c) => {
  const db = c.env.DB
  const { desde, hasta } = rango(c.req.query())
  const fila = await una<{ id: string; nombre: string; activo: number }>(
    db, 'SELECT id, nombre, activo FROM sucursales WHERE id = ?', c.req.param('id'),
  )
  if (!fila) throw noEncontrado('No se encontró esa sucursal.')
  const sucursal: Sucursal = { id: fila.id, nombre: fila.nombre, activo: !!fila.activo }
  const conLotes = await sectoresConLotes(db)
  const envios = (await leerMovimientos(db, { sucursal: sucursal.id, tipos: ['envio'], desde, hasta })).filter((m) => conLotes.has(m.sector))
  const codigos = [...new Set(envios.map((m) => m.lote).filter((l): l is string => !!l))]
  const lotesChipa = await leerLotesChipa(db, { codigos })
  const idsMP = [...new Set(lotesChipa.flatMap((l) => l.lotesMP.map((mp) => mp.id)))]
  const lotesMP = await leerLotesMP(db, { ids: idsMP })
  return c.json<TrazabilidadSucursal>({ sucursal, envios, lotesChipa, lotesMP })
})
