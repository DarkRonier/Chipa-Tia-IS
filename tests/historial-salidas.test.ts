import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import * as sesion from '../src/cliente/sesion'
import Historial from '../src/pages/sector/Historial'
import type { Rol } from '../src/shared/tipos'

function abrir(rol: Rol) {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-20T12:00:00Z') })
  vi.spyOn(sesion, 'useUsuario').mockReturnValue({
    id: 'prueba', nombre: 'Prueba', usuario: 'prueba', rol, sectores: rol === 'productor' ? ['chiperia'] : [],
    puntos: [], activo: true, debeCambiarClave: false, tema: 'claro', creadoEn: '2026-12-01T12:00:00Z',
  })
  return renderToStaticMarkup(createElement(MemoryRouter, null, createElement(Historial)))
}

describe('Historial de salidas al abrir sin tocar los filtros', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.useRealTimers()
  })

  it('producción arranca con siete días incluso en Todas las salidas y sin elegir sucursal', () => {
    const html = abrir('productor')
    expect(html).toContain('Todas las salidas')
    expect(html).toContain('Desde: 14/12/2026')
    expect(html).toContain('Hasta: 20/12/2026')
    expect(html).not.toContain('Quitar filtros')
  })

  it.each(['admin', 'supervisor', 'dev'] as const)('%s mantiene el historial completo', (rol) => {
    const html = abrir(rol)
    expect(html).toContain('Desde: Sin límite')
    expect(html).toContain('Hasta: Sin límite')
  })
})
