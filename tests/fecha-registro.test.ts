import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Calendario } from '../src/components/Fecha'

describe('Calendario de registros de producción', () => {
  const mes = (valor: string, hoy: string, limites = {}) => renderToStaticMarkup(createElement(Calendario, { valor, hoy, ...limites, elegir: () => {} }))
  const dia = (html: string, n: number) => html.match(new RegExp(`<button [^>]*>${n}</button>`))?.[0] ?? ''
  it('Hasta no permite retroceder antes de Desde, pero admite el mismo día', () => {
    const html = mes('2026-12-19', '2026-12-19', { minimo: '2026-12-09' })
    expect(dia(html, 5)).toContain('disabled')
    expect(dia(html, 9)).not.toContain('disabled')
    expect(html).toMatch(/aria-label="Mes anterior"[^>]*disabled/)
  })
  it('Desde no supera Hasta ni mediante Hoy y abre el mes permitido si está vacío', () => {
    const html = mes('', '2026-12-19', { maximo: '2026-11-30', obligatorio: true })
    expect(html).toContain('noviembre')
    expect(html).toMatch(/aria-label="Mes siguiente"[^>]*disabled/)
    expect(html).toMatch(/<button [^>]*disabled[^>]*>Hoy/)
    expect(html).not.toContain('Limpiar')
    expect(dia(mes('2026-12-09', '2026-12-19', { maximo: '2026-12-09' }), 10)).toContain('disabled')
  })
  it('un vencimiento admite fechas futuras pero nunca anteriores a la compra', () => {
    const html = mes('', '2026-12-19', { minimo: '2026-12-12', futuro: true })
    expect(dia(html, 11)).toContain('disabled')
    expect(dia(html, 31)).not.toContain('disabled')
    expect(html).not.toMatch(/aria-label="Mes siguiente"[^>]*disabled/)
  })
  it('distingue el día elegido de hoy y solo bloquea el futuro', () => {
    const html = mes('2026-12-08', '2026-12-19')
    const boton = (n: number) => html.match(new RegExp(`<button [^>]*>${n}</button>`))?.[0] ?? ''
    expect(boton(8)).toContain('aria-pressed="true"')
    expect(boton(18)).not.toContain('disabled')
    expect(boton(19)).toContain('aria-current="date"')
    expect(boton(19)).not.toContain('disabled')
    expect(boton(20)).toContain('disabled')
    expect(boton(31)).toContain('disabled')
  })
  it('respeta febrero bisiesto y deja disponible el mes anterior completo', () => {
    const html = mes('2024-02-01', '2024-03-01')
    expect(html.match(/class="cal-dia"/g)).toHaveLength(29)
    expect(html).not.toContain('disabled')
  })
})
