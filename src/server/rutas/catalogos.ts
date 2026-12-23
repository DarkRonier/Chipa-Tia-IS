// B01–B05: sectores, productos, máquinas, áreas y tareas de limpieza, sucursales y depósitos.
// Lectura para cualquiera con sesión (el operador solo ve lo activo de su sector; las sucursales son de todos).
// Escritura solo del administrador, con una fila de auditoría por cambio. Nada se borra: se desactiva.
import { Hono, type Context } from 'hono'
import type {
  AreaLimpieza, Categoria, Deposito, Maquina, Producto, Sector, SectorId, Sucursal, TareaLimpieza, TipoDeposito, TipoMaquina,
} from '../../shared/tipos'
import {
  CATEGORIA_MATERIA_PRIMA, IVAS, NOMBRE_TIPO_MAQUINA, SECTOR_IDS, TIPOS_MAQUINA_DEPOSITO_FRIO, TIPOS_PRODUCTO, type Iva, type TipoProducto,
} from '../../shared/tipos'
import { aDataUrl, fotoDelPedido, guardarArchivo, leerArchivo } from '../almacen'
import { sentenciaAuditoria } from '../auditoria'
import { leerDepositos } from '../consultas'
import { nuevoId, sentencia, todas, todasPorTrozos, una } from '../db'
import type { BaseD1, Entorno, SentenciaD1, ValorSQL } from '../entorno'
import { conflicto, invalido, noEncontrado, prohibido } from '../errores'
import { esSector, requiere, sectorPara, soloDev, tienePermiso } from '../sesion'
import { esDev } from '../../shared/permisos'
import { sqlDelSector } from '../productosDelSector'

const soloAdmin = requiere('catalogos.editar', 'Solo el administrador puede hacer esto.')
const editaProductos = requiere('productos.editar', 'Solo el administrador o el supervisor pueden cambiar productos.')
const SOLO_ADMIN_PRECIO = 'El precio de venta y el IVA los define solo el administrador.'
const SOLO_ADMIN_ESTADO = 'Solo el administrador puede activar o desactivar productos y cambiar «Sin stock».'
import { booleano, cuerpo, entero, numero, texto, textoOpcional } from '../validar'

export const rutasCatalogos = new Hono<Entorno>()

// ---------- Ayudas ----------

/** `todos=1` (incluir desactivados) solo vale para el administrador; el operador ve lo activo. */
const verTodos = (c: Context<Entorno>) => c.get('usuario').sector === null && ['1', 'true'].includes(c.req.query('todos') ?? '')

/** Lanza 400 si el cuerpo de un PATCH no trae ninguno de los campos editables. */
function algoParaCambiar(b: Record<string, unknown>, campos: string[]) {
  if (!campos.some((k) => b[k] !== undefined)) throw invalido('No hay nada para cambiar.')
}

const accionDe = (antes: boolean, despues: boolean) =>
  antes && !despues ? 'desactivar' : !antes && despues ? 'activar' : 'editar'

const igualNombre = (a: string, b: string) => a.localeCompare(b, 'es', { sensitivity: 'base' }) === 0

/**
 * 409 si otro registro de la lista ya usa ese nombre (sin distinguir mayúsculas ni tildes).
 * `que` = "un producto", "una sucursal"…; `donde` = " en Cocina", "".
 */
function sinRepetir(existentes: { id: string; nombre: string; activo: number }[], nombre: string, propio: string | null, que: string, donde = '') {
  const otro = existentes.find((e) => e.id !== propio && igualNombre(e.nombre, nombre))
  if (!otro) return
  throw conflicto(
    'nombre_repetido',
    otro.activo
      ? `Ya hay ${que} «${otro.nombre}»${donde}.`
      : `Ya hay ${que} «${otro.nombre}»${donde}, desactivado. Activalo en vez de crear otro.`,
  )
}

async function nombreSector(db: BaseD1, id: SectorId): Promise<string> {
  return (await una<{ nombre: string }>(db, 'SELECT nombre FROM sectores WHERE id = ?', id))?.nombre ?? id
}

/** Arma "WHERE a AND b" con sus parámetros. */
function donde(partes: [boolean, string, ...ValorSQL[]][]): { where: string; params: ValorSQL[] } {
  const usadas = partes.filter(([si]) => si)
  return {
    where: usadas.length ? `WHERE ${usadas.map(([, sql]) => sql).join(' AND ')}` : '',
    params: usadas.flatMap(([, , ...ps]) => ps),
  }
}

// ---------- Sectores ----------

interface FilaSector { id: SectorId; nombre: string; con_lotes: number; prefijo_lote: string | null }
const aSector = (f: FilaSector): Sector => ({ id: f.id, nombre: f.nombre, conLotes: !!f.con_lotes, prefijoLote: f.prefijo_lote ?? null })

rutasCatalogos.get('/sectores', async (c) => {
  const filas = await todas<FilaSector>(c.env.DB, 'SELECT id, nombre, con_lotes, prefijo_lote FROM sectores ORDER BY orden')
  return c.json<Sector[]>(filas.map(aSector))
})

rutasCatalogos.patch('/sectores/:id', soloAdmin, async (c) => {
  const b = await cuerpo(c)
  const db = c.env.DB
  const fila = await una<FilaSector>(db, 'SELECT id, nombre, con_lotes, prefijo_lote FROM sectores WHERE id = ?', c.req.param('id'))
  if (!fila) throw noEncontrado('No se encontró ese sector.')
  const nombre = texto(b.nombre, 'el nombre', { max: 40 })
  const otros = await todas<{ id: string; nombre: string; activo: number }>(db, 'SELECT id, nombre, 1 AS activo FROM sectores')
  sinRepetir(otros, nombre, fila.id, 'un sector')
  const antes = aSector(fila)
  const despues: Sector = { ...antes, nombre }
  await db.batch([
    sentencia(db, 'UPDATE sectores SET nombre = ? WHERE id = ?', nombre, fila.id),
    sentenciaAuditoria(db, { tabla: 'sectores', registroId: fila.id, accion: 'editar', usuarioId: c.get('usuario').id, antes, despues }),
  ])
  return c.json<Sector>(despues)
})

// ---------- Productos (B01) ----------

interface FilaProducto {
  id: string
  sector: SectorId
  nombre: string
  unidad: string
  activo: number
  categoria_id: string | null
  precio_venta: number | null
  precio_comedor: number | null
  precio_mayorista: number | null
  precio_eventos: number | null
  cantidad_alerta: number
  deposito_default_id: string | null
  imagen_clave: string | null
  iva: Iva
  codigo: string
  tipo: TipoProducto
  subcategoria: string
  sin_stock: number
}
const aProducto = (f: FilaProducto): Producto => ({
  id: f.id, sector: f.sector, nombre: f.nombre, unidad: f.unidad, activo: !!f.activo, categoriaId: f.categoria_id,
  subcategoria: f.subcategoria, sinStock: !!f.sin_stock, precioVenta: f.precio_venta, precioComedor: f.precio_comedor,
  precioMayorista: f.precio_mayorista, precioEventos: f.precio_eventos, cantidadAlerta: f.cantidad_alerta,
  depositoDefaultId: f.deposito_default_id,
  imagen: f.imagen_clave, iva: f.iva, codigo: f.codigo, tipo: f.tipo,
})
const COLUMNAS_PRODUCTO = 'p.id, p.sector, p.nombre, p.unidad, p.activo, p.categoria_id, p.precio_venta, p.precio_comedor, p.precio_mayorista, p.precio_eventos, p.cantidad_alerta, p.deposito_default_id, p.imagen_clave, p.iva, p.codigo, p.tipo, p.subcategoria, p.sin_stock'

/** Precio de venta (M11): entero ≥ 0 en guaraníes, o vacío / null = no se vende. Acepta "12.000". */
function precioOpcional(v: unknown): number | null {
  if (v === null || v === undefined || (typeof v === 'string' && !v.trim())) return null
  const n = typeof v === 'string' && /^[\d.\s]+$/.test(v.trim()) ? Number(v.replace(/[.\s]/g, '')) : v
  return entero(n, 'El precio de venta', { max: 1_000_000_000 })
}

