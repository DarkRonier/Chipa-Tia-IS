import { useEffect, useRef, useState } from 'react'
import type { SectorId, Turno } from '../shared/tipos'

// Las cantidades de producción se conservan tal como se escribieron, incluso a medio cargar.
export interface FilaEntra { id: string; cantidad: string }
export interface FilaSale { clave: number; productoId: string; cantidad: string; destino: string }
export interface CargaProduccion {
  turno: Turno
  tabla: 'entra' | 'sale'
  entra: FilaEntra[]
  sale: FilaSale[]
}
export interface Linea { clave: number; productoId: string; lote: string | null; cantidad: number }
export interface CargaSalida { desde: string; hacia: string; lineas: Linea[] }

type Carga = CargaProduccion | CargaSalida
export function claveCarga(tipo: 'produccion' | 'envio' | 'salida', usuario: string, sector: SectorId) {
  return `chipa-tia-carga:${import.meta.env.PROD && import.meta.env.VITE_MODO === 'demo' ? 'catalogo-v1:' : ''}${import.meta.env.BASE_URL}:${tipo}:${usuario}:${sector}`
}

const objeto = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === 'object'
export function esProduccion(v: unknown): v is CargaProduccion {
  return objeto(v) && (v.turno === 'dia' || v.turno === 'noche') && (v.tabla === 'entra' || v.tabla === 'sale') &&
    Array.isArray(v.entra) && v.entra.every((f) => objeto(f) && typeof f.id === 'string' && typeof f.cantidad === 'string') &&
    Array.isArray(v.sale) && v.sale.every((f) => objeto(f) && Number.isFinite(f.clave) && typeof f.productoId === 'string' &&
      typeof f.cantidad === 'string' && typeof f.destino === 'string')
}
export function esSalida(v: unknown): v is CargaSalida {
  return objeto(v) && typeof v.desde === 'string' && typeof v.hacia === 'string' && Array.isArray(v.lineas) &&
    v.lineas.every((f) => objeto(f) && Number.isSafeInteger(f.clave) && typeof f.productoId === 'string' &&
      (f.lote === null || typeof f.lote === 'string') && typeof f.cantidad === 'number' && Number.isInteger(f.cantidad) && f.cantidad >= 0)
}

type Validador<T> = (v: unknown) => v is T
export function leerCarga<T extends Carga>(clave: string, validar: Validador<T>): T | null {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(clave) ?? 'null')
    return validar(v) ? v : null
  } catch { return null }
}

export function guardarCarga(clave: string, carga: Carga | null): boolean {
  try {
    if (carga) localStorage.setItem(clave, JSON.stringify(carga))
    else localStorage.removeItem(clave)
    return true
  } catch { return false }
}

/** La clave identifica también al formulario montado. No se guardan saldos ni confirmaciones. */
export function useCarga<T extends Carga>(clave: string, validar: Validador<T>, inicial: () => T) {
  const [datos, setDatos] = useState<T>(() => leerCarga(clave, validar) ?? inicial())
  const actual = useRef(datos)
  const [error, setError] = useState('')
  const [revision, setRevision] = useState(0)
  const cambiar = (cambios: Partial<T>) => {
    // Un mismo toque puede modificar una fila y activar su tabla al propagarse.
    actual.current = { ...actual.current, ...cambios }
    setDatos(actual.current)
    setError(guardarCarga(clave, actual.current) ? '' : 'No se pudo respaldar la carga. No cierres esta página.')
  }
  const limpiar = (siguiente = inicial()) => {
    // Si se editó en otra ventana durante el registro, no borrar esa nueva carga.
    if (datos !== actual.current) return
    actual.current = siguiente
    setDatos(siguiente)
    setError(guardarCarga(clave, null) ? '' : 'No se pudo quitar el respaldo. Revisá la carga antes de volver a registrar.')
    setRevision((r) => r + 1)
  }
  useEffect(() => {
    const actualizar = (e: StorageEvent) => {
      if (e.key !== clave) return
      actual.current = leerCarga(clave, validar) ?? inicial()
      setDatos(actual.current)
      setRevision((r) => r + 1)
      setError('')
    }
    window.addEventListener('storage', actualizar)
    return () => window.removeEventListener('storage', actualizar)
  }, [clave, validar, inicial])
  return { datos, cambiar, limpiar, error, revision }
}
