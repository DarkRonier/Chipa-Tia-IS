// Cinco roles (Mati, 2026-12-18): Dev, Administrador, Supervisor, Vendedor y Productor. Los tres primeros ven todo;
// Vendedor y Productor, solo lo que tienen permitido (cajas o sectores, uno o varios).
import { readdirSync, readFileSync } from 'node:fs'
import initSqlJs from 'sql.js'
import { describe, expect, it } from 'vitest'
import { D1SqlJs } from '../src/demo/d1-sqljs'
import { menuDe } from '../src/cliente/menu'
import { esDev, permisosDe, puede } from '../src/shared/permisos'
import type { Caja, Producto, Usuario } from '../src/shared/tipos'
import { nuevaPrueba } from './ayuda'

const CHIPITAS = { 'X-Sector': 'chipitas' }
const PANADERIA = { 'X-Sector': 'panaderia' }

describe('productor con varios sectores', () => {
  it('trabaja en el sector que eligió (cabecera X-Sector), siempre uno de los suyos', async () => {
    const p = await nuevaPrueba()
    // La demo ya no trae un productor de varios sectores (Mati, 2026-12-18): Chipitas recibe también Panadería.
    await p.sql("INSERT INTO usuarios_alcance (usuario_id, alcance) VALUES ('usr-chipitas', 'panaderia')")
    const t = await p.entrar('sticks')
    const yo = (await p.pedir<Usuario>(t, 'GET', '/auth/yo')).body
    expect(yo).toMatchObject({ rol: 'productor', sectores: ['chipitas', 'panaderia'], puntos: [] })

    // Sin elegir, el primero de los suyos.
    const sinElegir = (await p.pedir<Producto[]>(t, 'GET', '/productos')).body
    expect(sinElegir.length).toBeGreaterThan(0)
    expect(sinElegir.filter((x) => x.tipo === 'elaborado').every((x) => x.sector === 'chipitas')).toBe(true)
    // Eligiendo Panadería, ve y carga lo de Panadería.
    const pan = (await p.pedir<Producto[]>(t, 'GET', '/productos', undefined, PANADERIA)).body
    expect(pan.filter((x) => x.tipo === 'elaborado').every((x) => x.sector === 'panaderia')).toBe(true)
    const carga = await p.pedir(t, 'POST', '/producciones', { turno: 'dia', items: [{ productoId: 'prod-panaderia-01', cocinado: 10, guardado: 0 }] }, PANADERIA)
    expect(carga.status, JSON.stringify(carga.body)).toBe(200)
    expect(carga.body.sector).toBe('panaderia')
    // También puede pedir el otro de los suyos por el filtro, pero nunca uno ajeno.
    expect((await p.pedir(t, 'GET', '/productos?sector=panaderia', undefined, CHIPITAS)).status).toBe(200)
    expect((await p.pedir(t, 'GET', '/productos?sector=cocina')).status).toBe(403)
    // Un sector ajeno en la cabecera no cuenta: vuelve al primero de los suyos.
    const ajeno = (await p.pedir<Producto[]>(t, 'GET', '/productos', undefined, { 'X-Sector': 'cocina' })).body
    expect(ajeno.filter((x) => x.tipo === 'elaborado').every((x) => x.sector === 'chipitas')).toBe(true)
    // Chipitas y Panadería llevan lotes (CS, PN): ve los lotes.
    expect((await p.pedir(t, 'GET', '/lotes-mp')).status).toBe(200)
    // Cocina no lleva lote.
    expect((await p.pedir(await p.entrar('cocina'), 'GET', '/lotes-mp')).status).toBe(403)
  })

  it('lotes sin trazabilidad si uno de sus sectores lleva lote (Chipería, Chipitas, Panadería); el menú le ofrece elegir entre los suyos', () => {
    const conChiperia = { rol: 'productor' as const, sectores: ['chiperia', 'cocina'] as const }
    expect(puede(conChiperia, 'lotes.ver')).toBe(true)
    expect(puede(conChiperia, 'trazabilidad.ver')).toBe(false)
    expect(puede({ rol: 'productor', sectores: ['chipitas', 'panaderia'] }, 'lotes.ver')).toBe(true)
    expect(puede({ rol: 'productor', sectores: ['cocina'] }, 'lotes.ver')).toBe(false)
    const sectores = [{ id: 'chipitas' as const, nombre: 'Chipitas' }, { id: 'panaderia' as const, nombre: 'Panadería' }]
    const grupos = menuDe({ rol: 'productor', sectores: ['chipitas', 'panaderia'] }, false, sectores)
    expect(grupos[0]).toMatchObject({ titulo: 'Mis sectores' })
    expect(grupos[0].opciones.map((o) => o.sector)).toEqual(['chipitas', 'panaderia'])
    // Con un solo sector, no hay nada que elegir.
    expect(menuDe({ rol: 'productor', sectores: ['cocina'] }, false, [{ id: 'cocina', nombre: 'Cocina' }]).map((g) => g.titulo)).not.toContain('Mis sectores')
  })
})