function alertaDe(v: unknown) {
  const cantidad = numero(v, 'La cantidad de alerta', { min: 0, max: Number.MAX_SAFE_INTEGER })
  if (Number(cantidad.toFixed(3)) !== cantidad) throw invalido('La cantidad de alerta admite hasta tres decimales.')
  return cantidad
}

function ivaDe(v: unknown): Iva {
  const n = typeof v === 'string' ? Number(v) : v
  if (!(IVAS as unknown[]).includes(n)) throw invalido('El IVA tiene que ser 10, 5 o 0 (exenta).')
  return n as Iva
}

/**
 * Categoría del producto: id de una existente. Vacío o null = «Otros» (la de los que no entran en ninguna), salvo que
 * sea materia prima: entonces «Materia prima», si sigue activa.
 */
async function categoriaOpcional(db: BaseD1, v: unknown, tipo?: TipoProducto): Promise<string | null> {
  if (v === null || v === undefined || v === '') {
    const mp = tipo === 'materia_prima'
      ? await una<{ id: string }>(db, 'SELECT id FROM categorias WHERE id = ? AND activo = 1', CATEGORIA_MATERIA_PRIMA)
      : null
    return mp?.id ?? (await una<{ id: string }>(db, 'SELECT id FROM categorias WHERE sistema = 1 ORDER BY orden LIMIT 1'))?.id ?? null
  }
  const id = texto(v, 'la categoría', { max: 100 })
  const f = await una<{ id: string; nombre: string; activo: number }>(db, 'SELECT id, nombre, activo FROM categorias WHERE id = ?', id)
  if (!f) throw invalido('Esa categoría no existe. Recargá la página y probá de nuevo.')
  return f.id
}

async function validarInsumo(db: BaseD1, p: Producto) {
  if (p.tipo !== 'insumo_interno') return
  if (p.depositoDefaultId && !await una(db,
    `SELECT id FROM depositos WHERE id = ? AND tipo = 'almacen' AND activo = 1 AND borrado_en IS NULL AND id <> 'materia_prima'`, p.depositoDefaultId)) {
    throw invalido('Para un insumo interno elegí un almacén activo o dejá el depósito vacío.')
  }
  if (p.sinStock) throw invalido('Un insumo interno siempre lleva stock.')
  if ([p.precioVenta, p.precioComedor, p.precioMayorista, p.precioEventos].some((precio) => precio !== null)) {
    throw invalido('Un insumo interno no se vende: dejá los precios vacíos.')
  }
}

function tipoProducto(v: unknown): TipoProducto {
  if (!(TIPOS_PRODUCTO as unknown[]).includes(v)) throw invalido('El tipo de producto no es válido.')
  return v as TipoProducto
}

async function leerProducto(db: BaseD1, id: string): Promise<FilaProducto> {
  const f = await una<FilaProducto>(db, `SELECT ${COLUMNAS_PRODUCTO} FROM productos p WHERE p.id = ?`, id)
  if (!f) throw noEncontrado('No se encontró ese producto.')
  return f
}

/**
 * Lo elaborado no se repite dentro del sector que lo elabora. Lo comprado (materia prima y venta directa) es uno solo
 * para todos los sectores, así que no se repite entre todo lo comprado.
 */
async function productoSinRepetir(db: BaseD1, sector: SectorId, tipo: TipoProducto, nombre: string, propio: string | null) {
  if (tipo === 'elaborado') {
    const existentes = await todas<FilaProducto>(db, `SELECT ${COLUMNAS_PRODUCTO} FROM productos p WHERE p.sector = ? AND p.tipo = 'elaborado'`, sector)
    return sinRepetir(existentes, nombre, propio, 'un producto', ` en ${await nombreSector(db, sector)}`)
  }
  const existentes = await todas<FilaProducto>(db, `SELECT ${COLUMNAS_PRODUCTO} FROM productos p WHERE p.tipo <> 'elaborado'`)
  sinRepetir(existentes, nombre, propio, 'un producto', ' entre lo que se compra')
}

rutasCatalogos.get('/productos', async (c) => {
  const sector = sectorPara(c.get('usuario'), c.req.query('sector'))
  // Con sector: lo que elabora y lo comprado de las categorías que tiene habilitadas (ver productosDelSector.ts).
  const delSector = sector ? sqlDelSector('p', sector) : { sql: '', params: [] }
  // ?materiaPrima=todas: además, toda la materia prima (la pantalla de Producción la ofrece en «Entra», ver produccion.ts).
  if (sector && c.req.query('materiaPrima') === 'todas') delSector.sql = `(${delSector.sql} OR p.tipo = 'materia_prima')`
  const w = donde([[sector !== null, delSector.sql, ...delSector.params], [!verTodos(c), 'p.activo = 1']])
  const filas = await todas<FilaProducto>(
    c.env.DB,
    `SELECT ${COLUMNAS_PRODUCTO} FROM productos p JOIN sectores s ON s.id = p.sector ${w.where}
      ORDER BY s.orden, p.orden, p.nombre`,
    ...w.params,
  )
  return c.json<Producto[]>(filas.map(aProducto))
})

/** La validación anticipada identifica al dueño; el trigger protege escrituras simultáneas. */
async function guardarProducto(db: BaseD1, producto: Producto, operaciones: SentenciaD1[]) {
  if (producto.codigo) {
    const otro = await una<{ nombre: string }>(db,
      'SELECT nombre FROM productos WHERE trim(codigo) = ? COLLATE NOCASE AND id <> ? LIMIT 1',
      producto.codigo, producto.id)
    if (otro) throw conflicto('codigo_producto_repetido', `El código «${producto.codigo}» ya lo usa «${otro.nombre}».`)
  }
  try {
    await db.batch(operaciones)
  } catch (e) {
    if (e instanceof Error && e.message.includes('DEPOSITO_NO_VIGENTE')) {
      throw invalido('Elegí un depósito predeterminado activo o dejá el campo vacío.')
    }
    if (e instanceof Error && e.message.includes('CODIGO_PRODUCTO_REPETIDO')) {
      throw conflicto('codigo_producto_repetido', 'Otro producto ya usa ese código. Elegí otro o dejalo vacío.')
    }
    throw e
  }
}

rutasCatalogos.post('/productos', editaProductos, async (c) => {
  const b = await cuerpo(c)
  const db = c.env.DB
  const sector = sectorPara(c.get('usuario'), b.sector, true)
  const nombre = texto(b.nombre, 'el nombre del producto', { max: 100 })
  const unidad = textoOpcional(b.unidad, 'La unidad', 30) ?? 'unidades'
  const tipo = b.tipo === undefined ? 'elaborado' : tipoProducto(b.tipo)
  await productoSinRepetir(db, sector, tipo, nombre, null)
  const categoriaId = await categoriaOpcional(db, b.categoriaId, tipo)
  const precioVenta = precioOpcional(b.precioVenta)
  const precioComedor = precioOpcional(b.precioComedor)
  const precioMayorista = precioOpcional(b.precioMayorista)
  const precioEventos = precioOpcional(b.precioEventos)
  const depositoDefaultId = textoOpcional(b.depositoDefaultId, 'El depósito predeterminado', 100)
  const cantidadAlerta = b.cantidadAlerta === undefined ? 0 : alertaDe(b.cantidadAlerta)
  const iva = b.iva === undefined ? 10 : ivaDe(b.iva)
  // El formulario también envía el IVA predeterminado cuando el selector está deshabilitado.
  if ((precioVenta !== null || precioComedor !== null || precioMayorista !== null || precioEventos !== null || iva !== 10) && !tienePermiso(c.get('usuario'), 'catalogos.editar')) {
    throw prohibido(SOLO_ADMIN_PRECIO)
  }
  const codigo = textoOpcional(b.codigo, 'El código', 30) ?? ''
  const subcategoria = textoOpcional(b.subcategoria, 'La subcategoría', 60) ?? ''
  const sinStock = b.sinStock === undefined ? false : booleano(b.sinStock, 'sin stock')
  if (sinStock && !tienePermiso(c.get('usuario'), 'catalogos.editar')) throw prohibido(SOLO_ADMIN_ESTADO)
  const nuevo: Producto = {
    id: nuevoId(), sector, nombre, unidad, activo: true, categoriaId, subcategoria, sinStock, precioVenta, precioComedor,
    precioMayorista, precioEventos, cantidadAlerta, depositoDefaultId, imagen: null, iva, codigo, tipo,
  }
  await validarInsumo(db, nuevo)
  await guardarProducto(db, nuevo, [
    sentencia(
      db,
      `INSERT INTO productos (id, sector, nombre, unidad, activo, categoria_id, subcategoria, sin_stock, precio_venta, precio_comedor, precio_mayorista, precio_eventos, cantidad_alerta, deposito_default_id, iva, codigo, tipo, orden)
       VALUES (?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, (SELECT COALESCE(MAX(orden), -1) + 1 FROM productos WHERE sector = ?))`,
      nuevo.id, sector, nombre, unidad, categoriaId, subcategoria, sinStock ? 1 : 0, precioVenta, precioComedor, precioMayorista, precioEventos, cantidadAlerta, depositoDefaultId, iva, codigo, tipo, sector,
    ),
    sentenciaAuditoria(db, { tabla: 'productos', registroId: nuevo.id, accion: 'crear', usuarioId: c.get('usuario').id, despues: nuevo }),
  ])
  return c.json<Producto>(nuevo)
})

