// Ajuste rápido de la impresora (corrimiento de toda la factura guardado en esta computadora).
import { describe, expect, it } from 'vitest'
import {
  acotarCorrimiento, conCorrimiento, CORRIMIENTO_MAXIMO, describirCorrimiento, guardarCorrimiento, leerCorrimiento,
} from '../src/cliente/corrimiento'
import type { ConfigFactura } from '../src/shared/tipos'

const memoria = () => {
  const m = new Map<string, string>()
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k), m }
}

describe('corrimiento de la impresora', () => {
  it('se guarda redondeado a medio milímetro y vuelve igual', () => {
    const a = memoria()
    expect(leerCorrimiento(a)).toEqual({ x: 0, y: 0 })
    expect(guardarCorrimiento({ x: 1.26, y: -2.7 }, a)).toEqual({ x: 1.5, y: -2.5 })
    expect(leerCorrimiento(a)).toEqual({ x: 1.5, y: -2.5 })
    // Volver a cero borra lo guardado.
    guardarCorrimiento({ x: 0, y: 0 }, a)
    expect(a.m.size).toBe(0)
  })

  it('no pasa de ±3 cm y lo guardado roto se lee como cero', () => {
    expect(acotarCorrimiento({ x: 99, y: -99 })).toEqual({ x: CORRIMIENTO_MAXIMO, y: -CORRIMIENTO_MAXIMO })
    expect(acotarCorrimiento({ x: Number.NaN, y: -0.1 })).toEqual({ x: 0, y: 0 })
    const a = memoria()
    a.setItem('chipa-tia-corrimiento-impresora', '{roto')
    expect(leerCorrimiento(a)).toEqual({ x: 0, y: 0 })
    expect(leerCorrimiento(undefined)).toEqual({ x: 0, y: 0 })
  })

  it('se suma a los márgenes: mueve original y duplicado juntos', () => {
    const base = { margenIzquierdo: 2, margenSuperior: -1, duplicado: { x: 0, y: 165 } } as ConfigFactura
    expect(conCorrimiento(base, { x: 1.5, y: 3 })).toMatchObject({ margenIzquierdo: 3.5, margenSuperior: 2, duplicado: { x: 0, y: 165 } })
    expect(conCorrimiento(base, { x: 0, y: 0 })).toBe(base)
  })

  it('se describe en palabras', () => {
    expect(describirCorrimiento({ x: 0, y: 0 })).toBe('sin corrimiento')
    expect(describirCorrimiento({ x: 2, y: 1.5 })).toBe('2 mm a la derecha y 1,5 mm más abajo')
    expect(describirCorrimiento({ x: -0.5, y: -3 })).toBe('0,5 mm a la izquierda y 3 mm más arriba')
  })
})
