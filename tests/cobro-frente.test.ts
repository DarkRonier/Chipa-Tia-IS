import { describe, expect, it } from 'vitest'
import { calcularCobroFrente } from '../src/cliente/cobro-frente'
import { nuevaPrueba } from './ayuda'

const efectivo = (importe: number) => ({ medio: 'efectivo' as const, importe })
const tarjeta = (importe: number) => ({ medio: 'tarjeta' as const, importe })

describe('Cobro del frente por montos entregados', () => {
  it('una fila nueva vacía no modifica lo abonado ni el vuelto', () => {
    const cobro = calcularCobroFrente([efectivo(50_000), tarjeta(0)], 7000)
    expect(cobro).toMatchObject({ abonado: 50_000, vuelto: 43_000, valido: true,
      pagos: [efectivo(7000)], recibido: 50_000 })
  })

  it('una entrega parcial no se completa sola; sin efectivo no se genera vuelto', () => {
    expect(calcularCobroFrente([efectivo(0)], 7000)).toMatchObject({ abonado: 0, vuelto: 0, valido: false })
    expect(calcularCobroFrente([tarjeta(4000), efectivo(2000)], 7000)).toMatchObject({ abonado: 6000, vuelto: 0, valido: false })
    expect(calcularCobroFrente([tarjeta(8000)], 7000)).toMatchObject({ abonado: 8000, vuelto: 0, valido: false })
    expect(calcularCobroFrente([tarjeta(7000)], 7000)).toMatchObject({ abonado: 7000, vuelto: 0, valido: true, recibido: null })
    expect(calcularCobroFrente([efectivo(50_000)], 0)).toMatchObject({ abonado: 0, vuelto: 0, valido: true, pagos: [], recibido: null })
  })

  it('descuenta el vuelto solo del efectivo y registra los importes netos en caja', async () => {
    const p = await nuevaPrueba()
    const vendedor = await p.entrar('cajero')
    const productoId = 'prod-chiperia-01'
    await p.pedir(await p.entrar('admin'), 'PATCH', `/productos/${productoId}`, { precioVenta: 7000 })
    await p.pedir(vendedor, 'POST', '/caja/abrir', { fondoInicial: 0 })
    const cobro = calcularCobroFrente([tarjeta(3000), efectivo(10_000)], 7000)
    expect(cobro).toMatchObject({ abonado: 13_000, vuelto: 6000, valido: true })
    const r = await p.pedir(vendedor, 'POST', '/ventas', {
      items: [{ productoId, cantidad: 1 }], pagos: cobro.pagos, recibido: cobro.recibido,
    })
    expect(r.status).toBe(200)
    expect(r.body).toMatchObject({ total: 7000, recibido: 10_000, vuelto: 6000, pagos: [tarjeta(3000), efectivo(4000)] })
  })
})