rutasCatalogos.patch('/productos/:id', editaProductos, async (c) => {
  const b = await cuerpo(c)
  const db = c.env.DB
  algoParaCambiar(b, ['nombre', 'unidad', 'activo', 'categoriaId', 'subcategoria', 'sinStock', 'precioVenta', 'precioComedor', 'precioMayorista', 'precioEventos', 'cantidadAlerta', 'depositoDefaultId', 'iva', 'codigo', 'tipo'])
  const antes = aProducto(await leerProducto(db, c.req.param('id')))
  const despues: Producto = { ...antes }
  if (b.nombre !== undefined) despues.nombre = texto(b.nombre, 'el nombre del producto', { max: 100 })
  if (b.unidad !== undefined) despues.unidad = texto(b.unidad, 'la unidad', { max: 30 })
  if (b.activo !== undefined) despues.activo = booleano(b.activo, 'activo')
  if (b.categoriaId !== undefined) despues.categoriaId = await categoriaOpcional(db, b.categoriaId)
  if (b.precioVenta !== undefined) despues.precioVenta = precioOpcional(b.precioVenta)
  if (b.precioComedor !== undefined) despues.precioComedor = precioOpcional(b.precioComedor)
  if (b.precioMayorista !== undefined) despues.precioMayorista = precioOpcional(b.precioMayorista)
  if (b.precioEventos !== undefined) despues.precioEventos = precioOpcional(b.precioEventos)
  if (b.depositoDefaultId !== undefined) despues.depositoDefaultId = textoOpcional(b.depositoDefaultId, 'El depósito predeterminado', 100)
  if (b.cantidadAlerta !== undefined) despues.cantidadAlerta = alertaDe(b.cantidadAlerta)
  if (b.iva !== undefined) despues.iva = ivaDe(b.iva)
  if (b.codigo !== undefined) despues.codigo = textoOpcional(b.codigo, 'El código', 30) ?? ''
  if (b.tipo !== undefined) despues.tipo = tipoProducto(b.tipo)
  if (b.subcategoria !== undefined) despues.subcategoria = textoOpcional(b.subcategoria, 'La subcategoría', 60) ?? ''
  if (b.sinStock !== undefined) despues.sinStock = booleano(b.sinStock, 'sin stock')
  const administra = tienePermiso(c.get('usuario'), 'catalogos.editar')
  if (!administra) {
    if (despues.activo !== antes.activo || despues.sinStock !== antes.sinStock) throw prohibido(SOLO_ADMIN_ESTADO)
    if (despues.precioVenta !== antes.precioVenta || despues.precioComedor !== antes.precioComedor ||
        despues.precioMayorista !== antes.precioMayorista || despues.precioEventos !== antes.precioEventos || despues.iva !== antes.iva) {
      throw prohibido(SOLO_ADMIN_PRECIO)
    }
  }
  await validarInsumo(db, despues)
  if (antes.tipo !== despues.tipo && [antes.tipo, despues.tipo].includes('insumo_interno') &&
      await una(db, 'SELECT 1 FROM movimientos WHERE producto_id = ? LIMIT 1', antes.id)) {
    throw conflicto('producto_con_movimientos', 'No se puede cambiar entre insumo interno y otro tipo con movimientos registrados.')
  }
  if (despues.sinStock && !antes.sinStock) {
    const f = await una<{ n: number }>(
      db, 'SELECT COUNT(*) AS n FROM (SELECT deposito_id FROM movimientos WHERE producto_id = ? GROUP BY deposito_id HAVING SUM(cantidad) <> 0)', antes.id,
    )
    if (f?.n) throw conflicto('producto_con_stock', `${antes.nombre} todavía tiene stock en algún depósito. Dejalo en 0 antes de marcarlo «sin stock».`)
  }
  if (despues.nombre !== antes.nombre || despues.tipo !== antes.tipo) await productoSinRepetir(db, antes.sector, despues.tipo, despues.nombre, antes.id)
  await guardarProducto(db, despues, [
    // Un cambio de datos básicos no debe pisar una decisión concurrente de administración.
    sentencia(db,
      `UPDATE productos SET nombre = ?, unidad = ?, categoria_id = ?, subcategoria = ?, codigo = ?, tipo = ?, cantidad_alerta = ?, deposito_default_id = ?
       ${administra ? ', activo = ?, sin_stock = ?, precio_venta = ?, precio_comedor = ?, precio_mayorista = ?, precio_eventos = ?, iva = ?' : ''} WHERE id = ?`,
      despues.nombre, despues.unidad, despues.categoriaId, despues.subcategoria, despues.codigo, despues.tipo, despues.cantidadAlerta, despues.depositoDefaultId,
      ...(administra ? [Number(despues.activo), Number(despues.sinStock), despues.precioVenta, despues.precioComedor,
        despues.precioMayorista, despues.precioEventos, despues.iva] : []), antes.id),
    sentenciaAuditoria(db, {
      tabla: 'productos', registroId: antes.id, accion: accionDe(antes.activo, despues.activo), usuarioId: c.get('usuario').id, antes, despues,
    }),
  ])
  return c.json<Producto>(despues)
})

// ---------- Fotos de productos y portadas de categorías ----------

// Cada foto nueva tiene su propia clave. Las rutas controlan los permisos por separado.
async function cambiarImagen(c: Context<Entorno>, tabla: 'productos' | 'categorias', antes: { id: string; imagen_clave: string | null }, accion: 'poner' | 'quitar') {
  const db = c.env.DB
  let clave: string | null = null
  if (accion === 'poner') {
    const foto = fotoDelPedido((await cuerpo(c)).foto)
    if (!foto) throw invalido('Elegí una foto.')
    clave = `fotos/${tabla}/${antes.id}-${nuevoId()}.${foto.extension}`
    await guardarArchivo(c.env, clave, foto.datos, foto.tipo)
  } else if (!antes.imagen_clave) return null
  await db.batch([
    sentencia(db, `UPDATE ${tabla} SET imagen_clave = ? WHERE id = ?`, clave, antes.id),
    sentenciaAuditoria(db, { tabla, registroId: antes.id, accion: 'editar', usuarioId: c.get('usuario').id,
      antes: { imagen: antes.imagen_clave ? 'con foto' : 'sin foto' }, despues: { imagen: clave ? 'foto nueva' : 'sin foto' } }),
  ])
  return clave
}

async function verImagen(c: Context<Entorno>, clave: string | null, sinFoto: string) {
  if (!clave) throw noEncontrado(sinFoto)
  const archivo = await leerArchivo(c.env, clave)
  if (!archivo) throw noEncontrado('No se encontró la foto.')
  return c.json({ dataUrl: aDataUrl(archivo.datos, archivo.tipo) })
}

