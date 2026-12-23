import type { Caja } from '../shared/tipos'

export function estadoRecepcion(caja: Pick<Caja, 'abierta' | 'revisadaEn' | 'entregadoEfectivo'>) {
  if (caja.abierta) return 'Abierta'
  if (!caja.revisadaEn) return 'Pendiente de recepción'
  return caja.entregadoEfectivo === null ? 'Revisión sin importe' : 'Recibida'
}
