// E01, E05–E07: lotes de materia prima (lote del proveedor PPP-AAMMDD-N, Mati 2026-12-18), lotes producidos y
// trazabilidad (solo administración, supervisión y Dev).
// Las producciones, lotes producidos y envíos se cargan directo en la base: los registra otro módulo.
import { describe, expect, it } from 'vitest'
import { diaPY, sumarDias } from '../src/shared/hora'
import type {
  LoteChipa, LoteMP, Produccion, TrazabilidadLote, TrazabilidadMP, TrazabilidadSucursal,
} from '../src/shared/tipos'
import { nuevaPrueba, type Prueba, type Respuesta } from './ayuda'

const CHIPA = 'prod-chiperia-01' // Chipa tradicional
const QUESU = 'prod-chiperia-03' // Chipa quesú
const EMPANADA = 'prod-cocina-10'
const hoy = () => diaPY()
/** Código del lote de un proveedor hoy: cod('MOL', 1) = MOL-261218-1. */
const cod = (ppp: string, n?: number) => `${ppp}-${hoy().slice(2).replaceAll('-', '')}${n === undefined ? '' : `-${n}`}`
const slug = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]+/g, '-')

/** Producto de materia prima (lo crea si falta). */
async function materiaPrima(p: Prueba, nombre: string, unidad = 'kg') {
  const id = `mp-${slug(nombre)}`
  await p.sql(`INSERT OR IGNORE INTO productos (id, sector, nombre, unidad, activo, orden, categoria_id, tipo, subcategoria)
    VALUES (?, 'chiperia', ?, ?, 1, 900, 'cat-materia-prima', 'materia_prima', '')`, id, nombre, unidad)
  return id
}

/** Proveedor con su código de 3 letras (las 3 primeras del nombre; lo crea si falta). */
async function proveedor(p: Prueba, nombre: string) {
  const id = `prov-${slug(nombre)}`
  const codigo = nombre.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3)
  await p.sql(`INSERT OR IGNORE INTO proveedores (id, nombre, codigo, ruc, telefono, notas, activo, creado_en)
    VALUES (?, ?, ?, '', '', '', 1, ?)`, id, nombre, codigo, new Date().toISOString())
  return id
}

/**
 * Lote de materia prima como entra desde 2026-12-20: con una factura de compra (Harina de Molinos del Sur, 25 kg por
 * defecto). Compra `token` (a Chipería se le habilita la categoría) y devuelve el lote que creó la compra.
 */
async function loteMP(p: Prueba, token: string, o: { insumo?: string; proveedor?: string | null; cantidad?: unknown; unidad?: string } = {}) {
  const admin = await p.entrar('admin')
  await p.pedir(admin, 'PATCH', '/categorias/cat-materia-prima', { sectores: ['chiperia'] })
  const compra = await p.pedir(token, 'POST', '/compras', {
    proveedorId: o.proveedor === null ? null : await proveedor(p, o.proveedor ?? 'Molinos del Sur'),
    items: [{ productoId: await materiaPrima(p, o.insumo ?? 'Harina', o.unidad), cantidad: 'cantidad' in o ? o.cantidad : 25, precioUnitario: 1000 }],
  })
  if (compra.status !== 200) return compra as Respuesta<LoteMP>
  const lotes = await p.pedir<LoteMP[]>(admin, 'GET', '/lotes-mp')
  return { status: 200, body: lotes.body.find((l) => l.compraId === compra.body.id)! }
}

let n = 0
/** Amasada de Chipería como la deja el módulo de producción: producción, ítems, lote, lotes MP y stock guardado. */
async function amasada(p: Prueba, o: {
  codigo: string; dia?: string; amasada?: number
  /** Lotes de materia prima usados; un texto = 1 de ese lote. */
  mp: (string | { id: string; cantidad: number })[]
  items?: { producto: string; cocinado: number; guardado: number }[]
}) {
  const dia = o.dia ?? hoy()
  const prod = `prod-${o.codigo}`
  const items = o.items ?? [{ producto: CHIPA, cocinado: 200, guardado: 300 }]
  await p.sql(`INSERT INTO producciones (id, sector, usuario_id, fecha, dia, turno) VALUES (?, 'chiperia', 'usr-chiperia', ?, ?, 'dia')`,
    prod, `${dia}T12:00:00.000Z`, dia)
  for (const i of items) {
    await p.sql('INSERT INTO produccion_items (produccion_id, producto_id, cocinado, guardado) VALUES (?, ?, ?, ?)', prod, i.producto, i.cocinado, i.guardado)
  }
  await p.sql("INSERT INTO lotes_chipa (id, codigo, produccion_id, amasada, dia, sector) VALUES (?, ?, ?, ?, ?, 'chiperia')",
    `lc-${o.codigo}`, o.codigo, prod, o.amasada ?? 1, dia)
  for (const mp of o.mp) {
    const uso = typeof mp === 'string' ? { id: mp, cantidad: 1 } : mp
    await p.sql('INSERT INTO lote_mp_usos (produccion_id, lote_mp_id, cantidad) VALUES (?, ?, ?)', prod, uso.id, uso.cantidad)
  }
  for (const i of items.filter((x) => x.guardado > 0)) {
    await mov(p, { producto: i.producto, lote: o.codigo, tipo: 'produccion', cantidad: i.guardado, dia, produccion: prod })
  }
  return prod
}

