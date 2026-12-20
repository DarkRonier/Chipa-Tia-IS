// Sesión del usuario en el navegador (A01). El token queda en localStorage; al recargar se valida con /auth/yo.
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { puede, type Permiso } from '../shared/permisos'
import type { RespuestaLogin, Usuario } from '../shared/tipos'
import { cuandoSePierdaLaSesion, fijarToken, get, hayToken, post } from './api'
import { invalidar } from './consultas'
import { aplicarTema, guardarTema } from './tema'

/** Pone el aspecto guardado en la cuenta y lo deja en este navegador para la próxima carga (Mati, 2026-12-20). */
function conSuTema(u: Usuario): Usuario {
  aplicarTema(u.tema)
  guardarTema(u.tema)
  return u
}

interface Sesion {
  usuario: Usuario | null
  /** true mientras se valida el token guardado al abrir la app. */
  cargando: boolean
  /** Por qué se volvió a la entrada sin que el usuario saliera (sesión vencida): lo muestra la pantalla de entrada. */
  motivoSalida: string | null
  /** Entra y devuelve el usuario (la pantalla de entrada decide adónde ir). */
  entrar(usuario: string, clave: string): Promise<Usuario>
  salir(): Promise<void>
  cambiarClave(actual: string, nueva: string): Promise<void>
}

export const MENSAJE_SESION_VENCIDA = 'Tu sesión venció. Volvé a entrar.'

const Contexto = createContext<Sesion | null>(null)

export function ProveedorSesion({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null)
  const [cargando, setCargando] = useState(hayToken())
  const [motivoSalida, setMotivoSalida] = useState<string | null>(null)

  useEffect(() => {
    // La API respondió 401: sesión vencida, cerrada en otro lado, clave cambiada o usuario desactivado (evaluación ronda 4).
    cuandoSePierdaLaSesion(() => {
      fijarToken(null)
      setUsuario(null)
      setMotivoSalida(MENSAJE_SESION_VENCIDA)
    })
    if (hayToken()) {
      get<Usuario>('/auth/yo')
        .then((u) => setUsuario(conSuTema(u)))
        .catch(() => setUsuario(null))
        .finally(() => setCargando(false))
    }
    return () => cuandoSePierdaLaSesion(null)
  }, [])

  const entrar = useCallback(async (u: string, clave: string) => {
    const r = await post<RespuestaLogin>('/auth/login', { usuario: u, clave })
    fijarToken(r.token)
    setMotivoSalida(null)
    setUsuario(conSuTema(r.usuario))
    return r.usuario
  }, [])

  const salir = useCallback(async () => {
    await post('/auth/logout').catch(() => undefined)
    fijarToken(null)
    setMotivoSalida(null)
    setUsuario(null)
  }, [])

  const cambiarClave = useCallback(async (actual: string, nueva: string) => {
    const r = await post<{ token: string }>('/auth/clave', { actual, nueva })
    fijarToken(r.token)
    setUsuario(await get<Usuario>('/auth/yo'))
    invalidar()
  }, [])

  return (
    <Contexto.Provider value={{ usuario, cargando, motivoSalida, entrar, salir, cambiarClave }}>{children}</Contexto.Provider>
  )
}

export function useSesion(): Sesion {
  const s = useContext(Contexto)
  if (!s) throw new Error('useSesion fuera de ProveedorSesion')
  return s
}

/** El usuario con sesión iniciada (solo dentro de las pantallas protegidas). */
export function useUsuario(): Usuario {
  const u = useSesion().usuario
  if (!u) throw new Error('useUsuario sin sesión')
  return u
}

/** Si el usuario es Dev (lo que antes era el modo super-administrador: crear mesas, máquinas, depósitos fríos…). */
export function useEsDev(): boolean {
  return useUsuario().rol === 'dev'
}

/** `puede('stock.ver')`: si el usuario con sesión tiene ese permiso (src/shared/permisos.ts). */
export function usePuede(): (p: Permiso) => boolean {
  const u = useUsuario()
  return (p) => puede(u, p)
}