rutasCatalogos.put('/productos/:id/imagen', editaProductos, async (c) => {
  const antes = await leerProducto(c.env.DB, c.req.param('id'))
  const clave = await cambiarImagen(c, 'productos', antes, 'poner')
  return c.json<Producto>(aProducto({ ...antes, imagen_clave: clave }))
})

rutasCatalogos.delete('/productos/:id/imagen', editaProductos, async (c) => {
  const antes = await leerProducto(c.env.DB, c.req.param('id'))
  await cambiarImagen(c, 'productos', antes, 'quitar')
  return c.json<Producto>(aProducto({ ...antes, imagen_clave: null }))
})

rutasCatalogos.get('/productos/:id/imagen', async (c) => {
  const f = await leerProducto(c.env.DB, c.req.param('id'))
  return verImagen(c, f.imagen_clave, 'Este producto no tiene foto.')
})

// ---------- Máquinas (B02) ----------

const TIPOS_MAQUINA = Object.keys(NOMBRE_TIPO_MAQUINA) as TipoMaquina[]

interface FilaMaquina {
  id: string
  sector: SectorId
  numero: number
  nombre: string
  tipo: TipoMaquina
  temp_min: number | null
  temp_max: number | null
  activo: number
}
const aMaquina = (f: FilaMaquina): Maquina => ({
  id: f.id, sector: f.sector, numero: f.numero, nombre: f.nombre, tipo: f.tipo,
  tempMin: f.temp_min, tempMax: f.temp_max, activo: !!f.activo,
})
const COLUMNAS_MAQUINA = 'm.id, m.sector, m.numero, m.nombre, m.tipo, m.temp_min, m.temp_max, m.activo'

function tipoMaquina(v: unknown): TipoMaquina {
  if (typeof v !== 'string' || !(TIPOS_MAQUINA as string[]).includes(v)) throw invalido('Elegí el tipo de máquina.')
  return v as TipoMaquina
}

function temperatura(v: unknown, campo: string): number | null {
  if (v === undefined || v === null || v === '') return null
  if (typeof v !== 'number' || !Number.isFinite(v)) throw invalido(`${campo} tiene que ser un número.`)
  if (v < -60 || v > 300) throw invalido(`${campo} tiene que estar entre -60 °C y 300 °C.`)
  return Math.round(v * 10) / 10
}

/**
 * Rango aceptable según el tipo. "Otra" no controla temperatura (sin rango). El resto necesita al menos un
 * límite: un lado puede quedar vacío (freezer ≤ −18 °C: sin mínima; bufetera caliente ≥ 63 °C: sin máxima).
 */
function rango(tipo: TipoMaquina, min: unknown, max: unknown): { tempMin: number | null; tempMax: number | null } {
  if (tipo === 'otra') return { tempMin: null, tempMax: null }
  const tempMin = temperatura(min, 'La temperatura mínima')
  const tempMax = temperatura(max, 'La temperatura máxima')
  if (tempMin === null && tempMax === null) {
    throw invalido('Indicá la temperatura mínima, la máxima o las dos. Si la máquina no controla temperatura, elegí el tipo «Otra».')
  }
  if (tempMin !== null && tempMax !== null && tempMin > tempMax) throw invalido('La temperatura mínima no puede ser mayor que la máxima.')
  return { tempMin, tempMax }
}

const numeroMaquina = (v: unknown) => entero(v, 'El N° de máquina', { min: 1, max: 999 })

async function leerMaquina(db: BaseD1, id: string): Promise<FilaMaquina> {
  const f = await una<FilaMaquina>(db, `SELECT ${COLUMNAS_MAQUINA} FROM maquinas m WHERE m.id = ?`, id)
  if (!f) throw noEncontrado('No se encontró esa máquina.')
  return f
}

/** Dos máquinas activas del mismo sector no pueden tener el mismo número (las planillas las nombran por N°). */
async function numeroLibre(db: BaseD1, sector: SectorId, numero: number, propio: string | null) {
  const otra = await una<{ nombre: string }>(
    db, 'SELECT nombre FROM maquinas WHERE sector = ? AND numero = ? AND activo = 1 AND id <> ?', sector, numero, propio ?? '',
  )
  if (otra) {
    throw conflicto('numero_repetido', `Ya hay una máquina con el N° ${numero} en ${await nombreSector(db, sector)} (${otra.nombre}). Usá otro número.`)
  }
}

rutasCatalogos.get('/maquinas', async (c) => {
  const sector = sectorPara(c.get('usuario'), c.req.query('sector'))
  const w = donde([[sector !== null, 'm.sector = ?', sector], [!verTodos(c), 'm.activo = 1']])
  const filas = await todas<FilaMaquina>(
    c.env.DB,
    `SELECT ${COLUMNAS_MAQUINA} FROM maquinas m JOIN sectores s ON s.id = m.sector ${w.where}
      ORDER BY s.orden, m.numero, m.nombre`,
    ...w.params,
  )
  return c.json<Maquina[]>(filas.map(aMaquina))
})

// Agregar una máquina es del usuario Dev (Mati, 2026-11-21), igual que desactivarla o reactivarla.
rutasCatalogos.post('/maquinas', soloAdmin, soloDev, async (c) => {
  const b = await cuerpo(c)
  const db = c.env.DB
  const sector = sectorPara(c.get('usuario'), b.sector, true)
  const nombre = texto(b.nombre, 'el nombre de la máquina', { max: 80 })
  const tipo = tipoMaquina(b.tipo)
  const r = rango(tipo, b.tempMin, b.tempMax)
  // Sin número: el siguiente al más alto del sector (no reusa el de una máquina dada de baja).
  const numero = b.numero === undefined || b.numero === null || b.numero === ''
    ? ((await una<{ n: number }>(db, 'SELECT COALESCE(MAX(numero), 0) + 1 AS n FROM maquinas WHERE sector = ?', sector))!.n)
    : numeroMaquina(b.numero)
  await numeroLibre(db, sector, numero, null)
  const nueva: Maquina = { id: nuevoId(), sector, numero, nombre, tipo, ...r, activo: true }
  await db.batch([
    sentencia(
      db,
      'INSERT INTO maquinas (id, sector, numero, nombre, tipo, temp_min, temp_max, activo) VALUES (?, ?, ?, ?, ?, ?, ?, 1)',
      nueva.id, sector, numero, nombre, tipo, r.tempMin, r.tempMax,
    ),
    sentenciaAuditoria(db, { tabla: 'maquinas', registroId: nueva.id, accion: 'crear', usuarioId: c.get('usuario').id, despues: nueva }),
  ])
  return c.json<Maquina>(nueva)
})

rutasCatalogos.patch('/maquinas/:id', soloAdmin, async (c) => {
  const b = await cuerpo(c)
  const db = c.env.DB
  algoParaCambiar(b, ['numero', 'nombre', 'tipo', 'tempMin', 'tempMax', 'activo'])
  const antes = aMaquina(await leerMaquina(db, c.req.param('id')))
  const despues: Maquina = { ...antes }
  if (b.numero !== undefined) despues.numero = numeroMaquina(b.numero)
  if (b.nombre !== undefined) despues.nombre = texto(b.nombre, 'el nombre de la máquina', { max: 80 })
  if (b.tipo !== undefined) despues.tipo = tipoMaquina(b.tipo)
  if (b.activo !== undefined) despues.activo = booleano(b.activo, 'activo')
  if (despues.activo !== antes.activo && !esDev(c.get('usuario'))) {
    throw prohibido('Desactivar o reactivar una máquina lo hace solo el usuario Dev.')
  }
  // El rango se valida completo con lo que llega y lo que ya tenía.
  Object.assign(despues, rango(
    despues.tipo,
    b.tempMin !== undefined ? b.tempMin : antes.tempMin,
    b.tempMax !== undefined ? b.tempMax : antes.tempMax,
  ))
  if (despues.activo && (despues.numero !== antes.numero || !antes.activo)) await numeroLibre(db, antes.sector, despues.numero, antes.id)
  await db.batch([
    sentencia(
      db,
      'UPDATE maquinas SET numero = ?, nombre = ?, tipo = ?, temp_min = ?, temp_max = ?, activo = ? WHERE id = ?',
      despues.numero, despues.nombre, despues.tipo, despues.tempMin, despues.tempMax, despues.activo, antes.id,
    ),
    sentenciaAuditoria(db, {
      tabla: 'maquinas', registroId: antes.id, accion: accionDe(antes.activo, despues.activo), usuarioId: c.get('usuario').id, antes, despues,
    }),
  ])
  return c.json<Maquina>(despues)
})

