import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { claveCarga, guardarCarga, leerCarga, esProduccion, esSalida, type CargaProduccion } from '../src/cliente/borrador-carga'

const datos = new Map<string, string>()
const clave = claveCarga('produccion', 'uno', 'chipitas')
const produccion: CargaProduccion = {
  turno: 'noche', tabla: 'sale', entra: [{ id: 'lote-1', cantidad: '12,50' }],
  sale: [{ clave: 1, productoId: 'p', cantidad: '', destino: 'venta' }, { clave: 2, productoId: 'p', cantidad: '8', destino: 'frio' }],
}

beforeEach(() => {
  datos.clear()
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => datos.get(k) ?? null,
    setItem: (k: string, v: string) => datos.set(k, v),
    removeItem: (k: string) => datos.delete(k),
  })
})
afterEach(() => { vi.unstubAllGlobals() })

describe('Respaldo de cargas', () => {
  it('conserva turno, tabla activa, lotes, destinos y cantidades sin terminar', () => {
    expect(guardarCarga(clave, produccion)).toBe(true)
    expect(leerCarga(clave, esProduccion)).toEqual(produccion)
    expect(leerCarga(claveCarga('produccion', 'dos', 'chipitas'), esProduccion)).toBeNull()
    expect(leerCarga(claveCarga('produccion', 'uno', 'cocina'), esProduccion)).toBeNull()
  })
  it('separa venta y envío y al limpiar no afecta las demás cargas', () => {
    const envio = claveCarga('envio', 'uno', 'chipitas')
    const venta = claveCarga('salida', 'uno', 'chipitas')
    const b = { desde: 'frio', hacia: 'suc-centro', lineas: [{ clave: 1, productoId: 'p', lote: 'CS-1', cantidad: 2 }] }
    guardarCarga(envio, b)
    guardarCarga(venta, { ...b, hacia: 'venta' })
    expect(leerCarga(envio, esSalida)).toEqual(b)
    expect(guardarCarga(envio, null)).toBe(true)
    expect(leerCarga(envio, esSalida)).toBeNull()
    expect(leerCarga(venta, esSalida)?.hacia).toBe('venta')
  })
  it('descarta formatos dañados y avisa si el navegador no permite guardar', () => {
    for (const valor of ['{', 'null', JSON.stringify({ ...produccion, entra: [null] }), JSON.stringify({ ...produccion, sale: [{ cantidad: 7 }] })]) {
      datos.set(clave, valor)
      expect(leerCarga(clave, esProduccion)).toBeNull()
    }
    expect(esSalida({ desde: 'frio', hacia: '', lineas: [null] })).toBe(false)
    vi.stubGlobal('localStorage', { setItem: () => { throw Error('Sin espacio') } })
    expect(guardarCarga(clave, produccion)).toBe(false)
  })
})
