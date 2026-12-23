import { expect, it } from 'vitest'
import initSqlJs from 'sql.js'
import { nuevaPrueba, ok } from './ayuda'

const datos = { sector: 'cocina', nombre: 'Detergente', unidad: 'litros', tipo: 'insumo_interno' }

it('un insumo siempre lleva stock y no admite precios, ni siquiera cero', async () => {
  const { pedir, entrar, sql } = await nuevaPrueba()
  const admin = await entrar('admin')
  const p = ok(await pedir(admin, 'POST', '/productos', datos))
  expect(p).toMatchObject({ ...datos, sinStock: false, precioVenta: null, precioComedor: null })
  for (const cambio of [{ precioVenta: 0 }, { precioComedor: 1 }, { precioMayorista: 2 }, { precioEventos: 3 }, { sinStock: true }]) {
    expect((await pedir(admin, 'PATCH', `/productos/${p.id}`, cambio)).status).toBe(400)
    expect((await pedir(admin, 'POST', '/productos', { ...datos, nombre: 'Otro', ...cambio })).status).toBe(400)
  }
  expect(await sql('PRAGMA foreign_key_check')).toEqual([])
})

async function conInsumo(depositoDefaultId: string | null = null) {
  const p = await nuevaPrueba()
  const admin = await p.entrar('admin')
  const { id } = ok(await p.pedir(admin, 'POST', '/productos', { ...datos, depositoDefaultId }))
  const comprar = (depositoId?: string) => p.pedir(admin, 'POST', '/compras', {
    items: [{ productoId: id, cantidad: 2.5, precioUnitario: 5000, depositoId }],
  })
  return { ...p, admin, id, comprar }
}

it('compra sin lote solo en un almacén elegido y activo', async () => {
  const { admin, pedir, id, comprar, sql } = await conInsumo()
  const lista = ok(await pedir(admin, 'GET', '/compras/productos'))
  const producto = lista.find((p: { id: string }) => p.id === id)
  expect(producto.almacenes).toContainEqual(expect.objectContaining({ id: 'frio' }))
  for (const destino of [undefined, 'venta', 'materia_prima', 'inexistente']) expect((await comprar(destino)).status).toBe(400)
  ok(await comprar('frio'))
  expect(await sql('SELECT deposito_id, cantidad, lote FROM movimientos WHERE producto_id = ?', id))
    .toEqual([{ deposito_id: 'frio', cantidad: 2.5, lote: null }])
})

it('consume solo insumos y solo con permiso de ajuste, sin exceder el saldo', async () => {
  const { admin, entrar, pedir, id, comprar } = await conInsumo()
  ok(await comprar('frio'))
  const consumo = { tipo: 'consumo_interno', productoId: id, cantidad: 1.5, depositoId: 'frio', motivo: 'Limpieza' }
  expect((await pedir(await entrar('supervisor'), 'POST', '/ajustes', consumo)).status).toBe(403)
  const registrar = (cambio = {}) => pedir(admin, 'POST', '/ajustes', { ...consumo, ...cambio })
  expect((await registrar({ productoId: 'prod-cocina-10', cantidad: 1 })).status).toBe(400)
  expect((await registrar({ depositoId: 'venta' })).status).toBe(400)
  expect((await registrar({ sentido: 1 })).status).toBe(400)
  expect(ok(await registrar())).toMatchObject({ cantidad: -1.5, tipo: 'ajuste', motivo: 'Consumo interno: Limpieza' })
  expect((await registrar()).status).toBe(409)
  expect(ok(await pedir(admin, 'GET', '/stock'))).toContainEqual(expect.objectContaining({ productoId: id, total: 1, porDeposito: { frio: 1 } }))
})

it('respeta el almacén predeterminado y no permite reemplazarlo en la compra', async () => {
  const { admin, id, comprar, pedir, sql } = await conInsumo('d1')
  ok(await comprar())
  expect((await comprar('frio')).status).toBe(400)
  expect(await sql('SELECT deposito_id FROM movimientos WHERE producto_id = ?', id)).toEqual([{ deposito_id: 'd1' }])
  expect((await pedir(admin, 'PATCH', `/productos/${id}`, { depositoDefaultId: 'venta' })).status).toBe(400)
})

it('no se envía, pasa a venta ni entra o sale de producción, aunque tenga saldo', async () => {
  const { pedir, entrar, admin, id, comprar } = await conInsumo()
  ok(await comprar('frio'))
  const items = [{ productoId: id, cantidad: 1 }]
  for (const ruta of ['/envios', '/salidas']) {
    const r = await pedir(admin, 'POST', ruta, { desde: 'frio', sucursalId: 'suc-centro', items })
    expect(r).toMatchObject({ status: 400, body: { error: { mensaje: expect.stringMatching(/insumo interno/) } } })
  }
  const cocina = await entrar('cocina')
  const producir = (productoId: string) => pedir(cocina, 'POST', '/producciones', {
    turno: 'dia', items: [{ productoId, cocinado: 1 }], materiaPrima: items,
  })
  expect((await producir(id)).body.error.mensaje).toMatch(/no se produce/)
  expect((await producir('prod-cocina-10')).body.error.mensaje).toMatch(/no es materia prima/)
  expect((await pedir(admin, 'PATCH', `/productos/${id}`, { tipo: 'reventa', precioVenta: 100 })).status).toBe(409)
})

it('0044 preserva los tipos anteriores y las referencias con claves foráneas activas', async () => {
  const archivos = import.meta.glob<string>('../migrations/*.sql', { query: '?raw', import: 'default', eager: true })
  const SQL = await initSqlJs()
  const db = new SQL.Database()
  try {
    for (const ruta of Object.keys(archivos).sort()) {
      if (ruta.includes('/0044_')) break
      db.exec(archivos[ruta])
    }
    db.exec(`PRAGMA foreign_keys = ON;
      INSERT INTO productos (id, nombre, sector, tipo) VALUES
        ('a44', 'A', 'cocina', 'elaborado'), ('b44', 'B', 'cocina', 'reventa'), ('c44', 'C', 'cocina', 'materia_prima');
      CREATE TABLE referencias44 (producto TEXT REFERENCES productos(id) ON DELETE CASCADE);
      INSERT INTO referencias44 SELECT id FROM productos;`)
    const leer = () => db.exec('SELECT id, tipo FROM productos JOIN referencias44 ON producto = id ORDER BY id')
    const antes = leer()
    db.exec(archivos['../migrations/0044_insumo_interno.sql'])
    expect(leer()).toEqual(antes)
    expect(db.exec('PRAGMA foreign_key_check')).toEqual([])
    expect(() => db.exec("UPDATE productos SET tipo = 'insumo_interno', precio_venta = 0 WHERE id = 'a44'")).toThrow(/CHECK/)
  } finally {
    db.close()
  }
})
