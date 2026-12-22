import { expect, it } from 'vitest'
import { ensayarMigraciones } from '../scripts/ensayar-migraciones'
import purga from '../scripts/purga-entrega.sql?raw'
import { cargarHistorialDemo } from '../src/demo/historial'
import type { Copia, Exportacion } from '../src/shared/tipos'
import { nuevaPrueba } from './ayuda'

it('el registro pagina más de 500 cambios después de filtrar por el día de Paraguay', async () => {
  const { entrar, pedir, d1 } = await nuevaPrueba()
  const admin = await entrar('admin')
  const supervisor = await entrar('supervisor')
  d1.db.run(`WITH RECURSIVE n(i) AS (VALUES(1) UNION ALL SELECT i+1 FROM n WHERE i<803)
    INSERT INTO auditoria (id, tabla, registro_id, accion, usuario_id, fecha)
    SELECT 'audit-'||i, 'muestra', 'r', 'crear', 'usr-admin',
      CASE WHEN i=1 THEN '2026-12-21T02:59:59.999Z' WHEN i=2 THEN '2026-12-21T03:00:00.000Z'
           WHEN i<=502 THEN '2026-12-22T02:59:59.999Z' ELSE '2026-12-22T03:00:00.000Z' END FROM n`)
  const ruta = '/auditoria?tabla=muestra&desde=2026-12-21&hasta=2026-12-21&pagina='
  expect((await pedir(supervisor, 'GET', ruta + '1')).status).toBe(403)
  expect((await pedir(admin, 'GET', ruta + '0')).status).toBe(400)
  const ultima = await pedir(admin, 'GET', ruta + '11')
  expect(ultima.body).toMatchObject({ total: 501, paginas: 11, registros: [{ id: 'audit-2' }] })
  const primera = await pedir(admin, 'GET', ruta + '1')
  expect(primera.body.registros).toHaveLength(50)
  expect(primera.body.registros.every((f: { fecha: string }) => f.fecha === '2026-12-22T02:59:59.999Z')).toBe(true)
})

it('la exportación y el respaldo descargado contienen datos de negocio sin credenciales ni fotos', async () => {
  const { entrar, pedir, sql } = await nuevaPrueba()
  const admin = await entrar('admin')
  const cajero = await entrar('cajero')
  const cliente = { nombre: 'Cliente de prueba', ruc: '1010-1' }
  expect((await pedir(cajero, 'POST', '/ventas/clientes/nuevo', cliente)).status).toBe(200)
  await sql(`INSERT INTO archivos (clave, tipo, datos, bytes, creado_en)
    VALUES ('fotos/x.jpg', 'image/jpeg', 'QUJD', 3, '2026-10-10T10:00:00.000Z')`)

  const exportacion = await pedir<Exportacion>(admin, 'GET', '/exportar')
  expect(exportacion.status).toBe(200)
  const { tablas } = exportacion.body
  expect(tablas.clientes).toMatchObject([cliente])
  expect(tablas.usuarios).toContainEqual(expect.objectContaining({ id: 'usr-admin' }))
  expect(tablas.archivos).toEqual([{
    clave: 'fotos/x.jpg', tipo: 'image/jpeg', bytes: 3, creado_en: '2026-10-10T10:00:00.000Z',
  }])
  expect(tablas).not.toHaveProperty('sesiones')

  const copia = await pedir<Copia>(admin, 'POST', '/copias')
  expect(copia.status).toBe(200)
  const ruta = `/copias/${encodeURIComponent(copia.body.clave)}`
  const descarga = await pedir<Exportacion>(admin, 'GET', ruta)
  expect(descarga.status).toBe(200)
  expect(descarga.body.tablas).toEqual(tablas)
  const contenido = JSON.stringify([exportacion.body, descarga.body])
  expect(contenido).not.toMatch(/clave_hash|pbkdf2|token_hash|"sesiones"|QUJD/)
  expect(contenido).not.toContain(admin)
  expect(contenido).not.toContain(cajero)
})

