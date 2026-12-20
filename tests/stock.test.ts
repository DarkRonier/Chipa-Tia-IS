// D01–D07 y E05: stock por depósito, sacar para la venta, envíos a sucursales, mermas, ajustes e historial.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { diaPY } from '../src/shared/hora'
import type { Movimiento, RespuestaSalida, StockFila } from '../src/shared/tipos'
import { nuevaPrueba, type Prueba } from './ayuda'

const EMPANADA = 'prod-cocina-10' // Empanada frita (carne)
const MARINERA = 'prod-cocina-14' // Marinera de carne
const MBEJU = 'prod-cocina-16'
const CHIPA = 'prod-chiperia-01' // Chipa tradicional
const QUESU = 'prod-chiperia-03'

let n = 0
/** Movimiento cargado directo en la base (lo guardado en producción lo registra otro módulo). */
async function mov(p: Prueba, o: {
  sector?: string; producto?: string; lote?: string | null; tipo?: string; cantidad: number
  dia?: string; fecha?: string; sucursal?: string | null; motivo?: string | null; usuario?: string; deposito?: string
}) {
  const id = `mov-${++n}`
  const dia = o.dia ?? diaPY()
  await p.sql(
    `INSERT INTO movimientos (id, sector, producto_id, lote, tipo, cantidad, deposito_id, motivo, sucursal_id, envio_id, produccion_id, usuario_id, fecha, dia)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, NULL, ?, ?, ?)`,
    id, o.sector ?? 'cocina', o.producto ?? EMPANADA, o.lote ?? null, o.tipo ?? 'produccion', o.cantidad, o.deposito ?? 'frio', o.motivo ?? null,
    o.sucursal ?? null, o.usuario ?? 'usr-cocina', o.fecha ?? `${dia}T15:00:00.000Z`, dia,
  )
  return id
}

async function stockDe(p: Prueba, token: string, producto: string, sector?: string): Promise<StockFila | undefined> {
  const r = await p.pedir<StockFila[]>(token, 'GET', `/stock${sector ? `?sector=${sector}` : ''}`)
  expect(r.status).toBe(200)
  return r.body.find((f) => f.productoId === producto)
}

/** Lote de chipa con su producción, como lo deja el módulo de producción. */
async function loteChipa(p: Prueba, codigo: string, dia: string, amasada: number, guardado: number, producto = CHIPA, deposito = 'frio') {
  const prod = `prod-${codigo}`
  await p.sql(`INSERT INTO producciones (id, sector, usuario_id, fecha, dia, turno) VALUES (?, 'chiperia', 'usr-chiperia', ?, ?, 'dia')`,
    prod, `${dia}T12:00:00.000Z`, dia)
  await p.sql('INSERT INTO lotes_chipa (id, codigo, produccion_id, amasada, dia) VALUES (?, ?, ?, ?, ?)', `lc-${codigo}`, codigo, prod, amasada, dia)
  await mov(p, { sector: 'chiperia', producto, lote: codigo, cantidad: guardado, dia, usuario: 'usr-chiperia', deposito })
}

describe('planilla de comprobación D01–D07', () => {
  it('stock 8 → salida 3 → 5 → envío 2 → 3 → envío 10 rechazado → merma 1 → 2; stock inicial de otro producto', async () => {
    const p = await nuevaPrueba()
    const cocina = await p.entrar('cocina')
    const admin = await p.entrar('admin')

    // D01: lo guardado (8 de 38 empanadas) suma al stock: 5 en «C1» y 3 en «Cámara 2» (otro almacén).
    await p.sql("INSERT INTO depositos (id, nombre, descripcion, sistema, activo, orden, tipo) VALUES ('camara2', 'Cámara 2', '', 0, 1, 11, 'almacen')")
    await mov(p, { cantidad: 5 })
    await mov(p, { cantidad: 3, deposito: 'camara2' })
    expect((await stockDe(p, cocina, EMPANADA))?.total).toBe(8)

    // D02: sacar 3 para la venta: salen de «C1» y pasan a «Venta frente» (de ahí las descuenta la caja). En los
    // almacenes quedan 5.
    const salida = await p.pedir<Movimiento>(cocina, 'POST', '/salidas', { productoId: EMPANADA, cantidad: 3 })
    expect(salida.status).toBe(200)
    expect(salida.body).toMatchObject({
      tipo: 'salida_venta', cantidad: -3, sector: 'cocina', productoId: EMPANADA, productoNombre: 'Empanada frita (carne)',
      usuarioId: 'usr-cocina', usuarioNombre: 'Encargado Cocina', dia: diaPY(), sucursalId: null, lote: null,
      depositoId: 'frio', depositoNombre: 'C1', motivo: 'De «C1» a «Venta frente»',
    })
    expect(Date.parse(salida.body.fecha)).toBeGreaterThan(Date.now() - 60_000)
    expect((await stockDe(p, cocina, EMPANADA))?.porDeposito).toEqual({ frio: 2, camara2: 3, venta: 3 })
    const fueraDeVenta = async () => {
      const f = await stockDe(p, cocina, EMPANADA)
      return (f?.total ?? 0) - (f?.porDeposito.venta ?? 0)
    }
    expect(await fueraDeVenta()).toBe(5)

    // D03: envío de 2 a una sucursal, con sucursal, fecha, producto y cantidad. Sale del almacén elegido.
    const envio = await p.pedir(cocina, 'POST', '/envios', { sucursalId: 'suc-centro', desde: 'camara2', items: [{ productoId: EMPANADA, cantidad: 2 }] })
    expect(envio.status).toBe(200)
    expect(envio.body.envioId).toBeTruthy()
    expect(envio.body.movimientos).toHaveLength(1)
    expect(envio.body.movimientos[0]).toMatchObject({
      tipo: 'envio', cantidad: -2, sucursalId: 'suc-centro', sucursalNombre: 'Sucursal Centro', depositoId: 'camara2',
      envioId: envio.body.envioId, productoNombre: 'Empanada frita (carne)', usuarioNombre: 'Encargado Cocina', dia: diaPY(),
    })
    expect(await fueraDeVenta()).toBe(3)

    // D04: no deja enviar 10.
    const diez = await p.pedir(cocina, 'POST', '/envios', { sucursalId: 'suc-centro', desde: 'camara2', items: [{ productoId: EMPANADA, cantidad: 10 }] })
    expect(diez.status).toBe(409)
    expect(diez.body.error.codigo).toBe('stock_insuficiente')
    expect(diez.body.error.mensaje).toBe(
      // Solo sugiere los fríos: lo de «Venta frente» no se transfiere (I6, ronda 2).
      'No hay stock suficiente en «Cámara 2»: de Empanada frita (carne) hay 1 y querés sacar 10. En «C1» hay 2: pasalo con «Transferir» en Depósitos si querés usarlo.',
    )
    expect(await fueraDeVenta()).toBe(3)

    // D06: merma de 1 con motivo; figura en el historial.
    const merma = await p.pedir<Movimiento>(admin, 'POST', '/ajustes', {
      sector: 'cocina', productoId: EMPANADA, tipo: 'merma', cantidad: 1, motivo: 'Se cayó al piso',
    })
    expect(merma.status).toBe(200)
    expect(merma.body).toMatchObject({ tipo: 'merma', cantidad: -1, motivo: 'Se cayó al piso', usuarioId: 'usr-admin', depositoId: 'frio' })
    expect(await fueraDeVenta()).toBe(2)
    const historial = await p.pedir<Movimiento[]>(cocina, 'GET', '/movimientos?tipo=salida_venta,envio,merma,vencimiento,ajuste')
    expect(historial.status).toBe(200)
    expect(historial.body.map((m) => [m.tipo, m.cantidad])).toEqual([['merma', -1], ['envio', -2], ['salida_venta', -3]])
    expect(historial.body[0].motivo).toBe('Se cayó al piso')

    // D07: stock inicial de otro producto.
    const inicial = await p.pedir<Movimiento>(admin, 'POST', '/ajustes', {
      sector: 'cocina', productoId: MARINERA, tipo: 'stock_inicial', cantidad: 12, motivo: 'Stock al empezar a usar el sistema',
    })
    expect(inicial.status).toBe(200)
    expect(inicial.body).toMatchObject({ tipo: 'stock_inicial', cantidad: 12 })
    expect((await stockDe(p, cocina, MARINERA))?.total).toBe(12)
  })
})

