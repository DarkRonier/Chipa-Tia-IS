// Puntos de venta (Mati, 2026-12-18): las cajas del local. Hay varios de cada tipo (hoy Frente, Comedor 1 y Comedor 2) y
// se pueden agregar más. Cada punto tiene su propia caja (apertura, arqueos y cierre: como mucho una abierta por punto).
// El tipo decide qué hace: el comedor también tiene mesas y pesaje. El precio, el depósito del que descuenta y el
// talonario van por tipo (todos los comedores cobran lo mismo y descuentan de Venta comedor).
// - Los ve cualquiera con sesión (para elegir la caja, y en Usuarios al asignarle puntos a un vendedor).
// - Crear, renombrar y desactivar: solo el usuario Dev. No se borran: quedan en las cajas y ventas viejas. No se
//   desactiva uno con la caja abierta.
import { Hono } from 'hono'
import {
  NOMBRE_TIPO_PUNTO, TIPOS_PUNTO, ordenarPuntos,
  type PuntoCaja, type PuntoVenta, type TipoPunto,
} from '../../shared/tipos'
import { sentenciaAuditoria } from '../auditoria'
import { ahora, sentencia, todas } from '../db'
import type { BaseD1, Entorno, UsuarioSesion } from '../entorno'
import { conflicto, invalido, noEncontrado, prohibido } from '../errores'
import { soloDev } from '../sesion'
import { booleano, cuerpo, texto } from '../validar'

export const rutasPuntos = new Hono<Entorno>()

/** En SQL: si la columna `col` (id de un punto de venta) es de una caja del comedor. Igual que `tipoDePunto`. */
export const sqlEsComedor = (col: string) => `(${col} = 'comedor' OR ${col} LIKE 'comedor-%')`

interface FilaPunto { id: string; nombre: string; tipo: TipoPunto; activo: number; orden: number; abierta: number }

/** Todos los puntos de venta (también los desactivados), en su orden. */
export async function leerPuntos(db: BaseD1): Promise<PuntoVenta[]> {
  const filas = await todas<FilaPunto>(
    db,
    `SELECT p.id, p.nombre, p.tipo, p.activo, p.orden,
            EXISTS (SELECT 1 FROM cajas c WHERE c.punto = p.id AND c.cerrada_en IS NULL) AS abierta
       FROM puntos_venta p ORDER BY p.orden, p.nombre`,
  )
  return filas.map((f) => ({ id: f.id, nombre: f.nombre, tipo: f.tipo, activo: !!f.activo, orden: f.orden, cajaAbierta: !!f.abierta }))
}

export async function unPunto(db: BaseD1, id: string): Promise<PuntoVenta> {
  const p = (await leerPuntos(db)).find((x) => x.id === id)
  if (!p) throw noEncontrado('No se encontró ese punto de venta.')
  return p
}

/**
 * El punto de venta de quien pide, elegido con ?punto=<id>. El vendedor solo usa los suyos (si pide otro, 403; si no
 * dice, el primero de los suyos que esté activo). Los demás (el administrador, que no vende) miran cualquiera; si no
 * dicen, el primero activo (el Frente).
 */
export async function puntoDe(db: BaseD1, u: Pick<UsuarioSesion, 'rol' | 'puntos'>, pedido?: unknown): Promise<PuntoVenta> {
  const puntos = await leerPuntos(db)
  const permitidos = u.rol === 'vendedor' ? puntos.filter((p) => u.puntos.includes(p.id)) : puntos
  if (typeof pedido === 'string' && pedido !== '') {
    const p = puntos.find((x) => x.id === pedido)
    if (!p) throw invalido('Ese punto de venta no existe. Recargá la página.')
    if (!permitidos.includes(p)) throw prohibido(`Eso es de la caja ${p.nombre}.`)
    return p
  }
  const p = permitidos.find((x) => x.activo) ?? permitidos[0]
  if (!p) throw prohibido('Tu usuario no tiene ninguna caja asignada. Pedíselo al administrador.')
  return p
}

/** Si quien pide es un vendedor, solo toca lo de sus cajas. */
export function soloSuCaja(u: Pick<UsuarioSesion, 'rol' | 'puntos'>, punto: { id: PuntoCaja; nombre: string }) {
  if (u.rol === 'vendedor' && !u.puntos.includes(punto.id)) throw prohibido(`Eso es de la caja ${punto.nombre}.`)
}

