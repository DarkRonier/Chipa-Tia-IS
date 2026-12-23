import { expect, it, vi } from 'vitest'
import type { Deposito, StockFila } from '../src/shared/tipos'
import { aLaVez, nuevaPrueba, type Prueba } from './ayuda'

const EMPANADA = 'prod-cocina-10'
const COCIDO = 'prod-cocina-02'
const CHIPA = 'prod-chiperia-01'

async function inicial(p: Prueba, admin: string, productoId: string, cantidad: number, depositoId: string, lote?: string) {
  const r = await p.pedir(admin, 'POST', '/ajustes', {
    tipo: 'stock_inicial', motivo: 'Inventario de apertura', productoId, cantidad, depositoId, lote,
  })
  expect(r.status, JSON.stringify(r.body)).toBe(200)
}

async function stock(p: Prueba, token: string, productoId: string) {
  const r = await p.pedir<StockFila[]>(token, 'GET', '/stock')
  return r.body.find((fila) => fila.productoId === productoId)!
}

it('solo Dev da de baja un almacén vacío; no se pierde el historial ni se borran depósitos fijos', async () => {
  const p = await nuevaPrueba()
  const dev = await p.entrar('dev')
  const admin = await p.entrar('admin')
  const cocina = await p.entrar('cocina')
  // La sucursal arranca solo con C1: no puede quedarse sin almacén.
  await p.sql("UPDATE depositos SET activo = 0, borrado_en = '2026-12-19' WHERE id IN ('d1', 'd2', 'd3', 'd4', 'c2')")
  expect((await p.pedir(dev, 'DELETE', '/depositos/frio')).body.error.codigo).toBe('ultimo_almacen')
  const nuevo = { nombre: 'Cámara auxiliar' }
  expect((await p.pedir(admin, 'POST', '/depositos', nuevo)).status).toBe(403)
  const alta = await p.pedir<Deposito>(dev, 'POST', '/depositos', nuevo)
  expect(alta.body).toMatchObject({ tipo: 'almacen', activo: true })
  const id = alta.body.id
  const ruta = `/depositos/${id}`
  expect((await p.pedir(cocina, 'PATCH', ruta, { nombre: 'Reserva' })).status).toBe(403)
  expect((await p.pedir(admin, 'PATCH', ruta, { nombre: 'Reserva' })).status).toBe(200)
  expect((await p.pedir(admin, 'DELETE', ruta)).status).toBe(403)
  expect((await p.pedir(dev, 'DELETE', '/depositos/venta')).body.error.codigo).toBe('deposito_del_sistema')

  await inicial(p, admin, EMPANADA, 5, id)
  expect((await p.pedir(dev, 'DELETE', ruta)).body.error.codigo).toBe('deposito_con_stock')
  const traslado = { productoId: EMPANADA, cantidad: 5, desde: id, hacia: 'frio' }
  expect((await p.pedir(cocina, 'POST', '/transferencias', traslado)).status).toBe(200)
  expect((await p.pedir(dev, 'DELETE', ruta)).status).toBe(200)
  const visibles = (await p.pedir<Deposito[]>(cocina, 'GET', '/depositos')).body.map((d) => d.id)
  expect(visibles).not.toContain(id)
  expect(visibles).not.toContain('materia_prima')
  expect((await p.pedir(cocina, 'POST', '/transferencias', { ...traslado, desde: 'frio', hacia: id })).status).toBe(400)
  expect((await p.pedir(cocina, 'GET', '/movimientos?tipo=transferencia')).body).toMatchObject([
    { cantidad: -5, motivo: 'De «Reserva» a «C1»' },
  ])
})

