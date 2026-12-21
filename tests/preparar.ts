// Las pruebas comparten proceso (isolate: false en vitest.config.ts) para no recargar todo el código en cada
// archivo. Cada caso deja limpios el reloj, los globales y los espías para el siguiente.
import { afterEach, vi } from 'vitest'

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})
