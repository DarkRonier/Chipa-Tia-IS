// Recorrido completo para la presentación (Mati, 2026-12-15): alta de producto → producción → abrir caja → venta →
// factura → cierre de caja, comprobando en cada paso cuánto queda en cada depósito.
import { expect, it } from 'vitest'
import type { Caja, Producto, Produccion, StockFila, Venta } from '../src/shared/tipos'
import { nuevaPrueba, type Prueba } from './ayuda'

/** Lo que hay de un producto en cada depósito (solo los depósitos con algo). */
const porDeposito = async (p: Prueba, token: string, sector: string, producto: string) =>
  (await p.pedir<StockFila[]>(token, 'GET', `/stock?sector=${sector}`)).body.find((f) => f.productoId === producto)?.porDeposito ?? {}

it('producto → producción → caja → venta → factura → cierre: el stock de cada depósito cuadra en cada paso', async () => {
  const p = await nuevaPrueba()
  const admin = await p.entrar('admin')

  // 1. Alta de producto (con precio e IVA) y de una materia prima con stock en Materia prima.
  const r1 = await p.pedir<Producto>(admin, 'POST', '/productos', { sector: 'chipitas', nombre: 'Chipita de prueba 250 g', precioVenta: 12_000, iva: 10, codigo: 'CP99' })
  expect(r1.status).toBe(200)
  const prod = r1.body
  expect(await porDeposito(p, admin, 'chipitas', prod.id)).toEqual({})
  const mp = (await p.pedir<Producto>(admin, 'POST', '/productos', { sector: 'chipitas', nombre: 'Almidón de prueba', tipo: 'materia_prima', unidad: 'kg' })).body
  expect((await p.pedir(admin, 'POST', '/ajustes', { sector: 'chipitas', tipo: 'stock_inicial', productoId: mp.id, cantidad: 50, motivo: 'Inicial', depositoId: 'materia_prima' })).status).toBe(200)

  // 2. Producción: 30 al horno (van a Venta frente) y 20 guardados (van a Frío); usan 4 kg de almidón.
  const chipitas = await p.entrar('chipitas')
  const r2 = await p.pedir<Produccion>(chipitas, 'POST', '/producciones', {
    turno: 'dia', items: [{ productoId: prod.id, cocinado: 30, guardado: 20 }], materiaPrima: [{ productoId: mp.id, cantidad: 4 }],
  })
  expect(r2.status, JSON.stringify(r2.body)).toBe(200)
  expect(await porDeposito(p, admin, 'chipitas', prod.id)).toEqual({ venta: 30, frio: 20 })
  expect(await porDeposito(p, admin, 'chipitas', mp.id)).toEqual({ materia_prima: 46 })

  // 3. Abrir la caja del frente con 100.000 de fondo.
  const cajero = await p.entrar('cajero')
  const r3 = await p.pedir<Caja>(cajero, 'POST', '/caja/abrir', { fondoInicial: 100_000 })
  expect(r3.status).toBe(200)
  expect(r3.body).toMatchObject({ abierta: true, fondoInicial: 100_000, esperadoEfectivo: 100_000 })

  // 4. Venta de 12 en efectivo: sale de Venta frente; Frío no se toca.
  const r4 = await p.pedir<Venta>(cajero, 'POST', '/ventas', {
    items: [{ productoId: prod.id, cantidad: 12 }], medio: 'efectivo', recibido: 150_000, clienteNombre: 'Cliente de la presentación', clienteRuc: '80000000-1',
  })
  expect(r4.status, JSON.stringify(r4.body)).toBe(200)
  expect(r4.body).toMatchObject({ total: 144_000, vuelto: 6000 })
  expect(await porDeposito(p, admin, 'chipitas', prod.id)).toEqual({ venta: 18, frio: 20 })
  const enVenta = (await p.pedir<{ id: string; stock: number }[]>(cajero, 'GET', '/ventas/productos')).body.find((x) => x.id === prod.id)
  expect(enVenta?.stock).toBe(18)

  // 5. Factura: el formato del talonario del frente y la venta con su detalle.
  const r5 = await p.pedir<{ venta: Venta }>(cajero, 'POST', `/ventas/${r4.body.id}/factura`)
  expect(r5.status, JSON.stringify(r5.body)).toBe(200)
  expect(r5.body.venta.items).toEqual([expect.objectContaining({ codigo: 'CP99', cantidad: 12, precioUnitario: 12_000, subtotal: 144_000, iva: 10 })])

  // 6. Cierre: el efectivo esperado es el fondo más la venta; contado igual → diferencia 0.
  const antes = (await p.pedir<Caja>(cajero, 'GET', '/caja')).body
  expect(antes).toMatchObject({ cantidadVentas: 1, totalVentas: 144_000, esperadoEfectivo: 244_000 })
  const r6 = await p.pedir<Caja>(cajero, 'POST', '/caja/cerrar', { contado: 244_000 })
  expect(r6.status).toBe(200)
  expect(r6.body).toMatchObject({ abierta: false, diferencia: 0, esperadoEfectivo: 244_000, contadoEfectivo: 244_000 })
  expect((await p.pedir<Caja | null>(cajero, 'GET', '/caja')).body).toBeNull()

  // Al final: el libro de movimientos suma lo mismo que muestra cada depósito.
  const movs = await p.sql<{ deposito_id: string; tipo: string; total: number }>(
    'SELECT deposito_id, tipo, SUM(cantidad) AS total FROM movimientos WHERE producto_id = ? GROUP BY deposito_id, tipo ORDER BY deposito_id, tipo', prod.id)
  expect(movs).toEqual([
    { deposito_id: 'frio', tipo: 'produccion', total: 20 },
    { deposito_id: 'venta', tipo: 'produccion', total: 30 },
    { deposito_id: 'venta', tipo: 'venta', total: -12 },
  ])
  expect(await porDeposito(p, admin, 'chipitas', prod.id)).toEqual({ venta: 18, frio: 20 })
})
