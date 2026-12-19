import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Calendario } from '../src/pages/admin/FechaRegistro'

describe('Calendario de registros de producción', () => {
  const mes = (valor: string, hoy: string) => renderToStaticMarkup(createElement(Calendario, { valor, hoy, elegir: () => {} }))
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