it('un doble clic al transferir y al sacar para venta no duplica stock ni deja una salida a medias', async () => {
  const p = await nuevaPrueba()
  const admin = await p.entrar('admin')
  const cocina = await p.entrar('cocina')
  await inicial(p, admin, EMPANADA, 8, 'd1')
  await inicial(p, admin, COCIDO, 6, 'frio')
  const traslado = { productoId: EMPANADA, cantidad: 5, desde: 'd1', hacia: 'frio' }
  expect((await p.pedir(await p.entrar('panaderia'), 'POST', '/transferencias', traslado)).status).toBe(403)
  expect((await p.pedir(cocina, 'POST', '/transferencias', { ...traslado, hacia: 'venta' })).status).toBe(400)
  const transferencias = await aLaVez(p, () => p.pedir(cocina, 'POST', '/transferencias', traslado))
  expect(transferencias.map((r) => r.status).sort()).toEqual([200, 409])
  expect((await stock(p, cocina, EMPANADA)).porDeposito).toEqual({ d1: 3, frio: 5 })

  // El cocido alcanza para ambos pedidos, pero a la segunda salida le faltan empanadas en C1.
  const salidas = await aLaVez(p, () => p.pedir(cocina, 'POST', '/salidas', {
    desde: 'frio', hacia: 'venta', items: [
      { productoId: COCIDO, cantidad: 2 }, { productoId: EMPANADA, cantidad: 3 },
    ],
  }))
  expect(salidas.map((r) => r.status).sort()).toEqual([200, 409])
  expect(salidas.find((r) => r.status === 409)?.body.error.codigo).toBe('stock_insuficiente')
  expect((await stock(p, cocina, COCIDO)).porDeposito).toEqual({ frio: 4, venta: 2 })
  expect((await stock(p, cocina, EMPANADA)).porDeposito).toEqual({ d1: 3, frio: 2, venta: 3 })
})

it('«seguir» respeta la reserva del lote fijo y un envío repartido se factura una sola vez', async () => {
  const p = await nuevaPrueba()
  const admin = await p.entrar('admin')
  const chiperia = await p.entrar('chiperia')
  const viejo = 'CH-261217-1'
  const nuevo = 'CH-261218-1'
  await inicial(p, admin, CHIPA, 6, 'frio', nuevo)
  await inicial(p, admin, CHIPA, 8, 'frio', viejo)
  expect((await p.pedir(admin, 'PATCH', `/productos/${CHIPA}`, { precioMayorista: 3000, iva: 10 })).status).toBe(200)
  const enviar = (cantidad: number) => p.pedir(chiperia, 'POST', '/envios', {
    sucursalId: 'suc-centro', desde: 'frio', items: [
      { productoId: CHIPA, cantidad, seguir: true }, { productoId: CHIPA, lote: viejo, cantidad: 2 },
    ],
  })
  expect((await enviar(13)).status).toBe(409)
  const envio = await enviar(10)
  expect(envio.status).toBe(200)
  expect(envio.body.movimientos).toMatchObject([
    { lote: viejo, cantidad: -6 }, { lote: nuevo, cantidad: -4 }, { lote: viejo, cantidad: -2 },
  ])
  const ruta = `/envios/${envio.body.envioId}/factura`
  expect((await p.pedir(chiperia, 'GET', ruta)).body.venta.factura).toBeNull()
  const [a, b] = await aLaVez(p, () => p.pedir(chiperia, 'POST', ruta))
  expect([a.status, b.status]).toEqual([200, 200])
  expect(a.body.venta).toMatchObject({
    clienteNombre: 'Sucursal Centro', total: 36_000, items: [{ productoId: CHIPA, cantidad: 12 }],
    factura: { id: expect.any(String), numeroCompleto: expect.any(String), talonario: 'frente' },
  })
  expect(b.body.venta.factura.id).toBe(a.body.venta.factura.id)
  const reimpresa = (await p.pedir(chiperia, 'POST', ruta)).body.venta.factura
  expect(reimpresa).toMatchObject({ numeroCompleto: a.body.venta.factura.numeroCompleto, impresiones: 2 })
  expect(await p.sql('SELECT id FROM facturas WHERE envio_id = ?', envio.body.envioId)).toEqual([{ id: reimpresa.id }])
  expect((await stock(p, chiperia, CHIPA)).lotes).toEqual([{ lote: nuevo, cantidad: 2, porDeposito: { frio: 2 } }])
})

it('administración registra un envío desde un sector y lo ve en Envíos de hoy', async () => {
  const p = await nuevaPrueba()
  const admin = await p.entrar('admin')
  await inicial(p, admin, EMPANADA, 10, 'frio')
  const pedido = { sector: 'cocina', sucursalId: 'suc-centro', desde: 'frio', items: [{ productoId: EMPANADA, cantidad: 3 }] }
  expect((await p.pedir(await p.entrar('supervisor'), 'POST', '/envios', pedido)).status).toBe(403)
  const envio = await p.pedir(admin, 'POST', '/envios', pedido)
  expect(envio.status).toBe(200)
  expect((await p.pedir(admin, 'GET', '/envios/hoy?sector=cocina')).body).toMatchObject([
    { envioId: envio.body.envioId, sucursal: 'Sucursal Centro', unidades: 3, factura: null },
  ])
  expect((await p.pedir(admin, 'GET', '/envios/hoy?sector=chiperia')).body).toEqual([])
})