describe('GET /stock', () => {
  it('lista los productos activos del sector y los desactivados que todavía tienen stock', async () => {
    const p = await nuevaPrueba()
    const t = await p.entrar('cocina')
    await mov(p, { producto: MBEJU, cantidad: 4 })
    await p.sql("UPDATE productos SET activo = 0 WHERE id IN (?, ?)", MBEJU, MARINERA)
    const r = await p.pedir<StockFila[]>(t, 'GET', '/stock?sector=cocina')
    expect(r.status).toBe(200)
    expect(r.body.every((f) => f.productoId.startsWith('prod-cocina-'))).toBe(true)
    expect(r.body.find((f) => f.productoId === MBEJU)).toMatchObject({ activo: false, total: 4, lotes: [] })
    expect(r.body.find((f) => f.productoId === MARINERA)).toBeUndefined()
    expect(r.body.find((f) => f.productoId === EMPANADA)).toMatchObject({ activo: true, total: 0 })
    // Orden de la planilla.
    expect(r.body[0].productoNombre).toBe('Asadito (brochet de pollo)')
  })

  it('en Chipería muestra el stock por lote, el más viejo primero y sin lotes vacíos (E05)', async () => {
    const p = await nuevaPrueba()
    const t = await p.entrar('chiperia')
    await loteChipa(p, 'CH-261009-2', '2026-10-09', 2, 50)
    await loteChipa(p, 'CH-261010-1', '2026-10-10', 1, 70)
    await loteChipa(p, 'CH-261009-10', '2026-10-09', 10, 30)
    await loteChipa(p, 'CH-261008-1', '2026-10-08', 1, 20)
    await mov(p, { sector: 'chiperia', producto: CHIPA, lote: 'CH-261008-1', tipo: 'envio', cantidad: -20, sucursal: 'suc-centro', usuario: 'usr-chiperia' })
    // Stock inicial con un código anterior al sistema (no está en lotes_chipa): se ordena por su código.
    await mov(p, { sector: 'chiperia', producto: CHIPA, lote: 'CH-261001-3', tipo: 'stock_inicial', cantidad: 5, usuario: 'usr-admin' })
    await loteChipa(p, 'CH-261009-1', '2026-10-09', 1, 8, QUESU)
    const fila = await stockDe(p, t, CHIPA)
    expect(fila?.total).toBe(155)
    expect(fila?.lotes).toEqual([
      { lote: 'CH-261001-3', cantidad: 5, porDeposito: { frio: 5 } },
      { lote: 'CH-261009-2', cantidad: 50, porDeposito: { frio: 50 } },
      { lote: 'CH-261009-10', cantidad: 30, porDeposito: { frio: 30 } },
      { lote: 'CH-261010-1', cantidad: 70, porDeposito: { frio: 70 } },
    ])
    expect((await stockDe(p, t, QUESU))?.lotes).toEqual([{ lote: 'CH-261009-1', cantidad: 8, porDeposito: { frio: 8 } }])
  })

  it('sin sector trae todos; con sector, ese (un operador solo puede pedir el suyo) (A03)', async () => {
    const p = await nuevaPrueba()
    const admin = await p.entrar('admin')
    const cocina = await p.entrar('cocina')
    // Los depósitos no se separan por sector: sin sector vienen todos los productos.
    for (const t of [admin, cocina]) {
      const todos = await p.pedir<StockFila[]>(t, 'GET', '/stock')
      expect(todos.status).toBe(200)
      expect(new Set(todos.body.map((f) => f.sector)).size).toBe(4)
    }
    expect((await p.pedir(admin, 'GET', '/stock?sector=nada')).status).toBe(400)
    const r = await p.pedir<StockFila[]>(admin, 'GET', '/stock?sector=panaderia')
    expect(r.status).toBe(200)
    expect(r.body.map((f) => f.productoId)).toEqual(['prod-panaderia-01', 'prod-panaderia-02', 'prod-panaderia-03'])
    const otro = await p.pedir(cocina, 'GET', '/stock?sector=chiperia')
    expect(otro.status).toBe(403)
    expect(otro.body.error.codigo).toBe('prohibido')
    expect((await p.pedir(cocina, 'GET', '/stock?sector=cocina')).status).toBe(200)
    expect((await p.pedir(null, 'GET', '/stock')).status).toBe(401)
  })
})

