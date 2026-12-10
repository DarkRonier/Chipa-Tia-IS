// Caja del comedor: mesas y pesaje (acordado con Mati). Buffet por kilo, autoservicio, sin mozos ni comandas: la caja
// pesa cada plato y lo carga a la mesa; también suma lo que se vende por unidad (gaseosas, jugos, postres). Al cobrar,
// cada uno paga lo suyo o todo junto; al completar el total queda UNA venta con todos los renglones y una factura.
// Tipos y cuentas compartidos por la API y las pantallas (sin React, para probarlos solos).
import type { Iva, MedioPago, PartePago, Venta } from './tipos'

/** El producto «Buffet por kilo» (migración 0028): su precio de venta es el precio del kilo. */
export const PRODUCTO_KILO = 'prod-buffet-kilo'

/** Peso máximo de un plato (gramos), para frenar un cero de más. */
export const MAX_PESO_PLATO = 5000

/** Precio del kilo y peso del plato vacío (tara), que se resta a lo que marca la balanza. */
export interface ConfigComedor {
  /** El producto «Buffet por kilo»; null si no existe. `precioKilo` null = todavía sin precio. */
  producto: { id: string; nombre: string; precioKilo: number | null; iva: Iva; activo: boolean } | null
  taraGramos: number
}

export interface Mesa {
  id: string
  nombre: string
  orden: number
  activa: boolean
  /** La cuenta abierta (mesa ocupada) o null (libre). */
  cuenta: ResumenCuenta | null
}

export interface ResumenCuenta {
  id: string
  abiertaEn: string
  abiertaPorNombre: string
  total: number
  pagado: number
  /** Platos y productos cargados (sin los quitados). */
  renglones: number
  comensales: string[]
}

export interface ItemMesa {
  id: string
  productoId: string
  nombre: string
  cantidad: number
  /** Plato pesado: peso neto en gramos (sin el plato) y el plato que se restó. null = producto por unidad. */
  pesoGramos: number | null
  taraGramos: number | null
  /** Por unidad: precio de cada uno. Plato: precio del kilo cuando se pesó. */
  precioUnitario: number
  subtotal: number
  iva: Iva
  /** De quién es ('' = de la mesa, sin asignar). */
  comensal: string
  usuarioNombre: string
  fecha: string
}

export interface PagoMesa {
  registro: string
  /** Quién pagó ('' = lo que faltaba de la mesa). */
  comensal: string
  partes: PartePago[]
  total: number
  recibido: number | null
  vuelto: number | null
  usuarioNombre: string
  fecha: string
}

export interface CuentaComensal {
  comensal: string
  total: number
  pagado: number
  /** Lo que le falta pagar (0 si ya pagó lo suyo). */
  debe: number
}

export interface CuentaMesa extends ResumenCuenta {
  mesaId: string
  mesaNombre: string
  items: ItemMesa[]
  pagos: PagoMesa[]
  /** Lo de cada uno (sin los renglones sin asignar). */
  porComensal: CuentaComensal[]
  /** Renglones sin asignar a nadie. */
  sinAsignar: number
  falta: number
}

/** Respuesta de un cobro: la cuenta sigue abierta (pago parcial) o se completó y quedó la venta. */
export interface ResultadoPagoMesa {
  cuenta: CuentaMesa | null
  venta: Venta | null
}

export interface PedidoItemMesa {
  /** Plato: lo que marca la balanza (con el plato), en gramos. */
  pesoGramos?: number
  /** Producto por unidad. */
  productoId?: string
  cantidad?: number
  comensal?: string
}

export interface PedidoPagoMesa {
  /** De quién es el pago ('' o ausente = lo que falta de la mesa, todo junto). */
  comensal?: string
  medio?: MedioPago
  pagos?: PartePago[]
  recibido?: number | null
  clienteNombre?: string
  clienteRuc?: string
  clienteDireccion?: string
}

/** Monto de un plato: peso neto × precio del kilo, redondeado al guaraní. */
export const montoPlato = (gramosNetos: number, precioKilo: number) => Math.round((gramosNetos * precioKilo) / 1000)

/**
 * Lo que se escribe en el campo del peso → gramos. Con coma o punto decimal son kilos, como los muestra la balanza
 * («0,452» o «1.25» → 452 o 1250 g); sin decimales son gramos («452»). Vacío o inválido → null.
 */
export function leerPeso(texto: string): number | null {
  const t = texto.trim().replace(/\s|kg|g/gi, '')
  if (!t) return null
  if (/^\d+$/.test(t)) return Number(t)
  const m = /^(\d*)[.,](\d{1,3})$/.exec(t)
  if (!m) return null
  return Math.round(Number(`${m[1] || '0'}.${m[2]}`) * 1000)
}

/**
 * Qué está mal en el peso escrito (para avisar en la pantalla antes de tocar «Agregar plato»), o null si está bien o
 * vacío. El servidor controla lo mismo.
 */
export function problemaPeso(texto: string, taraGramos: number): string | null {
  if (!texto.trim()) return null
  const bruto = leerPeso(texto)
  if (bruto === null) return 'Escribí el peso en gramos (452) o en kilos (0,452).'
  const neto = bruto - taraGramos
  if (neto <= 0) return `El plato vacío pesa ${taraGramos} g: revisá el peso.`
  if (neto > MAX_PESO_PLATO) return `Un plato de ${kilos(neto)} kg es demasiado (máximo ${MAX_PESO_PLATO / 1000} kg). Revisá el peso: ¿un cero de más?`
  return null
}

/** 452 → "0,452" (kilos con tres decimales, como en la balanza y en la factura). */
export const kilos = (gramos: number) => (gramos / 1000).toFixed(3).replace('.', ',')

/** 452 → "452 g"; 1250 → "1,250 kg". */
export const textoPeso = (gramos: number) => (gramos < 1000 ? `${gramos} g` : `${kilos(gramos)} kg`)

/** Lo que debe cada comensal y lo que falta de la mesa, con los renglones y los pagos vigentes. */
export function cuentasDe(items: Pick<ItemMesa, 'comensal' | 'subtotal'>[], pagos: Pick<PagoMesa, 'comensal' | 'total'>[]) {
  const total = items.reduce((s, i) => s + i.subtotal, 0)
  const pagado = pagos.reduce((s, x) => s + x.total, 0)
  const nombres = [...new Set([...items.map((i) => i.comensal), ...pagos.map((x) => x.comensal)].filter(Boolean))]
  const porComensal: CuentaComensal[] = nombres.map((comensal) => {
    const t = items.filter((i) => i.comensal === comensal).reduce((s, i) => s + i.subtotal, 0)
    const p = pagos.filter((x) => x.comensal === comensal).reduce((s, x) => s + x.total, 0)
    return { comensal, total: t, pagado: p, debe: Math.max(0, t - p) }
  })
  return { total, pagado, falta: total - pagado, porComensal, sinAsignar: items.filter((i) => !i.comensal).reduce((s, i) => s + i.subtotal, 0) }
}