// ---------- Áreas y tareas de limpieza (B03) ----------

interface FilaArea { id: string; nombre: string; codigo: string; activo: number; frecuencia_dias: number | null }
interface FilaTarea { id: string; area_id: string; nombre: string; pide_numero: number; activo: number }
const aTarea = (f: FilaTarea): TareaLimpieza => ({
  id: f.id, areaId: f.area_id, nombre: f.nombre, pideNumero: !!f.pide_numero, activo: !!f.activo,
})

/** Áreas con sus sectores y sus tareas en el orden de la planilla. Sin `todos`, solo lo activo. */
async function leerAreas(db: BaseD1, filtro: { sector?: SectorId | null; todos?: boolean; id?: string }): Promise<AreaLimpieza[]> {
  const w = donde([
    [!!filtro.id, 'a.id = ?', filtro.id ?? null],
    [!!filtro.sector, 'a.id IN (SELECT area_id FROM areas_sectores WHERE sector = ?)', filtro.sector ?? null],
    [!filtro.todos, 'a.activo = 1'],
  ])
  const areas = await todas<FilaArea>(db, `SELECT a.id, a.nombre, a.codigo, a.activo, a.frecuencia_dias FROM areas_limpieza a ${w.where} ORDER BY a.orden, a.nombre`, ...w.params)
  if (!areas.length) return []
  const ids = areas.map((a) => a.id)
  const sectores = await todasPorTrozos<{ area_id: string; sector: SectorId }>(
    db, ids,
    (m) => `SELECT x.area_id, x.sector FROM areas_sectores x JOIN sectores s ON s.id = x.sector
             WHERE x.area_id IN (${m}) ORDER BY s.orden`,
  )
  const tareas = await todasPorTrozos<FilaTarea & { orden: number }>(
    db, ids,
    (m) => `SELECT id, area_id, nombre, pide_numero, activo, orden FROM tareas_limpieza WHERE area_id IN (${m})`,
  )
  tareas.sort((a, b) => a.orden - b.orden || a.nombre.localeCompare(b.nombre, 'es'))
  return areas.map((a) => ({
    id: a.id,
    nombre: a.nombre,
    codigo: a.codigo,
    activo: !!a.activo,
    frecuenciaDias: a.frecuencia_dias,
    sectores: sectores.filter((s) => s.area_id === a.id).map((s) => s.sector),
    tareas: tareas.filter((t) => t.area_id === a.id && (filtro.todos || t.activo)).map(aTarea),
  }))
}

async function leerArea(db: BaseD1, id: string): Promise<AreaLimpieza> {
  const [a] = await leerAreas(db, { id, todos: true })
  if (!a) throw noEncontrado('No se encontró esa área de limpieza.')
  return a
}

function listaSectores(v: unknown): SectorId[] {
  if (!Array.isArray(v) || v.length === 0) throw invalido('Elegí al menos un sector que cargue esta área.')
  if (!v.every(esSector)) throw invalido('Sector desconocido.')
  // Sin repetir y en el orden de siempre.
  return SECTOR_IDS.filter((s) => v.includes(s))
}

async function areaSinRepetir(db: BaseD1, nombre: string, propio: string | null) {
  const existentes = await todas<FilaArea>(db, 'SELECT id, nombre, codigo, activo, frecuencia_dias FROM areas_limpieza')
  sinRepetir(existentes, nombre, propio, 'un área')
}

const sentenciasSectores = (db: BaseD1, areaId: string, sectores: SectorId[]): SentenciaD1[] => [
  sentencia(db, 'DELETE FROM areas_sectores WHERE area_id = ?', areaId),
  ...sectores.map((s) => sentencia(db, 'INSERT INTO areas_sectores (area_id, sector) VALUES (?, ?)', areaId, s)),
]

rutasCatalogos.get('/areas', async (c) => {
  const sector = sectorPara(c.get('usuario'), c.req.query('sector'))
  return c.json<AreaLimpieza[]>(await leerAreas(c.env.DB, { sector, todos: verTodos(c) }))
})

rutasCatalogos.post('/areas', soloAdmin, async (c) => {
  const b = await cuerpo(c)
  const db = c.env.DB
  const nombre = texto(b.nombre, 'el nombre del área', { max: 80 })
  const codigo = textoOpcional(b.codigo, 'El código', 30) ?? ''
  const sectores = listaSectores(b.sectores)
  await areaSinRepetir(db, nombre, null)
  const nueva: AreaLimpieza = { id: nuevoId(), nombre, codigo, sectores, activo: true, frecuenciaDias: null, tareas: [] }
  await db.batch([
    sentencia(
      db,
      `INSERT INTO areas_limpieza (id, nombre, codigo, activo, orden)
       VALUES (?, ?, ?, 1, (SELECT COALESCE(MAX(orden), -1) + 1 FROM areas_limpieza))`,
      nueva.id, nombre, codigo,
    ),
    ...sentenciasSectores(db, nueva.id, sectores),
    sentenciaAuditoria(db, { tabla: 'areas_limpieza', registroId: nueva.id, accion: 'crear', usuarioId: c.get('usuario').id, despues: nueva }),
  ])
  return c.json<AreaLimpieza>(nueva)
})

rutasCatalogos.patch('/areas/:id', soloAdmin, async (c) => {
  const b = await cuerpo(c)
  const db = c.env.DB
  algoParaCambiar(b, ['nombre', 'codigo', 'sectores', 'activo', 'frecuenciaDias'])
  const area = await leerArea(db, c.req.param('id'))
  const { tareas, ...antes } = area
  const despues = { ...antes }
  if (b.nombre !== undefined) despues.nombre = texto(b.nombre, 'el nombre del área', { max: 80 })
  if (b.codigo !== undefined) despues.codigo = textoOpcional(b.codigo, 'El código', 30) ?? ''
  if (b.sectores !== undefined) despues.sectores = listaSectores(b.sectores)
  if (b.activo !== undefined) despues.activo = booleano(b.activo, 'activo')
  // G08: días entre limpiezas (1 a 365); null = sin exigencia.
  if (b.frecuenciaDias !== undefined) {
    despues.frecuenciaDias = b.frecuenciaDias === null ? null : entero(b.frecuenciaDias, 'La frecuencia de limpieza', { min: 1, max: 365 })
  }
  if (despues.nombre !== antes.nombre) await areaSinRepetir(db, despues.nombre, antes.id)
  await db.batch([
    sentencia(db, 'UPDATE areas_limpieza SET nombre = ?, codigo = ?, activo = ?, frecuencia_dias = ? WHERE id = ?', despues.nombre, despues.codigo, despues.activo, despues.frecuenciaDias, antes.id),
    ...(b.sectores !== undefined ? sentenciasSectores(db, antes.id, despues.sectores) : []),
    sentenciaAuditoria(db, {
      tabla: 'areas_limpieza', registroId: antes.id, accion: accionDe(antes.activo, despues.activo), usuarioId: c.get('usuario').id, antes, despues,
    }),
  ])
  return c.json<AreaLimpieza>({ ...despues, tareas })
})

async function leerTarea(db: BaseD1, id: string): Promise<FilaTarea> {
  const f = await una<FilaTarea>(db, 'SELECT id, area_id, nombre, pide_numero, activo FROM tareas_limpieza WHERE id = ?', id)
  if (!f) throw noEncontrado('No se encontró esa tarea de limpieza.')
  return f
}

