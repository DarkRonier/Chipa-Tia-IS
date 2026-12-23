// Borrador local de la compra en curso (Mati, 10/12: como el de la venta, ./borrador-venta.ts).
import { puede, type Quien } from '../shared/permisos'
import type { Proveedor } from '../shared/tipos'

/** Un renglón de «Nueva compra», tal como está en la pantalla. */
export interface RenglonCompra {
  clave: number
  productoId: string
  /** Renglón de texto libre (flete, servicio…), sin stock. */
  libre: boolean
  detalle: string
  cantidad: string
  precio: number
  lote: string
  /** Vencimiento del lote (materia prima de Chipería). */
  vence: string
  /** Venta directa: depósito de venta en el que entra (se elige solo si hay más de uno posible). */
  deposito: string
}

/**
 * Borrador de la compra que se está cargando: proveedor, factura, fechas, nota y renglones (con su depósito de venta).
 * Queda en este navegador, por usuario, y vuelve si la sesión vence o se recarga la página. No registra nada en el
 * servidor: la compra se guarda recién al tocar «Guardar compra».
 */
export interface BorradorCompra {
  proveedor: Proveedor | null
  comprobante: string
  diaCompra: string
  vencimiento: string
  nota: string
  renglones: RenglonCompra[]
}

export const claveBorradorCompra = (usuarioId: string) => `chipa-tia-compra:${import.meta.env.PROD && import.meta.env.VITE_MODO === 'demo' ? 'catalogo-v1:' : ''}${usuarioId}`

/** Un renglón con algo elegido (producto o gasto libre); la línea vacía del final no cuenta. */
export const renglonUsado = (r: Pick<RenglonCompra, 'productoId' | 'libre'>) => !!r.productoId || r.libre

const cantidadDe = (r: RenglonCompra) => {
  const n = Number(r.cantidad.replace(',', '.')) || 0
  return r.productoId ? n : r.libre ? n || 1 : 0
}

/** Cuántos renglones cargados y el total, para el aviso «Recuperamos la compra… (N renglones · Gs. X)». */
export function resumenBorradorCompra(b: Pick<BorradorCompra, 'renglones'>) {
  const usados = b.renglones.filter(renglonUsado)
  return { renglones: usados.length, total: usados.reduce((s, r) => s + Math.round(cantidadDe(r) * r.precio), 0) }
}

/** Si vale la pena guardar: hay algún renglón, proveedor, factura o nota (lo mismo que pide confirmar al salir). */
export const compraEmpezada = (b: BorradorCompra) =>
  b.renglones.some(renglonUsado) || !!b.proveedor || !!b.comprobante.trim() || !!b.nota.trim()

const esTexto = (v: unknown): v is string => typeof v === 'string'
const esDia = (v: unknown): v is string => esTexto(v) && /^\d{4}-\d{2}-\d{2}$/.test(v)

function leerRenglon(x: unknown): RenglonCompra | null {
  if (!x || typeof x !== 'object') return null
  const r = x as Record<string, unknown>
  if (typeof r.clave !== 'number' || !Number.isFinite(r.clave) || typeof r.libre !== 'boolean') return null
  if (![r.productoId, r.detalle, r.cantidad, r.lote, r.vence, r.deposito].every(esTexto)) return null
  if (typeof r.precio !== 'number' || !Number.isFinite(r.precio) || r.precio < 0) return null
  return {
    clave: r.clave, productoId: r.productoId as string, libre: r.libre, detalle: r.detalle as string, cantidad: r.cantidad as string,
    precio: r.precio, lote: r.lote as string, vence: r.vence as string, deposito: r.deposito as string,
  }
}

/** El borrador guardado, o null si no hay, está roto o no tiene nada cargado. */
export function leerBorradorCompra(clave: string): BorradorCompra | null {
  try {
    const b = JSON.parse(localStorage.getItem(clave) ?? 'null') as Record<string, unknown> | null
    if (!b || typeof b !== 'object' || !Array.isArray(b.renglones)) return null
    const renglones = b.renglones.map(leerRenglon).filter((r): r is RenglonCompra => r !== null)
    const p = b.proveedor as Partial<Proveedor> | null
    const borrador: BorradorCompra = {
      proveedor: p && typeof p === 'object' && esTexto(p.id) && esTexto(p.nombre) ? (p as Proveedor) : null,
      comprobante: esTexto(b.comprobante) ? b.comprobante : '',
      diaCompra: esDia(b.diaCompra) ? b.diaCompra : '',
      vencimiento: esDia(b.vencimiento) ? b.vencimiento : '',
      nota: esTexto(b.nota) ? b.nota : '',
      renglones,
    }
    return compraEmpezada(borrador) ? borrador : null
  } catch {
    return null
  }
}

/** Guarda el borrador; con null (o sin nada cargado) lo borra. */
export function guardarBorradorCompra(clave: string, b: BorradorCompra | null) {
  try {
    if (b && compraEmpezada(b)) localStorage.setItem(clave, JSON.stringify(b))
    else localStorage.removeItem(clave)
  } catch {
    // sin almacenamiento: la compra en curso dura lo que la pantalla
  }
}

/**
 * Adónde va el usuario al entrar: si tenía una compra sin guardar (por ejemplo, se le venció la sesión mientras la
 * cargaba) y todavía puede cargar compras, a «Nueva compra», donde la recupera; si no, a su inicio.
 */
export function destinoAlEntrar(u: Quien & { id: string }): string {
  return puede(u, 'compras.registrar') && leerBorradorCompra(claveBorradorCompra(u.id)) ? '/compras/nueva' : '/'
}