it('factura el envío al mayorista y conserva el importe impreso aunque cambie el catálogo', async () => {
  const p = await nuevaPrueba()
  const admin = await p.entrar('admin')
  await inicial(p, admin, CHIPA, 6, 'frio', 'CH-261217-1')
  const cambiar = (precioMayorista: number) => p.pedir(admin, 'PATCH', `/productos/${CHIPA}`, {
    precioVenta: 4000, precioMayorista, precioEventos: 5000,
  })
  expect((await p.pedir(admin, 'PATCH', `/productos/${CHIPA}`, { precioVenta: 4000, precioMayorista: null })).status).toBe(200)
  const envio = await p.pedir(await p.entrar('chiperia'), 'POST', '/envios', {
    sucursalId: 'suc-centro', desde: 'frio', items: [{ productoId: CHIPA, cantidad: 2, lote: 'CH-261217-1' }],
  })
  expect(envio.status).toBe(200)
  const ruta = `/envios/${envio.body.envioId}/factura`
  expect((await p.pedir(admin, 'POST', ruta)).body.error.mensaje).toContain('precio mayorista')
  expect(await p.sql('SELECT id FROM facturas WHERE envio_id = ?', envio.body.envioId)).toEqual([])
  expect((await cambiar(3200)).status).toBe(200)
  expect((await p.pedir(admin, 'GET', ruta)).body.venta.total).toBe(6400)
  expect((await p.pedir(admin, 'POST', ruta)).body.venta.total).toBe(6400)
  expect((await cambiar(3500)).status).toBe(200)
  expect((await p.pedir(admin, 'POST', ruta)).body.venta).toMatchObject({ total: 6400, items: [{ precioUnitario: 3200 }] })
})

it('a medianoche de Paraguay cambia el límite de siete días para historial y factura de producción', async () => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-26T15:00:00Z') })
  const p = await nuevaPrueba()
  await inicial(p, await p.entrar('admin'), EMPANADA, 10, 'frio')
  await p.pedir(await p.entrar('admin'), 'PATCH', `/productos/${EMPANADA}`, { precioMayorista: 3000 })
  const enviar = async (cantidad: number) => {
    const r = await p.pedir(await p.entrar('cocina'), 'POST', '/envios', {
      sucursalId: 'suc-centro', desde: 'frio', items: [{ productoId: EMPANADA, cantidad }],
    })
    expect(r.status).toBe(200)
    return `/envios/${r.body.envioId}/factura`
  }
  const anterior = await enviar(4)
  vi.setSystemTime(new Date('2026-12-27T15:00:00Z'))
  const limite = await enviar(2)
  vi.setSystemTime(new Date('2027-01-03T02:59:00Z')) // Todavía es 2 de enero en Paraguay.
  const cocina = await p.entrar('cocina')
  const admin = await p.entrar('admin')
  const supervisor = await p.entrar('supervisor')
  const historial = '/movimientos?tipo=envio&desde=2026-12-01'
  expect((await p.pedir(cocina, 'GET', historial)).body).toMatchObject([{ dia: '2026-12-27', cantidad: -2 }])
  expect((await p.pedir(cocina, 'GET', '/envios')).body).toMatchObject([{ cantidad: 2, envios: 1 }])
  expect((await p.pedir(supervisor, 'GET', historial)).body).toHaveLength(2)
  expect((await p.pedir(admin, 'GET', '/envios')).body).toMatchObject([{ cantidad: 6, envios: 2 }])
  expect((await p.pedir(cocina, 'GET', anterior)).status).toBe(403)
  expect((await p.pedir(cocina, 'POST', anterior)).status).toBe(403)
  expect((await p.pedir(admin, 'GET', anterior)).body.venta.factura).toBeNull()
  expect((await p.pedir(supervisor, 'POST', anterior)).status).toBe(403)
  expect((await p.pedir(cocina, 'GET', limite)).status).toBe(200)
  vi.setSystemTime(new Date('2027-01-03T03:00:00Z'))
  expect((await p.pedir(cocina, 'GET', historial)).body).toEqual([])
  expect((await p.pedir(cocina, 'POST', limite)).status).toBe(403)
  expect((await p.pedir(admin, 'POST', limite)).status).toBe(200)
})

