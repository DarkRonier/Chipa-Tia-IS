// Caja del comedor: mesas y pesaje (acordado con Mati). Buffet por kilo, autoservicio, sin mozos ni comandas: la caja
// pesa cada plato y lo carga a la mesa; también suma lo que se vende por unidad (gaseosas, jugos, postres). Al cobrar,
// por defecto se factura todo junto. En cuentas separadas se factura cada selección de renglones.
// Tipos y cuentas compartidos por la API y las pantallas (sin React, para probarlos solos).
import type { Iva, MedioPago, PartePago, Venta } from './tipos'

/**
 * Productos por kilo del comedor (Mati, 10/12): Buffet general, Buffet Asados y Ensaladas, creados por la migración 0028
 * con la marca `por_kilo` en la tabla productos. Su precio de venta es el precio del kilo (se cambia en Productos).
 * El sistema los reconoce por la marca, no por estos ids (que sirven para el demo y las pruebas).
 */
export const PRODUCTOS_KILO = ['prod-kilo-buffet', 'prod-kilo-asados', 'prod-kilo-ensaladas'] as const

/** Peso máximo de un plato (gramos), para frenar un cero de más. */
export const MAX_PESO_PLATO = 5000

/** Un producto por kilo, como lo usa la caja del comedor para pesar. `precioKilo` null = todavía sin precio. */
export interface ProductoKilo { id: string; nombre: string; precioKilo: number | null; iva: Iva; activo: boolean }

/**
 * Lo que se pesa en el comedor: los productos marcados «por kilo», en su orden. No hay tara en el sistema: la balanza
 * ya descuenta el plato (el cajero pone en tara el tipo de plato antes de pesar) y el peso escrito es el final.
 */
export interface ConfigComedor {
  productos: ProductoKilo[]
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
  /** Plato pesado: peso en gramos (el que marcó la balanza, ya sin el plato). null = producto por unidad. */
  pesoGramos: number | null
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

/** Una venta separada puede dejar una cuenta abierta con los renglones pendientes. */
export interface ResultadoPagoMesa {
  cuenta: CuentaMesa | null
  venta: Venta | null
}

export interface PedidoItemMesa {
  /** Plato: lo que marca la balanza (ya sin el plato), en gramos, con `productoId` = uno de los productos por kilo. */
  pesoGramos?: number
  /** El producto por kilo del plato, o el producto por unidad. */
  productoId?: string
  cantidad?: number
  comensal?: string
}

export interface PedidoPagoMesa {
  cuentaId: string
  /** Solo en cuentas separadas: renglones completos, no productos ni cantidades sueltas. */
  itemIds?: string[]
  /** De quién es el pago ('' o ausente = lo que falta de la mesa, todo junto). */
  comensal?: string
  /** Sobre el saldo o los ítems a facturar, nunca sobre un anticipo. */
  descuento?: number
  motivoDescuento?: string
  medio?: MedioPago
  pagos?: PartePago[]
  recibido?: number | null
  /** Vuelto en efectivo mostrado al cobrar. El servidor comprueba el importe. */
  vuelto?: number
  clienteNombre?: string
  clienteRuc?: string
  clienteDireccion?: string
}

/** Monto de un plato: peso × precio del kilo, redondeado al guaraní. */
export const montoPlato = (gramos: number, precioKilo: number) => Math.round((gramos * precioKilo) / 1000)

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
export function problemaPeso(texto: string): string | null {
  if (!texto.trim()) return null
  const gramos = leerPeso(texto)
  if (gramos === null) return 'Escribí el peso en gramos (452) o en kilos (0,452).'
  if (gramos <= 0) return 'El peso tiene que ser mayor que cero.'
  if (gramos > MAX_PESO_PLATO) return `Un plato de ${kilos(gramos)} kg es demasiado (máximo ${MAX_PESO_PLATO / 1000} kg). Revisá el peso: ¿un cero de más?`
  return null
}

/** 452 → "0,452" (kilos con tres decimales, como en la balanza y en la factura). */
export const kilos = (gramos: number) => (gramos / 1000).toFixed(3).replace('.', ',')

/** 452 → "452 g"; 1250 → "1,250 kg". */
export const textoPeso = (gramos: number) => (gramos < 1000 ? `${gramos} g` : `${kilos(gramos)} kg`)

/**
 * Cómo se muestra un plato en la mesa, la venta rápida y la venta: «0,452 kg Buffet Asados (Ana)» (el tipo de plato
 * es el nombre del producto por kilo; la persona, si tiene).
 */
export const textoPlato = (gramos: number, nombre: string, comensal = '') => `${kilos(gramos)} kg ${nombre}${comensal ? ` (${comensal})` : ''}`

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
