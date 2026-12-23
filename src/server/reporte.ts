// H01–H02: el reporte del administrador para un rango de días (en hora de Paraguay) y, si se pide, un sector.
// Producción por producto (cocinado contra guardado), stock actual por depósito, envíos por sucursal, salidas del
// stock por tipo, lotes de Chipería, temperaturas fuera de rango, máquinas con fallas (lecturas, fallas e incidencias) y
// limpiezas. La materia prima (kg, l…) va aparte de los productos y con su unidad: nunca se suman (revisión 2026-11-30, I2).
// Lo usan GET /reportes, el resumen por correo (H04) y el Excel (H03, en el navegador).
import { SECTORES_CON_LOTES } from '../shared/permisos'
import type { Reporte, SectorId, TipoMovimiento } from '../shared/tipos'
import { leerDepositos, leerLotesChipa } from './consultas'
import { todas, una } from './db'
import type { BaseD1, ValorSQL } from './entorno'
import { leerIncidencias } from './rutas/incidencias'
import { leerLecturas } from './rutas/maquinas'

export interface PedidoReporte {
  desde: string
  hasta: string
  /** null = todos los sectores. */
  sector: SectorId | null
  incluirCompras?: boolean
}

/** Filtro de período y sector sobre una tabla con columnas `dia` y `sector`. */
function periodo(alias: string, p: PedidoReporte): { sql: string; params: ValorSQL[] } {
  const params: ValorSQL[] = [p.desde, p.hasta]
  let sql = `${alias}.dia >= ? AND ${alias}.dia <= ?`
  if (p.sector) {
    sql += ` AND ${alias}.sector = ?`
    params.push(p.sector)
  }
  return { sql, params }
}