/** Ids de puntos de venta válidos para un vendedor (existentes), en el orden de siempre. */
export async function validarPuntos(db: BaseD1, v: unknown): Promise<PuntoCaja[]> {
  const existentes = new Set((await leerPuntos(db)).map((p) => p.id))
  if (!Array.isArray(v) || v.some((p) => typeof p !== 'string' || !existentes.has(p))) throw invalido('Elegí las cajas en las que vende.')
  return ordenarPuntos([...new Set(v as string[])])
}

rutasPuntos.get('/puntos-venta', async (c) => c.json<PuntoVenta[]>(await leerPuntos(c.env.DB)))

const nombreRepetido = (e: unknown) => e instanceof Error && /UNIQUE/i.test(e.message) && /puntos_venta/i.test(e.message)
const leerNombre = (v: unknown) => texto(v, 'el nombre de la caja', { max: 40 }).replace(/\s+/g, ' ')

/** Nuevo punto de venta: `nombre` y `tipo` (frente o comedor). El id es el tipo y el número que sigue: «comedor-3». */
rutasPuntos.post('/puntos-venta', soloDev, async (c) => {
  const db = c.env.DB
  const b = await cuerpo(c)
  const nombre = leerNombre(b.nombre)
  if (!(TIPOS_PUNTO as unknown[]).includes(b.tipo)) throw invalido('Elegí el tipo: Frente o Comedor.')
  const tipo = b.tipo as TipoPunto
  const puntos = await leerPuntos(db)
  const usados = new Set(puntos.map((p) => p.id))
  let n = 2
  while (usados.has(`${tipo}-${n}`)) n++
  const id = usados.has(tipo) ? `${tipo}-${n}` : tipo
  const orden = Math.max(0, ...puntos.map((p) => p.orden)) + 1
  try {
    await db.batch([
      sentencia(db, 'INSERT INTO puntos_venta (id, nombre, tipo, activo, orden, creado_en) VALUES (?, ?, ?, 1, ?, ?)', id, nombre, tipo, orden, ahora().fecha),
      sentenciaAuditoria(db, { tabla: 'puntos_venta', registroId: id, accion: 'crear', usuarioId: c.get('usuario').id, despues: { nombre, tipo: NOMBRE_TIPO_PUNTO[tipo] } }),
    ])
  } catch (e) {
    if (nombreRepetido(e)) throw conflicto('nombre_repetido', `Ya hay una caja «${nombre}».`)
    throw e
  }
  return c.json<PuntoVenta>(await unPunto(db, id))
})

/** Renombrar (`nombre`) o activar/desactivar (`activo`). El tipo no cambia (las ventas viejas son de ese tipo). */
rutasPuntos.patch('/puntos-venta/:id', soloDev, async (c) => {
  const db = c.env.DB
  const b = await cuerpo(c)
  const antes = await unPunto(db, c.req.param('id'))
  const nombre = b.nombre === undefined ? antes.nombre : leerNombre(b.nombre)
  const activo = b.activo === undefined ? antes.activo : booleano(b.activo, 'activo')
  if (!activo && antes.cajaAbierta) throw conflicto('caja_abierta', `La caja ${antes.nombre} está abierta: cerrala antes de desactivarla.`)
  if (!activo && antes.activo) {
    const otros = (await leerPuntos(db)).filter((p) => p.activo && p.id !== antes.id)
    if (!otros.length) throw conflicto('ultimo_punto', 'Tiene que quedar al menos una caja activa.')
  }
  try {
    await db.batch([
      sentencia(db, 'UPDATE puntos_venta SET nombre = ?, activo = ? WHERE id = ?', nombre, activo ? 1 : 0, antes.id),
      sentenciaAuditoria(db, {
        tabla: 'puntos_venta', registroId: antes.id, accion: activo === antes.activo ? 'editar' : activo ? 'activar' : 'desactivar',
        usuarioId: c.get('usuario').id, antes: { nombre: antes.nombre, activo: antes.activo }, despues: { nombre, activo },
      }),
    ])
  } catch (e) {
    if (nombreRepetido(e)) throw conflicto('nombre_repetido', `Ya hay una caja «${nombre}».`)
    throw e
  }
  return c.json<PuntoVenta>(await unPunto(db, antes.id))
})