describe('POST /salidas (D02, D04)', () => {
  it('valida producto y cantidad con mensajes claros', async () => {
    const p = await nuevaPrueba()
    const t = await p.entrar('cocina')
    await mov(p, { cantidad: 5 })
    const casos: [unknown, string][] = [
      [{ cantidad: 1 }, 'Elegí el producto.'],
      [{ productoId: EMPANADA }, 'Cargá una cantidad mayor que cero.'],
      [{ productoId: EMPANADA, cantidad: 0 }, 'Cargá una cantidad mayor que cero.'],
      [{ productoId: EMPANADA, cantidad: -2 }, 'Cargá una cantidad mayor que cero.'],
      [{ productoId: EMPANADA, cantidad: 1.5 }, 'La cantidad tiene que ser un número entero.'],
      [{ productoId: EMPANADA, cantidad: '2' }, 'La cantidad tiene que ser un número entero.'],
      [{ productoId: 'no-existe', cantidad: 1 }, 'Ese producto no existe. Recargá la página y probá de nuevo.'],
    ]
    for (const [cuerpo, mensaje] of casos) {
      const r = await p.pedir(t, 'POST', '/salidas', cuerpo)
      expect(r.status, JSON.stringify(cuerpo)).toBe(400)
      expect(r.body.error).toEqual({ codigo: 'datos_invalidos', mensaje })
    }
    // Lo de otro sector no lo mueve.
    const otro = await p.pedir(t, 'POST', '/salidas', { productoId: CHIPA, cantidad: 1 })
    expect(otro.status).toBe(403)
    expect(otro.body.error.mensaje).toBe('Chipa tradicional no es de tu sector: lo mueve el sector que lo usa o el administrador.')
    expect((await p.sql('SELECT COUNT(*) AS n FROM movimientos'))[0].n).toBe(1)
  })

  it('no deja sacar más de lo que hay y lo explica', async () => {
    const p = await nuevaPrueba()
    const t = await p.entrar('cocina')
    const sinNada = await p.pedir(t, 'POST', '/salidas', { productoId: EMPANADA, cantidad: 1 })
    expect(sinNada.status).toBe(409)
    expect(sinNada.body.error).toEqual({ codigo: 'stock_insuficiente', mensaje: 'No hay stock de Empanada frita (carne) en «C1».' })
    await mov(p, { cantidad: 4 })
    const r = await p.pedir(t, 'POST', '/salidas', { productoId: EMPANADA, cantidad: 5 })
    expect(r.status).toBe(409)
    expect(r.body.error.mensaje).toBe('No hay stock suficiente en «C1»: de Empanada frita (carne) hay 4 y querés sacar 5.')
    expect((await p.pedir(t, 'POST', '/salidas', { productoId: EMPANADA, cantidad: 4 })).status).toBe(200)
    expect((await stockDe(p, t, EMPANADA))?.porDeposito).toEqual({ venta: 4 })
  })

  it('un operador solo saca de su sector; el administrador saca de cualquiera (A03)', async () => {
    const p = await nuevaPrueba()
    await mov(p, { sector: 'chiperia', producto: CHIPA, lote: 'CH-261009-1', cantidad: 10, usuario: 'usr-chiperia' })
    await mov(p, { cantidad: 10 })
    const cocina = await p.entrar('cocina')
    const admin = await p.entrar('admin')
    const r = await p.pedir(cocina, 'POST', '/salidas', { sector: 'chiperia', productoId: CHIPA, lote: 'CH-261009-1', cantidad: 1 })
    expect(r.status).toBe(403)
    // El sector sale del producto: el administrador mueve cualquiera, aunque diga otro sector (solo se valida que exista).
    expect((await p.pedir(admin, 'POST', '/salidas', { sector: 'no-existe', productoId: EMPANADA, cantidad: 1 })).status).toBe(400)
    const a = await p.pedir<Movimiento>(admin, 'POST', '/salidas', { productoId: EMPANADA, cantidad: 1 })
    expect(a.status).toBe(200)
    expect(a.body).toMatchObject({ sector: 'cocina', usuarioId: 'usr-admin', cantidad: -1 })
  })

  it('en Chipería exige el lote y controla el stock del lote', async () => {
    const p = await nuevaPrueba()
    const t = await p.entrar('chiperia')
    await loteChipa(p, 'CH-261008-1', '2026-10-08', 1, 10)
    await loteChipa(p, 'CH-261009-1', '2026-10-09', 1, 300)
    const sinLote = await p.pedir(t, 'POST', '/salidas', { productoId: CHIPA, cantidad: 5 })
    expect(sinLote.status).toBe(400)
    expect(sinLote.body.error.mensaje).toBe('Elegí de qué lote sale.')
    // Hay 310 en total, pero el lote viejo solo tiene 10.
    const r = await p.pedir(t, 'POST', '/salidas', { productoId: CHIPA, lote: 'CH-261008-1', cantidad: 11 })
    expect(r.status).toBe(409)
    expect(r.body.error.mensaje).toBe('No hay stock suficiente en «C1»: de Chipa tradicional del lote CH-261008-1 hay 10 y querés sacar 11.')
    const ok = await p.pedir<Movimiento>(t, 'POST', '/salidas', { productoId: CHIPA, lote: 'CH-261008-1', cantidad: 10 })
    expect(ok.status).toBe(200)
    expect(ok.body.lote).toBe('CH-261008-1')
    // El lote pasa entero a Venta frente, con su código (para la trazabilidad).
    expect((await stockDe(p, t, CHIPA))?.lotes).toEqual([
      { lote: 'CH-261008-1', cantidad: 10, porDeposito: { venta: 10 } },
      { lote: 'CH-261009-1', cantidad: 300, porDeposito: { frio: 300 } },
    ])
  })

  it('con «seguir», si el lote no alcanza sigue con el siguiente, el más viejo primero, en una sola operación (M1)', async () => {
    const p = await nuevaPrueba()
    const t = await p.entrar('chiperia')
    await loteChipa(p, 'CH-261118-1', '2026-11-18', 1, 50)
    await loteChipa(p, 'CH-261117-1', '2026-11-17', 1, 65)
    await loteChipa(p, 'CH-261117-2', '2026-11-17', 2, 10, CHIPA, 'venta') // ya está en la venta: no cuenta
    const r = await p.pedir<RespuestaSalida>(t, 'POST', '/salidas', { productoId: CHIPA, lote: 'CH-261117-1', cantidad: 100, seguir: true })
    expect(r.status).toBe(200)
    expect(r.body.partes).toEqual([{ lote: 'CH-261117-1', cantidad: 65 }, { lote: 'CH-261118-1', cantidad: 35 }])
    expect(r.body).toMatchObject({ lote: 'CH-261117-1', cantidad: -65, tipo: 'salida_venta' })
    expect((await stockDe(p, t, CHIPA))?.lotes).toEqual([
      { lote: 'CH-261117-1', cantidad: 65, porDeposito: { venta: 65 } },
      { lote: 'CH-261117-2', cantidad: 10, porDeposito: { venta: 10 } },
      { lote: 'CH-261118-1', cantidad: 50, porDeposito: { frio: 15, venta: 35 } },
    ])
    // Sin lote arranca del más viejo; si entre todos no alcanza, no mueve nada y dice cuánto hay.
    const pasa = await p.pedir(t, 'POST', '/salidas', { productoId: CHIPA, cantidad: 1016, seguir: true })
    expect(pasa.status).toBe(409)
    expect(pasa.body.error.mensaje).toBe('No hay stock suficiente en «C1»: de Chipa tradicional hay 15 sumando todos los lotes y querés sacar 1.016.')
    const resto = await p.pedir<RespuestaSalida>(t, 'POST', '/salidas', { productoId: CHIPA, cantidad: 15, seguir: true })
    expect(resto.body.partes).toEqual([{ lote: 'CH-261118-1', cantidad: 15 }])
    // Sin «seguir» todo sigue como antes: lote obligatorio y un solo lote.
    expect((await p.pedir(t, 'POST', '/salidas', { productoId: CHIPA, cantidad: 1 })).body.error.mensaje).toBe('Elegí de qué lote sale.')
  })

  it('en un envío, «seguir» reparte entre lotes lo que dejan las líneas con lote fijo (M1)', async () => {
    const p = await nuevaPrueba()
    const t = await p.entrar('chiperia')
    await loteChipa(p, 'CH-261117-1', '2026-11-17', 1, 65)
    await loteChipa(p, 'CH-261118-1', '2026-11-18', 1, 50)
    await mov(p, { sector: 'chiperia', producto: QUESU, lote: 'CH-261117-1', cantidad: 20, dia: '2026-11-17', usuario: 'usr-chiperia' })
    const r = await p.pedir(t, 'POST', '/envios', {
      sucursalId: 'suc-centro',
      items: [
        { productoId: CHIPA, cantidad: 100, seguir: true },
        { productoId: CHIPA, lote: 'CH-261118-1', cantidad: 10 },
        { productoId: QUESU, lote: 'CH-261117-1', cantidad: 5, seguir: true },
      ],
    })
    expect(r.status).toBe(200)
    expect(r.body.movimientos.map((m: Movimiento) => [m.productoId, m.lote, m.cantidad])).toEqual([
      [CHIPA, 'CH-261117-1', -65], [CHIPA, 'CH-261118-1', -35], [CHIPA, 'CH-261118-1', -10], [QUESU, 'CH-261117-1', -5],
    ])
    expect((await stockDe(p, t, CHIPA))?.lotes).toEqual([{ lote: 'CH-261118-1', cantidad: 5, porDeposito: { frio: 5 } }])
    const otra = await p.pedir(t, 'POST', '/envios', { sucursalId: 'suc-centro', items: [{ productoId: CHIPA, cantidad: 6, seguir: true }] })
    expect(otra.status).toBe(409)
    expect((await p.sql("SELECT COUNT(*) AS n FROM movimientos WHERE tipo = 'envio'"))[0].n).toBe(4)
  })

  it('normaliza el lote en salidas y envíos: espacios y minúsculas no cambian el stock del lote (E05)', async () => {
    const p = await nuevaPrueba()
    const t = await p.entrar('chiperia')
    await loteChipa(p, 'CH-261009-1', '2026-10-09', 1, 6)
    const salida = await p.pedir<Movimiento>(t, 'POST', '/salidas', { productoId: CHIPA, lote: 'ch-261009-1 ', cantidad: 3 })
    expect(salida.status).toBe(200)
    expect(salida.body).toMatchObject({ lote: 'CH-261009-1', cantidad: -3 })
    const envio = await p.pedir(t, 'POST', '/envios', {
      sucursalId: 'suc-centro', items: [{ productoId: CHIPA, lote: ' ch-261009-1', cantidad: 2 }],
    })
    expect(envio.status).toBe(200)
    expect(envio.body.movimientos[0]).toMatchObject({ lote: 'CH-261009-1', cantidad: -2 })
    expect((await stockDe(p, t, CHIPA))?.lotes).toEqual([{ lote: 'CH-261009-1', cantidad: 4, porDeposito: { frio: 1, venta: 3 } }])
  })

  it('en un sector sin lotes ignora el lote', async () => {
    const p = await nuevaPrueba()
    const t = await p.entrar('cocina')
    await mov(p, { cantidad: 5 })
    const r = await p.pedir<Movimiento>(t, 'POST', '/salidas', { productoId: EMPANADA, lote: 'X-1', cantidad: 2 })
    expect(r.status).toBe(200)
    expect(r.body.lote).toBeNull()
  })
})