export async function armarReporte(db: BaseD1, p: PedidoReporte): Promise<Reporte> {
  const prod = periodo('p', p)
  const mov = periodo('m', p)
  const lim = periodo('l', p)
  const soloSector = p.sector ? 'WHERE m.sector = ?' : ''
  const conLotes = !p.sector || SECTORES_CON_LOTES.includes(p.sector)

  const [produccion, cargas, stock, envios, salidas, limpiezas, lotesChipa, lecturas, incidencias, productosAComprar] = await Promise.all([
    todas<{ sector: SectorId; producto_id: string; nombre: string; cocinado: number; guardado: number }>(
      db,
      `SELECT p.sector, i.producto_id, pr.nombre, SUM(i.cocinado) AS cocinado, SUM(i.guardado) AS guardado
         FROM produccion_items i
         JOIN producciones p ON p.id = i.produccion_id
         JOIN productos pr ON pr.id = i.producto_id
         JOIN sectores s ON s.id = p.sector
        WHERE ${prod.sql}
        GROUP BY p.sector, i.producto_id
        ORDER BY s.orden, pr.orden, pr.nombre`,
      ...prod.params,
    ),
    una<{ n: number }>(db, `SELECT COUNT(*) AS n FROM producciones p WHERE ${prod.sql}`, ...prod.params),
    // Stock actual (no el del período): la suma del libro de movimientos, sin los productos en cero.
    // Por depósito: una fila por producto y depósito, que se juntan abajo.
    todas<FilaStock>(
      db,
      `SELECT m.sector, m.producto_id, pr.nombre, pr.unidad, pr.tipo = 'materia_prima' AS materia_prima, m.deposito_id, SUM(m.cantidad) AS total
         FROM movimientos m
         JOIN productos pr ON pr.id = m.producto_id
         JOIN sectores s ON s.id = m.sector
        ${soloSector}
        GROUP BY m.sector, m.producto_id, m.deposito_id
       HAVING SUM(m.cantidad) <> 0
        ORDER BY s.orden, pr.orden, pr.nombre`,
      ...(p.sector ? [p.sector] : []),
    ),
    todas<{ sucursal_id: string; sucursal_nombre: string; producto_nombre: string; sector: SectorId; cantidad: number }>(
      db,
      `SELECT m.sucursal_id, su.nombre AS sucursal_nombre, pr.nombre AS producto_nombre, m.sector, -SUM(m.cantidad) AS cantidad
         FROM movimientos m
         JOIN sucursales su ON su.id = m.sucursal_id
         JOIN productos pr ON pr.id = m.producto_id
         JOIN sectores s ON s.id = m.sector
        WHERE m.tipo = 'envio' AND ${mov.sql}
        GROUP BY m.sucursal_id, m.producto_id
        ORDER BY su.nombre, s.orden, pr.orden, pr.nombre`,
      ...mov.params,
    ),
    // Lo que salió del frío en el período, por tipo (en unidades positivas). Los ajustes que suman no son salidas,
    // y las transferencias entre depósitos tampoco: solo pasan unidades de un depósito a otro. «Sacar para la venta»
    // sí cuenta (su mitad que sale del Frío), y también lo vendido en caja. Las correcciones de una producción no son
    // salidas: arreglan lo que se cargó. Una venta anulada no es una venta (I1): no cuentan ni lo que descontó ni lo
    // que devolvió la anulación. Una compra solo deja un movimiento negativo cuando se anula: es una carga que se
    // deshizo, no una salida (ronda 3). La materia prima va en filas propias, con su unidad (I2).
    todas<{ sector: SectorId; tipo: TipoMovimiento; cantidad: number; unidad: string; materia_prima: number }>(
      db,
      `SELECT m.sector, m.tipo, -SUM(m.cantidad) AS cantidad, pr.unidad, pr.tipo = 'materia_prima' AS materia_prima
         FROM movimientos m
         JOIN sectores s ON s.id = m.sector
         JOIN productos pr ON pr.id = m.producto_id
        WHERE m.cantidad < 0 AND m.tipo NOT IN ('transferencia', 'compra') AND NOT (m.tipo = 'ajuste' AND m.produccion_id IS NOT NULL)
          AND NOT (m.tipo = 'venta' AND m.venta_id IN (SELECT v.id FROM ventas v WHERE v.anulada_en IS NOT NULL))
          AND ${mov.sql}
        GROUP BY m.sector, m.tipo, pr.tipo = 'materia_prima', pr.unidad
        ORDER BY s.orden, pr.tipo = 'materia_prima',
          CASE m.tipo WHEN 'venta' THEN 0 WHEN 'salida_venta' THEN 1 WHEN 'envio' THEN 2 WHEN 'merma' THEN 3 WHEN 'vencimiento' THEN 4 ELSE 5 END, pr.unidad`,
      ...mov.params,
    ),
    todas<{ sector: SectorId; area_nombre: string; cantidad: number; sin_controlar: number; tareas_no_hechas: number }>(
      db,
      `SELECT l.sector, a.nombre AS area_nombre, COUNT(*) AS cantidad,
              SUM(CASE WHEN l.controlado_por IS NULL THEN 1 ELSE 0 END) AS sin_controlar,
              SUM((SELECT COUNT(*) FROM limpieza_marcas lm WHERE lm.limpieza_id = l.id AND lm.marca = '-')) AS tareas_no_hechas
         FROM limpiezas l
         JOIN areas_limpieza a ON a.id = l.area_id
         JOIN sectores s ON s.id = l.sector
        WHERE ${lim.sql} AND l.anulada_en IS NULL
        GROUP BY l.sector, l.area_id
        ORDER BY s.orden, a.orden, a.nombre`,
      ...lim.params,
    ),
    conLotes ? leerLotesChipa(db, { desde: p.desde, hasta: p.hasta }).then((ls) => ls.filter((l) => !p.sector || l.sector === p.sector)) : Promise.resolve([]),
    // Fuera de rango y con fallas en una sola consulta (el correo de los lunes arma tres reportes: menos de 50 consultas).
    leerLecturas(db, { sector: p.sector, desde: p.desde, hasta: p.hasta, paraReporte: true }),
    // I3: las fallas e incidencias que reporta el supervisor (o el sector): las del período y las de antes sin resolver.
    leerIncidencias(db, { sector: p.sector, hasta: p.hasta }).then((xs) => xs.filter((i) => i.dia >= p.desde || !i.resueltaEn)),
    // Saldo histórico de todo el libro, no el stock actual ni solo los movimientos del día.
    p.incluirCompras ? todas<NonNullable<Reporte['productosAComprar']>[number]>(db,
      `SELECT pr.id AS productoId, pr.nombre AS productoNombre, pr.unidad, pr.cantidad_alerta AS cantidadAlerta,
              ROUND(COALESCE(SUM(m.cantidad), 0), 3) AS saldo
         FROM productos pr
         LEFT JOIN movimientos m ON m.producto_id = pr.id AND m.dia <= ?
        WHERE pr.activo = 1 AND pr.sin_stock = 0 AND pr.cantidad_alerta > 0 ${p.sector ? 'AND pr.sector = ?' : ''}
        GROUP BY pr.id
       HAVING saldo < pr.cantidad_alerta
        ORDER BY pr.nombre, pr.id`,
      p.hasta, ...(p.sector ? [p.sector] : []),
    ) : undefined,
  ])

  const fueraDeRango = lecturas.filter((l) => l.fueraDeRango)
  const conFallas = lecturas.filter((l) => l.estado === 'con_fallas' || l.estado === 'fuera_de_servicio')
  const suma = <T>(xs: T[], f: (x: T) => number) => xs.reduce((a, x) => a + f(x), 0)
  return {
    desde: p.desde,
    hasta: p.hasta,
    generadoEn: new Date().toISOString(),
    produccion: produccion.map((f) => ({
      sector: f.sector, productoId: f.producto_id, productoNombre: f.nombre, cocinado: f.cocinado, guardado: f.guardado,
    })),
    stock: juntarStock(stock),
    productosAComprar,
    depositos: await leerDepositos(db, true),
    envios: envios.map((f) => ({
      sucursalId: f.sucursal_id, sucursalNombre: f.sucursal_nombre, productoNombre: f.producto_nombre, sector: f.sector, cantidad: f.cantidad,
    })),
    salidas: salidas.map((f) => ({ sector: f.sector, tipo: f.tipo, cantidad: redondear(f.cantidad), unidad: f.unidad, materiaPrima: !!f.materia_prima })),
    lotesChipa,
    temperaturasFueraDeRango: fueraDeRango,
    maquinasConFallas: conFallas,
    incidencias,
    limpiezas: limpiezas.map((f) => ({
      sector: f.sector, areaNombre: f.area_nombre, cantidad: f.cantidad, sinControlar: f.sin_controlar, tareasNoHechas: f.tareas_no_hechas,
    })),
    totales: {
      cargasProduccion: cargas?.n ?? 0,
      unidadesCocinadas: suma(produccion, (f) => f.cocinado),
      unidadesGuardadas: suma(produccion, (f) => f.guardado),
      unidadesEnviadas: suma(envios, (f) => f.cantidad),
      temperaturasFueraDeRango: fueraDeRango.length,
      limpiezas: suma(limpiezas, (f) => f.cantidad),
      limpiezasSinControlar: suma(limpiezas, (f) => f.sin_controlar),
    },
  }
}

/** La materia prima va con hasta 3 decimales (10,5 kg): sin el ruido de sumar decimales. */
const redondear = (n: number) => Math.round(n * 1000) / 1000

interface FilaStock {
  sector: SectorId
  producto_id: string
  nombre: string
  unidad: string
  materia_prima: number
  deposito_id: string
  total: number
}

/** Junta las filas por producto y depósito en una por producto, con lo de cada depósito; sin los productos en cero. */
function juntarStock(filas: FilaStock[]): Reporte['stock'] {
  const porProducto = new Map<string, Reporte['stock'][number]>()
  for (const f of filas) {
    const x = porProducto.get(f.producto_id) ?? {
      sector: f.sector, productoId: f.producto_id, productoNombre: f.nombre, total: 0, porDeposito: {}, unidad: f.unidad, materiaPrima: !!f.materia_prima,
    }
    x.total = redondear(x.total + f.total)
    x.porDeposito[f.deposito_id] = redondear(f.total)
    porProducto.set(f.producto_id, x)
  }
  return [...porProducto.values()].filter((x) => x.total !== 0 || Object.keys(x.porDeposito).length > 0)
}
