// Lecturas compartidas por URL e invalidadas después de una operación exitosa.
import { useCallback, useEffect, useRef, useState } from 'react'
import { alCambiarContexto, api, conConsulta, ErrorDeApi } from './api'

type Consulta = Record<string, string | number | boolean | null | undefined>

// Prefijos de lecturas afectadas. Los cambios transversales (cuentas, permisos y
// configuración) siguen usando invalidar() sin filtro. No se cachean saldos ni ventas.
const cambios = {
  venta: ['/ventas', '/caja', '/cajas', '/mesas', '/stock', '/alertas', '/ie', '/reportes'],
  caja: ['/caja', '/cajas', '/mesas', '/ventas', '/alertas', '/ie', '/reportes'],
  factura: ['/ventas', '/envios', '/factura', '/mesas'],
  inventario: ['/stock', '/producciones', '/lotes-mp', '/lotes-chipa', '/movimientos', '/envios', '/alertas', '/ventas/productos', '/reportes'],
  compra: ['/compras', '/proveedores', '/stock', '/lotes-mp', '/movimientos', '/ie', '/caja', '/alertas', '/reportes'],
  finanzas: ['/ie', '/gastos-fijos', '/caja', '/alertas', '/reportes'],
  resumen: ['/reportes', '/limpiezas', '/alertas'],
  limpieza: ['/limpiezas', '/limpieza', '/alertas', '/reportes'],
  maquinas: ['/maquinas', '/lecturas', '/incidencias', '/alertas', '/reportes'],
  lectura: [],
}
type Cambio = keyof typeof cambios
const oyentes = new Set<(afecta: (clave: string) => boolean) => void>()
const lecturas = new Map<string, Promise<unknown>>()
alCambiarContexto(() => lecturas.clear())

export function invalidar(cambio?: Cambio) {
  if (cambio === 'lectura') return
  const afecta = (clave: string) => {
    const ruta = clave.split('?')[0]
    return !cambio || cambios[cambio].some((p) => ruta === p || ruta.startsWith(p + '/'))
  }
  for (const clave of lecturas.keys()) if (afecta(clave)) lecturas.delete(clave)
  for (const avisar of oyentes) avisar(afecta)
}

/** Comparte GET en curso. Solo los catálogos comunes sobreviven al montaje escalonado del menú y la pantalla. */
export function consultar<T>(clave: string): Promise<T> {
  const anterior = lecturas.get(clave)
  if (anterior) return anterior as Promise<T>
  const pedido = api<T>(clave)
  lecturas.set(clave, pedido)
  const olvidar = () => {
    if (lecturas.get(clave) === pedido) lecturas.delete(clave)
  }
  const catalogo = ['/sectores', '/puntos-venta', '/categorias', '/depositos'].includes(clave)
  pedido.then(() => { if (catalogo) setTimeout(olvidar, 2000); else olvidar() }, olvidar)
  return pedido
}

export interface EstadoConsulta<T> {
  datos: T | undefined
  actualizadoEn: string | undefined
  error: string | null
  cargando: boolean
  recargar: () => void
}

/** GET a la API. Con `ruta` null no pide nada (por ejemplo, mientras falta elegir un filtro). */
export function useConsulta<T>(ruta: string | null, consulta?: Consulta): EstadoConsulta<T> {
  const clave = ruta === null ? null : conConsulta(ruta, consulta)
  const [estado, setEstado] = useState<{ clave: string | null; datos?: T; actualizadoEn?: string; error: string | null }>({ clave: null, error: null })
  const [v, setV] = useState(0)
  const recargar = useCallback(() => {
    if (clave !== null) lecturas.delete(clave)
    setV((x) => x + 1)
  }, [clave])

  useEffect(() => {
    if (clave === null) return
    let vigente = true
    const avisar = (afecta: (ruta: string) => boolean) => {
      if (afecta(clave)) { vigente = false; setV((x) => x + 1) }
    }
    oyentes.add(avisar)
    consultar<T>(clave)
      .then((datos) => vigente && setEstado({ clave, datos, actualizadoEn: new Date().toISOString(), error: null }))
      .catch((e: unknown) => vigente && setEstado((s) => ({ ...(s.clave === clave ? s : { clave }), error: mensajeDe(e) })))
    return () => { vigente = false; oyentes.delete(avisar) }
  }, [clave, v])
  const vigente = estado.clave === clave
  return {
    datos: vigente ? estado.datos : undefined,
    actualizadoEn: vigente ? estado.actualizadoEn : undefined,
    error: vigente ? estado.error : null,
    cargando: clave !== null && (!vigente || (estado.datos === undefined && estado.error === null)),
    recargar,
  }
}

export function mensajeDe(e: unknown): string {
  if (e instanceof ErrorDeApi) return e.message
  return 'Ocurrió un error inesperado. Probá de nuevo.'
}

/**
 * Acción que cambia datos (POST/PATCH). Mientras corre, `enviando` evita doble envío;
 * si sale bien recarga las consultas afectadas; si falla deja el mensaje en `error`.
 */
export function useAccion<A extends unknown[], R>(f: (...args: A) => Promise<R>, cambio?: Cambio) {
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const ref = useRef(f)
  ref.current = f
  const ejecutar = useCallback(async (...args: A): Promise<R | undefined> => {
    setEnviando(true)
    setError(null)
    try {
      const r = await ref.current(...args)
      invalidar(cambio)
      return r
    } catch (e) {
      setError(mensajeDe(e))
      return undefined
    } finally {
      setEnviando(false)
    }
  }, [cambio])
  const limpiarError = useCallback(() => setError(null), [])
  return { ejecutar, enviando, error, limpiarError }
}

/** Lo que necesita `programarRefresco` del documento: si la pestaña está a la vista y avisar cuando cambia. */
export interface DocumentoVisible {
  visibilityState: string
  addEventListener: (tipo: 'visibilitychange', f: () => void) => void
  removeEventListener: (tipo: 'visibilitychange', f: () => void) => void
}

/**
 * Vuelve a pedir los datos cada `ms` mientras la pestaña está a la vista, y enseguida al volver a ella (ronda 3: las mesas
 * que mira el administrador, que carga otro usuario). Con la pestaña oculta no pide nada. Devuelve cómo pararlo.
 */
export function programarRefresco(recargar: () => void, ms: number, doc: DocumentoVisible): () => void {
  const siVisible = () => {
    if (doc.visibilityState === 'visible') recargar()
  }
  const t = setInterval(siVisible, ms)
  doc.addEventListener('visibilitychange', siVisible)
  return () => {
    clearInterval(t)
    doc.removeEventListener('visibilitychange', siVisible)
  }
}

/** `programarRefresco` en una pantalla, mientras `activo`. Las consultas recargadas no muestran «Cargando…»: cambian solas. */
export function useRefresco(recargar: () => void, ms: number, activo = true) {
  const ultimo = useRef(recargar)
  useEffect(() => {
    ultimo.current = recargar
  })
  useEffect(() => {
    if (!activo) return
    return programarRefresco(() => ultimo.current(), ms, document)
  }, [ms, activo])
}