describe('Envíos de hoy', () => {
  afterEach(() => { vi.useRealTimers() })

  it('agrupa por envío, no por producto, lote, sucursal ni minuto, y refleja la factura al confirmar', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-21T02:55:00Z') })
    const p = await nuevaPrueba()
    const t = await p.entrar('chiperia')
    const ruta = '/envios/hoy?sector=chiperia'
    const obtener = async () => (await p.pedir(t, 'GET', ruta)).body
    await loteChipa(p, 'CH-261220-1', diaPY(), 1, 2)
    await loteChipa(p, 'CH-261220-2', diaPY(), 2, 5)
    await mov(p, { sector: 'chiperia', producto: QUESU, lote: 'CH-261220-2', cantidad: 8, usuario: 'usr-chiperia' })
    const guardar = async (cantidad: number) => {
      const r = await p.pedir(t, 'POST', '/envios', { sucursalId: 'suc-centro', desde: 'frio', items: [
        { productoId: CHIPA, cantidad, seguir: true }, { productoId: QUESU, lote: 'CH-261220-2', cantidad: 2 },
      ] })
      expect(r.status).toBe(200)
      return r.body.envioId
    }
    const a = await guardar(3)
    const b = await guardar(1)
    const lista = await obtener()
    expect(lista).toHaveLength(2)
    expect(lista[0]).toMatchObject({ envioId: b, productos: 2, unidades: 3, factura: null })
    expect(lista[1]).toMatchObject({ envioId: a, productos: 2, unidades: 5, sucursal: 'Sucursal Centro', deposito: 'C1', factura: null })
    const factura = `/envios/${a}/factura`
    expect((await p.pedir(t, 'GET', factura)).body.venta.factura).toBeNull()
    expect((await obtener())[1].factura).toBeNull()
    const numero = (await p.pedir(t, 'POST', factura)).body.venta.factura.numeroCompleto
    expect((await obtener())[1].factura).toBe(numero)
    expect((await p.pedir(t, 'POST', factura)).body.venta.factura.numeroCompleto).toBe(numero)
    expect(await obtener()).toHaveLength(2)
    expect((await p.pedir(t, 'GET', '/envios/hoy?sector=chipitas')).status).toBe(403)
    expect((await p.pedir(await p.entrar('cajero'), 'GET', ruta)).status).toBe(403)
    expect((await p.pedir(await p.entrar('admin'), 'GET', '/envios/hoy?sector=cocina')).body).toEqual([])
    vi.setSystemTime(new Date('2026-12-21T03:00:00Z'))
    expect(await obtener()).toEqual([])
  })
})

