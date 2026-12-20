// Tema claro / oscuro: lo que se elige en Configuración tiene que ser lo que index.html aplica al recargar.
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { CLAVE_TEMA, guardarTema, leerTema } from '../src/cliente/tema'
import { nuevaPrueba } from './ayuda'

const memoria = () => {
  const m = new Map<string, string>()
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) }
}

describe('tema en la cuenta', () => {
  it('cada usuario guarda el suyo y le vuelve al entrar de nuevo', async () => {
    const p = await nuevaPrueba()
    const cocina = await p.entrar('cocina')
    expect((await p.pedir(cocina, 'GET', '/auth/yo')).body.tema).toBe('claro')
    const r = await p.pedir(cocina, 'PUT', '/auth/tema', { tema: 'oscuro' })
    expect(r.status).toBe(200)
    expect(r.body).toEqual({ tema: 'oscuro' })
    // Otra sesión del mismo usuario (otro aparato) lo recibe al entrar.
    const otra = await p.pedir(null, 'POST', '/auth/login', { usuario: 'cocina', clave: '1234' })
    expect(otra.body.usuario.tema).toBe('oscuro')
    expect((await p.pedir(otra.body.token, 'GET', '/auth/yo')).body.tema).toBe('oscuro')
    // El de los demás no cambia.
    expect((await p.pedir(await p.entrar('admin'), 'GET', '/auth/yo')).body.tema).toBe('claro')
  })

  it('rechaza un aspecto desconocido y pide sesión', async () => {
    const p = await nuevaPrueba()
    const t = await p.entrar('cocina')
    expect((await p.pedir(t, 'PUT', '/auth/tema', { tema: 'rosa' })).status).toBe(400)
    expect((await p.pedir(null, 'PUT', '/auth/tema', { tema: 'oscuro' })).status).toBe(401)
    expect((await p.pedir(t, 'GET', '/auth/yo')).body.tema).toBe('claro')
  })
})

describe('tema del aparato', () => {
  it('sin elección es claro, y lo elegido vuelve igual', () => {
    const a = memoria()
    expect(leerTema(a)).toBe('claro')
    guardarTema('oscuro', a)
    expect(leerTema(a)).toBe('oscuro')
    guardarTema('sistema', a)
    expect(leerTema(a)).toBe('sistema')
  })

  it('index.html lee la misma clave que guarda Configuración', () => {
    expect(readFileSync('index.html', 'utf8')).toContain(`localStorage.getItem('${CLAVE_TEMA}')`)
  })

  // La demo /dev/ se arma con scripts/separar-demo.sh, que cambia el prefijo de las claves en los archivos que
  // lista. index.html no se toca, así que la clave del tema no puede vivir en ninguno de esos archivos.
  it('la demo de dev no le cambia la clave solo de un lado', () => {
    const script = readFileSync('scripts/separar-demo.sh', 'utf8')
    const listados = [...script.matchAll(/^\s+(src\/\S+)/gm)].map((m) => m[1])
    expect(listados.length).toBeGreaterThan(3)
    expect(listados).not.toContain('src/cliente/tema.ts')
    for (const a of listados) expect(readFileSync(a, 'utf8'), a).not.toContain(CLAVE_TEMA)
  })
})
