// Caja del comedor: mesas y pesaje (acordado con Mati). Buffet por kilo, autoservicio, sin mozos ni comandas.
// - La caja del comedor pesa cada plato y lo carga a una mesa: elige cuál de los productos por kilo es (Buffet general,
//   Buffet Asados o Ensaladas; marca `por_kilo`, migración 0028) y escribe lo que marca la balanza, que ya descuenta el
//   plato (Mati, 10/12: no hay tara en el sistema). Va al precio del kilo vigente (el precio de venta de ese producto).
//   Suma también lo que se vende
//   por unidad (gaseosas, jugos, postres), que sale de Venta comedor. Cada renglón puede ser de un comensal.
// - Por defecto, una venta por mesa, incluso si hubo pagos por comensal. En cuentas separadas se registra una
//   venta por selección y quedan abiertos solo los renglones pendientes.
// - Hay varias cajas del comedor (Comedor 1, Comedor 2…; Mati 2026-12-18): cualquiera abierta carga y cobra cualquier
//   mesa. La caja se elige con ?punto=<id> (si no se dice, la primera del comedor abierta de quien pide). Cada pago
//   parcial queda en la caja que lo cobró, y una mesa con pagos parciales se termina de cobrar en esa misma caja (así
//   la plata y la venta quedan en el mismo cajón). Al cerrar una caja, sus mesas pasan a otra del comedor abierta
//   (ver caja.ts).
// - Crear, renombrar y desactivar mesas: solo el usuario Dev. El administrador mira el tablero, no vende.
import { Hono, type Context, type MiddlewareHandler } from 'hono'
import {
  cuentasDe, montoPlato,
  type ConfigComedor, type CuentaMesa, type ItemMesa, type Mesa, type PagoMesa, type ResultadoPagoMesa,
} from '../../shared/mesas'
import { puede } from '../../shared/permisos'
import type { Iva, MedioPago, PartePago } from '../../shared/tipos'
import { sentenciaAuditoria } from '../auditoria'
import { ahora, nuevoId, sentencia, todas, todasPorTrozos, una } from '../db'
import type { BaseD1, Entorno, SentenciaD1 } from '../entorno'
import { conflicto, invalido, noEncontrado, prohibido } from '../errores'
import { requiere, soloDev } from '../sesion'
import { booleano, cuerpo, lista, texto, textoOpcional } from '../validar'
import {
  cajaAbierta, cajaCerradaError, controlarCajaDelDia, controlarVendible, esDeOtroDia, esCajaCerrada, leerCliente, leerCobro, leerDescuento, medioPrincipal, pesoPlato,
  productosDeVenta, sentenciasVenta, unaVenta, type LineaVenta,
} from './caja'
import { leerPuntos, puntoDe } from './puntos'

export const rutasMesas = new Hono<Entorno>()

const MAX_COMENSAL = 30

/** El tablero lo ven la caja del comedor (que cobra) y el administrador (que no vende). */
const verMesas: MiddlewareHandler<Entorno> = async (c, next) => {
  const u = c.get('usuario')
  if (!puede(u, 'mesas.operar') && !puede(u, 'reportes.detallados')) throw prohibido('Las mesas las maneja la caja del comedor.')
  await next()
}
const operar = requiere('mesas.operar', 'Las mesas las cobra la caja del comedor.')
const soloAdmin = requiere('catalogos.editar', 'Solo el administrador puede hacer esto.')

const esMesaCerrada = (e: unknown) => e instanceof Error && e.message.includes('MESA_CERRADA')
const mesaCerradaError = () => conflicto('mesa_cerrada', 'Esa mesa ya se cobró o se liberó. Recargá el tablero.')

function leerComensal(v: unknown): string {
  return (textoOpcional(v, 'El nombre de la persona', MAX_COMENSAL) ?? '').replace(/\s+/g, ' ')
}

// ---------- Productos por kilo ----------

/** Los productos por kilo (marca `por_kilo`) en su orden, con el precio del kilo. Sin tara: la pone la balanza. */
export async function leerConfigComedor(db: BaseD1): Promise<ConfigComedor> {
  const filas = await todas<{ id: string; nombre: string; precio_venta: number | null; iva: Iva; activo: number }>(
    db, 'SELECT id, nombre, precio_comedor AS precio_venta, iva, activo FROM productos WHERE por_kilo = 1 ORDER BY orden, nombre',
  )
  return { productos: filas.map((p) => ({ id: p.id, nombre: p.nombre, precioKilo: p.precio_venta, iva: p.iva, activo: !!p.activo })) }
}

