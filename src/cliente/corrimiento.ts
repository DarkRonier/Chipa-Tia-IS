// Corrimiento de la impresora de esta computadora (Mati, 2026-12-15): un ajuste rápido de toda la factura, hacia un costado
// o hacia arriba y abajo, que se hace en la misma ventana de imprimir y queda guardado en este navegador. Sirve para
// acomodar lo que corre cada impresora (cómo toma la hoja) sin tocar el formato de cada dato, que sigue en Caja → Factura.
import type { ConfigFactura, PosicionFactura } from '../shared/tipos'

const CLAVE = 'chipa-tia-corrimiento-impresora'
/** Más de 3 cm ya no es un corrimiento de la impresora: es el formato, que se calibra en Caja → Factura. */
export const CORRIMIENTO_MAXIMO = 30

const SIN_CORRIMIENTO: PosicionFactura = { x: 0, y: 0 }

/** Redondea a 0,5 mm y lo deja dentro de ±3 cm. */
export function acotarCorrimiento(c: PosicionFactura): PosicionFactura {
  const uno = (n: number) => {
    if (!Number.isFinite(n)) return 0
    const r = Math.round(n * 2) / 2
    return Math.max(-CORRIMIENTO_MAXIMO, Math.min(CORRIMIENTO_MAXIMO, r)) || 0
  }
  return { x: uno(c.x), y: uno(c.y) }
}

/** Lo que dejó guardado esta computadora (0 y 0 si nunca se ajustó o si lo guardado no sirve). */
export function leerCorrimiento(almacen: Pick<Storage, 'getItem'> | undefined = globalThis.localStorage): PosicionFactura {
  try {
    const v = JSON.parse(almacen?.getItem(CLAVE) ?? 'null') as Partial<PosicionFactura> | null
    if (!v || typeof v !== 'object') return SIN_CORRIMIENTO
    return acotarCorrimiento({ x: Number(v.x), y: Number(v.y) })
  } catch {
    return SIN_CORRIMIENTO
  }
}

export function guardarCorrimiento(c: PosicionFactura, almacen: Pick<Storage, 'setItem' | 'removeItem'> | undefined = globalThis.localStorage): PosicionFactura {
  const v = acotarCorrimiento(c)
  try {
    if (v.x === 0 && v.y === 0) almacen?.removeItem(CLAVE)
    else almacen?.setItem(CLAVE, JSON.stringify(v))
  } catch {
    // Navegador sin almacenamiento (modo privado estricto): el ajuste vale solo para esta impresión.
  }
  return v
}

/** El formato con el corrimiento sumado a los márgenes: mueve todo junto, original y duplicado. */
export function conCorrimiento(config: ConfigFactura, c: PosicionFactura): ConfigFactura {
  if (!c.x && !c.y) return config
  return { ...config, margenIzquierdo: config.margenIzquierdo + c.x, margenSuperior: config.margenSuperior + c.y }
}

/** «2 mm a la derecha y 1,5 mm más abajo» / «sin corrimiento». */
export function describirCorrimiento(c: PosicionFactura): string {
  const mm = (n: number) => `${String(Math.abs(n)).replace('.', ',')} mm`
  const partes = [
    c.x ? `${mm(c.x)} a la ${c.x > 0 ? 'derecha' : 'izquierda'}` : '',
    c.y ? `${mm(c.y)} más ${c.y > 0 ? 'abajo' : 'arriba'}` : '',
  ].filter(Boolean)
  return partes.length ? partes.join(' y ') : 'sin corrimiento'
}