describe('POST /envios (D03, D04, E05)', () => {
  it('registra varias líneas con el mismo envío y sucursal', async () => {
    const p = await nuevaPrueba()
    const t = await p.entrar('cocina')
    await mov(p, { cantidad: 10, })
    await mov(p, { producto: MARINERA, cantidad: 6, })
    const r = await p.pedir(t, 'POST', '/envios', {
      sucursalId: 'suc-ruta1',
      items: [{ productoId: MARINERA, cantidad: 6 }, { productoId: EMPANADA, cantidad: 4 }],
    })
    expect(r.status).toBe(200)
    const movs = r.body.movimientos as Movimiento[]
    expect(movs.map((m) => [m.productoId, m.cantidad])).toEqual([[MARINERA, -6], [EMPANADA, -4]])
    expect(new Set(movs.map((m) => m.envioId))).toEqual(new Set([r.body.envioId]))
    expect(movs.every((m) => m.sucursalId === 'suc-ruta1' && m.tipo === 'envio' && m.fecha === movs[0].fecha)).toBe(true)
    expect((await stockDe(p, t, MARINERA))?.total).toBe(0)
    expect((await stockDe(p, t, EMPANADA))?.total).toBe(6)
  })

  it('si una línea no alcanza no registra ninguna (todo o nada)', async () => {
    const p = await nuevaPrueba()
    const t = await p.entrar('cocina')
    await mov(p, { cantidad: 10, })
    await mov(p, { producto: MARINERA, cantidad: 2, })
    const r = await p.pedir(t, 'POST', '/envios', {
      sucursalId: 'suc-centro',
      items: [{ productoId: EMPANADA, cantidad: 5 }, { productoId: MARINERA, cantidad: 3 }],
    })
    expect(r.status).toBe(409)
    expect(r.body.error).toEqual({
      codigo: 'stock_insuficiente', mensaje: 'No hay stock suficiente en «C1»: de Marinera de carne hay 2 y querés sacar 3.',
    })
    expect((await p.sql("SELECT COUNT(*) AS n FROM movimientos WHERE tipo = 'envio'"))[0].n).toBe(0)
    expect((await stockDe(p, t, EMPANADA))?.total).toBe(10)
  })

  it('valida sucursal, líneas y cantidades', async () => {
    const p = await nuevaPrueba()
    const t = await p.entrar('cocina')
    await mov(p, { cantidad: 10 })
    await p.sql("UPDATE sucursales SET activo = 0 WHERE id = 'suc-encarnacion'")
    const linea = [{ productoId: EMPANADA, cantidad: 1 }]
    const casos: [unknown, string][] = [
      [{ items: linea }, 'Elegí la sucursal.'],
      [{ sucursalId: 'suc-nada', items: linea }, 'Esa sucursal no existe. Recargá la página y probá de nuevo.'],
      [{ sucursalId: 'suc-encarnacion', items: linea }, 'La sucursal Sucursal Encarnación está desactivada. Elegí otra.'],
      [{ sucursalId: 'suc-centro' }, 'Cargá al menos un producto para enviar.'],
      [{ sucursalId: 'suc-centro', items: [] }, 'Cargá al menos un producto para enviar.'],
      [{ sucursalId: 'suc-centro', items: [{ productoId: EMPANADA, cantidad: 0 }] }, 'Cargá una cantidad mayor que cero.'],
      [{ sucursalId: 'suc-centro', items: [{ cantidad: 1 }] }, 'Elegí el producto.'],
      [
        { sucursalId: 'suc-centro', items: [{ productoId: EMPANADA, cantidad: 1 }, { productoId: EMPANADA, cantidad: 2 }] },
        'Empanada frita (carne) está repetido en el envío: juntá las cantidades en una sola línea.',
      ],
    ]
    for (const [cuerpo, mensaje] of casos) {
      const r = await p.pedir(t, 'POST', '/envios', cuerpo)
      expect(r.status, JSON.stringify(cuerpo)).toBe(400)
      expect(r.body.error).toEqual({ codigo: 'datos_invalidos', mensaje })
    }
    expect((await p.pedir(t, 'POST', '/envios', { sector: 'chipitas', sucursalId: 'suc-centro', items: linea })).status).toBe(403)
    expect((await p.pedir(t, 'POST', '/envios', { sucursalId: 'suc-centro', items: [{ productoId: CHIPA, cantidad: 1 }] })).status).toBe(403)
  })

  it('en Chipería cada línea indica su lote; 100 de un lote de 300 lo dejan en 200 (E05)', async () => {
    const p = await nuevaPrueba()
    const t = await p.entrar('chiperia')
    await loteChipa(p, 'CH-261009-1', '2026-10-09', 1, 300, CHIPA)
    await loteChipa(p, 'CH-261009-2', '2026-10-09', 2, 40, CHIPA)
    const sinLote = await p.pedir(t, 'POST', '/envios', { sucursalId: 'suc-centro', items: [{ productoId: CHIPA, cantidad: 100 }] })
    expect(sinLote.body.error.mensaje).toBe('Elegí el lote de Chipa tradicional.')
    const r = await p.pedir(t, 'POST', '/envios', {
      sucursalId: 'suc-centro',
      items: [{ productoId: CHIPA, lote: 'CH-261009-1', cantidad: 100 }, { productoId: CHIPA, lote: 'CH-261009-2', cantidad: 40 }],
    })
    expect(r.status).toBe(200)
    expect(r.body.movimientos.map((m: Movimiento) => m.lote)).toEqual(['CH-261009-1', 'CH-261009-2'])
    expect((await stockDe(p, t, CHIPA))?.lotes).toEqual([{ lote: 'CH-261009-1', cantidad: 200, porDeposito: { frio: 200 } }])
    const otra = await p.pedir(t, 'POST', '/envios', {
      sucursalId: 'suc-ruta1', items: [{ productoId: CHIPA, lote: 'CH-261009-2', cantidad: 1 }],
    })
    expect(otra.status).toBe(409)
    expect(otra.body.error.mensaje).toBe('No hay stock de Chipa tradicional del lote CH-261009-2 en «C1».')
    const historial = await p.pedir<Movimiento[]>(t, 'GET', '/movimientos?lote=CH-261009-1&tipo=envio')
    expect(historial.body.map((m) => [m.sucursalNombre, m.cantidad])).toEqual([['Sucursal Centro', -100]])
  })
})

