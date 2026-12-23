import initSqlJs from 'sql.js'
import { ENCABEZADOS_EXPORTACION, filasExportacion } from '../src/cliente/productos'
import { expect, it } from 'vitest'
import type { Deposito, Producto } from '../src/shared/tipos'
import { nuevaPrueba, ok } from './ayuda'

it('el código de depósito es opcional, conserva ceros y no se repite al crear ni editar', async () => {
  const { entrar, pedir, sql } = await nuevaPrueba()
  const dev = await entrar('dev')
  const admin = await entrar('admin')
  const d = ok(await pedir<Deposito>(dev, 'POST', '/depositos', { nombre: 'Prueba', codigo: ' 00a ' }))
  expect(d.codigo).toBe('00a')
  expect((await pedir(dev, 'POST', '/depositos', { nombre: 'Otro', codigo: '00A' })).status).toBe(409)
  expect((await pedir(admin, 'PATCH', '/depositos/venta', { codigo: '00A' })).status).toBe(409)
  await expect(sql("UPDATE depositos SET codigo = '00A' WHERE id = 'venta'")).rejects.toThrow(/UNIQUE/)
  const ruta = `/depositos/${d.id}`
  expect(ok(await pedir(admin, 'PATCH', ruta, { codigo: '00A' })).codigo).toBe('00A')
  expect(ok(await pedir<Deposito[]>(admin, 'GET', '/depositos')).find(x => x.id === d.id)?.codigo).toBe('00A')
  expect(ok(await pedir(admin, 'PATCH', ruta, { codigo: '  ' })).codigo).toBeNull()
  expect((await pedir(admin, 'PATCH', ruta, { codigo: 123 })).status).toBe(400)
  expect((await pedir(dev, 'POST', '/depositos', { nombre: 'Otro', codigo: 'x'.repeat(31) })).status).toBe(400)
})

it('0046 solo precarga los seis pares de id y nombre originales, nunca renombrados o virtuales', async () => {
  const { sql } = await nuevaPrueba()
  expect(await sql('SELECT id, codigo FROM depositos WHERE codigo IS NOT NULL ORDER BY id')).toEqual([
    { id: 'c2', codigo: 'C2' }, { id: 'd1', codigo: 'D1' }, { id: 'd2', codigo: 'D2' },
    { id: 'd3', codigo: 'D3' }, { id: 'd4', codigo: 'D4' }, { id: 'frio', codigo: 'C1' },
  ])
  const SQL = await initSqlJs()
  const db = new SQL.Database()
  const migraciones = import.meta.glob<string>('../migrations/*.sql', { query: '?raw', import: 'default', eager: true })
  for (const ruta of Object.keys(migraciones).sort()) {
    if (ruta.includes('/0046_')) {
      db.exec("UPDATE depositos SET nombre = 'Renombrado' WHERE id = 'frio'; UPDATE depositos SET nombre = 'C1' WHERE id = 'd1'")
      db.exec(migraciones[ruta])
      break
    }
    db.exec(migraciones[ruta])
  }
  expect(db.exec("SELECT codigo FROM depositos WHERE id IN ('frio', 'd1', 'venta', 'materia_prima')")[0].values)
    .toEqual([[null], [null], [null], [null]])
  db.close()
})

const datos = { nombre: 'Prueba de ubicación', sector: 'cocina' }

it('el supervisor elige, conserva y quita el depósito sin afectar movimientos', async () => {
  const { entrar, pedir, sql } = await nuevaPrueba()
  const token = await entrar('supervisor')
  const p = ok(await pedir<Producto>(token, 'POST', '/productos', { ...datos, depositoDefaultId: 'frio' }))
  expect(p.depositoDefaultId).toBe('frio')
  const ruta = `/productos/${p.id}`
  expect(ok(await pedir(token, 'PATCH', ruta, { nombre: 'Renombrado' })).depositoDefaultId).toBe('frio')
  expect(ok(await pedir(token, 'PATCH', ruta, { depositoDefaultId: 'd2' })).depositoDefaultId).toBe('d2')
  expect(ok(await pedir<Producto[]>(token, 'GET', '/productos')).find(x => x.id === p.id)?.depositoDefaultId).toBe('d2')
  expect(ok(await pedir(token, 'PATCH', ruta, { depositoDefaultId: null })).depositoDefaultId).toBeNull()
  expect(await sql('SELECT id FROM movimientos WHERE producto_id = ?', p.id)).toEqual([])
})

