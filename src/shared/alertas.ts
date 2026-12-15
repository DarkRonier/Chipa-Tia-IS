// Avisos que el sistema muestra solo (E10, G08…). Cada módulo calcula los suyos en el servidor;
// la pantalla de inicio de cada sector, el Resumen del administrador y el correo diario los juntan.
import type { SectorId } from './tipos'

export type TipoAlerta =
  | 'lote_por_vencer' // E10: lote de materia prima que vence dentro de los próximos días
  | 'lote_vencido' // E10: lote de materia prima vencido y todavía con saldo
  | 'limpieza_atrasada' // G08: un área no se limpió con la frecuencia mínima exigida
  | 'temperatura_fuera_de_rango' // la última lectura de una máquina quedó fuera de rango y todavía nadie cargó otra
  | 'incidencia_maquina' // falla o incidencia de una máquina reportada y todavía sin resolver
  | 'compra_por_vencer' // M10: compra con saldo que vence en los próximos días
  | 'compra_vencida' // M10: compra con saldo y el vencimiento ya pasado
  | 'caja_sin_cerrar' // M13: la caja quedó abierta desde un día anterior
  | 'gasto_fijo_pendiente' // M14: gasto fijo (o sueldo) del mes vencido y sin marcar como pagado

export interface Alerta {
  tipo: TipoAlerta
  /** Sector al que corresponde; null si es general. */
  sector: SectorId | null
  /** Frase lista para mostrar: «Harina 000: el lote L-12 vence el 25/11.» */
  texto: string
  /** Ruta de la app donde se resuelve, por ejemplo «/lotes» o «/compras». */
  enlace: string
}

/**
 * Máquinas que tienen el aviso «temperatura fuera de rango» (su enlace es /maquinas?maquina=ID). El Resumen no repite
 * abajo una temperatura que ya está en los avisos (revisión 2026-11-30, M11). Mientras no llegan los avisos, null.
 */
export function maquinasConAvisoDeTemperatura(avisos: Alerta[] | undefined): Set<string> | null {
  if (!avisos) return null
  return new Set(avisos
    .filter((a) => a.tipo === 'temperatura_fuera_de_rango')
    .map((a) => new URLSearchParams(a.enlace.split('?')[1] ?? '').get('maquina') ?? ''))
}