it('un ajuste en bloque guarda sumas y restas juntas, o ninguna si falta stock', async () => {
  const p = await nuevaPrueba()
  const admin = await p.entrar('admin')
  const supervisor = await p.entrar('supervisor')
  await inicial(p, admin, EMPANADA, 5, 'frio')
  const suma = { productoId: COCIDO, cantidad: 4, sentido: 1 }
  const resta = { productoId: EMPANADA, cantidad: 3, sentido: -1 }
  const pedido = { tipo: 'ajuste', depositoId: 'frio', motivo: 'Conteo', items: [suma, resta] }
  expect((await p.pedir(supervisor, 'POST', '/ajustes', pedido)).status).toBe(403)
  const enviar = (items: unknown[]) => p.pedir(admin, 'POST', '/ajustes', { ...pedido, items })
  const r = await enviar(pedido.items)
  expect(r.status, JSON.stringify(r.body)).toBe(200)
  expect(r.body.ajusteId).toBeTruthy()
  expect((await enviar([suma, suma])).status).toBe(400)
  expect((await enviar([])).status).toBe(400)
  expect((await enviar([suma, { ...resta, cantidad: 0 }])).status).toBe(400)
  expect((await enviar(pedido.items)).status).toBe(409)
  expect((await stock(p, admin, COCIDO)).total).toBe(4)
  expect((await stock(p, admin, EMPANADA)).total).toBe(2)
  const cambios = await p.sql(`SELECT m.ajuste_id, m.cantidad, json_extract(a.antes, '$.stock') AS antes,
    json_extract(a.despues, '$.stock') AS despues FROM movimientos m JOIN auditoria a ON a.registro_id = m.id
    WHERE m.tipo = 'ajuste' ORDER BY m.cantidad`)
  expect(cambios).toEqual([
    { ajuste_id: r.body.ajusteId, cantidad: -3, antes: 5, despues: 2 },
    { ajuste_id: r.body.ajusteId, cantidad: 4, antes: 0, despues: 4 },
  ])
})

it('en sectores con lotes una resta sin identificar solo usa el saldo sin lote, aun en un bloque mixto', async () => {
  const p = await nuevaPrueba()
  const admin = await p.entrar('admin')
  await p.sql("UPDATE productos SET tipo = 'reventa' WHERE id = ?", CHIPA)
  await inicial(p, admin, CHIPA, 10, 'frio', 'A')
  const sinLote = { productoId: CHIPA, cantidad: 4, sentido: -1 }
  const conLote = { ...sinLote, lote: 'A', cantidad: 2 }
  const ajustar = (items: unknown[]) => p.pedir(admin, 'POST', '/ajustes', {
    depositoId: 'frio', tipo: 'ajuste', motivo: 'Conteo', items,
  })
  expect((await ajustar([sinLote])).status).toBe(409)
  expect((await ajustar([conLote, sinLote])).status).toBe(409)
  expect((await stock(p, admin, CHIPA)).total).toBe(10)
  await inicial(p, admin, CHIPA, 4, 'frio')
  expect((await ajustar([conLote, sinLote])).status).toBe(200)
  expect(await stock(p, admin, CHIPA)).toMatchObject({ total: 8, lotes: [{ lote: 'A', cantidad: 8 }] })
  expect(await p.sql(`SELECT json_extract(a.antes, '$.stock') AS antes, json_extract(a.despues, '$.stock') AS despues
    FROM movimientos m JOIN auditoria a ON a.registro_id = m.id WHERE m.tipo = 'ajuste' AND m.lote IS NULL`))
    .toEqual([{ antes: 4, despues: 0 }])
})