rutasMesas.get('/comedor/config', verMesas, async (c) => c.json<ConfigComedor>(await leerConfigComedor(c.env.DB)))

// ---------- Mesas ----------

async function leerMesas(db: BaseD1, todasLasMesas: boolean, id?: string): Promise<Mesa[]> {
  const filas = await todas<{
    id: string; nombre: string; orden: number; activa: number; cuenta_id: string | null; abierta_en: string | null; abierta_por: string | null
    total: number; pagado: number; renglones: number
  }>(
    db,
    `SELECT m.id, m.nombre, m.orden, m.activa, mc.id AS cuenta_id, mc.abierta_en, u.nombre AS abierta_por,
            COALESCE((SELECT SUM(i.subtotal) FROM mesa_items i WHERE i.cuenta_id = mc.id AND i.quitado_en IS NULL), 0) AS total,
            COALESCE((SELECT COUNT(*) FROM mesa_items i WHERE i.cuenta_id = mc.id AND i.quitado_en IS NULL), 0) AS renglones,
            COALESCE((SELECT SUM(p.importe * p.signo) FROM mesa_pagos p WHERE p.cuenta_id = mc.id AND p.anulado_en IS NULL), 0) AS pagado
       FROM mesas m
       LEFT JOIN mesa_cuentas mc ON mc.mesa_id = m.id AND mc.cerrada_en IS NULL
       LEFT JOIN usuarios u ON u.id = mc.abierta_por
      WHERE ${id ? 'm.id = ?' : todasLasMesas ? '1' : 'm.activa = 1'}
      ORDER BY m.activa DESC, m.orden, m.nombre`,
    ...(id ? [id] : []),
  )
  const cuentas = filas.map((f) => f.cuenta_id).filter((x): x is string => !!x)
  const comensales = await todasPorTrozos<{ cuenta_id: string; comensal: string }>(
    db, cuentas,
    (m) => `SELECT cuenta_id, comensal FROM mesa_items WHERE cuenta_id IN (${m}) AND quitado_en IS NULL AND comensal <> ''
             GROUP BY cuenta_id, comensal ORDER BY MIN(orden)`,
  )
  return filas.map((f) => ({
    id: f.id, nombre: f.nombre, orden: f.orden, activa: !!f.activa,
    cuenta: f.cuenta_id
      ? {
          id: f.cuenta_id, abiertaEn: f.abierta_en!, abiertaPorNombre: f.abierta_por ?? '', total: f.total, pagado: f.pagado, renglones: f.renglones,
          comensales: comensales.filter((x) => x.cuenta_id === f.cuenta_id).map((x) => x.comensal),
        }
      : null,
  }))
}

async function unaMesa(db: BaseD1, id: string): Promise<Mesa> {
  const [m] = await leerMesas(db, true, id)
  if (!m) throw noEncontrado('No se encontró esa mesa.')
  return m
}

/** Las mesas activas con su cuenta abierta (o libres). Con ?todas=1 también las desactivadas (Ajustes avanzados). */
rutasMesas.get('/mesas', verMesas, async (c) => c.json<Mesa[]>(await leerMesas(c.env.DB, c.req.query('todas') === '1')))

function leerNombreMesa(v: unknown): string {
  return texto(v, 'el nombre de la mesa', { max: 30 }).replace(/\s+/g, ' ')
}

const nombreRepetido = (e: unknown) => e instanceof Error && /UNIQUE/i.test(e.message) && /mesas/i.test(e.message)

rutasMesas.post('/mesas', soloAdmin, soloDev, async (c) => {
  const db = c.env.DB
  const b = await cuerpo(c)
  const nombre = leerNombreMesa(b.nombre)
  const id = nuevoId()
  const { fecha } = ahora()
  try {
    await db.batch([
      sentencia(db, 'INSERT INTO mesas (id, nombre, orden, activa, creada_en) VALUES (?, ?, (SELECT COALESCE(MAX(orden), 0) + 1 FROM mesas), 1, ?)', id, nombre, fecha),
      sentenciaAuditoria(db, { tabla: 'mesas', registroId: id, accion: 'crear', usuarioId: c.get('usuario').id, despues: { nombre } }),
    ])
  } catch (e) {
    if (nombreRepetido(e)) throw conflicto('nombre_repetido', `Ya hay una mesa «${nombre}».`)
    throw e
  }
  return c.json<Mesa>(await unaMesa(db, id))
})

