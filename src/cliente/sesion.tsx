// Sesión del usuario en el navegador (A01). El token queda en localStorage; al recargar se valida con /auth/yo.
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { puede, type Permiso } from '../shared/permisos'
import type { RespuestaLogin, Usuario } from '../shared/tipos'
import { cuandoSePierdaLaSesion, fijarToken, get, hayToken, post } from './api'
import { invalidar } from './consultas'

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
  /** Modo super-administrador (Ajustes avanzados): se activa con la contraseña, por un rato, en esta sesión. */
  activarSuper(clave: string): Promise<void>
  salirSuper(): Promise<void>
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
        .then(setUsuario)
        .catch(() => setUsuario(null))
        .finally(() => setCargando(false))
    }
    return () => cuandoSePierdaLaSesion(null)
  }, [])

  const entrar = useCallback(async (u: string, clave: string) => {
    const r = await post<RespuestaLogin>('/auth/login', { usuario: u, clave })
    fijarToken(r.token)
    setMotivoSalida(null)
    setUsuario(r.usuario)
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

  const activarSuper = useCallback(async (clave: string) => {
    const r = await post<{ superHasta: string }>('/auth/super', { clave })
    setUsuario((u) => (u ? { ...u, superHasta: r.superHasta } : u))
  }, [])

  const salirSuper = useCallback(async () => {
    await post('/auth/super/salir')
    setUsuario((u) => (u ? { ...u, superHasta: null } : u))
  }, [])

  return (
    <Contexto.Provider value={{ usuario, cargando, motivoSalida, entrar, salir, cambiarClave, activarSuper, salirSuper }}>{children}</Contexto.Provider>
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

/** Si el modo super-administrador está activo ahora (vence solo a los 30 minutos). */
export function useEsSuper(): boolean {
  const u = useUsuario()
  return u.rol === 'admin' && !!u.superHasta && u.superHasta > new Date().toISOString()
}

/** `puede('stock.ver')`: si el usuario con sesión tiene ese permiso (src/shared/permisos.ts). */
export function usePuede(): (p: Permiso) => boolean {
  const u = useUsuario()
  return (p) => puede(u.rol, p)
}