async function mov(p: Prueba, o: {
  sector?: string; producto?: string; lote?: string | null; tipo: string; cantidad: number
  dia?: string; sucursal?: string | null; produccion?: string | null; usuario?: string; motivo?: string | null
}) {
  const id = `mov-${++n}`
  const dia = o.dia ?? hoy()
  await p.sql(
    `INSERT INTO movimientos (id, sector, producto_id, lote, tipo, cantidad, motivo, sucursal_id, envio_id, produccion_id, usuario_id, fecha, dia)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    id, o.sector ?? 'chiperia', o.producto ?? CHIPA, o.lote ?? null, o.tipo, o.cantidad, o.motivo ?? null, o.sucursal ?? null,
    o.tipo === 'envio' ? `env-${id}` : null, o.produccion ?? null, o.usuario ?? 'usr-chiperia', `${dia}T${String(10 + (n % 10)).padStart(2, '0')}:00:00.000Z`, dia,
  )
  return id
}

const envio = (p: Prueba, lote: string, cantidad: number, sucursal = 'suc-centro', dia?: string, producto = CHIPA) =>
  mov(p, { lote, tipo: 'envio', cantidad: -cantidad, sucursal, dia, producto })

describe('planilla de comprobación E01, E05–E07', () => {
  it('E01–E07: lote de harina disponible → amasada → envío de 100 → trazabilidad ida y vuelta → bloqueo', async () => {
    const p = await nuevaPrueba()
    const chiperia = await p.entrar('chiperia')
    const admin = await p.entrar('admin')

    // E01: ingresar un lote de harina con cantidad → queda disponible para elegir, con el lote del proveedor del día.
    const r = await loteMP(p, chiperia, { cantidad: 50 })
    expect(r.status).toBe(200)
    expect(r.body).toMatchObject({
      codigo: cod('MOL', 1), insumo: 'Harina', proveedor: 'Molinos del Sur', cantidad: 50, unidad: 'kg',
      fechaIngreso: hoy(), bloqueado: false, disponible: true, descripcion: `Harina · ${cod('MOL', 1)}`,
    })
    const harina = r.body.id
    const disponibles = await p.pedir<LoteMP[]>(chiperia, 'GET', '/lotes-mp?disponibles=1')
    expect(disponibles.body.map((l) => l.id)).toContain(harina)

    // E02–E04 (otro módulo): la amasada usa ese lote; 200 al horno y 300 al congelador.
    await amasada(p, { codigo: 'CH-261010-1', mp: [{ id: harina, cantidad: 12.5 }] })

    // E05: enviar 100 chipas de ese lote → el envío indica el lote y el stock del lote baja a 200.
    let lotes = await p.pedir<LoteChipa[]>(chiperia, 'GET', '/lotes-chipa')
    expect(lotes.body).toHaveLength(1)
    expect(lotes.body[0]).toMatchObject({ codigo: 'CH-261010-1', amasada: 1, horno: 200, congelador: 300, stock: 300 })
    await envio(p, 'CH-261010-1', 100)
    lotes = await p.pedir<LoteChipa[]>(chiperia, 'GET', '/lotes-chipa')
    expect(lotes.body[0].stock).toBe(200)
    expect(lotes.body[0].lotesMP).toEqual([{ id: harina, descripcion: `Harina · ${cod('MOL', 1)}`, cantidad: 12.5, unidad: 'kg' }])

    // E06: desde el lote de harina se llega al lote de chipa y a la sucursal…
    const ida = await p.pedir<TrazabilidadMP>(admin, 'GET', `/trazabilidad/mp/${harina}`)
    expect(ida.status).toBe(200)
    expect(ida.body.loteMP).toMatchObject({ id: harina, cantidad: 50, consumido: 12.5, saldo: 37.5, agotado: false })
    expect(ida.body.lotesChipa[0].lotesMP).toEqual([expect.objectContaining({ id: harina, cantidad: 12.5, unidad: 'kg' })])
    expect(ida.body.lotesChipa.map((l) => l.codigo)).toEqual(['CH-261010-1'])
    expect(ida.body.envios).toHaveLength(1)
    expect(ida.body.envios[0]).toMatchObject({
      tipo: 'envio', lote: 'CH-261010-1', cantidad: -100, sucursalId: 'suc-centro', sucursalNombre: 'Sucursal Centro',
    })
    // …y desde la sucursal se vuelve al lote de harina.
    const vuelta = await p.pedir<TrazabilidadSucursal>(admin, 'GET', '/trazabilidad/sucursal/suc-centro')
    expect(vuelta.status).toBe(200)
    expect(vuelta.body.sucursal).toEqual({ id: 'suc-centro', nombre: 'Sucursal Centro', activo: true })
    expect(vuelta.body.envios.map((m) => m.lote)).toEqual(['CH-261010-1'])
    expect(vuelta.body.lotesChipa.map((l) => l.codigo)).toEqual(['CH-261010-1'])
    expect(vuelta.body.lotesMP.map((l) => l.id)).toEqual([harina])

    // E07: el administrador bloquea el lote → deja de aparecer para elegir (pero sigue en la lista y en la trazabilidad).
    const b = await p.pedir<LoteMP>(admin, 'PATCH', `/lotes-mp/${harina}`, { bloqueado: true })
    expect(b.status).toBe(200)
    expect(b.body).toMatchObject({ bloqueado: true, disponible: false })
    expect((await p.pedir<LoteMP[]>(chiperia, 'GET', '/lotes-mp?disponibles=1')).body.map((l) => l.id)).not.toContain(harina)
    const todos = await p.pedir<LoteMP[]>(chiperia, 'GET', '/lotes-mp')
    expect(todos.body.find((l) => l.id === harina)).toMatchObject({ bloqueado: true, disponible: false })
    expect((await p.pedir<TrazabilidadMP>(admin, 'GET', `/trazabilidad/mp/${harina}`)).body.lotesChipa).toHaveLength(1)
  })
})

describe('lotes de materia prima (E01)', () => {
  it('cada carga de un proveedor en el día es un lote nuevo (hasta 9); sin proveedor, el lote VAR del día', async () => {
    const p = await nuevaPrueba()
    const t = await p.entrar('chiperia')
    const uno = await loteMP(p, t, { insumo: 'Queso', proveedor: 'Lácteos Tatiana', cantidad: 12.5 })
    expect(uno.status).toBe(200)
    expect(uno.body).toMatchObject({ codigo: cod('LAC', 1), insumo: 'Queso', unidad: 'kg', cantidad: 12.5, fechaIngreso: hoy(), descripcion: `Queso · ${cod('LAC', 1)}` })
    expect(uno.body.creadoEn).toMatch(/^\d{4}-\d{2}-\d{2}T/)
    const [fila] = await p.sql('SELECT usuario_id FROM lotes_mp WHERE id = ?', uno.body.id)
    expect(fila.usuario_id).toBe('usr-chiperia')
    // Suma al stock de materia prima con el código del lote.
    expect(await p.sql("SELECT lote, cantidad, deposito_id FROM movimientos WHERE producto_id = 'mp-queso'"))
      .toEqual([{ lote: cod('LAC', 1), cantidad: 12.5, deposito_id: 'materia_prima' }])

    for (let i = 2; i <= 9; i++) expect((await loteMP(p, t, { insumo: 'Leche', proveedor: 'Lácteos Tatiana' })).body.codigo).toBe(cod('LAC', i))
    const decimo = await loteMP(p, t, { insumo: 'Leche', proveedor: 'Lácteos Tatiana' })
    expect(decimo.status).toBe(409)
    expect((decimo.body as unknown as { error: { mensaje: string } }).error.mensaje).toMatch(/9 lotes hoy/)
    // Otro proveedor empieza en 1.
    expect((await loteMP(p, t, { insumo: 'Harina' })).body.codigo).toBe(cod('MOL', 1))

    // Sin proveedor: todos comparten VAR-AAMMDD, sin número.
    const var1 = await loteMP(p, t, { insumo: 'Leche', proveedor: null })
    const var2 = await loteMP(p, t, { insumo: 'Queso', proveedor: null })
    expect([var1.body.codigo, var2.body.codigo]).toEqual([cod('VAR'), cod('VAR')])
    expect(var1.body.proveedor).toBe('Varios')
  })

  it('el administrador también registra lotes; la unidad es la del producto', async () => {
    const p = await nuevaPrueba()
    const t = await p.entrar('admin')
    const r = await loteMP(p, t, { insumo: 'Almidón', proveedor: 'Codipsa', cantidad: 40, unidad: 'bolsas' })
    expect(r.status).toBe(200)
    expect(r.body).toMatchObject({ unidad: 'bolsas', disponible: true, codigo: cod('COD', 1) })
  })

  it('no hay carga a mano: la materia prima entra solo con la factura de compra (Mati, 2026-12-20)', async () => {
    const p = await nuevaPrueba()
    const admin = await p.entrar('admin')
    const harina = await materiaPrima(p, 'Harina')
    const molinos = await proveedor(p, 'Molinos del Sur')
    for (const t of [admin, await p.entrar('chiperia'), await p.entrar('supervisor')]) {
      expect((await p.pedir(t, 'POST', '/lotes-mp', { productoId: harina, proveedorId: molinos, cantidad: 10 })).status).toBe(404)
    }
    // Tampoco por ajuste: ni stock inicial ni ajuste que suma, en ningún depósito.
    for (const cuerpo of [
      { tipo: 'stock_inicial', depositoId: 'materia_prima' },
      { tipo: 'ajuste', sentido: 1, depositoId: 'materia_prima' },
      { tipo: 'stock_inicial' },
    ]) {
      const r = await p.pedir(admin, 'POST', '/ajustes', { sector: 'chiperia', productoId: harina, cantidad: 10, motivo: 'Inicial', ...cuerpo })
      expect(r.status, JSON.stringify(cuerpo)).toBe(400)
      expect(r.body.error.mensaje).toMatch(/factura de compra/)
    }
    expect(await p.sql('SELECT id FROM lotes_mp')).toHaveLength(0)
    expect(await p.sql('SELECT id FROM movimientos')).toHaveLength(0)
    // Con la compra entra, y después sí se puede restar (merma, vencimiento, ajuste).
    expect((await loteMP(p, admin, { cantidad: 10 })).body.codigo).toBe(cod('MOL', 1))
    for (const cuerpo of [{ tipo: 'merma' }, { tipo: 'ajuste', sentido: -1 }]) {
      const r = await p.pedir(admin, 'POST', '/ajustes', { sector: 'chiperia', productoId: harina, cantidad: 2, motivo: 'Se rompió la bolsa', depositoId: 'materia_prima', ...cuerpo })
      expect(r.status, JSON.stringify(r.body)).toBe(200)
    }
    expect(await p.sql('SELECT SUM(cantidad) AS s FROM movimientos WHERE producto_id = ?', harina)).toEqual([{ s: 6 }])
  })
})

describe('bloqueo de lotes (E07) · solo admin', () => {
  it('bloquea y desbloquea dejando auditoría; sin cambios no audita', async () => {
    const p = await nuevaPrueba()
    const admin = await p.entrar('admin')
    const lote = (await loteMP(p, await p.entrar('chiperia'), { insumo: 'Queso', proveedor: 'Tatiana' })).body

    expect((await p.pedir<LoteMP>(admin, 'PATCH', `/lotes-mp/${lote.id}`, { bloqueado: true })).body.disponible).toBe(false)
    // Repetir el mismo estado no genera otra fila de auditoría.
    expect((await p.pedir(admin, 'PATCH', `/lotes-mp/${lote.id}`, { bloqueado: true })).status).toBe(200)
    const des = await p.pedir<LoteMP>(admin, 'PATCH', `/lotes-mp/${lote.id}`, { bloqueado: false })
    expect(des.body).toMatchObject({ bloqueado: false, disponible: true })

    const aud = await p.sql('SELECT * FROM auditoria WHERE tabla = ? AND registro_id = ? ORDER BY fecha, accion', 'lotes_mp', lote.id)
    expect(aud.map((a) => a.accion).sort()).toEqual(['bloquear', 'desbloquear'])
    const bloqueo = aud.find((a) => a.accion === 'bloquear')
    expect(bloqueo.usuario_id).toBe('usr-admin')
    expect(JSON.parse(bloqueo.antes)).toMatchObject({ bloqueado: false })
    expect(JSON.parse(bloqueo.despues)).toMatchObject({ bloqueado: true, lote: lote.descripcion })
  })

  it('el operador de Chipería no puede bloquear; datos inválidos y lote inexistente', async () => {
    const p = await nuevaPrueba()
    const chiperia = await p.entrar('chiperia')
    const admin = await p.entrar('admin')
    const lote = (await loteMP(p, chiperia)).body
    const r = await p.pedir(chiperia, 'PATCH', `/lotes-mp/${lote.id}`, { bloqueado: true })
    expect(r.status).toBe(403)
    expect(r.body.error.codigo).toBe('prohibido')
    expect((await p.sql('SELECT bloqueado FROM lotes_mp'))[0].bloqueado).toBe(0)

    expect((await p.pedir(admin, 'PATCH', `/lotes-mp/${lote.id}`, { bloqueado: 'si' })).status).toBe(400)
    expect((await p.pedir(admin, 'PATCH', `/lotes-mp/${lote.id}`, {})).body.error.mensaje).toBe('No hay nada para cambiar.')
    const no = await p.pedir(admin, 'PATCH', '/lotes-mp/no-existe', { bloqueado: true })
    expect(no.status).toBe(404)
    expect(no.body.error.mensaje).toMatch(/lote de materia prima/)
  })
})

describe('lotes de chipa (E03–E05)', () => {
  it('lista los lotes con horno, congelador, lo que queda y la materia prima; filtra por fecha', async () => {
    const p = await nuevaPrueba()
    const t = await p.entrar('chiperia')
    const queso = (await loteMP(p, t, { insumo: 'Queso', proveedor: 'Tatiana' })).body
    const almidon = (await loteMP(p, t, { insumo: 'Almidón', proveedor: 'Codipsa' })).body
    const ayer = sumarDias(hoy(), -1)
    await amasada(p, { codigo: 'CH-A-1', dia: ayer, amasada: 1, mp: [queso.id, almidon.id] })
    await amasada(p, {
      codigo: 'CH-H-1', amasada: 1, mp: [queso.id],
      items: [{ producto: CHIPA, cocinado: 50, guardado: 120 }, { producto: QUESU, cocinado: 10, guardado: 40 }],
    })
    await amasada(p, { codigo: 'CH-H-2', amasada: 2, mp: [almidon.id] })
    await mov(p, { lote: 'CH-H-1', producto: QUESU, tipo: 'salida_venta', cantidad: -15 })
    await mov(p, { lote: 'CH-H-1', tipo: 'merma', cantidad: -5, motivo: 'Se quemaron' })

    const r = await p.pedir<LoteChipa[]>(t, 'GET', '/lotes-chipa')
    expect(r.status).toBe(200)
    expect(r.body.map((l) => l.codigo)).toEqual(['CH-H-2', 'CH-H-1', 'CH-A-1']) // el más nuevo primero
    expect(r.body[1]).toMatchObject({ dia: hoy(), horno: 60, congelador: 160, stock: 140 })
    expect(r.body[2].lotesMP.map((m) => m.descripcion)).toEqual([`Almidón · ${cod('COD', 1)}`, `Queso · ${cod('TAT', 1)}`])

    const soloAyer = await p.pedir<LoteChipa[]>(t, 'GET', `/lotes-chipa?desde=${ayer}&hasta=${ayer}`)
    expect(soloAyer.body.map((l) => l.codigo)).toEqual(['CH-A-1'])
    const desdeHoy = await p.pedir<LoteChipa[]>(t, 'GET', `/lotes-chipa?desde=${hoy()}`)
    expect(desdeHoy.body.map((l) => l.codigo)).toEqual(['CH-H-2', 'CH-H-1'])

    expect((await p.pedir(t, 'GET', `/lotes-chipa?desde=${hoy()}&hasta=${ayer}`)).status).toBe(400)
    expect((await p.pedir(t, 'GET', '/lotes-chipa?desde=ayer')).status).toBe(400)
  })
})

describe('trazabilidad (E06)', () => {
  /** Dos lotes de queso, tres amasadas y envíos a dos sucursales en días distintos. */
  async function escenario() {
    const p = await nuevaPrueba()
    const t = await p.entrar('chiperia')
    const q1 = (await loteMP(p, t, { insumo: 'Queso', proveedor: 'Tatiana' })).body
    const q2 = (await loteMP(p, t, { insumo: 'Queso', proveedor: 'Tatiana' })).body
    const alm = (await loteMP(p, t, { insumo: 'Almidón', proveedor: 'Codipsa' })).body
    const ayer = sumarDias(hoy(), -1)
    await amasada(p, { codigo: 'CH-1', dia: ayer, amasada: 1, mp: [q1.id, alm.id] })
    await amasada(p, { codigo: 'CH-2', dia: ayer, amasada: 2, mp: [q1.id] })
    await amasada(p, { codigo: 'CH-3', amasada: 1, mp: [q2.id, alm.id] })
    await envio(p, 'CH-1', 100, 'suc-centro', ayer)
    await envio(p, 'CH-1', 50, 'suc-ruta1', hoy())
    await envio(p, 'CH-2', 30, 'suc-centro', hoy())
    await envio(p, 'CH-3', 20, 'suc-ruta1', hoy())
    // Envíos de Cocina a la misma sucursal: no son parte de la trazabilidad de chipas.
    await mov(p, { sector: 'cocina', producto: EMPANADA, tipo: 'produccion', cantidad: 10, usuario: 'usr-cocina' })
    await mov(p, { sector: 'cocina', producto: EMPANADA, tipo: 'envio', cantidad: -2, sucursal: 'suc-centro', usuario: 'usr-cocina' })
    return { p, t: await p.entrar('supervisor'), q1, q2, alm, ayer }
  }

  it('el selector incluye producciones antiguas con su autor original y sector', async () => {
    const { p, t } = await escenario()
    const dia = sumarDias(hoy(), -80)
    await amasada(p, { codigo: 'CH-ANTERIOR', dia, mp: [] })
    const r = await p.pedir(t, 'GET', '/trazabilidad/lotes')
    expect(r.status).toBe(200)
    expect(r.body).toHaveLength(4)
    expect(r.body[3]).toMatchObject({ codigo: 'CH-ANTERIOR', dia, sector: 'chiperia', sectorNombre: 'Chipería',
      usuarioId: 'usr-chiperia', usuarioNombre: 'Encargado Chipería' })
    expect((await p.pedir(null, 'GET', '/trazabilidad/lotes')).status).toBe(401)
  })

  it('desde un lote de materia prima llega a sus lotes de chipa y a las sucursales', async () => {
    const { p, t, q1, q2 } = await escenario()
    const r = await p.pedir<TrazabilidadMP>(t, 'GET', `/trazabilidad/mp/${q1.id}`)
    expect(r.body.loteMP.descripcion).toBe(`Queso · ${cod('TAT', 1)}`)
    expect(r.body.lotesChipa.map((l) => l.codigo)).toEqual(['CH-2', 'CH-1'])
    expect(r.body.envios.map((m) => [m.lote, m.sucursalId, m.cantidad]).sort()).toEqual([
      ['CH-1', 'suc-centro', -100], ['CH-1', 'suc-ruta1', -50], ['CH-2', 'suc-centro', -30],
    ])
    // Solo envíos: la producción que entró al stock no figura.
    expect(r.body.envios.every((m) => m.tipo === 'envio')).toBe(true)

    const otro = await p.pedir<TrazabilidadMP>(t, 'GET', `/trazabilidad/mp/${q2.id}`)
    expect(otro.body.lotesChipa.map((l) => l.codigo)).toEqual(['CH-3'])
    expect(otro.body.envios.map((m) => m.sucursalId)).toEqual(['suc-ruta1'])

    const sinUso = (await loteMP(p, await p.entrar('chiperia'), { insumo: 'Harina' })).body
    const vacio = await p.pedir<TrazabilidadMP>(t, 'GET', `/trazabilidad/mp/${sinUso.id}`)
    expect(vacio.body).toMatchObject({ lotesChipa: [], envios: [] })
    expect((await p.pedir(t, 'GET', '/trazabilidad/mp/no-existe')).status).toBe(404)
  })

  it('un lote de chipa muestra su producción, materia prima, envíos y otros movimientos', async () => {
    const { p, t, q1, alm } = await escenario()
    await mov(p, { lote: 'CH-1', tipo: 'salida_venta', cantidad: -10 })
    await mov(p, { lote: 'CH-1', tipo: 'merma', cantidad: -2, motivo: 'Rotas' })

    const r = await p.pedir<TrazabilidadLote>(t, 'GET', '/trazabilidad/lote/CH-1')
    expect(r.status).toBe(200)
    expect(r.body.lote).toMatchObject({ codigo: 'CH-1', horno: 200, congelador: 300, stock: 300 - 150 - 12 })
    expect(r.body.lote.lotesMP.map((m) => m.id).sort()).toEqual([q1.id, alm.id].sort())
    expect(r.body.produccion).toMatchObject({
      id: 'prod-CH-1', sector: 'chiperia', usuarioNombre: 'Encargado Chipería', turno: 'dia',
      items: [{ productoId: CHIPA, productoNombre: 'Chipa tradicional', cocinado: 200, guardado: 300 }],
    })
    expect(r.body.produccion?.lote?.codigo).toBe('CH-1')
    expect(r.body.envios.map((m) => [m.sucursalId, m.cantidad]).sort()).toEqual([['suc-centro', -100], ['suc-ruta1', -50]])
    expect(r.body.otrosMovimientos.map((m) => m.tipo).sort()).toEqual(['merma', 'salida_venta'])

    // El código se puede escribir en minúsculas y con espacios.
    expect((await p.pedir<TrazabilidadLote>(t, 'GET', '/trazabilidad/lote/%20ch-1%20')).body.lote.codigo).toBe('CH-1')
    const no = await p.pedir(t, 'GET', '/trazabilidad/lote/CH-99')
    expect(no.status).toBe(404)
    expect(no.body.error.mensaje).toMatch(/CH-99/)
  })

  it('un lote que solo está en el stock (stock inicial) se muestra sin producción ni materia prima', async () => {
    const p = await nuevaPrueba()
    const t = await p.entrar('admin')
    await mov(p, { lote: 'INICIAL-1', tipo: 'stock_inicial', cantidad: 40, usuario: 'usr-admin', dia: sumarDias(hoy(), -3) })
    await envio(p, 'INICIAL-1', 15, 'suc-encarnacion')
    const r = await p.pedir<TrazabilidadLote>(t, 'GET', '/trazabilidad/lote/INICIAL-1')
    expect(r.status).toBe(200)
    expect(r.body.lote).toMatchObject({ codigo: 'INICIAL-1', produccionId: null, stock: 25, lotesMP: [], dia: sumarDias(hoy(), -3) })
    expect(r.body.produccion).toBeNull()
    expect(r.body.envios.map((m) => m.sucursalId)).toEqual(['suc-encarnacion'])
    expect(r.body.otrosMovimientos.map((m) => m.tipo)).toEqual(['stock_inicial'])
    // Desde la sucursal se ve el envío aunque el lote no tenga materia prima registrada.
    const s = await p.pedir<TrazabilidadSucursal>(t, 'GET', '/trazabilidad/sucursal/suc-encarnacion')
    expect(s.body).toMatchObject({ lotesChipa: [], lotesMP: [] })
    expect(s.body.envios.map((m) => m.lote)).toEqual(['INICIAL-1'])
  })

  it('desde una sucursal vuelve a los lotes de chipa y de materia prima, con filtro de fechas', async () => {
    const { p, t, q1, q2, alm, ayer } = await escenario()
    const r = await p.pedir<TrazabilidadSucursal>(t, 'GET', '/trazabilidad/sucursal/suc-centro')
    expect(r.status).toBe(200)
    expect(r.body.envios.map((m) => [m.lote, m.cantidad]).sort()).toEqual([['CH-1', -100], ['CH-2', -30]])
    expect(r.body.envios.every((m) => m.sector === 'chiperia')).toBe(true) // sin las empanadas de Cocina
    expect(r.body.lotesChipa.map((l) => l.codigo)).toEqual(['CH-2', 'CH-1'])
    expect(r.body.lotesMP.map((l) => l.id).sort()).toEqual([q1.id, alm.id].sort())

    const deAyer = await p.pedir<TrazabilidadSucursal>(t, 'GET', `/trazabilidad/sucursal/suc-centro?desde=${ayer}&hasta=${ayer}`)
    expect(deAyer.body.envios.map((m) => m.lote)).toEqual(['CH-1'])
    expect(deAyer.body.lotesChipa.map((l) => l.codigo)).toEqual(['CH-1'])

    const ruta = await p.pedir<TrazabilidadSucursal>(t, 'GET', `/trazabilidad/sucursal/suc-ruta1?desde=${hoy()}`)
    expect(ruta.body.lotesChipa.map((l) => l.codigo)).toEqual(['CH-3', 'CH-1'])
    expect(ruta.body.lotesMP.map((l) => l.id).sort()).toEqual([q1.id, q2.id, alm.id].sort())

    const nada = await p.pedir<TrazabilidadSucursal>(t, 'GET', '/trazabilidad/sucursal/suc-encarnacion')
    expect(nada.body).toMatchObject({ envios: [], lotesChipa: [], lotesMP: [] })
    expect((await p.pedir(t, 'GET', '/trazabilidad/sucursal/no-existe')).status).toBe(404)
    expect((await p.pedir(t, 'GET', `/trazabilidad/sucursal/suc-centro?desde=${hoy()}&hasta=${ayer}`)).status).toBe(400)
  })

  it('una sucursal desactivada sigue apareciendo en la trazabilidad', async () => {
    const { p, t } = await escenario()
    await p.sql("UPDATE sucursales SET activo = 0 WHERE id = 'suc-centro'")
    const r = await p.pedir<TrazabilidadSucursal>(t, 'GET', '/trazabilidad/sucursal/suc-centro')
    expect(r.body.sucursal.activo).toBe(false)
    expect(r.body.envios).toHaveLength(2)
  })
})

describe('acceso (A03): sectores con lotes y el administrador', () => {
  it('Cocina (sin lotes) recibe 403 en todas las rutas y sin sesión 401', async () => {
    const p = await nuevaPrueba()
    const lote = (await loteMP(p, await p.entrar('chiperia'))).body
    await amasada(p, { codigo: 'CH-X-1', mp: [lote.id] })
    const rutas: [string, string, unknown?][] = [
      ['GET', '/lotes-mp'],
      ['GET', '/lotes-mp?disponibles=1'],
      ['PATCH', `/lotes-mp/${lote.id}`, { bloqueado: true }],
      ['GET', '/lotes-chipa'],
      ['GET', `/trazabilidad/mp/${lote.id}`],
      ['GET', '/trazabilidad/lote/CH-X-1'],
      ['GET', '/trazabilidad/sucursal/suc-centro'],
    ]
    for (const usuario of ['cocina']) {
      const t = await p.entrar(usuario)
      for (const [metodo, ruta, cuerpo] of rutas) {
        const r = await p.pedir(t, metodo, ruta, cuerpo)
        expect(r.status, `${usuario} ${metodo} ${ruta}`).toBe(403)
        expect(r.body.error.mensaje).toMatch(ruta.startsWith('/trazabilidad') ? /trazabilidad/i : /Chipería/)
      }
    }
    for (const [metodo, ruta, cuerpo] of rutas) expect((await p.pedir(null, metodo, ruta, cuerpo)).status).toBe(401)
    // Nada cambió.
    expect(await p.sql('SELECT id, bloqueado FROM lotes_mp')).toEqual([{ id: lote.id, bloqueado: 0 }])
  })

  it('solo admin, supervisor y dev pueden consultar la trazabilidad por enlace directo', async () => {
    const p = await nuevaPrueba()
    const lote = (await loteMP(p, await p.entrar('chiperia'))).body
    await amasada(p, { codigo: 'CH-Y-1', mp: [lote.id] })
    const rutas = ['/trazabilidad/lotes', `/trazabilidad/mp/${lote.id}`, '/trazabilidad/lote/CH-Y-1', '/trazabilidad/sucursal/suc-centro']
    for (const usuario of ['admin', 'supervisor', 'dev', 'chiperia', 'chipitas', 'panaderia', 'cocina', 'cajero']) {
      const t = await p.entrar(usuario)
      const estado = ['admin', 'supervisor', 'dev'].includes(usuario) ? 200 : 403
      for (const ruta of rutas) expect((await p.pedir(t, 'GET', ruta)).status, `${usuario} ${ruta}`).toBe(estado)
    }
  })

  it('los sectores con lotes y el administrador conservan el listado operativo', async () => {
    const p = await nuevaPrueba()
    const chiperia = await p.entrar('chiperia')
    const otros = [await p.entrar('chipitas'), await p.entrar('panaderia')]
    const admin = await p.entrar('admin')
    const lote = (await loteMP(p, chiperia)).body
    await amasada(p, { codigo: 'CH-Y-1', mp: [lote.id] })
    for (const ruta of ['/lotes-mp', '/lotes-chipa']) {
      const a = await p.pedir(chiperia, 'GET', ruta)
      const b = await p.pedir(admin, 'GET', ruta)
      expect(a.status, ruta).toBe(200)
      expect(b.body).toEqual(a.body)
      for (const o of otros) expect((await p.pedir(o, 'GET', ruta)).body, ruta).toEqual(a.body)
    }
  })
})

describe('integración con producción y envíos (E02, E05, E07)', () => {
  it('la amasada con el lote ligado y el envío desde ese lote se ven en la trazabilidad; un lote bloqueado se rechaza', async () => {
    const p = await nuevaPrueba()
    const chiperia = await p.entrar('chiperia')
    const admin = await p.entrar('admin')
    const harina = (await loteMP(p, chiperia)).body
    const prod = await p.pedir(chiperia, 'POST', '/producciones', {
      turno: 'dia', items: [{ productoId: CHIPA, cocinado: 200, guardado: 300 }], lotesMP: [{ id: harina.id, cantidad: 1 }],
    })
    expect(prod.status).toBe(200)
    const codigo: string = prod.body.lote.codigo
    expect(codigo).toMatch(/^CH-\d{6}-1$/)
    const env = await p.pedir(chiperia, 'POST', '/envios', { sucursalId: 'suc-ruta1', items: [{ productoId: CHIPA, lote: codigo, cantidad: 100 }] })
    expect(env.status).toBe(200)
    expect((await p.pedir<LoteChipa[]>(chiperia, 'GET', '/lotes-chipa')).body[0]).toMatchObject({ codigo, stock: 200 })
    const s = await p.pedir<TrazabilidadSucursal>(admin, 'GET', '/trazabilidad/sucursal/suc-ruta1')
    expect(s.body.lotesMP.map((l) => l.id)).toEqual([harina.id])

    await p.pedir(admin, 'PATCH', `/lotes-mp/${harina.id}`, { bloqueado: true })
    const otra = await p.pedir(chiperia, 'POST', '/producciones', {
      turno: 'dia', items: [{ productoId: CHIPA, cocinado: 10, guardado: 0 }], lotesMP: [{ id: harina.id, cantidad: 1 }],
    })
    expect(otra.status).toBe(409)
    expect(otra.body.error.codigo).toBe('lote_mp_no_disponible')
  })
})

describe('cantidades en la trazabilidad (E03)', () => {
  it('muestra cuánto usó cada lote producido en las tres direcciones', async () => {
    const p = await nuevaPrueba()
    const t = await p.entrar('admin')
    const queso = (await loteMP(p, t, { insumo: 'Queso', proveedor: 'Tatiana', cantidad: 20 })).body
    const alm = (await loteMP(p, t, { insumo: 'Almidón', proveedor: 'Codipsa', cantidad: 100 })).body
    await amasada(p, { codigo: 'CH-1', amasada: 1, mp: [{ id: queso.id, cantidad: 7.5 }, { id: alm.id, cantidad: 30 }] })
    await amasada(p, { codigo: 'CH-2', amasada: 2, mp: [{ id: queso.id, cantidad: 1 }] })
    await envio(p, 'CH-1', 100, 'suc-centro')
    await envio(p, 'CH-2', 50, 'suc-centro')

    // Hacia adelante: cuánto de este lote usó cada lote de chipa, y el saldo del lote.
    const ida = await p.pedir<TrazabilidadMP>(t, 'GET', `/trazabilidad/mp/${queso.id}`)
    expect(ida.body.loteMP).toMatchObject({ cantidad: 20, consumido: 8.5, saldo: 11.5, agotado: false })
    const uso = (codigo: string) => ida.body.lotesChipa.find((l) => l.codigo === codigo)!.lotesMP.find((m) => m.id === queso.id)
    expect(uso('CH-1')).toMatchObject({ cantidad: 7.5, unidad: 'kg' })
    expect(uso('CH-2')).toMatchObject({ cantidad: 1, unidad: 'kg' })

    // Un lote de chipa: de qué materia prima salió y cuánto.
    const lote = await p.pedir<TrazabilidadLote>(t, 'GET', '/trazabilidad/lote/CH-1')
    expect(lote.body.lote.lotesMP.map((m) => [m.id, m.cantidad]).sort()).toEqual([[queso.id, 7.5], [alm.id, 30]].sort())

    // Hacia atrás: desde la sucursal, los lotes de chipa traen sus cantidades y los lotes de materia prima su saldo.
    const vuelta = await p.pedir<TrazabilidadSucursal>(t, 'GET', '/trazabilidad/sucursal/suc-centro')
    expect(vuelta.body.lotesChipa.find((l) => l.codigo === 'CH-1')!.lotesMP.map((m) => m.cantidad).sort((a, b) => a! - b!)).toEqual([7.5, 30])
    expect(vuelta.body.lotesMP.find((l) => l.id === alm.id)).toMatchObject({ consumido: 30, saldo: 70 })
  })
})

describe('lote de lo producido por sector (CH, CS, PN) y Cocina sin lote', () => {
  it('Chipitas numera CS-AAMMDD-N y Panadería PN-AAMMDD-N, cada uno con su cuenta; Cocina no lleva lote', async () => {
    const p = await nuevaPrueba()
    const hoy = diaPY().slice(2).replaceAll('-', '')
    const producir = async (quien: string, productoId: string) =>
      (await p.pedir<Produccion>(await p.entrar(quien), 'POST', '/producciones', { turno: 'dia', items: [{ productoId, cocinado: 1, guardado: 2 }] })).body
    expect((await producir('chipitas', 'prod-chipitas-01')).lote?.codigo).toBe(`CS-${hoy}-1`)
    expect((await producir('chipitas', 'prod-chipitas-01')).lote?.codigo).toBe(`CS-${hoy}-2`)
    expect((await producir('panaderia', 'prod-panaderia-01')).lote?.codigo).toBe(`PN-${hoy}-1`)
    expect((await producir('cocina', 'prod-cocina-10')).lote).toBeNull()
  })

  it('Cocina elige la materia prima y se descuenta del lote más viejo; lo que no alcanza sale sin lote', async () => {
    const p = await nuevaPrueba()
    const t = await p.entrar('chiperia')
    const viejo = (await loteMP(p, t, { insumo: 'Leche', proveedor: 'Lácteos Tatiana', cantidad: 3 })).body
    const nuevo = (await loteMP(p, t, { insumo: 'Leche', proveedor: 'Lácteos Tatiana', cantidad: 10 })).body
    await p.sql("UPDATE lotes_mp SET fecha_ingreso = '2026-01-01' WHERE id = ?", viejo.id)
    const cocina = await p.entrar('cocina')
    const r = await p.pedir<Produccion>(cocina, 'POST', '/producciones', {
      turno: 'dia', items: [{ productoId: 'prod-cocina-10', cocinado: 1, guardado: 0 }], materiaPrima: [{ productoId: 'mp-leche', cantidad: 5 }],
    })
    expect(r.status, JSON.stringify(r.body)).toBe(200)
    const usos = await p.sql('SELECT lote_mp_id, cantidad FROM lote_mp_usos WHERE produccion_id = ? ORDER BY cantidad DESC', r.body.id)
    expect(usos).toEqual([{ lote_mp_id: viejo.id, cantidad: 3 }, { lote_mp_id: nuevo.id, cantidad: 2 }])
    const lotes = (await p.pedir<LoteMP[]>(t, 'GET', '/lotes-mp')).body
    expect(lotes.find((l) => l.id === viejo.id)).toMatchObject({ saldo: 0, agotado: true })
    expect(lotes.find((l) => l.id === nuevo.id)).toMatchObject({ saldo: 8 })
    // Pide más de lo que queda en lotes: usa los 8 y el resto sale sin lote.
    const otra = await p.pedir<Produccion>(cocina, 'POST', '/producciones', {
      turno: 'dia', items: [{ productoId: 'prod-cocina-10', cocinado: 1, guardado: 0 }], materiaPrima: [{ productoId: 'mp-leche', cantidad: 9 }],
    })
    expect(otra.status, JSON.stringify(otra.body)).toBe(200)
    expect(await p.sql('SELECT lote_mp_id, cantidad FROM lote_mp_usos WHERE produccion_id = ?', otra.body.id)).toEqual([{ lote_mp_id: nuevo.id, cantidad: 8 }])
  })
})