rutasMesas.patch('/mesas/:id', soloAdmin, soloDev, async (c) => {
  const db = c.env.DB
  const b = await cuerpo(c)
  const antes = await unaMesa(db, c.req.param('id'))
  const nombre = b.nombre === undefined ? antes.nombre : leerNombreMesa(b.nombre)
  const activa = b.activa === undefined ? antes.activa : booleano(b.activa, 'activa')
  if (!activa && antes.cuenta) throw conflicto('mesa_ocupada', `La ${antes.nombre} tiene una cuenta abierta: cobrala o liberala antes de desactivarla.`)
  try {
    await db.batch([
      sentencia(db, 'UPDATE mesas SET nombre = ?, activa = ? WHERE id = ?', nombre, activa ? 1 : 0, antes.id),
      sentenciaAuditoria(db, {
        tabla: 'mesas', registroId: antes.id, accion: activa === antes.activa ? 'editar' : activa ? 'activar' : 'desactivar', usuarioId: c.get('usuario').id,
        antes: { nombre: antes.nombre, activa: antes.activa }, despues: { nombre, activa },
      }),
    ])
  } catch (e) {
    if (nombreRepetido(e)) throw conflicto('nombre_repetido', `Ya hay una mesa «${nombre}».`)
    throw e
  }
  return c.json<Mesa>(await unaMesa(db, antes.id))
})

// ---------- Cuenta de una mesa ----------

async function cuentaAbierta(db: BaseD1, mesaId: string) {
  return una<{ id: string; caja_id: string }>(db, 'SELECT id, caja_id FROM mesa_cuentas WHERE mesa_id = ? AND cerrada_en IS NULL', mesaId)
}

async function detalleCuenta(db: BaseD1, cuentaId: string): Promise<CuentaMesa> {
  const c = await una<{ id: string; mesa_id: string; mesa: string; abierta_en: string; abierta_por: string }>(
    db,
    `SELECT mc.id, mc.mesa_id, m.nombre AS mesa, mc.abierta_en, u.nombre AS abierta_por
       FROM mesa_cuentas mc JOIN mesas m ON m.id = mc.mesa_id JOIN usuarios u ON u.id = mc.abierta_por WHERE mc.id = ?`,
    cuentaId,
  )
  if (!c) throw noEncontrado('No se encontró esa cuenta.')
  const [items, partes] = await Promise.all([
    todas<{ id: string; producto_id: string; nombre: string; cantidad: number; peso_gramos: number | null; precio_unitario: number; subtotal: number; iva: Iva; comensal: string; usuario: string; fecha: string }>(
      db,
      `SELECT i.id, i.producto_id, i.nombre, i.cantidad, i.peso_gramos, i.precio_unitario, i.subtotal, i.iva, i.comensal, u.nombre AS usuario, i.fecha
         FROM mesa_items i JOIN usuarios u ON u.id = i.usuario_id WHERE i.cuenta_id = ? AND i.quitado_en IS NULL ORDER BY i.orden`,
      cuentaId,
    ),
    todas<{ registro: string; comensal: string; medio: MedioPago; importe: number; banco: string; cheque_numero: string; recibido: number | null; usuario: string; fecha: string }>(
      db,
      `SELECT p.registro, p.comensal, p.medio, p.importe * p.signo AS importe, p.banco, p.cheque_numero, p.recibido, u.nombre AS usuario, p.fecha
         FROM mesa_pagos p JOIN usuarios u ON u.id = p.usuario_id WHERE p.cuenta_id = ? AND p.anulado_en IS NULL ORDER BY p.fecha, p.orden`,
      cuentaId,
    ),
  ])
  const pagos: PagoMesa[] = []
  for (const x of partes) {
    let pago = pagos.find((y) => y.registro === x.registro)
    if (!pago) {
      pago = { registro: x.registro, comensal: x.comensal, partes: [], total: 0, recibido: null, vuelto: null, usuarioNombre: x.usuario, fecha: x.fecha }
      pagos.push(pago)
    }
    pago.partes.push({ medio: x.medio, importe: x.importe, banco: x.banco, chequeNumero: x.cheque_numero })
    pago.total += x.importe
    if (x.recibido !== null) pago.recibido = x.recibido
  }
  for (const p of pagos) {
    const efectivo = p.partes.filter((x) => x.medio === 'efectivo').reduce((s, x) => s + x.importe, 0)
    p.vuelto = p.recibido !== null ? p.recibido - efectivo : null
  }
  const lista: ItemMesa[] = items.map((i) => ({
    id: i.id, productoId: i.producto_id, nombre: i.nombre, cantidad: i.cantidad, pesoGramos: i.peso_gramos,
    precioUnitario: i.precio_unitario, subtotal: i.subtotal, iva: i.iva, comensal: i.comensal, usuarioNombre: i.usuario, fecha: i.fecha,
  }))
  const cuentas = cuentasDe(lista, pagos)
  return {
    id: c.id, mesaId: c.mesa_id, mesaNombre: c.mesa, abiertaEn: c.abierta_en, abiertaPorNombre: c.abierta_por,
    total: cuentas.total, pagado: cuentas.pagado, falta: cuentas.falta, renglones: lista.length,
    comensales: cuentas.porComensal.map((x) => x.comensal), porComensal: cuentas.porComensal, sinAsignar: cuentas.sinAsignar,
    items: lista, pagos,
  }
}

