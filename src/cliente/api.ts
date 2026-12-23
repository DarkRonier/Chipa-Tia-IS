// Cliente de la API. En Cloudflare habla con el Worker (/api en el mismo dominio); en la demo de
// GitHub Pages (VITE_MODO=demo) la misma API corre dentro del navegador, sin servidor.
import type { ErrorRespuesta } from '../shared/tipos'

export const esDemo = import.meta.env.VITE_MODO === 'demo'

const CLAVE_TOKEN = 'chipa-tia-token' + (esDemo && import.meta.env.PROD ? '-catalogo-v1' : '')

/** Error que devuelve la API, con el mensaje listo para mostrar. */
export class ErrorDeApi extends Error {
  constructor(
    public estado: number,
    public codigo: string,
    mensaje: string,
  ) {
    super(mensaje)
  }
}

function leerToken(): string | null {
  try {
    return localStorage.getItem(CLAVE_TOKEN)
  } catch {
    return null
  }
}

let token: string | null = leerToken()
let alPerderSesion: (() => void) | null = null

// Registro de los cachés del cliente, no de componentes. Nunca usar el token como clave de caché.
const cambiosContexto = new Set<() => void>()
export function alCambiarContexto(limpiar: () => void) {
  cambiosContexto.add(limpiar)
}

export function fijarToken(t: string | null) {
  if (token !== t) for (const limpiar of cambiosContexto) limpiar()
  token = t
  try {
    if (t) localStorage.setItem(CLAVE_TOKEN, t)
    else localStorage.removeItem(CLAVE_TOKEN)
  } catch {
    // sin almacenamiento: la sesión dura lo que la pestaña
  }
}

export const hayToken = () => token !== null

/**
 * Sector en el que trabaja el productor (el que eligió en el menú). Va en cada pedido (cabecera X-Sector): la API lo usa
 * como «su sector» mientras sea uno de los suyos. null para los demás roles.
 */
let sectorPedido: string | null = null
export function fijarSectorPedido(s: string | null) {
  if (sectorPedido !== s) for (const limpiar of cambiosContexto) limpiar()
  sectorPedido = s
}

/** La sesión avisa así cuando la API responde 401 (sesión vencida o usuario desactivado). */
export function cuandoSePierdaLaSesion(f: (() => void) | null) {
  alPerderSesion = f
}

type Consulta = Record<string, string | number | boolean | null | undefined>

/** "/movimientos" + { sector: 'cocina', desde: '' } → "/movimientos?sector=cocina" */
export function conConsulta(ruta: string, consulta?: Consulta): string {
  if (!consulta) return ruta
  const p = new URLSearchParams()
  for (const [k, v] of Object.entries(consulta)) {
    if (v === undefined || v === null || v === '' || v === false) continue
    p.set(k, v === true ? '1' : String(v))
  }
  const q = p.toString()
  return q ? `${ruta}${ruta.includes('?') ? '&' : '?'}${q}` : ruta
}

async function transportar(pedido: Request): Promise<Response> {
  if (esDemo) {
    const { fetchDemo } = await import('../demo/servidor')
    return fetchDemo(pedido)
  }
  return fetch(pedido)
}

export async function api<T>(ruta: string, opciones: { metodo?: string; cuerpo?: unknown; consulta?: Consulta; signal?: AbortSignal } = {}): Promise<T> {
  const { metodo = 'GET', cuerpo, consulta } = opciones
  const base = esDemo ? 'http://demo.local' : location.origin
  const headers: Record<string, string> = {}
  const sesion = token
  if (sesion) headers.Authorization = `Bearer ${sesion}`
  if (sectorPedido) headers['X-Sector'] = sectorPedido
  if (cuerpo !== undefined) headers['Content-Type'] = 'application/json'
  let r: Response
  try {
    r = await transportar(
      new Request(`${base}/api${conConsulta(ruta, consulta)}`, {
        method: metodo,
        signal: opciones.signal,
        headers,
        body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
      }),
    )
  } catch {
    throw new ErrorDeApi(0, 'sin_conexion', 'No hay conexión con el servidor. Revisá internet y probá de nuevo.')
  }
  const datos = (await r.json().catch(() => null)) as T | ErrorRespuesta | null
  if (!r.ok) {
    const e = (datos as ErrorRespuesta | null)?.error
    // Una respuesta demorada de la cuenta anterior no debe cerrar la sesión nueva.
    if (r.status === 401 && sesion === token && ruta !== '/auth/login') alPerderSesion?.()
    throw new ErrorDeApi(r.status, e?.codigo ?? 'error', e?.mensaje ?? `Error ${r.status}`)
  }
  return datos as T
}

export const get = <T>(ruta: string, consulta?: Consulta) => api<T>(ruta, { consulta })
export const post = <T>(ruta: string, cuerpo?: unknown) => api<T>(ruta, { metodo: 'POST', cuerpo: cuerpo ?? {} })
export const patch = <T>(ruta: string, cuerpo: unknown) => api<T>(ruta, { metodo: 'PATCH', cuerpo })
export const put = <T>(ruta: string, cuerpo: unknown) => api<T>(ruta, { metodo: 'PUT', cuerpo })
