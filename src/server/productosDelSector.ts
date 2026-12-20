// Qué productos usa cada sector (compra, mueve, ve en stock y anota como materia prima usada).
// - Lo elaborado: el sector que lo elabora (productos.sector), que es quien lo produce.
// - Lo comprado (materia prima y venta directa): los sectores que tienen habilitada su categoría (activa) en Catálogos.
//   El sector guardado en esos productos no cuenta: la harina es una sola y la usan todos los que compran «Materia prima»
//   (Mati, 2026-11-23). Ese dato solo sigue diciendo si la materia prima lleva lote (Chipería) y en qué libro va su stock.
import { todas } from './db'
import type { BaseD1, ValorSQL } from './entorno'
import type { SectorId } from '../shared/tipos'

/** Condición SQL (con sus dos parámetros) para «el producto `alias` lo usa el sector». */
export function sqlDelSector(alias: string, sector: SectorId): { sql: string; params: ValorSQL[] } {
  return {
    sql: `((${alias}.tipo = 'elaborado' AND ${alias}.sector = ?) OR (${alias}.tipo <> 'elaborado' AND EXISTS (
            SELECT 1 FROM categorias_sectores x JOIN categorias k ON k.id = x.categoria_id
             WHERE x.categoria_id = ${alias}.categoria_id AND x.sector = ? AND k.activo = 1)))`,
    params: [sector, sector],
  }
}

/**
 * Condición SQL para «este movimiento es del sector» (historial de salidas, revisión 2026-11-30 M9): de lo que elabora,
 * todos los movimientos; de lo comprado (materia prima y venta directa, que comparten varios sectores y vende la caja),
 * solo los que hizo el mismo sector (sus compras, lo que usó en la producción, lo que sacó o envió). Así Chipería no ve
 * las ventas en caja ni las mermas de una gaseosa solo porque puede comprarla. `producto` y `usuario` son los alias
 * de productos y usuarios en la consulta.
 */
export function sqlMovimientoDelSector(producto: string, usuario: string, sector: SectorId): { sql: string; params: ValorSQL[] } {
  const usa = sqlDelSector(producto, sector)
  return {
    // «Lo hizo el sector» = lo hizo un productor que trabaja en ese sector (usuarios_alcance; Mati, 2026-12-18).
    sql: `((${producto}.tipo = 'elaborado' AND ${producto}.sector = ?) OR (${producto}.tipo <> 'elaborado'
            AND EXISTS (SELECT 1 FROM usuarios_alcance ua WHERE ua.usuario_id = ${usuario}.id AND ua.alcance = ?) AND ${usa.sql}))`,
    params: [sector, sector, ...usa.params],
  }
}

/** De los `ids`, los que usa el sector. */
export async function idsDelSector(db: BaseD1, sector: SectorId, ids: string[]): Promise<Set<string>> {
  if (!ids.length) return new Set()
  const c = sqlDelSector('p', sector)
  const filas = await todas<{ id: string }>(
    db, `SELECT p.id FROM productos p WHERE p.id IN (SELECT value FROM json_each(?)) AND ${c.sql}`, JSON.stringify([...new Set(ids)]), ...c.params,
  )
  return new Set(filas.map((f) => f.id))
}
