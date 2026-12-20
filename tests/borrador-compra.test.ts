// Mati, 10/12: la compra que se está cargando queda en un borrador local (como la venta) y se recupera si la sesión
// vence. Nada se registra en el servidor hasta tocar «Guardar compra».
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  claveBorradorCompra, compraEmpezada, destinoAlEntrar, guardarBorradorCompra, leerBorradorCompra, resumenBorradorCompra,
  type BorradorCompra, type RenglonCompra,
} from '../src/cliente/borrador-compra'
import type { Proveedor } from '../src/shared/tipos'

const datos = new Map<string, string>()
beforeEach(() => {
  datos.clear()
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => datos.get(k) ?? null,
    setItem: (k: string, v: string) => void datos.set(k, v),
    removeItem: (k: string) => void datos.delete(k),
  })
})

const renglon = (r: Partial<RenglonCompra>): RenglonCompra => ({
  clave: 1, productoId: '', libre: false, detalle: '', cantidad: '', precio: 0, lote: '', vence: '', deposito: '', ...r,
})
const proveedor = { id: 'prov-1', nombre: 'Distribuidora Central', ruc: '80045678-3', telefono: '', notas: '', activo: true } as Proveedor

const compra: BorradorCompra = {
  proveedor, comprobante: '001-001-0001234', diaCompra: '2026-12-10', vencimiento: '2026-12-20', nota: 'Pedido semanal',
  renglones: [
    renglon({ clave: 4, productoId: 'prod-gaseosa', cantidad: '24', precio: 5000, deposito: 'comedor' }),
    renglon({ clave: 5, productoId: 'prod-gaseosa', cantidad: '12', precio: 5000, deposito: 'venta' }),
    renglon({ clave: 6, libre: true, detalle: 'Flete', precio: 15_000 }),
    renglon({ clave: 7, productoId: 'prod-queso', cantidad: '10,5', precio: 30_000, lote: 'LT-1', vence: '2027-01-10' }),
    renglon({ clave: 8 }), // la línea vacía del final
  ],
}

describe('borrador de la compra en curso', () => {
  it('se guarda por usuario con proveedor, factura, fechas y renglones (con su depósito de venta) y se recupera igual', () => {
    const clave = claveBorradorCompra('usr-cocina')
    expect(clave).not.toBe(claveBorradorCompra('usr-supervisor'))
    guardarBorradorCompra(clave, compra)
    expect(leerBorradorCompra(clave)).toEqual(compra)
    expect(leerBorradorCompra(claveBorradorCompra('usr-supervisor'))).toBeNull()
    // «Recuperamos la compra que quedó sin guardar (4 renglones · Gs. 510.000)»: 24×5.000 + 12×5.000 + flete + 10,5×30.000.
    expect(resumenBorradorCompra(compra)).toEqual({ renglones: 4, total: 120_000 + 60_000 + 15_000 + 315_000 })
  })

  it('sin nada cargado no se guarda; guardar o descartar lo borra', () => {
    const clave = claveBorradorCompra('u1')
    const vacia: BorradorCompra = { proveedor: null, comprobante: ' ', diaCompra: '2026-12-10', vencimiento: '', nota: '', renglones: [renglon({})] }
    expect(compraEmpezada(vacia)).toBe(false)
    guardarBorradorCompra(clave, vacia)
    expect(datos.has(clave)).toBe(false)
    // Solo el proveedor o la factura ya cuentan como compra empezada (lo mismo que pide confirmar al salir).
    expect(compraEmpezada({ ...vacia, comprobante: '001-1' })).toBe(true)
    guardarBorradorCompra(clave, compra)
    expect(datos.has(clave)).toBe(true)
    guardarBorradorCompra(clave, null)
    expect(leerBorradorCompra(clave)).toBeNull()
  })

  it('un borrador roto o con datos raros no se recupera (o se recupera solo lo que sirve)', () => {
    const clave = claveBorradorCompra('u1')
    datos.set(clave, '{roto')
    expect(leerBorradorCompra(clave)).toBeNull()
    datos.set(clave, JSON.stringify({ renglones: 'x' }))
    expect(leerBorradorCompra(clave)).toBeNull()
    datos.set(clave, JSON.stringify({ renglones: [{ clave: 'a', productoId: 'p' }, { clave: 2, productoId: 'p', libre: false, precio: -1 }] }))
    expect(leerBorradorCompra(clave)).toBeNull()
    datos.set(clave, JSON.stringify({
      proveedor: { nombre: 'sin id' }, comprobante: 3, diaCompra: 'ayer', vencimiento: null, nota: 'Nota',
      renglones: [compra.renglones[0], { clave: 9 }],
    }))
    expect(leerBorradorCompra(clave)).toEqual({ proveedor: null, comprobante: '', diaCompra: '', vencimiento: '', nota: 'Nota', renglones: [compra.renglones[0]] })
  })

  it('al volver a entrar con una compra sin guardar, va a «Nueva compra»; si no, a su inicio', () => {
    expect(destinoAlEntrar({ id: 'usr-cocina', rol: 'productor', sectores: ['cocina'] })).toBe('/')
    guardarBorradorCompra(claveBorradorCompra('usr-cocina'), compra)
    expect(destinoAlEntrar({ id: 'usr-cocina', rol: 'productor', sectores: ['cocina'] })).toBe('/compras/nueva')
    // Es de cada usuario.
    expect(destinoAlEntrar({ id: 'usr-supervisor', rol: 'supervisor' })).toBe('/')
    // Quien ya no puede cargar compras (le cambiaron el rol) va a su inicio.
    expect(destinoAlEntrar({ id: 'usr-cocina', rol: 'vendedor', puntos: ['frente'] })).toBe('/')
  })
})
