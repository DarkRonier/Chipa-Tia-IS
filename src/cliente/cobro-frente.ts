import { MEDIO_CON_BANCO, type PartePago } from '../shared/tipos'

type Monto = Pick<PartePago, 'medio' | 'importe'> & Partial<Pick<PartePago, 'banco' | 'chequeNumero'>>

/** La pantalla suma lo entregado. Caja registra la venta neta y, aparte, el efectivo recibido. */
export function calcularCobroFrente(filas: Monto[], total: number) {
  const montos = total === 0 ? [] : filas.filter((f) => f.importe > 0)
  const abonado = montos.reduce((s, f) => s + f.importe, 0)
  const efectivo = montos.reduce((s, f) => s + (f.medio === 'efectivo' ? f.importe : 0), 0)
  const vuelto = Math.max(0, abonado - total)
  const valido = abonado >= total && montos.every((p) => p.medio !== 'cheque' || !!p.banco?.trim())

  // Conservar íntegros los cheques y demás medios. Si el vuelto supera el efectivo
  // recibido, el servidor registra la diferencia como salida de efectivo de la venta.
  let porDevolver = vuelto
  const pagos: PartePago[] = []
  for (const { medio, importe, banco = '', chequeNumero = '' } of montos) {
    const devolver = medio === 'efectivo' ? Math.min(importe, porDevolver) : 0
    porDevolver -= devolver
    if (importe > devolver) pagos.push({
      medio, importe: importe - devolver,
      banco: MEDIO_CON_BANCO[medio] ? banco.trim() : '', chequeNumero: medio === 'cheque' ? chequeNumero.trim() : '',
    })
  }
  return { abonado, vuelto, valido, pagos, recibido: efectivo > 0 || vuelto > 0 ? efectivo : null }
}
