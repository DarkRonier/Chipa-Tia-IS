// La demo de GitHub Pages arranca con dos semanas de historial cargado por la API.
import { describe, expect, it } from 'vitest'
import { cargarHistorialDemo } from '../src/demo/historial'
import type { ProductoVenta } from '../src/shared/tipos'
import { nuevaPrueba } from './ayuda'

describe('historial de la demo', () => {
  it('carga dos semanas de datos de los cuatro sectores sin errores', async () => {
    const p = await nuevaPrueba({ MODO_DEMO: '1' })
    await cargarHistorialDemo(p.d1)
    const cuenta = async (tabla: string) => (await p.sql(`SELECT COUNT(*) AS n FROM ${tabla}`))[0].n as number
    expect(await cuenta('producciones')).toBeGreaterThan(50)
    expect(await cuenta('lotes_chipa')).toBeGreaterThan(20)
    expect(await cuenta('lecturas')).toBeGreaterThan(100)
    expect(await cuenta('limpiezas')).toBeGreaterThan(50)
    expect(await cuenta('sesiones')).toBe(0)
    // Los registros quedan repartidos en 14 días y los lotes llevan el código de su día.
    const dias = await p.sql('SELECT COUNT(DISTINCT dia) AS n FROM producciones')
    expect(dias[0].n).toBeGreaterThanOrEqual(13)
    const prefijo: Record<string, string> = { chiperia: 'CH', chipitas: 'CS', panaderia: 'PN' }
    const lotes = await p.sql('SELECT codigo, dia, amasada, sector FROM lotes_chipa')
    for (const l of lotes) expect(l.codigo).toBe(`${prefijo[l.sector]}-${l.dia.slice(2).replaceAll('-', '')}-${l.amasada}`)
    expect(new Set(lotes.map((l) => l.sector))).toEqual(new Set(['chiperia', 'chipitas', 'panaderia']))
    // Los lotes de materia prima llevan el código del proveedor y el día en que entraron (PPP-AAMMDD-N, VAR-AAMMDD).
    const mp = await p.sql('SELECT codigo, fecha_ingreso FROM lotes_mp')
    for (const l of mp) expect(l.codigo).toMatch(new RegExp(`^[A-Z]{3}-${l.fecha_ingreso.slice(2).replaceAll('-', '')}(-[1-9])?$`))
    expect(mp.some((l) => l.codigo.startsWith('VAR-'))).toBe(true)
    expect(mp.some((l) => l.codigo.startsWith('LAC-') && l.codigo.endsWith('-2'))).toBe(true)
    // Ningún stock queda negativo y hay temperaturas fuera de rango para mostrar.
    const negativos = await p.sql('SELECT sector, producto_id, lote, SUM(cantidad) AS s FROM movimientos GROUP BY 1, 2, 3 HAVING s < 0')
    expect(negativos).toEqual([])
    expect((await p.sql('SELECT COUNT(*) AS n FROM lecturas WHERE fuera_de_rango = 1'))[0].n).toBeGreaterThan(0)
    // Compras con proveedores: el queso de Chipería entró con su lote de materia prima, las amasadas lo usaron y lo
    // usado salió del stock de materia prima, que es la suma de los saldos de todos los lotes de queso (los de compra y
    // los cargados a mano); hay compras pagadas, con pago parcial y pendientes.
    expect(await cuenta('proveedores')).toBeGreaterThanOrEqual(4)
    const [queso] = await p.sql(`SELECT mp.producto_id,
        (SELECT SUM(cantidad) FROM lote_mp_usos WHERE lote_mp_id = mp.id) AS usado,
        (SELECT SUM(l.cantidad - COALESCE((SELECT SUM(r.cantidad) FROM lote_mp_usos r WHERE r.lote_mp_id = l.id), 0))
           FROM lotes_mp l WHERE l.producto_id = mp.producto_id) AS saldos,
        (SELECT SUM(m.cantidad) FROM movimientos m WHERE m.producto_id = mp.producto_id AND m.deposito_id = 'materia_prima') AS stock
      FROM lotes_mp mp JOIN productos pr ON pr.id = mp.producto_id WHERE mp.compra_id IS NOT NULL AND pr.nombre = 'Queso Paraguay'`)
    expect(queso.usado).toBeGreaterThan(0)
    expect(queso.stock).toBe(queso.saldos)
    expect(await cuenta('pagos_proveedor')).toBe(2)
    // Se puede seguir usando: el admin entra y ve el reporte de la semana.
    const t = await p.entrar('admin')
    expect((await p.pedir(t, 'GET', '/stock?sector=cocina')).status).toBe(200)

    // La caja del comedor tiene buffet y bebidas con stock en Venta comedor, y puede vender.
    const c = await p.entrar('comedor')
    const productos = (await p.pedir<ProductoVenta[]>(c, 'GET', '/ventas/productos')).body
    const conStock = productos.filter((x) => !x.sinStock && x.stock > 0).map((x) => x.nombre)
    expect(conStock).toEqual(expect.arrayContaining(['Cocido con leche', 'Flan casero', 'Gaseosa 500 ml']))
    expect(productos.some((x) => x.sinStock && x.nombre.startsWith('Menú buffet'))).toBe(true)
    expect((await p.pedir(c, 'POST', '/caja/abrir', { fondoInicial: 100_000 })).status).toBe(200)
    const flan = productos.find((x) => x.nombre === 'Flan casero')!
    const menu = productos.find((x) => x.nombre === 'Menú buffet: plato del día')!
    const venta = await p.pedir(c, 'POST', '/ventas', { items: [{ productoId: flan.id, cantidad: 2 }, { productoId: menu.id, cantidad: 1 }], medio: 'efectivo' })
    expect(venta.status).toBe(200)
    const despues = (await p.pedir<ProductoVenta[]>(c, 'GET', '/ventas/productos')).body
    expect(despues.find((x) => x.id === flan.id)!.stock).toBe(flan.stock - 2)
  }, 60_000)
})