async function tareaSinRepetir(db: BaseD1, areaId: string, nombre: string, propio: string | null) {
  const existentes = await todas<FilaTarea>(db, 'SELECT id, area_id, nombre, pide_numero, activo FROM tareas_limpieza WHERE area_id = ?', areaId)
  sinRepetir(existentes, nombre, propio, 'una tarea', ' en esta área')
}

rutasCatalogos.post('/areas/:id/tareas', soloAdmin, async (c) => {
  const b = await cuerpo(c)
  const db = c.env.DB
  const area = await leerArea(db, c.req.param('id'))
  const nombre = texto(b.nombre, 'el nombre de la tarea', { max: 100 })
  const pideNumero = b.pideNumero === undefined || b.pideNumero === null ? false : booleano(b.pideNumero, 'pideNumero')
  await tareaSinRepetir(db, area.id, nombre, null)
  const nueva: TareaLimpieza = { id: nuevoId(), areaId: area.id, nombre, pideNumero, activo: true }
  await db.batch([
    sentencia(
      db,
      `INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden)
       VALUES (?, ?, ?, ?, 1, (SELECT COALESCE(MAX(orden), -1) + 1 FROM tareas_limpieza WHERE area_id = ?))`,
      nueva.id, area.id, nombre, pideNumero, area.id,
    ),
    sentenciaAuditoria(db, { tabla: 'tareas_limpieza', registroId: nueva.id, accion: 'crear', usuarioId: c.get('usuario').id, despues: nueva }),
  ])
  return c.json<TareaLimpieza>(nueva)
})

rutasCatalogos.patch('/tareas/:id', soloAdmin, async (c) => {
  const b = await cuerpo(c)
  const db = c.env.DB
  algoParaCambiar(b, ['nombre', 'pideNumero', 'activo'])
  const antes = aTarea(await leerTarea(db, c.req.param('id')))
  const despues: TareaLimpieza = { ...antes }
  if (b.nombre !== undefined) despues.nombre = texto(b.nombre, 'el nombre de la tarea', { max: 100 })
  if (b.pideNumero !== undefined) despues.pideNumero = booleano(b.pideNumero, 'pideNumero')
  if (b.activo !== undefined) despues.activo = booleano(b.activo, 'activo')
  if (despues.nombre !== antes.nombre) await tareaSinRepetir(db, antes.areaId, despues.nombre, antes.id)
  await db.batch([
    sentencia(db, 'UPDATE tareas_limpieza SET nombre = ?, pide_numero = ?, activo = ? WHERE id = ?', despues.nombre, despues.pideNumero, despues.activo, antes.id),
    sentenciaAuditoria(db, {
      tabla: 'tareas_limpieza', registroId: antes.id, accion: accionDe(antes.activo, despues.activo), usuarioId: c.get('usuario').id, antes, despues,
    }),
  ])
  return c.json<TareaLimpieza>(despues)
})

// ---------- Sucursales (B04) ----------

interface FilaSucursal { id: string; nombre: string; activo: number }
const aSucursal = (f: FilaSucursal): Sucursal => ({ id: f.id, nombre: f.nombre, activo: !!f.activo })

async function sucursalSinRepetir(db: BaseD1, nombre: string, propio: string | null) {
  sinRepetir(await todas<FilaSucursal>(db, 'SELECT id, nombre, activo FROM sucursales'), nombre, propio, 'una sucursal')
}

rutasCatalogos.get('/sucursales', async (c) => {
  const w = donde([[!verTodos(c), 'activo = 1']])
  const filas = await todas<FilaSucursal>(c.env.DB, `SELECT id, nombre, activo FROM sucursales ${w.where}`, ...w.params)
  filas.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
  return c.json<Sucursal[]>(filas.map(aSucursal))
})

// Sucursales nuevas: solo el usuario Dev (Mati, 2026-11-21).
rutasCatalogos.post('/sucursales', soloAdmin, soloDev, async (c) => {
  const b = await cuerpo(c)
  const db = c.env.DB
  const nombre = texto(b.nombre, 'el nombre de la sucursal', { max: 80 })
  await sucursalSinRepetir(db, nombre, null)
  const nueva: Sucursal = { id: nuevoId(), nombre, activo: true }
  await db.batch([
    sentencia(db, 'INSERT INTO sucursales (id, nombre, activo) VALUES (?, ?, 1)', nueva.id, nombre),
    sentenciaAuditoria(db, { tabla: 'sucursales', registroId: nueva.id, accion: 'crear', usuarioId: c.get('usuario').id, despues: nueva }),
  ])
  return c.json<Sucursal>(nueva)
})

rutasCatalogos.patch('/sucursales/:id', soloAdmin, async (c) => {
  const b = await cuerpo(c)
  const db = c.env.DB
  algoParaCambiar(b, ['nombre', 'activo'])
  const fila = await una<FilaSucursal>(db, 'SELECT id, nombre, activo FROM sucursales WHERE id = ?', c.req.param('id'))
  if (!fila) throw noEncontrado('No se encontró esa sucursal.')
  const antes = aSucursal(fila)
  const despues: Sucursal = { ...antes }
  if (b.nombre !== undefined) despues.nombre = texto(b.nombre, 'el nombre de la sucursal', { max: 80 })
  if (b.activo !== undefined) despues.activo = booleano(b.activo, 'activo')
  // Dar de baja o volver a activar una sucursal es como borrarla o crearla: solo el usuario Dev.
  if (despues.activo !== antes.activo && !esDev(c.get('usuario'))) {
    throw prohibido('Esto lo hace solo el usuario Dev.')
  }
  if (despues.nombre !== antes.nombre) await sucursalSinRepetir(db, despues.nombre, antes.id)
  await db.batch([
    sentencia(db, 'UPDATE sucursales SET nombre = ?, activo = ? WHERE id = ?', despues.nombre, despues.activo, antes.id),
    sentenciaAuditoria(db, {
      tabla: 'sucursales', registroId: antes.id, accion: accionDe(antes.activo, despues.activo), usuarioId: c.get('usuario').id, antes, despues,
    }),
  ])
  return c.json<Sucursal>(despues)
})

// Borrar una sucursal: solo el usuario Dev. Si ya se le envió algo queda guardada (dada de baja) para el
// historial; si no, se borra del todo.
rutasCatalogos.delete('/sucursales/:id', soloAdmin, soloDev, async (c) => {
  const db = c.env.DB
  const fila = await una<FilaSucursal>(db, 'SELECT id, nombre, activo FROM sucursales WHERE id = ?', c.req.param('id'))
  if (!fila) throw noEncontrado('No se encontró esa sucursal.')
  const usada = await una<{ n: number }>(db, 'SELECT COUNT(*) AS n FROM movimientos WHERE sucursal_id = ?', fila.id)
  await db.batch([
    usada?.n
      ? sentencia(db, 'UPDATE sucursales SET activo = 0 WHERE id = ?', fila.id)
      : sentencia(db, 'DELETE FROM sucursales WHERE id = ?', fila.id),
    sentenciaAuditoria(db, { tabla: 'sucursales', registroId: fila.id, accion: 'borrar', usuarioId: c.get('usuario').id, antes: aSucursal(fila) }),
  ])
  return c.json({ ok: true })
})

// ---------- Depósitos (Mati, 2026-11-21) ----------
// Tipos: venta directa (Venta frente, Venta comedor: fijos), depósito frío (Materia prima fijo; los demás los crea y
// los borra solo el usuario Dev) y sucursal (más arriba: sin stock). El administrador les cambia el nombre,
// vincula una máquina a un frío y elige qué categorías admite cada depósito de venta. Todos los ven.

interface FilaDeposito { id: string; nombre: string; descripcion: string; sistema: number; activo: number; tipo: TipoDeposito }
const COLUMNAS_DEPOSITO = 'id, nombre, descripcion, sistema, activo, tipo'

async function depositoSinRepetir(db: BaseD1, nombre: string, propio: string | null) {
  sinRepetir(await todas<FilaDeposito>(db, `SELECT ${COLUMNAS_DEPOSITO} FROM depositos WHERE borrado_en IS NULL`), nombre, propio, 'un depósito')
}