it('los últimos ajustes cuentan bloques completos por depósito y distinguen dos guardados simultáneos', async () => {
  const p = await nuevaPrueba()
  const admin = await p.entrar('admin')
  const supervisor = await p.entrar('supervisor')
  const ruta = '/movimientos/ajustes?deposito=frio'
  expect((await p.pedir(await p.entrar('cocina'), 'GET', ruta)).status).toBe(403)
  // Apertura anterior a los bloques, con más de diez renglones.
  await p.d1.prepare(`INSERT INTO movimientos (id, sector, producto_id, deposito_id, tipo, cantidad, motivo, usuario_id, fecha, dia)
    SELECT 'apertura-' || id, sector, id, 'frio', 'stock_inicial', 2, 'Saldo inicial del catálogo', 'usr-admin',
    '2026-12-23T02:44:00.000Z', '2026-12-22' FROM productos WHERE sin_stock = 0 LIMIT 12`).run()
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-23T15:30:00.000Z') })
  const items = [{ productoId: CHIPA, cantidad: 3, lote: 'a', sentido: 1 }, { productoId: CHIPA, cantidad: 4, lote: 'b', sentido: 1 }]
  const pedido = { depositoId: 'frio', tipo: 'ajuste', motivo: 'Conteo', items }
  const guardar = () => p.pedir(admin, 'POST', '/ajustes', pedido)
  const a = await guardar()
  const b = await guardar()
  expect(a.body.ajusteId).not.toBe(b.body.ajusteId)
  await inicial(p, admin, EMPANADA, 8, 'venta')
  const r = await p.pedir(supervisor, 'GET', ruta)
  expect(r.status).toBe(200)
  expect(r.body).toHaveLength(3)
  for (const grupo of r.body.slice(0, 2)) {
    expect(grupo).toMatchObject({ tipo: 'ajuste', motivo: 'Conteo', fecha: a.body.fecha,
      items: [{ productoId: CHIPA, lote: 'A', cantidad: 3 }, { productoId: CHIPA, lote: 'B', cantidad: 4 }] })
  }
  expect(r.body[2].items).toHaveLength(12)
  for (let i = 0; i < 9; i++) await guardar()
  const ultimos = (await p.pedir(admin, 'GET', ruta)).body
  expect(ultimos).toHaveLength(10)
  expect(ultimos.flatMap((g: { items: unknown[] }) => g.items)).toHaveLength(20)
})

it('supervisión registra mermas sin ajustar saldos; ni administración puede dar de alta materia prima a mano', async () => {
  const p = await nuevaPrueba()
  const admin = await p.entrar('admin')
  const supervisor = await p.entrar('supervisor')
  const cocina = await p.entrar('cocina')
  const ajuste = { productoId: EMPANADA, depositoId: 'frio', tipo: 'ajuste', sentido: 1, cantidad: 5, motivo: 'Recuento' }
  const merma = { productoId: EMPANADA, depositoId: 'frio', tipo: 'merma', cantidad: 3, motivo: 'Se rompieron' }
  expect((await p.pedir(supervisor, 'POST', '/ajustes', ajuste)).status).toBe(403)
  expect((await p.pedir(supervisor, 'POST', '/ajustes', { ...ajuste, tipo: 'stock_inicial' })).status).toBe(403)
  expect((await p.pedir(admin, 'POST', '/ajustes', ajuste)).status).toBe(200)
  expect((await p.pedir(cocina, 'POST', '/ajustes', merma)).status).toBe(403)
  expect((await p.pedir(supervisor, 'POST', '/ajustes', merma)).body).toMatchObject({ cantidad: -3, motivo: 'Se rompieron' })
  expect((await p.pedir(supervisor, 'POST', '/ajustes', merma)).status).toBe(409)
  expect((await stock(p, admin, EMPANADA)).total).toBe(2)

  const harina = await p.pedir(admin, 'POST', '/productos', {
    sector: 'cocina', nombre: 'Harina de maíz', tipo: 'materia_prima', unidad: 'kg',
  })
  expect(harina.status).toBe(200)
  const alta = await p.pedir(admin, 'POST', '/ajustes', { ...ajuste, productoId: harina.body.id, tipo: 'stock_inicial' })
  expect(alta.status).toBe(400)
  expect(alta.body.error.mensaje).toContain('factura de compra')
  expect((await p.pedir(admin, 'POST', '/ajustes', { ...ajuste, productoId: harina.body.id })).status).toBe(400)
  expect((await p.pedir(admin, 'POST', '/ajustes', { ...ajuste, depositoId: 'materia_prima' })).status).toBe(400)
  expect((await stock(p, admin, harina.body.id)).total).toBe(0)
})