describe('vendedor', () => {
  it('vende en sus cajas: el de las dos elige con ?punto=, los de una no pueden tocar la otra', async () => {
    const p = await nuevaPrueba()
    // La demo ya no trae un vendedor de las dos cajas (Mati, 2026-12-18): se arma uno.
    await p.sql(`INSERT INTO usuarios (id, nombre, usuario, clave_hash, rol, activo, creado_en)
      SELECT 'usr-ambas', 'Dos cajas', 'ambas', clave_hash, 'vendedor', 1, creado_en FROM usuarios WHERE id = 'usr-cajero'`)
    await p.sql("INSERT INTO usuarios_alcance (usuario_id, alcance) VALUES ('usr-ambas', 'frente'), ('usr-ambas', 'comedor')")
    const ambas = await p.entrar('ambas')
    const frente = await p.pedir<Caja>(ambas, 'POST', '/caja/abrir', { fondoInicial: 1000 })
    expect(frente.body.punto).toBe('frente')
    const comedor = await p.pedir<Caja>(ambas, 'POST', '/caja/abrir?punto=comedor', { fondoInicial: 2000 })
    expect(comedor.status, JSON.stringify(comedor.body)).toBe(200)
    expect(comedor.body.punto).toBe('comedor')
    // Con el comedor maneja las mesas.
    expect((await p.pedir(ambas, 'GET', '/mesas')).status).toBe(200)

    const cajero = await p.entrar('cajero')
    expect((await p.pedir(cajero, 'GET', '/caja?punto=comedor')).status).toBe(403)
    expect((await p.pedir(cajero, 'GET', '/mesas')).status).toBe(403)
    expect((await p.pedir<Caja>(cajero, 'GET', '/caja')).body.punto).toBe('frente')
    const delComedor = await p.entrar('comedor')
    expect((await p.pedir<Caja>(delComedor, 'GET', '/caja')).body.punto).toBe('comedor')
    expect((await p.pedir(delComedor, 'POST', '/caja/cerrar?punto=frente', { contado: 1000 })).status).toBe(403)
  })
})

describe('Dev', () => {
  it('tiene todo lo del administrador y, siempre, lo que antes era el modo super-administrador', async () => {
    expect(permisosDe({ rol: 'dev' })).toEqual(permisosDe({ rol: 'admin' }))
    expect(esDev({ rol: 'dev' })).toBe(true)
    expect(esDev({ rol: 'admin' })).toBe(false)
    const p = await nuevaPrueba()
    const dev = await p.entrar('dev')
    const admin = await p.entrar('admin')
    for (const [ruta, cuerpo] of [['/mesas', { nombre: 'Mesa 1' }], ['/depositos', { nombre: 'Cámara 2' }], ['/sucursales', { nombre: 'Sucursal Nueva' }]] as const) {
      expect((await p.pedir(admin, 'POST', ruta, cuerpo)).status, ruta).toBe(403)
      expect((await p.pedir(dev, 'POST', ruta, cuerpo)).status, ruta).toBe(200)
    }
    // El modo super-administrador ya no existe.
    expect((await p.pedir(admin, 'POST', '/auth/super', { clave: '1234' })).status).toBe(404)
    // Cambia su propia contraseña, como el administrador.
    expect((await p.pedir(dev, 'POST', '/auth/clave', { actual: '1234', nueva: 'otra-clave-1' })).status).toBe(200)
  })
})

