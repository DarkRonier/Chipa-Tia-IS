// Etiqueta del modo super-administrador: los minutos que quedan nunca pasan de lo que dura el modo.
import { describe, expect, it } from 'vitest'
import { minutosQuedan } from '../src/components/EtiquetaSuper'
import { MINUTOS_SUPER } from '../src/shared/permisos'

describe('etiqueta del modo super', () => {
  it('cuenta los minutos hacia arriba, sin pasar de MINUTOS_SUPER', () => {
    const ahora = Date.parse('2026-12-10T12:00:00.000Z')
    const en = (ms: number) => new Date(ahora + ms).toISOString()
    // Recién activado, con la hora de referencia unos segundos vieja: antes decía «quedan 31 min».
    expect(minutosQuedan(en(MINUTOS_SUPER * 60_000 + 5_000), ahora)).toBe(MINUTOS_SUPER)
    expect(minutosQuedan(en(MINUTOS_SUPER * 60_000), ahora)).toBe(MINUTOS_SUPER)
    expect(minutosQuedan(en(10 * 60_000 + 1), ahora)).toBe(11)
    expect(minutosQuedan(en(1_000), ahora)).toBe(1)
    expect(minutosQuedan(en(0), ahora)).toBe(0)
    expect(minutosQuedan(en(-60_000), ahora)).toBe(0)
  })
})
