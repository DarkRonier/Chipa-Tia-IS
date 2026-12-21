import { describe, expect, it } from 'vitest'
import type { Usuario } from '../src/shared/tipos'
import { nuevaPrueba } from './ayuda'

describe('autenticación y usuarios', () => {
  it('no revela si el usuario existe y al salir revoca solo la sesión actual', async () => {
    const p = await nuevaPrueba()
    const malClave = await p.pedir(null, 'POST', '/auth/login', { usuario: 'cocina', clave: 'incorrecta' })
    const desconocido = await p.pedir(null, 'POST', '/auth/login', { usuario: 'nadie', clave: 'incorrecta' })
    expect(malClave).toMatchObject({ status: 401, body: { error: { codigo: 'credenciales' } } })
    expect(desconocido).toEqual(malClave)

    const celular = await p.entrar('Cocina')
    const equipo = await p.entrar('cocina')
    expect((await p.pedir(celular, 'GET', '/auth/yo')).body).toMatchObject({ usuario: 'cocina', rol: 'productor' })

    expect((await p.pedir(celular, 'POST', '/auth/logout')).status).toBe(200)
    expect((await p.pedir(celular, 'GET', '/auth/yo')).status).toBe(401)
    expect((await p.pedir(equipo, 'GET', '/auth/yo')).body.usuario).toBe('cocina')
  })

  it('una administradora nueva debe cambiar la clave temporal antes de operar', async () => {
    const p = await nuevaPrueba()
    const admin = await p.entrar('admin')
    const cuenta = { nombre: 'Ana', usuario: 'ana', rol: 'admin', clave: 'temporal9' }
    const alta = await p.pedir<Usuario>(admin, 'POST', '/usuarios', cuenta)
    expect(alta.body.debeCambiarClave).toBe(true)

    const inicial = await p.entrar(cuenta.usuario, cuenta.clave)
    const bloqueo = await p.pedir(inicial, 'GET', '/usuarios')
    expect(bloqueo).toMatchObject({ status: 403, body: { error: { codigo: 'debe_cambiar_clave' } } })

    const cambio = await p.pedir(inicial, 'POST', '/auth/clave', { actual: cuenta.clave, nueva: 'clave propia' })
    expect(cambio.status).toBe(200)
    expect((await p.pedir(inicial, 'GET', '/auth/yo')).status).toBe(401)
    expect((await p.pedir(cambio.body.token, 'GET', '/usuarios')).status).toBe(200)
    const reingreso = await p.pedir(null, 'POST', '/auth/login', { usuario: cuenta.usuario, clave: cuenta.clave })
    expect(reingreso.status).toBe(401)
  })

  it('el administrador asigna sectores o una sola caja, sin ver ni otorgar el rol dev', async () => {
    const p = await nuevaPrueba()
    const admin = await p.entrar('admin')
    const rosa = { nombre: 'Rosa', usuario: 'rosa', rol: 'productor', clave: 'empanada1' }
    expect((await p.pedir(admin, 'POST', '/usuarios', rosa)).status).toBe(400)
    const alta = await p.pedir<Usuario>(admin, 'POST', '/usuarios', { ...rosa, sectores: ['cocina'] })
    expect(alta.body).toMatchObject({ rol: 'productor', sectores: ['cocina'], puntos: [] })

    const sesion = await p.entrar(rosa.usuario, rosa.clave)
    const ruta = `/usuarios/${alta.body.id}`
    const dosCajas = await p.pedir(admin, 'PATCH', ruta, { rol: 'vendedor', puntos: ['frente', 'comedor'] })
    expect(dosCajas.status).toBe(400)
    const cambio = await p.pedir<Usuario>(admin, 'PATCH', ruta, { rol: 'vendedor', puntos: ['frente'] })
    expect(cambio.body).toMatchObject({ rol: 'vendedor', sectores: [], puntos: ['frente'] })
    expect((await p.pedir(sesion, 'GET', '/auth/yo')).status).toBe(401)

    expect((await p.pedir(admin, 'PATCH', ruta, { rol: 'dev' })).status).toBe(400)
    expect((await p.pedir(admin, 'PATCH', '/usuarios/usr-dev', { activo: false })).status).toBe(404)
    const lista = await p.pedir<Usuario[]>(admin, 'GET', '/usuarios')
    expect(lista.body).toContainEqual(expect.objectContaining({ id: alta.body.id, rol: 'vendedor' }))
    expect(lista.body).not.toContainEqual(expect.objectContaining({ rol: 'dev' }))
  })

  it('la baja confirmada conserva el registro para el historial y cierra todas sus sesiones', async () => {
    const p = await nuevaPrueba()
    const admin = await p.entrar('admin')
    const celular = await p.entrar('cocina')
    const equipo = await p.entrar('cocina')
    const ids = ['usr-cocina']

    const intento = await p.pedir(admin, 'POST', '/usuarios/borrar', { ids, clave: 'incorrecta' })
    expect(intento.status).toBe(400)
    expect((await p.pedir(celular, 'GET', '/auth/yo')).status).toBe(200)

    const baja = await p.pedir(admin, 'POST', '/usuarios/borrar', { ids, clave: '1234' })
    expect(baja).toEqual({ status: 200, body: { borrados: 1 } })
    expect((await p.pedir(celular, 'GET', '/auth/yo')).status).toBe(401)
    expect((await p.pedir(equipo, 'GET', '/auth/yo')).status).toBe(401)
    const login = await p.pedir(null, 'POST', '/auth/login', { usuario: 'cocina', clave: '1234' })
    expect(login.status).toBe(401)

    const [fila] = await p.sql('SELECT activo, borrado_en FROM usuarios WHERE id = ?', 'usr-cocina')
    expect(fila).toEqual({ activo: 0, borrado_en: expect.any(String) })
    expect(await p.sql('SELECT 1 FROM sesiones WHERE usuario_id = ?', 'usr-cocina')).toEqual([])
  })
})