/** La cuenta abierta de la mesa, o null si está libre. */
rutasMesas.get('/mesas/:id/cuenta', verMesas, async (c) => {
  const mesa = await unaMesa(c.env.DB, c.req.param('id'))
  return c.json<CuentaMesa | null>(mesa.cuenta ? await detalleCuenta(c.env.DB, mesa.cuenta.id) : null)
})

/**
 * La caja del comedor con la que se trabaja: la de ?punto=<id> (tiene que ser del comedor), o si no se dice, la primera
 * caja del comedor abierta de quien pide. null si está cerrada.
 */
async function cajaDelComedor(c: Context<Entorno>): Promise<{ id: string; dia: string } | null> {
  const db = c.env.DB
  const u = c.get('usuario')
  const pedido = c.req.query('punto')
  if (pedido) {
    const p = await puntoDe(db, u, pedido)
    if (p.tipo !== 'comedor') throw invalido('Las mesas se cargan y se cobran en una caja del comedor.')
    return cajaAbierta(db, p.id)
  }
  for (const p of await leerPuntos(db)) {
    if (p.tipo !== 'comedor' || (u.rol === 'vendedor' && !u.puntos.includes(p.id))) continue
    const caja = await cajaAbierta(db, p.id)
    if (caja) return caja
  }
  return null
}

/** La cuenta abierta de la mesa (para cargarle algo o cobrarla), o 404/409 con un mensaje claro. */
async function cuentaObligatoria(db: BaseD1, mesaId: string): Promise<CuentaMesa> {
  await unaMesa(db, mesaId)
  const abierta = await cuentaAbierta(db, mesaId)
  if (!abierta) throw conflicto('mesa_libre', 'Esa mesa está libre: no tiene nada cargado.')
  return detalleCuenta(db, abierta.id)
}

/**
 * Desde Mesas se carga un renglón. Desde Caja se envía el detalle completo a la cuenta elegida.
 * Validamos todo antes del batch que abre la cuenta (si hace falta) y agrega los renglones.
 */
