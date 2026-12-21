import type { PartePago } from '../shared/tipos'

type Monto = Pick<PartePago, 'medio' | 'importe'>

/** La pantalla suma lo entregado. Caja registra la venta neta y, aparte, el efectivo recibido. */
export function calcularCobroFrente(filas: Monto[], total: number) {
  const montos = total === 0 ? [] : filas.filter((f) => f.importe > 0)
  const abonado = montos.reduce((s, f) => s + f.importe, 0)
  const efectivo = montos.reduce((s, f) => s + (f.medio === 'efectivo' ? f.importe : 0), 0)
  const exceso = abonado - efectivo > total
  const vuelto = exceso ? 0 : Math.max(0, abonado - total)
  const valido = !exceso && abonado >= total

  // El vuelto solo sale del efectivo, esté en la fila que esté. Nunca enviar partes en cero.
  let porDevolver = vuelto
  const pagos: Monto[] = []
  for (const { medio, importe } of montos) {
    const devolver = medio === 'efectivo' ? Math.min(importe, porDevolver) : 0
    porDevolver -= devolver
    if (importe > devolver) pagos.push({ medio, importe: importe - devolver })
  }
  return { abonado, vuelto, exceso, valido, pagos, recibido: efectivo || null }
}