it('el ensayo de migraciones protege los saldos por depósito y los scripts respetan el límite UNION de D1', async () => {
  const copia = `
    CREATE TABLE usuarios(id TEXT PRIMARY KEY);
    CREATE TABLE movimientos(producto_id TEXT, deposito_id TEXT, cantidad INTEGER);
    INSERT INTO movimientos VALUES ('p', 'uno', 3), ('p', 'dos', 7);
    CREATE TABLE cajas(id TEXT);
    CREATE TABLE ventas(id TEXT);
    CREATE TABLE compras(id TEXT);
    CREATE TABLE producciones(id TEXT);
  `
  const agregarColumna = 'ALTER TABLE usuarios ADD COLUMN tema TEXT;'
  await expect(ensayarMigraciones(copia, [agregarColumna])).resolves.toBeUndefined()
  // Intercambiar cantidades conserva el total, pero cambia ambos depósitos.
  const intercambiar = 'UPDATE movimientos SET cantidad = 10 - cantidad;'
  await expect(ensayarMigraciones(copia, [intercambiar])).rejects.toThrow(/saldos por depósito/)
  const huerfano = `
    CREATE TABLE hijos(id TEXT REFERENCES usuarios(id));
    INSERT INTO hijos VALUES ('sin-padre');
  `
  await expect(ensayarMigraciones(copia + huerfano, [])).rejects.toThrow(/integridad/)

  const migraciones = import.meta.glob<string>('../migrations/*.sql', {
    query: '?raw', import: 'default', eager: true,
  })
  expect(Object.keys(migraciones).length).toBeGreaterThan(0)
  // D1 admite como máximo cinco SELECT unidos en una misma sentencia.
  const excedidas = Object.entries(migraciones).filter(([, sql]) =>
    sql.replace(/--.*$/gm, '').split(';').some((s) => (s.match(/\bUNION\b/gi) ?? []).length >= 5))
  expect(excedidas.map(([archivo]) => archivo)).toEqual([])
})

it('la purga en la demo SQL.js borra el historial y deja una base íntegra y operable', async () => {
  const p = await nuevaPrueba({ MODO_DEMO: '1' })
  await cargarHistorialDemo(p.d1)
  const usuarios = await p.sql('SELECT id FROM usuarios ORDER BY id')
  const proveedores = await p.sql('SELECT id FROM proveedores ORDER BY id')
  expect(proveedores.length).toBeGreaterThan(0)
  expect(await p.sql('SELECT id FROM movimientos LIMIT 1')).toHaveLength(1)
  expect(await p.sql('SELECT id FROM compras LIMIT 1')).toHaveLength(1)

  // Solo sobre la copia de la demo en memoria, nunca en una base remota.
  p.d1.db.run('PRAGMA foreign_keys = ON')
  p.d1.exec(purga)
  expect(await p.sql('PRAGMA foreign_key_check')).toEqual([])
  expect(await p.sql('PRAGMA integrity_check')).toEqual([{ integrity_check: 'ok' }])

  const historial = [
    'limpiezas', 'limpieza_marcas', 'lecturas', 'incidencias', 'movimientos', 'producciones', 'produccion_items',
    'lotes_chipa', 'lote_mp_usos', 'lotes_proveedor', 'lotes_mp', 'compras', 'compra_items', 'pagos_proveedor',
    'ventas', 'venta_items', 'venta_pagos', 'facturas', 'cajas', 'caja_movimientos', 'arqueos', 'ie_movimientos', 'auditoria',
  ]
  const conFilas = await Promise.all(historial.map((tabla) =>
    p.sql(`SELECT '${tabla}' AS tabla FROM ${tabla} LIMIT 1`),
  ))
  expect(conFilas.flat()).toEqual([])
  expect(await p.sql('SELECT id FROM usuarios ORDER BY id')).toEqual(usuarios)
  expect(await p.sql('SELECT id FROM proveedores ORDER BY id')).toEqual(proveedores)
  expect(await p.sql('SELECT id FROM productos WHERE activo = 1 LIMIT 1')).toHaveLength(1)
  const cajero = await p.entrar('cajero')
  expect((await p.pedir(cajero, 'POST', '/caja/abrir', { fondoInicial: 50_000 })).status).toBe(200)
})