rutasMesas.post('/mesas/:id/items', operar, async (c) => {
  const db = c.env.DB
  const u = c.get('usuario')
  const b = await cuerpo(c)
  const mesa = await unaMesa(db, c.req.param('id'))
  if (!mesa.activa) throw conflicto('mesa_inactiva', `La ${mesa.nombre} está desactivada.`)
  const caja = await cajaDelComedor(c)
  if (!caja) throw cajaCerradaError()
  controlarCajaDelDia(caja, 'cargar las mesas de hoy')
  const desdeCaja = b.items !== undefined
  const entradas = desdeCaja ? lista<Record<string, unknown>>(b.items, 'el detalle', { min: 1, max: 100 }) : [b]
  const ids = entradas.map((item) => {
    if (item?.pesoGramos != null && !item.productoId) throw invalido('Elegí qué se pesa: Buffet general, Buffet Asados o Ensaladas.')
    return texto(item?.productoId, 'el producto', { max: 100 })
  })
  const productos = await productosDeVenta(db, 'comedor', ids)
  const renglones = entradas.map((item, i) => {
    const p = productos.get(ids[i])
    if (!p) throw invalido('Ese producto no existe. Recargá la página y probá de nuevo.')
    controlarVendible(p, 'comedor')
    const comensal = leerComensal(item.comensal)
    const precio = p.precio_venta!
    if (item.pesoGramos != null) {
      if (!p.por_kilo) throw invalido(`${p.nombre} se vende por unidad, no por peso.`)
      const peso = pesoPlato(item.pesoGramos)
      return { p, comensal, cantidad: 1, peso, precio, subtotal: montoPlato(peso, precio) }
    }
    if (p.por_kilo) throw invalido(`${p.nombre} se carga pesando el plato.`)
    const n = item.cantidad ?? 1
    if (typeof n !== 'number' || !Number.isInteger(n) || n < 1 || n > 100) throw invalido(`La cantidad de ${p.nombre} tiene que ser un número entero entre 1 y 100.`)
    return { p, comensal, cantidad: n, peso: null, precio, subtotal: n * precio }
  })
  if (desdeCaja && b.subtotal !== renglones.reduce((s, r) => s + r.subtotal, 0)) {
    throw conflicto('precio_modificado', 'Cambió el importe del pedido. Revisá los precios antes de enviarlo.')
  }
  const { fecha } = ahora()
  const abierta = await cuentaAbierta(db, mesa.id)
  if (desdeCaja && b.cuentaId !== (abierta?.id ?? null)) {
    throw conflicto('cuenta_modificada', 'La cuenta de esa mesa cambió. Volvé a elegir la mesa.')
  }
  const cuentaId = abierta?.id ?? nuevoId()
  const sentencias: SentenciaD1[] = []
  if (!abierta) {
    sentencias.push(sentencia(db, 'INSERT INTO mesa_cuentas (id, mesa_id, caja_id, abierta_por, abierta_en) VALUES (?, ?, ?, ?, ?)', cuentaId, mesa.id, caja.id, u.id, fecha))
  }
  for (const { p, cantidad, peso, precio, subtotal, comensal } of renglones) {
    sentencias.push(sentencia(
      db,
      `INSERT INTO mesa_items (id, cuenta_id, orden, producto_id, nombre, cantidad, peso_gramos, precio_unitario, subtotal, iva, comensal, usuario_id, fecha)
       VALUES (?, ?, (SELECT COALESCE(MAX(orden), -1) + 1 FROM mesa_items WHERE cuenta_id = ?), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      nuevoId(), cuentaId, cuentaId, p.id, p.nombre, cantidad, peso, precio, subtotal, p.iva, comensal, u.id, fecha,
    ))
  }
  try {
    await db.batch(sentencias)
  } catch (e) {
    if (e instanceof Error && /UNIQUE/i.test(e.message)) throw conflicto('mesa_ocupada', 'Alguien acaba de abrir esa mesa. Probá de nuevo.')
    if (esMesaCerrada(e)) throw mesaCerradaError()
    throw e
  }
  return c.json<CuentaMesa>(await detalleCuenta(db, cuentaId))
})

const cuentaCambio = () => conflicto('cuenta_modificada', 'La cuenta cambió. Volvé a elegir los consumos de la mesa.')

/** El cobro puede trasladar los pendientes a otra cuenta. Validar la cuenta leída dentro de la misma
 * transacción que la modifica, antes de tocar consumos, auditoría, dinero o stock. Los importes son
 * inmutables: identificamos los consumos por ID y comensal, y los pagos vigentes por registro.
 * Si algo cambió, el NOT NULL de caja_id aborta el lote entero. Solo el cobro cambia la caja a cargo. */
async function aplicarEnCuenta(db: BaseD1, cuenta: CuentaMesa, cambios: SentenciaD1[], cajaId?: string) {
  const verificar = sentencia(db, `UPDATE mesa_cuentas SET caja_id = CASE WHEN cerrada_en IS NULL AND
    (SELECT json_group_array(json_array(id, comensal)) FROM (
      SELECT id, comensal FROM mesa_items WHERE cuenta_id = ? AND quitado_en IS NULL ORDER BY orden
    )) = ? AND (SELECT json_group_array(registro) FROM (
      SELECT DISTINCT registro FROM mesa_pagos WHERE cuenta_id = ? AND anulado_en IS NULL ORDER BY registro
    )) = ? THEN COALESCE(?, caja_id) END WHERE id = ?`,
    cuenta.id, JSON.stringify(cuenta.items.map((i) => [i.id, i.comensal])),
    cuenta.id, JSON.stringify(cuenta.pagos.map((p) => p.registro).sort()), cajaId, cuenta.id)
  try {
    await db.batch([verificar, ...cambios])
  } catch (e) {
    if (e instanceof Error && e.message.includes('NOT NULL constraint failed: mesa_cuentas.caja_id')) throw cuentaCambio()
    if (esMesaCerrada(e)) throw mesaCerradaError()
    if (esCajaCerrada(e)) throw cajaCerradaError()
    throw e
  }
}

/** Que al sacarle un renglón a `comensal` no quede habiendo pagado más de lo suyo (o la mesa, más que el total). */
function controlarQuitar(cuenta: CuentaMesa, item: ItemMesa, que: string) {
  if (cuenta.total - item.subtotal < cuenta.pagado) throw conflicto('ya_pagado', `No se puede ${que}: la mesa quedaría debiendo menos de lo que ya pagó. Anulá primero el pago.`)
  if (!item.comensal) return
  const suyo = cuenta.porComensal.find((x) => x.comensal === item.comensal)
  if (suyo && suyo.pagado > suyo.total - item.subtotal) {
    throw conflicto('ya_pagado', `${item.comensal} ya pagó lo suyo: no se puede ${que}. Si hace falta, anulá primero su pago.`)
  }
}

async function itemDe(db: BaseD1, mesaId: string, itemId: string) {
  const cuenta = await cuentaObligatoria(db, mesaId)
  const item = cuenta.items.find((i) => i.id === itemId)
  if (!item) throw noEncontrado('Ese renglón ya no está en la mesa. Recargá el tablero.')
  return { cuenta, item }
}

/** Cambia de quién es un renglón (`comensal`; vacío = de la mesa). */
rutasMesas.patch('/mesas/:id/items/:item', operar, async (c) => {
  const db = c.env.DB
  const b = await cuerpo(c)
  const { cuenta, item } = await itemDe(db, c.req.param('id'), c.req.param('item'))
  const comensal = leerComensal(b.comensal)
  if (comensal !== item.comensal) {
    controlarQuitar(cuenta, item, `pasar ese renglón a otra persona`)
    await aplicarEnCuenta(db, cuenta, [sentencia(db, 'UPDATE mesa_items SET comensal = ? WHERE id = ? AND quitado_en IS NULL', comensal, item.id)])
  }
  return c.json<CuentaMesa>(await detalleCuenta(db, cuenta.id))
})

/** Quita un renglón cargado por error (la pantalla pide confirmar). Queda registrado quién y cuándo. */
rutasMesas.post('/mesas/:id/items/:item/quitar', operar, async (c) => {
  const db = c.env.DB
  const u = c.get('usuario')
  const { cuenta, item } = await itemDe(db, c.req.param('id'), c.req.param('item'))
  controlarQuitar(cuenta, item, 'quitar ese renglón')
  const { fecha } = ahora()
  await aplicarEnCuenta(db, cuenta, [
    sentencia(db, 'UPDATE mesa_items SET quitado_por = ?, quitado_en = ? WHERE id = ? AND quitado_en IS NULL', u.id, fecha, item.id),
    sentenciaAuditoria(db, { tabla: 'mesa_items', registroId: item.id, accion: 'quitar', usuarioId: u.id, antes: { mesa: cuenta.mesaNombre, ...item } }),
  ])
  return c.json<CuentaMesa>(await detalleCuenta(db, cuenta.id))
})

/** Libera una mesa abierta que quedó vacía (sin renglones ni pagos). */
rutasMesas.post('/mesas/:id/liberar', operar, async (c) => {
  const db = c.env.DB
  const cuenta = await cuentaObligatoria(db, c.req.param('id'))
  if (cuenta.items.length || cuenta.pagos.length) {
    throw conflicto('mesa_con_cuenta', 'La mesa tiene cosas cargadas o pagos: cobrala, o quitá cada renglón y anulá los pagos antes de liberarla.')
  }
  await aplicarEnCuenta(db, cuenta, [sentencia(db, "UPDATE mesa_cuentas SET cerrada_en = ?, estado = 'liberada' WHERE id = ? AND cerrada_en IS NULL", ahora().fecha, cuenta.id)])
  return c.json<Mesa>(await unaMesa(db, cuenta.mesaId))
})

/** Se cobra el saldo, lo de una persona a cuenta o una selección para una factura independiente. */
rutasMesas.post('/mesas/:id/pagos', operar, async (c) => {
  const db = c.env.DB
  const u = c.get('usuario')
  const b = await cuerpo(c)
  const cuenta = await cuentaObligatoria(db, c.req.param('id'))
  if ((b.cuentaId !== undefined || b.itemIds !== undefined) && b.cuentaId !== cuenta.id) throw cuentaCambio()
  if (!cuenta.items.length) throw invalido('La mesa no tiene nada cargado para cobrar.')
  const caja = await cajaDelComedor(c)
  if (!caja) throw cajaCerradaError()
  // Lo que ya se cobró de esta mesa está en el cajón de una caja: el resto se cobra en esa misma.
  const enOtra = await una<{ nombre: string }>(
    db,
    `SELECT COALESCE(pv.nombre, k.punto) AS nombre FROM mesa_pagos p JOIN cajas k ON k.id = p.caja_id LEFT JOIN puntos_venta pv ON pv.id = k.punto
      WHERE p.cuenta_id = ? AND p.anulado_en IS NULL AND p.caja_id <> ? LIMIT 1`,
    cuenta.id, caja.id,
  )
  if (enOtra) throw conflicto('mesa_en_otra_caja', `La ${cuenta.mesaNombre} ya tiene pagos cobrados en la caja ${enOtra.nombre}: terminá de cobrarla ahí.`)
  const comensal = leerComensal(b.comensal)
  const suyo = comensal ? cuenta.porComensal.find((x) => x.comensal === comensal) : null
  if (comensal && !suyo) throw invalido(`No hay nada cargado a nombre de ${comensal}.`)
  let items = cuenta.items
  if (b.itemIds !== undefined) {
    if (comensal) throw invalido('Elegí los consumos o el pago por persona, no ambos.')
    if (cuenta.pagado) throw conflicto('ya_pagado', 'La mesa ya tiene pagos parciales. Cobrá el saldo o anulá esos pagos antes de separar las cuentas.')
    const ids = lista<unknown>(b.itemIds, 'Los consumos', { min: 1 }).map((id) => texto(id, 'el consumo', { max: 100 }))
    const elegidos = new Set(ids)
    if (elegidos.size !== ids.length) throw invalido('Hay consumos repetidos en la selección.')
    items = cuenta.items.filter((i) => elegidos.has(i.id))
    if (items.length !== ids.length) throw cuentaCambio()
  }
  const separar = items.length < cuenta.items.length
  const debe = separar ? items.reduce((s, i) => s + i.subtotal, 0) : suyo ? suyo.debe : cuenta.falta
  if (separar && debe === cuenta.total) {
    throw invalido('Incluí también los consumos sin importe para que no queden solos en la mesa.')
  }
  if (debe <= 0) throw invalido(comensal ? `${comensal} ya pagó lo suyo.` : 'La mesa ya está paga.')
  const factura = separar || debe === cuenta.falta
  // Los pagos a cuenta ya recibidos no se descuentan de nuevo.
  const { descuento, motivoDescuento, total } = leerDescuento(b, debe)
  if (!factura && descuento) throw invalido('El descuento se aplica al facturar, no al registrar un pago parcial.')
  const { partes, medio, recibido } = leerCobro(b, total)
  const registro = nuevoId()
  // Una mesa que quedó abierta en la caja de ayer se cobra igual (para poder cerrarla), y la venta va al día de esa caja:
  // así «Cajas» y «Ventas» de ese día coinciden (evaluación ronda 4, hallazgo 1).
  const { fecha, dia: hoy } = ahora()
  const dia = esDeOtroDia(caja) ? caja.dia : hoy
  const sentencias: SentenciaD1[] = partes.map((x, i) => sentencia(
    db,
    `INSERT INTO mesa_pagos (id, cuenta_id, caja_id, registro, orden, comensal, medio, importe, signo, banco, cheque_numero, recibido, usuario_id, fecha)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    nuevoId(), cuenta.id, caja.id, registro, i, comensal, x.medio, Math.abs(x.importe), Math.sign(x.importe), x.banco, x.chequeNumero, i === 0 ? recibido : null, u.id, fecha,
  ))
  const pendienteId = separar ? nuevoId() : null
  let ventaId: string | null = null
  if (factura) {
    // La venta de la mesa: cada plato con su peso y su monto, y todas las partes de cobro (las de antes y esta).
    const productos = await productosDeVenta(db, 'comedor', [...new Set(items.map((i) => i.productoId))])
    const lineas: LineaVenta[] = items.map((i) => {
      const p = productos.get(i.productoId)
      if (!p) throw invalido(`${i.nombre} ya no existe en el catálogo.`)
      return { p, nombre: i.nombre, iva: i.iva, cantidad: i.cantidad, precioUnitario: i.precioUnitario, subtotal: i.subtotal, pesoGramos: i.pesoGramos, comensal: i.comensal }
    })
    const cobro: PartePago[] = [...cuenta.pagos.flatMap((x) => x.partes), ...partes]
    ventaId = nuevoId()
    const unSoloPago = cuenta.pagos.length === 0
    sentencias.push(
      ...await sentenciasVenta(db, {
        id: ventaId, cajaId: caja.id, usuarioId: u.id, fecha, dia, lineas, descuento, motivoDescuento,
        partes: cobro, medio: unSoloPago ? medio : medioPrincipal(cobro), recibido: unSoloPago ? recibido : null, cliente: leerCliente(b),
      }),
      sentencia(db, "UPDATE mesa_cuentas SET cerrada_en = ?, estado = 'cobrada', venta_id = ? WHERE id = ? AND cerrada_en IS NULL", fecha, ventaId, cuenta.id),
    )
    if (pendienteId) {
      // Una cuenta cerrada por venta. El saldo conserva la apertura original, los precios y los IDs de consumo.
      sentencias.push(
        sentencia(db, `INSERT INTO mesa_cuentas (id, mesa_id, caja_id, abierta_por, abierta_en)
          SELECT ?, mesa_id, caja_id, abierta_por, abierta_en FROM mesa_cuentas WHERE id = ?`, pendienteId, cuenta.id),
        sentencia(db, `UPDATE mesa_items SET cuenta_id = ? WHERE cuenta_id = ? AND quitado_en IS NULL
          AND id NOT IN (SELECT value FROM json_each(?))`, pendienteId, cuenta.id, JSON.stringify(items.map((i) => i.id))),
      )
    }
  }
  await aplicarEnCuenta(db, cuenta, sentencias, caja.id)
  const abiertaId = ventaId ? pendienteId : cuenta.id
  return c.json<ResultadoPagoMesa>({
    cuenta: abiertaId ? await detalleCuenta(db, abiertaId) : null,
    venta: ventaId ? await unaVenta(db, ventaId) : null,
  })
})

/** Anula un pago parcial cargado por error (con motivo), mientras la mesa sigue abierta. */
rutasMesas.post('/mesas/:id/pagos/:registro/anular', operar, async (c) => {
  const db = c.env.DB
  const u = c.get('usuario')
  const b = await cuerpo(c)
  const motivo = texto(b.motivo, 'el motivo', { max: 300 })
  const cuenta = await cuentaObligatoria(db, c.req.param('id'))
  const pago = cuenta.pagos.find((x) => x.registro === c.req.param('registro'))
  if (!pago) throw noEncontrado('Ese pago ya no está en la mesa. Recargá el tablero.')
  const { fecha } = ahora()
  await aplicarEnCuenta(db, cuenta, [
    sentencia(db, 'UPDATE mesa_pagos SET anulado_por = ?, anulado_en = ?, motivo_anulacion = ? WHERE cuenta_id = ? AND registro = ? AND anulado_en IS NULL',
      u.id, fecha, motivo, cuenta.id, pago.registro),
    sentenciaAuditoria(db, { tabla: 'mesa_pagos', registroId: pago.registro, accion: 'anular', usuarioId: u.id, antes: { mesa: cuenta.mesaNombre, ...pago }, despues: { motivo } }),
  ])
  return c.json<CuentaMesa>(await detalleCuenta(db, cuenta.id))
})
