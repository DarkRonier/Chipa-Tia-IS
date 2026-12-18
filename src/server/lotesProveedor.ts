// Código del lote de materia prima (Mati, 2026-12-18): el lote es del proveedor, no del sector.
// PPP-AAMMDD-N: PPP es el código de 3 letras del proveedor, AAMMDD el día de la carga y N la factura de ese proveedor en
// el día (hasta 9). Todo lo que trae la misma factura lleva el mismo código. Sin proveedor: VAR-AAMMDD, un solo lote
// compartido por todo lo que entra sin proveedor ese día (pierde algo de trazabilidad, a propósito).
import { sentencia, todas, una } from './db'
import type { BaseD1, SentenciaD1 } from './entorno'
import { conflicto, invalido } from './errores'

/** Proveedor fijo de las compras sin proveedor (migración 0012); su código es VAR. */
export const SIN_PROVEEDOR = 'prov-sin-nombre'
export const CODIGO_VARIOS = 'VAR'
export const MAX_LOTES_PROVEEDOR_DIA = 9

/** 2026-12-18 → 261218. */
export const aammdd = (dia: string) => dia.slice(2).replaceAll('-', '')

export interface LoteProveedorNuevo {
  codigo: string
  /** Registra el código (va en el mismo batch que la compra o el lote). */
  sentencias: SentenciaD1[]
}

/** El próximo código de lote de este proveedor para `dia` (el día de la carga). */
export async function nuevoLoteProveedor(db: BaseD1, proveedorId: string, dia: string): Promise<LoteProveedorNuevo> {
  const p = await una<{ id: string; nombre: string; codigo: string | null }>(db, 'SELECT id, nombre, codigo FROM proveedores WHERE id = ?', proveedorId)
  if (!p) throw invalido('Ese proveedor no existe. Recargá la página y probá de nuevo.')
  if (p.id === SIN_PROVEEDOR || p.codigo === CODIGO_VARIOS) {
    const codigo = `${CODIGO_VARIOS}-${aammdd(dia)}`
    return {
      codigo,
      sentencias: [sentencia(db, 'INSERT OR IGNORE INTO lotes_proveedor (codigo, proveedor_id, dia, numero) VALUES (?, ?, ?, 0)', codigo, p.id, dia)],
    }
  }
  if (!p.codigo) {
    throw invalido(`${p.nombre} no tiene código de lote (3 letras). Pedile al administrador o al supervisor que se lo ponga en Proveedores.`)
  }
  const usados = await todas<{ numero: number }>(db, 'SELECT numero FROM lotes_proveedor WHERE proveedor_id = ? AND dia = ?', p.id, dia)
  const numero = usados.reduce((m, x) => Math.max(m, x.numero), 0) + 1
  if (numero > MAX_LOTES_PROVEEDOR_DIA) {
    throw conflicto('lotes_proveedor_completos',
      `${p.nombre} ya tiene ${MAX_LOTES_PROVEEDOR_DIA} lotes hoy (${p.codigo}-${aammdd(dia)}-1 a -${MAX_LOTES_PROVEEDOR_DIA}), que es el máximo por día.`)
  }
  const codigo = `${p.codigo}-${aammdd(dia)}-${numero}`
  return {
    codigo,
    sentencias: [sentencia(db, 'INSERT INTO lotes_proveedor (codigo, proveedor_id, dia, numero) VALUES (?, ?, ?, ?)', codigo, p.id, dia, numero)],
  }
}

/** Dos cargas del mismo proveedor a la vez tomaron el mismo número: la segunda choca con la clave del código. */
export const esLoteProveedorRepetido = (e: unknown) =>
  e instanceof Error && e.message.includes('UNIQUE') && e.message.includes('lotes_proveedor')

export const loteProveedorRepetido = () =>
  conflicto('lote_proveedor_repetido', 'Otra carga del mismo proveedor se guardó recién con el mismo número de lote. Probá de nuevo.')