describe('usuarios con alcance', () => {
  it('el productor y el vendedor necesitan al menos un sector o una caja; los demás no llevan', async () => {
    const p = await nuevaPrueba()
    const admin = await p.entrar('admin')
    const base = { nombre: 'Nuevo', clave: 'segura123' }
    expect((await p.pedir(admin, 'POST', '/usuarios', { ...base, usuario: 'n1', rol: 'productor' })).status).toBe(400)
    expect((await p.pedir(admin, 'POST', '/usuarios', { ...base, usuario: 'n1', rol: 'productor', sectores: [] })).status).toBe(400)
    expect((await p.pedir(admin, 'POST', '/usuarios', { ...base, usuario: 'n1', rol: 'productor', sectores: ['frente'] })).status).toBe(400)
    expect((await p.pedir(admin, 'POST', '/usuarios', { ...base, usuario: 'n1', rol: 'vendedor', puntos: ['chiperia'] })).status).toBe(400)
    const prod = await p.pedir<Usuario>(admin, 'POST', '/usuarios', { ...base, usuario: 'n1', rol: 'productor', sectores: ['cocina', 'chiperia', 'cocina'] })
    expect(prod.body).toMatchObject({ rol: 'productor', sectores: ['chiperia', 'cocina'], puntos: [] })
    const sup = await p.pedir<Usuario>(admin, 'POST', '/usuarios', { ...base, usuario: 'n2', rol: 'supervisor', sectores: ['cocina'] })
    expect(sup.body).toMatchObject({ rol: 'supervisor', sectores: [], puntos: [] })
    // Pasarlo a vendedor pide las cajas; con ellas, deja de tener sectores.
    expect((await p.pedir(admin, 'PATCH', `/usuarios/${prod.body.id}`, { rol: 'vendedor' })).status).toBe(400)
    const vend = await p.pedir<Usuario>(admin, 'PATCH', `/usuarios/${prod.body.id}`, { rol: 'vendedor', puntos: ['comedor'] })
    expect(vend.body).toMatchObject({ rol: 'vendedor', puntos: ['comedor'], sectores: [] })
    expect(await p.sql('SELECT alcance FROM usuarios_alcance WHERE usuario_id = ?', prod.body.id)).toEqual([{ alcance: 'comedor' }])
    // Cambiarle solo las cajas también corta su sesión, para que entre con el menú nuevo.
    const t = await p.entrar('n1', 'segura123')
    // Cada vendedor tiene una sola caja (Mati, 2026-12-18).
    expect((await p.pedir(admin, 'PATCH', `/usuarios/${prod.body.id}`, { puntos: ['frente', 'comedor'] })).status).toBe(400)
    expect((await p.pedir<Usuario>(admin, 'PATCH', `/usuarios/${prod.body.id}`, { puntos: ['frente'] })).body.puntos).toEqual(['frente'])
    expect((await p.pedir(t, 'GET', '/auth/yo')).status).toBe(401)
  })

  it('un productor sin sectores no entra', async () => {
    const p = await nuevaPrueba()
    await p.sql("DELETE FROM usuarios_alcance WHERE usuario_id = 'usr-cocina'")
    const r = await p.pedir(null, 'POST', '/auth/login', { usuario: 'cocina', clave: '1234' })
    expect(r.status).toBe(403)
    expect(r.body.error.codigo).toBe('sin_alcance')
  })
})

describe('migración 0029', () => {
  it('pasa los usuarios de los roles viejos a productor y vendedor con su sector o su caja', async () => {
    const SQL = await initSqlJs()
    const d1 = new D1SqlJs(new SQL.Database())
    const dir = new URL('../migrations/', import.meta.url)
    const nombres = readdirSync(dir).filter((n) => n.endsWith('.sql')).sort()
    const hasta = nombres.indexOf('0029_cinco_roles.sql')
    for (const n of nombres.slice(0, hasta)) d1.exec(readFileSync(new URL(n, dir), 'utf8'))
    const viejos = ['chiperia', 'chipitas', 'panaderia', 'cocina', 'supervisor', 'cajero', 'caja_comedor', 'admin']
    for (const rol of viejos) {
      d1.db.run("INSERT INTO usuarios (id, nombre, usuario, clave_hash, rol, creado_en) VALUES (?, ?, ?, 'x', ?, '2026-12-01')", [`u-${rol}`, rol, rol, rol])
    }
    d1.db.run("INSERT INTO sesiones (token_hash, usuario_id, creada_en, vence_en) VALUES ('t', 'u-cajero', '2026-12-01', '2027-01-01')")
    // Como en D1, cada migración corre dentro de una transacción (así las claves foráneas diferidas se revisan al final).
    for (const n of nombres.slice(hasta)) d1.exec(`BEGIN;\n${readFileSync(new URL(n, dir), 'utf8')}\nCOMMIT;`)
    const filas = d1.db.exec(`SELECT u.usuario, u.rol, a.alcance FROM usuarios u LEFT JOIN usuarios_alcance a ON a.usuario_id = u.id ORDER BY u.rowid`)[0].values
    expect(filas).toEqual([
      ['chiperia', 'productor', 'chiperia'], ['chipitas', 'productor', 'chipitas'], ['panaderia', 'productor', 'panaderia'],
      ['cocina', 'productor', 'cocina'], ['supervisor', 'supervisor', null], ['cajero', 'vendedor', 'frente'],
      ['caja_comedor', 'vendedor', 'comedor'], ['admin', 'admin', null],
    ])
    // Las sesiones abiertas siguen valiendo (apuntan al mismo usuario).
    expect(d1.db.exec('SELECT usuario_id FROM sesiones')[0].values).toEqual([['u-cajero']])
  })
})