async function depositoVigente(db: BaseD1, id: string): Promise<Deposito> {
  const d = (await leerDepositos(db)).find((x) => x.id === id)
  if (!d) throw noEncontrado('No se encontró ese depósito.')
  return d
}

/** Máquina para vincular a un depósito frío: `null` la desvincula. */
/** La máquina de un depósito frío: activa y heladera, freezer o cámara (M13). `actual` (la que ya tenía) se acepta igual. */
async function leerMaquinaDeposito(db: BaseD1, v: unknown, actual: string | null = null): Promise<string | null> {
  if (v === null || v === '') return null
  const id = texto(v, 'la máquina', { max: 100 })
  const m = await una<{ id: string; activo: number; nombre: string; tipo: TipoMaquina }>(db, 'SELECT id, activo, nombre, tipo FROM maquinas WHERE id = ?', id)
  if (!m) throw invalido('Esa máquina no existe. Recargá la página y probá de nuevo.')
  if (m.id === actual) return m.id
  if (!m.activo) throw invalido(`La máquina ${m.nombre} está desactivada. Elegí otra.`)
  if (!TIPOS_MAQUINA_DEPOSITO_FRIO.includes(m.tipo)) {
    throw invalido(`${m.nombre} no guarda mercadería en frío. Elegí una heladera, un freezer o una cámara.`)
  }
  return m.id
}

async function leerCategoriasDeposito(db: BaseD1, v: unknown): Promise<string[]> {
  if (!Array.isArray(v) || v.some((x) => typeof x !== 'string')) throw invalido('Las categorías no son válidas.')
  const ids = [...new Set(v as string[])]
  if (ids.length > 200) throw invalido('Las categorías no son válidas.')
  const existen = await todasPorTrozos<{ id: string }>(db, ids, (m) => `SELECT id FROM categorias WHERE id IN (${m})`)
  if (existen.length !== ids.length) throw invalido('Alguna categoría ya no existe. Recargá la página y probá de nuevo.')
  return ids
}

// Traducir los conflictos de escritura también cuando hay ediciones simultáneas.
async function guardarDeposito(db: BaseD1, operaciones: SentenciaD1[]) {
  try {
    await db.batch(operaciones)
  } catch (e) {
    if (e instanceof Error && e.message.includes('DEPOSITO_EN_USO')) {
      throw conflicto('deposito_en_uso', 'Hay productos con este depósito predeterminado. Cambialo en Productos antes de borrarlo.')
    }
    if (e instanceof Error && e.message.includes('UNIQUE constraint failed: depositos.codigo')) {
      throw conflicto('codigo_deposito_repetido', 'Otro depósito ya usa ese código. Elegí otro o dejalo vacío.')
    }
    throw e
  }
}

rutasCatalogos.get('/depositos', async (c) => c.json<Deposito[]>(await leerDepositos(c.env.DB)))

// Depósitos fríos nuevos (ej.: «Cámara 2»): solo el usuario Dev. Los de venta directa son dos y fijos.
rutasCatalogos.post('/depositos', soloAdmin, soloDev, async (c) => {
  const b = await cuerpo(c)
  const db = c.env.DB
  const nombre = texto(b.nombre, 'el nombre del depósito', { max: 60 })
  const descripcion = textoOpcional(b.descripcion, 'La descripción', 200) ?? ''
  const maquinaId = b.maquinaId === undefined ? null : await leerMaquinaDeposito(db, b.maquinaId)
  const codigo = textoOpcional(b.codigo, 'El código', 30)
  await depositoSinRepetir(db, nombre, null)
  const id = nuevoId()
  await guardarDeposito(db, [
    sentencia(db,
      `INSERT INTO depositos (id, nombre, codigo, descripcion, sistema, activo, orden, tipo, maquina_id)
       VALUES (?, ?, ?, ?, 0, 1, (SELECT COALESCE(MAX(orden), 0) + 1 FROM depositos WHERE tipo = 'almacen' AND id <> 'materia_prima'), 'almacen', ?)`,
      id, nombre, codigo, descripcion, maquinaId),
    sentenciaAuditoria(db, {
      tabla: 'depositos', registroId: id, accion: 'crear', usuarioId: c.get('usuario').id,
      despues: { id, nombre, codigo, descripcion, tipo: 'almacen', maquinaId },
    }),
  ])
  return c.json<Deposito>(await depositoVigente(db, id))
})

// El administrador les cambia el nombre o la descripción a todos, vincula una máquina a los fríos y elige las
// categorías de los de venta directa.
rutasCatalogos.patch('/depositos/:id', soloAdmin, async (c) => {
  const b = await cuerpo(c)
  const db = c.env.DB
  algoParaCambiar(b, ['nombre', 'codigo', 'descripcion', 'maquinaId', 'categorias'])
  const antes = await depositoVigente(db, c.req.param('id'))
  const codigo = b.codigo === undefined ? antes.codigo : textoOpcional(b.codigo, 'El código', 30)
  let nombre = antes.nombre
  let descripcion = antes.descripcion
  let maquinaId = antes.maquina?.id ?? null
  let categorias = antes.categorias
  if (b.nombre !== undefined) nombre = texto(b.nombre, 'el nombre del depósito', { max: 60 })
  if (b.descripcion !== undefined) descripcion = textoOpcional(b.descripcion, 'La descripción', 200) ?? ''
  if (b.maquinaId !== undefined) {
    if (antes.tipo !== 'almacen') throw invalido('Solo a un depósito frío se le vincula una máquina.')
    maquinaId = await leerMaquinaDeposito(db, b.maquinaId, antes.maquina?.id ?? null)
  }
  if (b.categorias !== undefined) {
    if (antes.tipo !== 'venta') throw invalido('Las categorías se eligen solo en los depósitos de venta directa.')
    categorias = await leerCategoriasDeposito(db, b.categorias)
  }
  if (nombre !== antes.nombre) await depositoSinRepetir(db, nombre, antes.id)
  const resumen = (d: { nombre: string; codigo: string | null; descripcion: string; maquinaId: string | null; categorias: string[] }) => d
  await guardarDeposito(db, [
    sentencia(db, 'UPDATE depositos SET nombre = ?, codigo = ?, descripcion = ?, maquina_id = ? WHERE id = ?', nombre, codigo, descripcion, maquinaId, antes.id),
    ...(b.categorias === undefined ? [] : [
      sentencia(db, 'DELETE FROM deposito_categorias WHERE deposito_id = ?', antes.id),
      ...categorias.map((cat) => sentencia(db, 'INSERT INTO deposito_categorias (deposito_id, categoria_id) VALUES (?, ?)', antes.id, cat)),
    ]),
    sentenciaAuditoria(db, {
      tabla: 'depositos', registroId: antes.id, accion: 'editar', usuarioId: c.get('usuario').id,
      antes: resumen({ nombre: antes.nombre, codigo: antes.codigo, descripcion: antes.descripcion, maquinaId: antes.maquina?.id ?? null, categorias: antes.categorias }),
      despues: resumen({ nombre, codigo, descripcion, maquinaId, categorias }),
    }),
  ])
  return c.json<Deposito>(await depositoVigente(db, antes.id))
})

