// Revisión 2026-11-30, críticos: (C1) la compra de materia prima acepta kilos con decimales y (C2) la materia prima da
// el mismo número en Lotes, Depósitos (/stock) y Reportes.
import { describe, expect, it } from 'vitest'
import { diaPY, sumarDias } from '../src/shared/hora'
import type { LoteMP, Produccion, Producto, Reporte, StockFila } from '../src/shared/tipos'
import { nuevaPrueba, type Prueba } from './ayuda'

const MIGRACIONES = import.meta.glob<string>('../migrations/*.sql', { query: '?raw', import: 'default', eager: true })
const MIGRACION_0027 = Object.entries(MIGRACIONES).find(([n]) => n.includes('0027_'))![1]

async function escenario() {
  const p = await nuevaPrueba()
  const admin = await p.entrar('admin')
  const queso = (await p.pedir<Producto>(admin, 'POST', '/productos', { sector: 'chiperia', nombre: 'Queso Paraguay', unidad: 'kg', tipo: 'materia_prima' })).body
  return { p, admin, queso, vence: sumarDias(diaPY(), 20) }
}

const comprar = (p: Prueba, token: string, items: unknown[]) => p.pedir(token, 'POST', '/compras', { items })

/** El stock de materia prima de un producto según las tres pantallas. */
async function tresNumeros(p: Prueba, admin: string, productoId: string) {
  const deposito = (await p.pedir<StockFila[]>(admin, 'GET', '/stock?todos=1')).body.find((f) => f.productoId === productoId)?.porDeposito.materia_prima ?? 0
  const hoy = diaPY()
  const reporte = (await p.pedir<Reporte>(admin, 'GET', `/reportes?desde=${hoy}&hasta=${hoy}`)).body
  const enReporte = reporte.stock.find((s) => s.productoId === productoId)?.porDeposito.materia_prima ?? 0
  const lotes = (await p.pedir<LoteMP[]>(admin, 'GET', '/lotes-mp')).body.filter((l) => l.productoId === productoId)
  const enLotes = Math.round(lotes.reduce((s, l) => s + l.saldo, 0) * 1000) / 1000
  return { deposito, enReporte, enLotes }
}

describe('C1: compra de materia prima con decimales', () => {
  it('acepta 10,5 kg de queso: suma 10,5 al stock y el subtotal queda en guaraníes enteros', async () => {
    const { p, admin, queso, vence } = await escenario()
    const r = await comprar(p, admin, [{ productoId: queso.id, cantidad: 10.5, precioUnitario: 32001, vencimiento: vence }])
    expect(r.status).toBe(200)
    expect(r.body.items[0]).toMatchObject({ cantidad: 10.5, subtotal: 336011 })
    expect(r.body.total).toBe(336011)
    expect((await tresNumeros(p, admin, queso.id)).deposito).toBe(10.5)
    // Hasta 3 decimales: 0,0004 kg redondea a cero y no se acepta.
    expect((await comprar(p, admin, [{ productoId: queso.id, cantidad: 0.0004, precioUnitario: 1, vencimiento: vence }])).status).toBe(400)
  })

  it('lo de venta directa se sigue comprando por unidad', async () => {
    const { p, admin } = await escenario()
    const gaseosa = (await p.pedir<Producto>(admin, 'POST', '/productos', { sector: 'cocina', nombre: 'Gaseosa 500 ml', tipo: 'reventa' })).body
    const r = await comprar(p, admin, [{ productoId: gaseosa.id, cantidad: 1.5, precioUnitario: 5000 }])
    expect(r.status).toBe(400)
    expect(r.body.error.mensaje).toBe('Gaseosa 500 ml se vende por unidad: la cantidad tiene que ser un número entero.')
    expect((await comprar(p, admin, [{ productoId: gaseosa.id, cantidad: 24, precioUnitario: 5000 }])).status).toBe(200)
  })
})