describe('POST /ajustes (D06, D07) · solo admin', () => {
  it('solo el administrador puede registrar ajustes', async () => {
    const p = await nuevaPrueba()
    const t = await p.entrar('cocina')
    await mov(p, { cantidad: 5 })
    const r = await p.pedir(t, 'POST', '/ajustes', { sector: 'cocina', productoId: EMPANADA, tipo: 'merma', cantidad: 1, motivo: 'x' })
    expect(r.status).toBe(403)
    expect((await stockDe(p, t, EMPANADA))?.total).toBe(5)
  })

  it('merma y vencimiento restan, stock inicial suma, el ajuste usa el sentido; queda en auditoría', async () => {
    const p = await nuevaPrueba()
    const admin = await p.entrar('admin')
    await mov(p, { cantidad: 10 })
    const ajustar = (cuerpo: object) => p.pedir<Movimiento>(admin, 'POST', '/ajustes', { sector: 'cocina', productoId: EMPANADA, ...cuerpo })
    expect((await ajustar({ tipo: 'vencimiento', cantidad: 2, motivo: 'Venció el 08/10' })).body.cantidad).toBe(-2)
    expect((await ajustar({ tipo: 'ajuste', sentido: 1, cantidad: 3, motivo: 'Conteo físico' })).body.cantidad).toBe(3)
    expect((await ajustar({ tipo: 'ajuste', sentido: -1, cantidad: 4, motivo: 'Conteo físico' })).body.cantidad).toBe(-4)
    expect((await ajustar({ tipo: 'stock_inicial', cantidad: 1, motivo: 'Inicio' })).body.cantidad).toBe(1)
    expect((await stockDe(p, admin, EMPANADA, 'cocina'))?.total).toBe(8)

    const aud = await p.sql("SELECT * FROM auditoria WHERE tabla = 'movimientos' ORDER BY fecha")
    expect(aud).toHaveLength(4)
    expect(aud.every((a) => a.usuario_id === 'usr-admin' && a.accion === 'ajustar')).toBe(true)
    const ultimo = aud.find((a) => JSON.parse(a.despues).tipo === 'vencimiento')
    expect(JSON.parse(ultimo.antes)).toMatchObject({ productoId: EMPANADA, stock: 10 })
    expect(JSON.parse(ultimo.despues)).toMatchObject({ stock: 8, cantidad: -2, motivo: 'Venció el 08/10' })
    const movs = await p.sql("SELECT id FROM movimientos WHERE tipo <> 'produccion'")
    expect(new Set(aud.map((a) => a.registro_id))).toEqual(new Set(movs.map((m) => m.id)))
  })

  it('valida tipo, sentido, motivo y no deja el stock negativo', async () => {
    const p = await nuevaPrueba()
    const admin = await p.entrar('admin')
    await mov(p, { cantidad: 2 })
    const base = { sector: 'cocina', productoId: EMPANADA, cantidad: 1, motivo: 'Algo' }
    const casos: [unknown, string][] = [
      [{ ...base, tipo: undefined }, 'Elegí si es merma, vencimiento, ajuste o stock inicial.'],
      [{ ...base, tipo: 'salida_venta' }, 'El tipo de ajuste no es válido.'],
      [{ ...base, tipo: 'ajuste' }, 'Elegí si el ajuste suma o resta.'],
      [{ ...base, tipo: 'ajuste', sentido: 2 }, 'Elegí si el ajuste suma o resta.'],
      [{ ...base, tipo: 'merma', motivo: '' }, 'Escribí el motivo.'],
      [{ ...base, tipo: 'merma', motivo: '   ' }, 'Escribí el motivo.'],
      [{ ...base, tipo: 'stock_inicial', motivo: undefined }, 'Escribí el motivo.'],
      [{ ...base, tipo: 'merma', cantidad: 0 }, 'Cargá una cantidad mayor que cero.'],
    ]
    for (const [cuerpo, mensaje] of casos) {
      const r = await p.pedir(admin, 'POST', '/ajustes', cuerpo)
      expect(r.status, JSON.stringify(cuerpo)).toBe(400)
      expect(r.body.error.mensaje).toBe(mensaje)
    }
    // Sin sector vale (sale del producto); un sector que no existe, no.
    expect((await p.pedir(admin, 'POST', '/ajustes', { ...base, tipo: 'merma', productoId: MBEJU, sector: 'no-existe' })).status).toBe(400)
    const r = await p.pedir(admin, 'POST', '/ajustes', { ...base, sector: undefined, tipo: 'merma', cantidad: 3 })
    expect(r.status).toBe(409)
    expect(r.body.error.mensaje).toBe('No hay stock suficiente en «C1»: de Empanada frita (carne) hay 2 y querés sacar 3.')
    expect((await p.sql('SELECT COUNT(*) AS n FROM auditoria'))[0].n).toBe(0)
    expect((await stockDe(p, admin, EMPANADA, 'cocina'))?.total).toBe(2)
  })

  it('si falta en un depósito de venta, sugiere sacar a la venta lo de los fríos, nunca lo de otra venta (I6, ronda 2)', async () => {
    const p = await nuevaPrueba()
    const admin = await p.entrar('admin')
    await mov(p, { cantidad: 2, deposito: 'venta' })
    await mov(p, { cantidad: 4, deposito: 'comedor' })
    await mov(p, { cantidad: 5 })
    const r = await p.pedir(admin, 'POST', '/ajustes', { sector: 'cocina', productoId: EMPANADA, tipo: 'merma', cantidad: 3, motivo: 'Rotas', depositoId: 'venta' })
    expect(r.status).toBe(409)
    expect(r.body.error.mensaje).toBe(
      'No hay stock suficiente en «Venta frente»: de Empanada frita (carne) hay 2 y querés sacar 3. En «C1» hay 5: pasalo a la venta con «Sacar para la venta» si querés usarlo.')
  })

  it('en Chipería pide el lote; el stock inicial puede traer un lote anterior al sistema', async () => {
    const p = await nuevaPrueba()
    const admin = await p.entrar('admin')
    const base = { sector: 'chiperia', productoId: CHIPA, tipo: 'stock_inicial', cantidad: 50, motivo: 'Stock existente' }
    expect((await p.pedir(admin, 'POST', '/ajustes', base)).body.error.mensaje).toBe('Indicá el lote.')
    const r = await p.pedir<Movimiento>(admin, 'POST', '/ajustes', { ...base, lote: ' ch-261001-1 ' })
    expect(r.status).toBe(200)
    expect(r.body.lote).toBe('CH-261001-1')
    const merma = await p.pedir(admin, 'POST', '/ajustes', { ...base, tipo: 'merma', lote: 'CH-261001-1', cantidad: 5, motivo: 'Rotas' })
    expect(merma.status).toBe(200)
    expect((await stockDe(p, admin, CHIPA, 'chiperia'))?.lotes).toEqual([{ lote: 'CH-261001-1', cantidad: 45, porDeposito: { frio: 45 } }])
  })
})

