import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    testTimeout: 20_000,
    // Los hilos reutilizan el código cargado entre archivos.
    // Cada prueba sigue teniendo su propia base (ver tests/ayuda.ts) y tests/preparar.ts limpia lo global.
    pool: 'threads',
    isolate: false,
    setupFiles: ['tests/preparar.ts'],
  },
})