describe('C2: un solo número para la materia prima', () => {
  it('compra + lote cargado a mano − amasada: Lotes, Depósitos y Reportes coinciden', async () => {
    const { p, admin, queso, vence } = await escenario()
    const chiperia = await p.entrar('chiperia')
    expect((await comprar(p, chiperia, [{ productoId: queso.id, cantidad: 40.5, precioUnitario: 30000, lote: 'Q-1', vencimiento: vence }])).status).toBe(200)
    // Lote cargado a mano con el nombre del producto (sin importar mayúsculas): queda atado al producto y suma.
    const aMano = await p.pedir<LoteMP>(chiperia, 'POST', '/lotes-mp', {
      insumo: ' queso paraguay ', proveedor: 'Lácteos San Juan', numeroLote: 'SJ-8', fechaIngreso: diaPY(), cantidad: 20, vencimiento: vence,
    })
    expect(aMano.status).toBe(200)
    expect(aMano.body).toMatchObject({ insumo: 'Queso Paraguay', productoId: queso.id, unidad: 'kg' })
    expect(await tresNumeros(p, admin, queso.id)).toEqual({ deposito: 60.5, enReporte: 60.5, enLotes: 60.5 })

    // La amasada usa de los dos lotes.
    const lotes = (await p.pedir<LoteMP[]>(admin, 'GET', '/lotes-mp')).body.filter((l) => l.productoId === queso.id)
    const prod = await p.pedir<Produccion>(chiperia, 'POST', '/producciones', {
      turno: 'dia', lotesMP: lotes.map((l) => ({ id: l.id, cantidad: 2.5 })), items: [{ productoId: 'prod-chiperia-01', cocinado: 100, guardado: 0 }],
    })
    expect(prod.status).toBe(200)
    expect(await tresNumeros(p, admin, queso.id)).toEqual({ deposito: 55.5, enReporte: 55.5, enLotes: 55.5 })
  })

  it('un insumo que no es un producto queda solo para trazabilidad (no toca el stock)', async () => {
    const { p } = await escenario()
    const chiperia = await p.entrar('chiperia')
    const r = await p.pedir<LoteMP>(chiperia, 'POST', '/lotes-mp', {
      insumo: 'Grasa', proveedor: 'X', fechaIngreso: diaPY(), cantidad: 5, vencimiento: sumarDias(diaPY(), 5),
    })
    expect(r.status).toBe(200)
    expect(r.body.productoId).toBeNull()
    expect(await p.sql("SELECT COUNT(*) AS n FROM movimientos WHERE deposito_id = 'materia_prima'")).toEqual([{ n: 0 }])
  })

  it('la migración 0027 suma al stock los lotes cargados a mano antes, menos lo que ya usaron', async () => {
    const { p, admin, queso, vence } = await escenario()
    const chiperia = await p.entrar('chiperia')
    // Un lote viejo, sin producto (como quedaban antes), usado en una amasada.
    await p.sql(`INSERT INTO lotes_mp (id, insumo, proveedor, numero_lote, fecha_ingreso, cantidad, unidad, vencimiento, bloqueado, usuario_id, creado_en)
                 VALUES ('mp-viejo', 'Queso Paraguay', 'Tatiana', 'V-1', ?, 120, 'kg', ?, 0, 'usr-chiperia', ?)`, diaPY(), vence, new Date().toISOString())
    const prod = await p.pedir<Produccion>(chiperia, 'POST', '/producciones', {
      turno: 'dia', lotesMP: [{ id: 'mp-viejo', cantidad: 40.5 }], items: [{ productoId: 'prod-chiperia-01', cocinado: 100, guardado: 0 }],
    })
    expect(prod.status).toBe(200)
    expect(await tresNumeros(p, admin, queso.id)).toEqual({ deposito: 0, enReporte: 0, enLotes: 0 })

    p.d1.db.exec(MIGRACION_0027)
    expect(await tresNumeros(p, admin, queso.id)).toEqual({ deposito: 79.5, enReporte: 79.5, enLotes: 79.5 })
    expect(await p.sql("SELECT producto_id FROM lotes_mp WHERE id = 'mp-viejo'")).toEqual([{ producto_id: queso.id }])
    expect(await p.sql("SELECT nombre FROM depositos WHERE id = 'materia_prima'")).toEqual([{ nombre: 'Materia prima' }])
    // Correrla otra vez no duplica nada.
    p.d1.db.exec(MIGRACION_0027)
    expect((await tresNumeros(p, admin, queso.id)).deposito).toBe(79.5)
  })
})