describe('Envíos a sucursales: últimos siete días para producción', () => {
  // Fin del 2 de enero en Paraguay, aunque en UTC ya es 3.
  beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'], now: new Date('2027-01-03T02:59:00Z') }) })
  afterEach(() => { vi.useRealTimers() })

  async function historial() {
    const p = await nuevaPrueba()
    await mov(p, { cantidad: 30, dia: '2026-12-25' })
    for (const [dia, cantidad] of [['2026-12-26', -10], ['2026-12-27', -3], ['2027-01-02', -2]] as const) {
      const id = await mov(p, { tipo: 'envio', sucursal: 'suc-centro', dia, cantidad })
      await p.sql('UPDATE movimientos SET envio_id = ? WHERE id = ?', dia, id)
    }
    await mov(p, { tipo: 'salida_venta', cantidad: -4, dia: '2026-12-26' })
    return p
  }

  it('recorta el resumen antes de agrupar, incluso sin fechas o con un rango más amplio', async () => {
    const p = await historial()
    const t = await p.entrar('cocina')
    for (const filtro of ['', '?desde=2026-01-01&hasta=2027-02-01']) {
      expect((await p.pedir(t, 'GET', `/envios${filtro}`)).body).toMatchObject([{ cantidad: 5, envios: 2, ultimo: '2027-01-02' }])
    }
    expect((await p.pedir(t, 'GET', '/envios?hasta=2026-12-26')).body).toEqual([])
    expect((await p.pedir(t, 'GET', '/envios?desde=2026-12-27&hasta=2026-12-27')).body).toMatchObject([{ cantidad: 3 }])
    vi.setSystemTime(new Date('2027-01-03T03:00:00Z'))
    expect((await p.pedir(t, 'GET', '/envios')).body).toMatchObject([{ cantidad: 2 }])
  })

  it('limita solo envíos en consultas mixtas, por tipo, por sucursal y sin filtros', async () => {
    const p = await historial()
    const t = await p.entrar('cocina')
    for (const filtro of ['', '?todos=1&tipo=envio,salida_venta', '?sucursal=suc-centro', '?tipo=envio&desde=2026-01-01']) {
      const r = await p.pedir<Movimiento[]>(t, 'GET', `/movimientos${filtro}`)
      expect(r.body.filter((m) => m.tipo === 'envio').map((m) => m.dia)).toEqual(['2027-01-02', '2026-12-27'])
    }
    const viejos = await p.pedir(t, 'GET', '/movimientos?desde=2026-12-26&hasta=2026-12-26')
    expect(viejos.body).toMatchObject([{ tipo: 'salida_venta', cantidad: -4 }])
  })

  it('admin, supervisor y dev pueden consultar todo el período y filtrar envíos antiguos', async () => {
    const p = await historial()
    for (const perfil of ['admin', 'supervisor', 'dev']) {
      const t = await p.entrar(perfil)
      expect((await p.pedir(t, 'GET', '/envios')).body).toMatchObject([{ cantidad: 15, envios: 3 }])
      expect((await p.pedir(t, 'GET', '/movimientos?tipo=envio&hasta=2026-12-26')).body).toMatchObject([{ cantidad: -10 }])
    }
  })

  it('pagina el historial sin perder envíos después de 2000 filas ni contar los ocultos', async () => {
    const p = await historial()
    await mov(p, { cantidad: 2100, dia: '2026-12-25' })
    await p.sql(`WITH RECURSIVE numeros(n) AS (SELECT 1 UNION ALL SELECT n + 1 FROM numeros WHERE n < 1998)
      INSERT INTO movimientos (id, sector, producto_id, tipo, cantidad, deposito_id, sucursal_id, envio_id, usuario_id, fecha, dia)
      SELECT 'm-' || n, 'cocina', ?, 'envio', -1, 'frio', 'suc-centro', 'e-' || n, 'usr-cocina',
             '2027-01-02T14:00:00.000Z', '2027-01-02' FROM numeros`, EMPANADA)
    const ruta = '/movimientos?tipo=envio&sucursal=suc-centro&pagina='
    for (const perfil of ['admin', 'supervisor', 'dev']) {
      const t = await p.entrar(perfil)
      const ultima = await p.pedir(t, 'GET', ruta + '41')
      expect(ultima.body.total).toBe(2001)
      expect(ultima.body).toMatchObject({ paginas: 41, salieron: 2013, entraron: 0, registros: [{ cantidad: -10 }] })
    }
    const t = await p.entrar('cocina')
    const r = await p.pedir(t, 'GET', ruta + '40')
    expect(r.body).toMatchObject({ total: 2000, paginas: 40, salieron: 2003 })
    expect(r.body.registros).toHaveLength(50)
    expect((await p.pedir(t, 'GET', ruta + '0')).status).toBe(400)
  })

  it('impide consultar o facturar un envío anterior, sin bloquear el primer día permitido', async () => {
    const p = await historial()
    const t = await p.entrar('cocina')
    const ruta = '/envios/2026-12-26/factura'
    for (const metodo of ['GET', 'POST']) expect((await p.pedir(t, metodo, ruta)).status).toBe(403)
    expect((await p.pedir(t, 'GET', '/envios/2026-12-27/factura')).status).toBe(200)
    expect((await p.pedir(await p.entrar('admin'), 'GET', ruta)).body.venta.factura).toBeNull()
  })
})

