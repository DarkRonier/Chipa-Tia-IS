import { expect, it } from 'vitest'
import initSqlJs from 'sql.js'
import { crearBaseDemo } from '../src/demo/base'
import { crearBaseCatalogo, validarArchivo } from '../src/demo/catalogo'

it('inicia DEV aparte, conserva balanza y reabre sin duplicar saldos', async () => {
  const sql = await initSqlJs()
  const anterior = await crearBaseDemo(sql)
  const filas = [['001', 'Ejemplo', 'Kiosco', 'und', 2000, null, 1800, null, 1.25, 0, 10, 'reventa', 'D1', 'chiperia'],
    ['002', 'Servicio', 'Otros', 'und', 3000, null, null, null, 0, 0, 10, 'reventa', null, 'cocina']]
  const base = await crearBaseCatalogo(sql, filas)
  const copia = await crearBaseDemo(sql, base.exportar())
  expect(copia.db.exec('SELECT count(*), sum(por_kilo), sum(sin_stock) FILTER (WHERE por_kilo=0) FROM productos')[0].values).toEqual([[5, 3, 1]])
  expect(copia.db.exec('SELECT p.codigo, p.precio_mayorista, d.codigo, m.cantidad FROM movimientos m JOIN productos p ON m.producto_id=p.id JOIN depositos d ON d.id=m.deposito_id')[0].values).toEqual([['001', 1800, 'D1', 1.25]])
  expect(copia.db.exec('PRAGMA foreign_key_check')).toEqual([])
  expect(anterior.db.exec('SELECT count(*) FROM productos')[0].values).toEqual([[46]])
})

it('rechaza un archivo ajeno antes de abrir la base', async () => {
  await expect(validarArchivo(new Blob(['[]']))).rejects.toThrow('catálogo')
})