// Borrar un depósito frío: solo el usuario Dev, vacío y quedando al menos otro frío (además de Materia prima).
// Si tuvo movimientos queda guardado (oculto) para el historial; si no, se borra del todo.
rutasCatalogos.delete('/depositos/:id', soloAdmin, soloDev, async (c) => {
  const db = c.env.DB
  const f = await depositoVigente(db, c.req.param('id'))
  if (f.sistema || f.tipo !== 'almacen') {
    throw conflicto('deposito_del_sistema', `«${f.nombre}» es un depósito fijo: se le puede cambiar el nombre, pero no se borra.`)
  }
  const otros = await una<{ n: number }>(
    db, "SELECT COUNT(*) AS n FROM depositos WHERE tipo = 'almacen' AND sistema = 0 AND borrado_en IS NULL AND id <> ?", f.id,
  )
  if (!otros?.n) throw conflicto('ultimo_almacen', `«${f.nombre}» es el único depósito frío para guardar producción: creá otro antes de borrarlo.`)
  const conStock = await una<{ n: number }>(
    db, 'SELECT COUNT(*) AS n FROM (SELECT producto_id FROM movimientos WHERE deposito_id = ? GROUP BY producto_id, lote HAVING SUM(cantidad) <> 0)', f.id,
  )
  if (conStock?.n) {
    throw conflicto('deposito_con_stock', `«${f.nombre}» todavía tiene stock. Pasalo a otro depósito con «Transferir» antes de borrarlo.`)
  }
  const usado = await una<{ n: number }>(
    db, 'SELECT (SELECT COUNT(*) FROM movimientos WHERE deposito_id = ?) + (SELECT COUNT(*) FROM produccion_items WHERE deposito_id = ?) AS n', f.id, f.id,
  )
  await guardarDeposito(db, [
      usado?.n
      ? sentencia(db, 'UPDATE depositos SET activo = 0, borrado_en = ? WHERE id = ?', new Date().toISOString(), f.id)
      : sentencia(db, 'DELETE FROM depositos WHERE id = ?', f.id),
    sentenciaAuditoria(db, {
      tabla: 'depositos', registroId: f.id, accion: 'borrar', usuarioId: c.get('usuario').id,
      antes: { id: f.id, nombre: f.nombre, codigo: f.codigo, descripcion: f.descripcion, tipo: f.tipo, maquinaId: f.maquina?.id ?? null },
    }),
  ])
  return c.json({ ok: true })
})

// ---------- Categorías de productos (M10) ----------
// Agrupan productos para las compras: el administrador elige qué sectores pueden comprar cada categoría.

interface FilaCategoria { id: string; nombre: string; activo: number; sistema: number; imagen_clave: string | null }

async function leerCategorias(db: BaseD1, todos: boolean): Promise<Categoria[]> {
  const filas = await todas<FilaCategoria>(
    db, `SELECT id, nombre, activo, sistema, imagen_clave FROM categorias ${todos ? '' : 'WHERE activo = 1'} ORDER BY orden, nombre`,
  )
  const sectores = await todas<{ categoria_id: string; sector: SectorId }>(
    db, 'SELECT x.categoria_id, x.sector FROM categorias_sectores x JOIN sectores s ON s.id = x.sector ORDER BY s.orden',
  )
  return filas.map((f) => ({
    id: f.id, nombre: f.nombre, activo: !!f.activo, sistema: !!f.sistema, imagen: f.imagen_clave,
    sectores: sectores.filter((x) => x.categoria_id === f.id).map((x) => x.sector),
  }))
}

/** Lista de sectores habilitados para comprar (puede quedar vacía: solo compran administrador y supervisor). */
function sectoresCategoria(v: unknown): SectorId[] {
  if (v === undefined || v === null) return []
  if (!Array.isArray(v)) throw invalido('Los sectores deben ser una lista.')
  if (!v.every(esSector)) throw invalido('Sector desconocido.')
  return SECTOR_IDS.filter((s) => v.includes(s))
}

const sentenciasCategoriaSectores = (db: BaseD1, id: string, sectores: SectorId[]): SentenciaD1[] => [
  sentencia(db, 'DELETE FROM categorias_sectores WHERE categoria_id = ?', id),
  ...sectores.map((s) => sentencia(db, 'INSERT INTO categorias_sectores (categoria_id, sector) VALUES (?, ?)', id, s)),
]

async function categoriaSinRepetir(db: BaseD1, nombre: string, propio: string | null) {
  sinRepetir(await todas<Pick<FilaCategoria, 'id' | 'nombre' | 'activo'>>(db, 'SELECT id, nombre, activo FROM categorias'), nombre, propio, 'una categoría')
}

rutasCatalogos.get('/categorias', async (c) => {
  return c.json<Categoria[]>(await leerCategorias(c.env.DB, verTodos(c)))
})

rutasCatalogos.post('/categorias', soloAdmin, async (c) => {
  const b = await cuerpo(c)
  const db = c.env.DB
  const nombre = texto(b.nombre, 'el nombre de la categoría', { max: 60 })
  await categoriaSinRepetir(db, nombre, null)
  const sectores = b.sectores === undefined ? [...SECTOR_IDS] : sectoresCategoria(b.sectores)
  const nueva: Categoria = { id: nuevoId(), nombre, activo: true, sectores, sistema: false, imagen: null }
  await db.batch([
    sentencia(db, 'INSERT INTO categorias (id, nombre, activo, orden) VALUES (?, ?, 1, (SELECT COALESCE(MAX(orden), -1) + 1 FROM categorias WHERE sistema = 0))', nueva.id, nombre),
    ...sentenciasCategoriaSectores(db, nueva.id, sectores),
    // Una categoría nueva entra en Venta frente; el administrador la saca o la suma a Venta comedor en Depósitos.
    sentencia(db, "INSERT INTO deposito_categorias (deposito_id, categoria_id) SELECT id, ? FROM depositos WHERE id = 'venta'", nueva.id),
    sentenciaAuditoria(db, { tabla: 'categorias', registroId: nueva.id, accion: 'crear', usuarioId: c.get('usuario').id, despues: nueva }),
  ])
  return c.json<Categoria>(nueva)
})

rutasCatalogos.patch('/categorias/:id', soloAdmin, async (c) => {
  const b = await cuerpo(c)
  const db = c.env.DB
  algoParaCambiar(b, ['nombre', 'activo', 'sectores'])
  const antes = (await leerCategorias(db, true)).find((x) => x.id === c.req.param('id'))
  if (!antes) throw noEncontrado('No se encontró esa categoría.')
  const despues: Categoria = { ...antes }
  if (b.nombre !== undefined) despues.nombre = texto(b.nombre, 'el nombre de la categoría', { max: 60 })
  if (b.activo !== undefined) despues.activo = booleano(b.activo, 'activo')
  if (antes.sistema && !despues.activo) {
    throw conflicto('categoria_del_sistema', `«${antes.nombre}» es la categoría de los productos que no entran en ninguna otra: no se desactiva.`)
  }
  if (b.sectores !== undefined) despues.sectores = sectoresCategoria(b.sectores)
  if (despues.nombre !== antes.nombre) await categoriaSinRepetir(db, despues.nombre, antes.id)
  await db.batch([
    sentencia(db, 'UPDATE categorias SET nombre = ?, activo = ? WHERE id = ?', despues.nombre, despues.activo, antes.id),
    ...(b.sectores !== undefined ? sentenciasCategoriaSectores(db, antes.id, despues.sectores) : []),
    sentenciaAuditoria(db, {
      tabla: 'categorias', registroId: antes.id, accion: accionDe(antes.activo, despues.activo), usuarioId: c.get('usuario').id, antes, despues,
    }),
  ])
  return c.json<Categoria>(despues)
})

async function portadaCategoria(db: BaseD1, id: string) {
  const fila = await una<Pick<FilaCategoria, 'id' | 'imagen_clave'>>(db, 'SELECT id, imagen_clave FROM categorias WHERE id = ?', id)
  if (!fila) throw noEncontrado('No se encontró esa categoría.')
  return fila
}

rutasCatalogos.put('/categorias/:id/imagen', soloAdmin, async (c) => {
  const antes = await portadaCategoria(c.env.DB, c.req.param('id'))
  return c.json({ imagen: await cambiarImagen(c, 'categorias', antes, 'poner') })
})

rutasCatalogos.delete('/categorias/:id/imagen', soloAdmin, async (c) => {
  const antes = await portadaCategoria(c.env.DB, c.req.param('id'))
  return c.json({ imagen: await cambiarImagen(c, 'categorias', antes, 'quitar') })
})

rutasCatalogos.get('/categorias/:id/imagen', async (c) => {
  const fila = await portadaCategoria(c.env.DB, c.req.param('id'))
  return verImagen(c, fila.imagen_clave, 'Esta categoría no tiene portada.')
})
