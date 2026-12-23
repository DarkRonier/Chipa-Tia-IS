// Borrador local de la venta en curso de la caja (evaluación ronda 4, hallazgo 2).
import type { PuntoCaja } from '../shared/tipos'

/** Cada plato guarda lo escrito, incluso si todavía falta completar el peso. El importe sale del precio de caja. */
export interface PlatoVenta { clave: number; productoId: string; nombre: string; peso: string }

/**
 * Borrador de la venta en curso (evaluación ronda 4, hallazgo 2): lo cargado y todavía sin cobrar queda en este
 * navegador, por usuario y por caja, y vuelve si la sesión vence o se recarga la página. Es solo una lista de productos:
 * no registra nada en el servidor ni guarda cómo se iba a pagar.
 */
export interface BorradorVenta {
  carrito: [string, number][]
  platos: PlatoVenta[]
  descuento: number
  /** Frente: se vuelve a calcular al cambiar las cantidades. Ausente en borradores de monto fijo. */
  porcentaje?: number
  /** Personalizado puede coincidir con 0, 10 o 20 sin ser una opción fija. */
  personalizado?: boolean
  motivoDescuento: string
  cliente: { nombre: string; ruc: string; direccion: string }
  conCliente: boolean
}
export const limitarPorcentaje = (n: number) => Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : 0
export const descuentoFrente = (subtotal: number, porcentaje: number) => Math.round(subtotal * limitarPorcentaje(porcentaje) / 100)

export const claveBorradorVenta = (usuarioId: string, punto: PuntoCaja) => `chipa-tia-venta:${import.meta.env.PROD && import.meta.env.VITE_MODO === 'demo' ? 'catalogo-v1:' : ''}${usuarioId}:${punto}`

export function versionBorradorVenta(clave: string) {
  try {
    return localStorage.getItem(clave)
  } catch {
    return null
  }
}

export function leerBorradorVenta(clave: string, version = versionBorradorVenta(clave)): BorradorVenta | null {
  try {
    const b = JSON.parse(version ?? 'null') as Partial<BorradorVenta> | null
    if (!b || !Array.isArray(b.carrito) || !Array.isArray(b.platos)) return null
    const carrito = b.carrito.filter((x): x is [string, number] => Array.isArray(x) && typeof x[0] === 'string' && Number.isInteger(x[1]) && x[1] > 0)
    const platos: PlatoVenta[] = []
    for (const x of b.platos) {
      if (!x || typeof x.productoId !== 'string' || typeof x.nombre !== 'string' || !Number.isInteger(x.clave)) continue
      // Los borradores anteriores guardaban gramos y monto, no el texto de la balanza.
      const peso = typeof x.peso === 'string' ? x.peso : 'gramos' in x && typeof x.gramos === 'number' ? String(x.gramos) : ''
      platos.push({ clave: x.clave, productoId: x.productoId, nombre: x.nombre, peso })
    }
    if (!carrito.length && !platos.length) return null
    const c = b.cliente
    return {
      carrito, platos,
      ...(b.personalizado === true ? { personalizado: true } : {}),
      ...(typeof b.porcentaje === 'number' ? { porcentaje: limitarPorcentaje(b.porcentaje) } : {}),
      descuento: typeof b.descuento === 'number' && b.descuento > 0 ? b.descuento : 0,
      motivoDescuento: typeof b.motivoDescuento === 'string' ? b.motivoDescuento : '',
      cliente: { nombre: String(c?.nombre ?? ''), ruc: String(c?.ruc ?? ''), direccion: String(c?.direccion ?? '') },
      conCliente: b.conCliente === true,
    }
  } catch {
    return null
  }
}

export function guardarBorradorVenta(clave: string, b: BorradorVenta | null, conRevision = false) {
  // Vaciar y volver a cargar los mismos artículos también es una edición nueva.
  const version = b && JSON.stringify(conRevision ? { ...b, revision: crypto.getRandomValues(new Uint32Array(4)).join('-') } : b)
  try {
    if (version) localStorage.setItem(clave, version)
    else localStorage.removeItem(clave)
  } catch {
    // sin almacenamiento: la venta en curso dura lo que la pantalla
  }
  return version
}