it('rechaza depósitos inexistentes, inactivos, dados de baja y valores no textuales', async () => {
  const { entrar, pedir, sql } = await nuevaPrueba()
  const token = await entrar('admin')
  await sql("UPDATE depositos SET activo = 0 WHERE id = 'd1'")
  await sql("UPDATE depositos SET borrado_en = '2026-12-01' WHERE id = 'd2'")
  const p = ok(await pedir(token, 'POST', '/productos', datos))
  expect(p.depositoDefaultId).toBeNull()
  for (const depositoDefaultId of ['no-existe', 'd1', 'd2', 'materia_prima', 1]) {
    expect((await pedir(token, 'POST', '/productos', { ...datos, nombre: 'Otro', depositoDefaultId })).status).toBe(400)
    expect((await pedir(token, 'PATCH', `/productos/${p.id}`, { depositoDefaultId })).status).toBe(400)
  }
  expect(await sql('PRAGMA foreign_key_list(productos)')).toContainEqual(expect.objectContaining({
    table: 'depositos', from: 'deposito_default_id', to: 'id',
  }))
})

it('no permite borrar ni desactivar un depósito predeterminado hasta desvincularlo', async () => {
  const { entrar, pedir, sql } = await nuevaPrueba()
  const token = await entrar('dev')
  const p = ok(await pedir(token, 'POST', '/productos', { ...datos, depositoDefaultId: 'd1' }))
  expect((await pedir(token, 'DELETE', '/depositos/d1')).status).toBe(409)
  await expect(sql("UPDATE depositos SET activo = 0 WHERE id = 'd1'")).rejects.toThrow(/DEPOSITO_EN_USO/)
  ok(await pedir(token, 'PATCH', `/productos/${p.id}`, { depositoDefaultId: null }))
  ok(await pedir(token, 'DELETE', '/depositos/d1'))
})

it('los permisos de productos no habilitan cambiar códigos ni crear depósitos', async () => {
  const { entrar, pedir } = await nuevaPrueba()
  const supervisor = await entrar('supervisor')
  const cocina = await entrar('cocina')
  expect((await pedir(supervisor, 'PATCH', '/depositos/d1', { codigo: null })).status).toBe(403)
  expect((await pedir(await entrar('admin'), 'POST', '/depositos', { nombre: 'Otro', codigo: 'D1' })).status).toBe(403)
  const p = ok(await pedir(supervisor, 'POST', '/productos', datos))
  expect((await pedir(cocina, 'PATCH', `/productos/${p.id}`, { depositoDefaultId: 'd1' })).status).toBe(403)
  expect((await pedir(cocina, 'POST', '/productos', { ...datos, depositoDefaultId: 'd1' })).status).toBe(403)
})

it('omite sector y depósito en el CSV de productos', async () => {
  const { entrar, pedir } = await nuevaPrueba()
  const token = await entrar('admin')
  const p = ok(await pedir<Producto>(token, 'POST', '/productos', { ...datos, depositoDefaultId: 'frio' }))
  const filas = filasExportacion([p, { ...p, depositoDefaultId: null }], {
    sector: () => 'Sector de prueba', categoria: id => id ?? '', sectoresCategoria: () => [p.sector],
  })
  expect(ENCABEZADOS_EXPORTACION).not.toContain('Sector')
  expect(ENCABEZADOS_EXPORTACION).not.toContain('Depósito predeterminado')
  expect(filas[0]).toHaveLength(ENCABEZADOS_EXPORTACION.length)
  expect(filas[0]).not.toContain('Sector de prueba')
  expect(filas[0]).toEqual(filas[1])
})