describe('GET /movimientos (D05)', () => {
  afterEach(() => { vi.useRealTimers() })

  async function conHistorial() {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-10-05T16:00:00Z') })
    const p = await nuevaPrueba()
    await mov(p, { cantidad: 50, dia: '2026-10-01' })
    await mov(p, { producto: MARINERA, cantidad: 50, dia: '2026-10-01' })
    await mov(p, { tipo: 'envio', cantidad: -5, sucursal: 'suc-centro', dia: '2026-10-02' })
    await mov(p, { tipo: 'envio', cantidad: -6, sucursal: 'suc-ruta1', dia: '2026-10-03' })
    await mov(p, { producto: MARINERA, tipo: 'envio', cantidad: -7, sucursal: 'suc-centro', dia: '2026-10-04' })
    await mov(p, { tipo: 'salida_venta', cantidad: -8, dia: '2026-10-04' })
    await mov(p, { tipo: 'merma', cantidad: -1, motivo: 'Rota', dia: '2026-10-05', usuario: 'usr-admin' })
    await mov(p, { sector: 'chiperia', producto: CHIPA, lote: 'CH-261003-1', cantidad: 9, dia: '2026-10-03', usuario: 'usr-chiperia' })
    await mov(p, { sector: 'chiperia', producto: CHIPA, lote: 'CH-261003-1', tipo: 'envio', cantidad: -9, sucursal: 'suc-centro', dia: '2026-10-03', usuario: 'usr-chiperia' })
    return p
  }

  it('filtra por sucursal y fecha (planilla D05), por producto, tipo y lote; el más nuevo primero', async () => {
    const p = await conHistorial()
    const t = await p.entrar('cocina')
    const pedir = async (q: string) => {
      const r = await p.pedir<Movimiento[]>(t, 'GET', `/movimientos${q}`)
      expect(r.status, q).toBe(200)
      return r.body
    }
    const todos = await pedir('')
    expect(todos).toHaveLength(7)
    expect(todos.every((m) => m.sector === 'cocina')).toBe(true)
    expect(todos.map((m) => m.dia)).toEqual([...todos.map((m) => m.dia)].sort().reverse())

    const centro = await pedir('?sucursal=suc-centro&desde=2026-10-03&hasta=2026-10-04')
    expect(centro.map((m) => [m.productoId, m.cantidad, m.sucursalNombre])).toEqual([[MARINERA, -7, 'Sucursal Centro']])
    expect((await pedir('?sucursal=suc-centro')).map((m) => m.cantidad)).toEqual([-7, -5])
    expect((await pedir('?producto=prod-cocina-10&tipo=envio')).map((m) => m.cantidad)).toEqual([-6, -5])
    expect((await pedir('?tipo=salida_venta,merma')).map((m) => [m.tipo, m.motivo, m.usuarioNombre])).toEqual([
      ['merma', 'Rota', 'Administración'], ['salida_venta', null, 'Encargado Cocina'],
    ])
    expect(await pedir('?desde=2026-10-06')).toEqual([])
    expect(await pedir('?lote=CH-261003-1')).toEqual([])
  })

  it('un operador no ve otro sector; el administrador ve todos o el que elija (A03)', async () => {
    const p = await conHistorial()
    const chiperia = await p.entrar('chiperia')
    const admin = await p.entrar('admin')
    expect((await p.pedir(chiperia, 'GET', '/movimientos?sector=cocina')).status).toBe(403)
    const propios = await p.pedir<Movimiento[]>(chiperia, 'GET', '/movimientos?sucursal=suc-centro')
    expect(propios.body.map((m) => [m.sector, m.lote])).toEqual([['chiperia', 'CH-261003-1']])
    expect((await p.pedir<Movimiento[]>(chiperia, 'GET', `/movimientos?producto=${EMPANADA}`)).body).toEqual([])
    expect((await p.pedir<Movimiento[]>(admin, 'GET', '/movimientos')).body).toHaveLength(9)
    expect((await p.pedir<Movimiento[]>(admin, 'GET', '/movimientos?sector=chiperia')).body).toHaveLength(2)
  })

  it('rechaza filtros inválidos', async () => {
    const p = await nuevaPrueba()
    const t = await p.entrar('cocina')
    const casos: [string, string][] = [
      ['?tipo=robo', 'El tipo de movimiento no es válido.'],
      ['?tipo=envio,robo', 'El tipo de movimiento no es válido.'],
      ['?desde=10/10/2026', 'La fecha desde debe ser una fecha AAAA-MM-DD.'],
      ['?desde=2026-10-05&hasta=2026-10-01', 'La fecha desde no puede ser posterior a la fecha hasta.'],
    ]
    for (const [q, mensaje] of casos) {
      const r = await p.pedir(t, 'GET', `/movimientos${q}`)
      expect(r.status, q).toBe(400)
      expect(r.body.error.mensaje).toBe(mensaje)
    }
  })
})
