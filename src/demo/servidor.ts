// Backend de la demo de GitHub Pages: la misma API de Hono corre dentro del navegador sobre
// SQLite (sql.js). Los datos quedan guardados en este navegador (IndexedDB) y no viajan a ningún servidor.
import initSqlJs from 'sql.js'
import wasmUrl from 'sql.js/dist/sql-wasm-browser.wasm?url'
import { crearApp } from '../server/app'
import type { Env } from '../server/entorno'
import { crearBaseDemo } from './base'
import type { D1SqlJs } from './d1-sqljs'
import { cargarHistorialDemo, completarMesasDemo } from './historial'

import { crearBaseCatalogo, validarArchivo } from './catalogo'

const privado = import.meta.env.PROD && import.meta.env.VITE_MODO === 'demo'
const BASE_IDB = 'chipa-tia-demo' + (privado ? '-catalogo-v1' : '')
const ALMACEN = 'base'
const CLAVE = 'sqlite'
const CLAVE_VERSION = 'version-ejemplo'

/**
 * Versión de los datos de ejemplo (src/demo/historial.ts). Subila cuando cambien: los navegadores que guardaron
 * una base de una versión anterior la descartan y arman la nueva sola, sin que nadie tenga que borrar nada.
 */
export const VERSION_EJEMPLO = 7

function abrirIdb(): Promise<IDBDatabase> {
  return new Promise((ok, mal) => {
    const pedido = indexedDB.open(BASE_IDB, 1)
    pedido.onupgradeneeded = () => pedido.result.createObjectStore(ALMACEN)
    pedido.onsuccess = () => ok(pedido.result)
    pedido.onerror = () => mal(pedido.error)
  })
}

async function leer(clave: string): Promise<unknown> {
  try {
    const idb = await abrirIdb()
    return await new Promise((ok) => {
      const p = idb.transaction(ALMACEN).objectStore(ALMACEN).get(clave)
      p.onsuccess = () => ok(p.result)
      p.onerror = () => ok(undefined)
    })
  } catch {
    return undefined
  }
}

/** La base guardada en este navegador, solo si se armó con los datos de ejemplo actuales. */
async function leerGuardada(): Promise<Uint8Array | undefined> {
  if (!privado && (await leer(CLAVE_VERSION)) !== VERSION_EJEMPLO) return undefined
  const base = await leer(CLAVE)
  return base instanceof Uint8Array ? base : undefined
}

export async function prepararCatalogo(archivo?: Blob): Promise<boolean> {
  if (!privado) return false
  if (!archivo) return !!(await leerGuardada())
  const filas = await validarArchivo(archivo)
  const sql = await initSqlJs({ locateFile: () => wasmUrl })
  const base = await crearBaseCatalogo(sql, filas)
  const bytes = base.exportar()
  base.db.close()
  const idb = await abrirIdb()
  // add, no put: dos pestañas no pueden sobrescribir la primera instalación.
  await new Promise<void>((ok, mal) => {
    const tx = idb.transaction(ALMACEN, 'readwrite')
    tx.oncomplete = () => ok()
    tx.onabort = () => mal(tx.error)
    tx.objectStore(ALMACEN).add(bytes, CLAVE)
  })
  return !!(await leerGuardada())
}

async function escribir(valor: Uint8Array | null) {
  try {
    const idb = await abrirIdb()
    await new Promise<void>((ok) => {
      const tx = idb.transaction(ALMACEN, 'readwrite')
      if (valor) {
        tx.objectStore(ALMACEN).put(valor, CLAVE)
        tx.objectStore(ALMACEN).put(VERSION_EJEMPLO, CLAVE_VERSION)
      } else {
        tx.objectStore(ALMACEN).delete(CLAVE)
        tx.objectStore(ALMACEN).delete(CLAVE_VERSION)
      }
      tx.oncomplete = () => ok()
      tx.onerror = () => ok()
    })
  } catch {
    // Sin IndexedDB (modo privado): la demo funciona igual, pero se pierde al recargar.
  }
}

let listo: Promise<{ app: ReturnType<typeof crearApp>; env: Env; d1: D1SqlJs }> | null = null
let guardando: Promise<void> | null = null
let pendiente = false
let activa: D1SqlJs | null = null

/** Guarda la base después de cada escritura; si ya hay un guardado en curso, encola uno solo más. */
function guardar(d1: D1SqlJs) {
  if (guardando) {
    pendiente = true
    return
  }
  guardando = escribir(d1.exportar()).finally(() => {
    guardando = null
    if (pendiente && activa === d1) {
      pendiente = false
      guardar(d1)
    }
  })
}

async function iniciar() {
  const SQL = await initSqlJs({ locateFile: () => wasmUrl })
  const guardada = await leerGuardada()
  if (privado && !guardada) throw new Error('Falta activar el catálogo de DEV')
  let d1: D1SqlJs | null = null
  if (guardada) {
    try {
      d1 = await crearBaseDemo(SQL, guardada)
      // Una base guardada por una versión vieja de la demo puede no tener tablas nuevas.
      await d1.prepare('SELECT 1 FROM configuracion LIMIT 1').all()
    } catch (error) {
      if (privado) throw error
      d1 = null
    }
  }
  if (!d1) {
    d1 = await crearBaseDemo(SQL)
    await cargarHistorialDemo(d1)
    await escribir(d1.exportar())
  } else if (!privado && await completarMesasDemo(d1)) {
    await escribir(d1.exportar())
  }
  activa = d1
  d1.alEscribir = () => guardar(d1)
  return { app: crearApp(), env: { DB: d1, MODO_DEMO: '1' } satisfies Env, d1 }
}

/** Atiende un pedido a /api como lo haría el Worker de Cloudflare. */
export async function fetchDemo(pedido: Request): Promise<Response> {
  listo ??= iniciar()
  const { app, env } = await listo
  return app.fetch(pedido, env)
}

/** Borra todo lo cargado en este navegador y vuelve a los datos de ejemplo. */
export async function reiniciarDemo() {
  activa = null
  pendiente = false
  await guardando
  await escribir(null)
  listo = null
}
