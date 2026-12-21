import { describe, expect, it, vi } from 'vitest'
import type { LoteMP, Produccion, Producto } from '../src/shared/tipos'
import { nuevaPrueba } from './ayuda'

const EMPANADA = 'prod-cocina-10'
const CHIPA = 'prod-chiperia-01'

async function conHarina() {
  const p = await nuevaPrueba()
  const admin = await p.entrar('admin')
  const alta = await p.pedir<Producto>(admin, 'POST', '/productos', {
    sector: 'panaderia', nombre: 'Harina de trigo', tipo: 'materia_prima', unidad: 'kg',
  })
  expect(alta.status).toBe(200)
  const harina = alta.body.id
  async function comprar(cantidad: number) {
    const compra = await p.pedir(admin, 'POST', '/compras', {
      items: [{ productoId: harina, cantidad, precioUnitario: 5000 }],
    })
    expect(compra.status).toBe(200)
    const lotes = await p.pedir<LoteMP[]>(admin, 'GET', '/lotes-mp')
    return lotes.body.find((l) => l.compraId === compra.body.id)!
  }
  return { ...p, admin, harina, comprar }
}

describe('Producción', () => {
  it('exige lo usado y solo permite a Cocina distribuir sus productos entre frente, comedor y frío', async () => {
    const { pedir, entrar, sql, admin, harina } = await conHarina()
    const cocina = await entrar('cocina')
    const postre = await pedir<Producto>(admin, 'POST', '/productos', {
      sector: 'cocina', nombre: 'Budín de pan', categoriaId: 'cat-postres',
    })
    expect(postre.status).toBe(200)
    const empanadas = { productoId: EMPANADA, cocinado: 10, guardado: 4, depositoVentaId: 'venta' }
    const carga = { turno: 'dia', items: [
      empanadas, { productoId: postre.body.id, cocinado: 6, guardado: 0, depositoVentaId: 'comedor' },
    ] }
    const sinUsado = await pedir(cocina, 'POST', '/producciones', carga)
    expect(sinUsado).toMatchObject({ status: 400, body: { error: { mensaje: expect.stringMatching(/materia prima/) } } })
    expect((await pedir(cocina, 'POST', '/producciones', { ...carga, materiaPrima: [] })).status).toBe(400)

    const pedido = { ...carga, materiaPrima: [{ productoId: harina, cantidad: 2.5 }] }
    expect((await pedir(admin, 'POST', '/producciones', pedido)).status).toBe(403)
    expect((await pedir(await entrar('panaderia'), 'POST', '/producciones', { ...pedido, sector: 'cocina' })).status).toBe(403)
    const destinoIncorrecto = await pedir(cocina, 'POST', '/producciones', {
      ...pedido, items: [{ ...empanadas, depositoVentaId: 'comedor' }],
    })
    expect(destinoIncorrecto.status).toBe(400)
    expect(destinoIncorrecto.body.error.mensaje).toMatch(/comedor no recibe Cocina/)
    expect(await sql('SELECT id FROM producciones')).toEqual([])

    const cargaValida = await pedir<Produccion>(cocina, 'POST', '/producciones', pedido)
    expect(cargaValida.status).toBe(200)
    expect(cargaValida.body.materiaPrima).toMatchObject([{ productoId: harina, cantidad: 2.5, unidad: 'kg' }])
    expect(await sql(`SELECT producto_id, deposito_id, cantidad FROM movimientos
      WHERE produccion_id = ? AND cantidad > 0 ORDER BY deposito_id`, cargaValida.body.id)).toEqual([
      { producto_id: postre.body.id, deposito_id: 'comedor', cantidad: 6 },
      { producto_id: EMPANADA, deposito_id: 'frio', cantidad: 4 },
      { producto_id: EMPANADA, deposito_id: 'venta', cantidad: 10 },
    ])
  })

  it('numera CH, CS y PN por separado; Cocina no genera lote y consume primero la harina más antigua', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-18T12:00:00Z') })
    const { pedir, entrar, sql, harina, comprar } = await conHarina()
    const viejo = await comprar(3)
    vi.setSystemTime(new Date('2026-12-18T13:00:00Z'))
    const nuevo = await comprar(10)
    const cocina = await pedir<Produccion>(await entrar('cocina'), 'POST', '/producciones', {
      turno: 'dia', materiaPrima: [{ productoId: harina, cantidad: 5 }],
      items: [{ productoId: EMPANADA, cocinado: 80, guardado: 20 }],
    })
    expect(cocina.status).toBe(200)
    expect(cocina.body.lote).toBeNull()
    expect(await sql(`SELECT lote_mp_id, cantidad FROM lote_mp_usos
      WHERE produccion_id = ? ORDER BY cantidad DESC`, cocina.body.id)).toEqual([
      { lote_mp_id: viejo.id, cantidad: 3 }, { lote_mp_id: nuevo.id, cantidad: 2 },
    ])

    async function producir(usuario: string, productoId: string) {
      const r = await pedir<Produccion>(await entrar(usuario), 'POST', '/producciones', {
        turno: 'dia', lotesMP: [{ id: nuevo.id, cantidad: 1 }], items: [{ productoId, cocinado: 10, guardado: 5 }],
      })
      expect(r.status).toBe(200)
      return r.body.lote?.codigo
    }
    expect(await producir('chiperia', CHIPA)).toBe('CH-261218-1')
    expect(await producir('chipitas', 'prod-chipitas-01')).toBe('CS-261218-1')
    expect(await producir('panaderia', 'prod-panaderia-01')).toBe('PN-261218-1')
    expect(await producir('chiperia', CHIPA)).toBe('CH-261218-2')
  })

  it('el autor corrige hasta los 30 minutos; ni el admin puede retirar stock enviado ni alterar lo usado', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-18T12:00:00Z') })
    const { pedir, entrar, sql, admin, comprar } = await conHarina()
    const chiperia = await entrar('chiperia')
    const harina = await comprar(10)
    const cantidades = (cocinado: number, guardado: number) => ({ items: [{ productoId: CHIPA, cocinado, guardado }] })
    const carga = await pedir<Produccion>(chiperia, 'POST', '/producciones', {
      turno: 'dia', lotesMP: [{ id: harina.id, cantidad: 2.5 }], ...cantidades(20, 30),
    })
    expect(carga.status).toBe(200)
    const ruta = `/producciones/${carga.body.id}`
    expect((await pedir(await entrar('chipitas'), 'PATCH', ruta, cantidades(22, 30))).status).toBe(403)
    vi.setSystemTime(new Date('2026-12-18T12:30:00Z'))
    const propia = await pedir(chiperia, 'PATCH', ruta, cantidades(22, 30))
    expect(propia).toMatchObject({ status: 200, body: { corregidoPor: 'usr-chiperia' } })
    vi.setSystemTime(new Date('2026-12-18T12:30:01Z'))
    expect((await pedir(chiperia, 'PATCH', ruta, cantidades(24, 30))).status).toBe(403)
    const corregida = await pedir(admin, 'PATCH', ruta, { ...cantidades(24, 30), lotesMP: [{ id: harina.id, cantidad: 5 }] })
    expect(corregida).toMatchObject({ status: 200, body: { corregidoPor: 'usr-admin' } })

    const envio = await pedir(chiperia, 'POST', '/envios', {
      sucursalId: 'suc-centro', items: [{ productoId: CHIPA, lote: carga.body.lote!.codigo, cantidad: 20 }],
    })
    expect(envio.status).toBe(200)
    // También debe revertirse el aumento de horno si falla la reducción del congelador.
    const imposible = await pedir(admin, 'PATCH', ruta, cantidades(26, 15))
    expect(imposible).toMatchObject({ status: 409, body: { error: { codigo: 'stock_insuficiente' } } })
    const historial = await pedir<Produccion[]>(admin, 'GET', '/producciones')
    expect(historial.body[0].items).toMatchObject([{ cocinado: 24, guardado: 30 }])
    expect(historial.body[0].lote).toMatchObject({ stock: 10, lotesMP: [{ id: harina.id, cantidad: 2.5 }] })
    expect(await sql('SELECT deposito_id, SUM(cantidad) AS saldo FROM movimientos WHERE produccion_id = ? GROUP BY deposito_id ORDER BY deposito_id', carga.body.id))
      .toEqual([{ deposito_id: 'frio', saldo: 30 }, { deposito_id: 'materia_prima', saldo: -2.5 }, { deposito_id: 'venta', saldo: 24 }])
    expect(await sql('SELECT usuario_id FROM auditoria WHERE registro_id = ? ORDER BY fecha', carga.body.id))
      .toEqual([{ usuario_id: 'usr-chiperia' }, { usuario_id: 'usr-admin' }])
  })

  it('descuenta los kilos decimales de cada lote y rechaza otra amasada si uno no alcanza', async () => {
    const { pedir, entrar, sql, comprar } = await conHarina()
    const chiperia = await entrar('chiperia')
    const primero = await comprar(10.5)
    const segundo = await comprar(3.5)
    const items = [{ productoId: CHIPA, cocinado: 100, guardado: 50 }]
    const carga = await pedir<Produccion>(chiperia, 'POST', '/producciones', {
      turno: 'dia', items, lotesMP: [{ id: primero.id, cantidad: 7.5 }, { id: segundo.id, cantidad: 1.25 }],
    })
    expect(carga.status).toBe(200)
    expect(carga.body.lote!.lotesMP).toEqual(expect.arrayContaining([
      expect.objectContaining({ id: primero.id, cantidad: 7.5, unidad: 'kg' }),
      expect.objectContaining({ id: segundo.id, cantidad: 1.25, unidad: 'kg' }),
    ]))

    const exceso = await pedir(chiperia, 'POST', '/producciones', {
      turno: 'noche', items, lotesMP: [{ id: segundo.id, cantidad: 1 }, { id: primero.id, cantidad: 3.1 }],
    })
    expect(exceso.status).toBe(400)
    expect(exceso.body.error.mensaje).toMatch(/solo quedan 3 kg/)
    expect(await sql('SELECT id FROM producciones')).toEqual([{ id: carga.body.id }])
    const lotes = await pedir<LoteMP[]>(chiperia, 'GET', '/lotes-mp')
    expect(lotes.body.find((l) => l.id === primero.id)).toMatchObject({ consumido: 7.5, saldo: 3 })
    expect(lotes.body.find((l) => l.id === segundo.id)).toMatchObject({ consumido: 1.25, saldo: 2.25 })
  })
})
