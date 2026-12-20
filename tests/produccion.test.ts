// C01–C04 y E02–E04: registros de producción, lotes de chipa y correcciones del administrador.
import { describe, expect, it } from 'vitest'
import { diaPY } from '../src/shared/hora'
import type { LoteMP, PaginaProducciones, Produccion } from '../src/shared/tipos'
import { MP_DE_PRUEBA, nuevaPrueba, type Prueba } from './ayuda'

const EMPANADA = 'prod-cocina-10' // Empanada frita (carne)
const MARINERA = 'prod-cocina-14' // Marinera de carne
const HAMBURGUESA = 'prod-cocina-24' // Hamburguesa
const CHIPA = 'prod-chiperia-01' // Chipa tradicional
const QUESU = 'prod-chiperia-03' // Chipa quesú

const sumarDias = (dia: string, n: number) => {
  const d = new Date(`${dia}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

/** Lote de materia prima cargado directo en la base (el módulo de lotes es otro). `codigo` '' = sin código. */
async function loteMP(p: Prueba, o: { id?: string; insumo?: string; proveedor?: string; codigo?: string; bloqueado?: boolean } = {}) {
  const id = o.id ?? `mp-${Math.random().toString(36).slice(2)}`
  await p.sql(
    `INSERT INTO lotes_mp (id, codigo, insumo, proveedor, numero_lote, fecha_ingreso, cantidad, unidad, vencimiento, bloqueado, usuario_id, creado_en)
     VALUES (?, ?, ?, ?, '', ?, 50, 'kg', '', ?, 'usr-admin', ?)`,
    id, o.codigo === '' ? null : o.codigo ?? 'MOL-261218-1', o.insumo ?? 'Harina', o.proveedor ?? 'Molino Central', diaPY(),
    o.bloqueado ? 1 : 0, new Date().toISOString(),
  )
  return id
}

/** Stock de un producto (y lote); sin depósito, lo guardado (todo menos Directo a Venta, donde entra lo cocinado). */
async function stock(p: Prueba, sector: string, producto: string, lote?: string, deposito?: string) {
  const [f] = await p.sql(
    `SELECT COALESCE(SUM(cantidad), 0) AS total FROM movimientos WHERE sector = ? AND producto_id = ? ${lote ? 'AND lote = ?' : ''}
        AND ${deposito ? 'deposito_id = ?' : "deposito_id <> 'venta'"}`,
    ...[sector, producto, ...(lote ? [lote] : []), ...(deposito ? [deposito] : [])],
  )
  return f.total as number
}

/** Registro del anexo C01–C02: 38 empanadas (30 cocinadas, 8 guardadas), 15 marineras y 3 hamburguesas. */
async function registrarAnexo(p: Prueba, token: string) {
  return p.pedir<Produccion>(token, 'POST', '/producciones', {
    turno: 'dia',
    items: [
      { productoId: EMPANADA, cocinado: 30, guardado: 8 },
      { productoId: MARINERA, cocinado: 15, guardado: 0 },
      { productoId: HAMBURGUESA, cocinado: 3, guardado: 0 },
      { productoId: 'prod-cocina-01', cocinado: 0, guardado: 0 },
    ],
  })
}

describe('registrar producción (C01–C03)', () => {
  it('guarda un solo registro con los tres productos y sus dos cantidades (C01, C02)', async () => {
    const p = await nuevaPrueba()
    const t = await p.entrar('cocina')
    const r = await registrarAnexo(p, t)
    expect(r.status).toBe(200)
    expect(r.body.sector).toBe('cocina')
    expect(r.body.turno).toBe('dia')
    expect(r.body.lote).toBeNull()
    // Lo que vino en 0 y 0 no se registra.
    expect(r.body.items).toEqual([
      { productoId: EMPANADA, productoNombre: 'Empanada frita (carne)', cocinado: 30, guardado: 8, depositoId: 'frio', depositoVentaId: 'venta' },
      { productoId: MARINERA, productoNombre: 'Marinera de carne', cocinado: 15, guardado: 0, depositoId: 'frio', depositoVentaId: 'venta' },
      { productoId: HAMBURGUESA, productoNombre: 'Hamburguesa', cocinado: 3, guardado: 0, depositoId: 'frio', depositoVentaId: 'venta' },
    ])
    const lista = await p.pedir<Produccion[]>(t, 'GET', '/producciones')
    expect(lista.body).toHaveLength(1)
    expect(lista.body[0].items.reduce((s, i) => s + i.cocinado + i.guardado, 0)).toBe(56)
    expect(await p.sql('SELECT COUNT(*) AS n FROM producciones')).toEqual([{ n: 1 }])
  })

  it('pone fecha, hora y usuario solo, sin aceptar los del pedido (C03)', async () => {
    const p = await nuevaPrueba()
    const t = await p.entrar('cocina')
    const antes = Date.now()
    const r = await p.pedir<Produccion>(t, 'POST', '/producciones', {
      turno: 'noche', fecha: '2020-01-01T00:00:00Z', usuarioId: 'usr-admin',
      items: [{ productoId: EMPANADA, cocinado: 5, guardado: 0 }],
    })
    expect(r.status).toBe(200)
    expect(r.body.usuarioId).toBe('usr-cocina')
    expect(r.body.usuarioNombre).toBe('Encargado Cocina')
    expect(Date.parse(r.body.fecha)).toBeGreaterThanOrEqual(antes - 1000)
    expect(Date.parse(r.body.fecha)).toBeLessThanOrEqual(Date.now() + 1000)
    expect(r.body.dia).toBe(diaPY(r.body.fecha))
    expect(r.body.turno).toBe('noche')
    expect(r.body.corregidoPor).toBeNull()
  })

  it('lo cocinado entra en Directo a Venta y lo guardado en Frío, sin lote fuera de Chipería (D01)', async () => {
    const p = await nuevaPrueba()
    const t = await p.entrar('cocina')
    const r = await registrarAnexo(p, t)
    const movs = await p.sql('SELECT * FROM movimientos ORDER BY producto_id, deposito_id')
    expect(movs.map((m) => [m.producto_id, m.deposito_id, m.cantidad])).toEqual([
      [EMPANADA, 'frio', 8], [EMPANADA, 'venta', 30], [MARINERA, 'venta', 15], [HAMBURGUESA, 'venta', 3],
      // Lo usado (la materia prima que agrega tests/ayuda.ts) sale del stock de materia prima.
      ['prod-mp-prueba', 'materia_prima', -1],
    ].sort((a, b) => String(a[0]).localeCompare(String(b[0])) || String(a[1]).localeCompare(String(b[1]))))
    expect(movs.find((m) => m.deposito_id === 'frio')).toMatchObject({
      sector: 'cocina', producto_id: EMPANADA, tipo: 'produccion', cantidad: 8, lote: null,
      produccion_id: r.body.id, usuario_id: 'usr-cocina', dia: r.body.dia,
    })
    expect(await stock(p, 'cocina', EMPANADA, undefined, 'frio')).toBe(8)
    expect(await stock(p, 'cocina', EMPANADA, undefined, 'venta')).toBe(30)
  })

  it('lo guardado va al almacén elegido y lo del horno al depósito de venta elegido; los que no sirven se rechazan', async () => {
    const p = await nuevaPrueba()
    const t = await p.entrar('cocina')
    await p.sql("INSERT INTO depositos (id, nombre, descripcion, sistema, activo, orden, tipo) VALUES ('camara2', 'Cámara 2', '', 0, 1, 11, 'almacen')")
    // Este comedor también recibe Cocina (en la demo solo recibe Postres, Buffet y Bebidas).
    await p.sql("INSERT INTO deposito_categorias (deposito_id, categoria_id) VALUES ('comedor', 'cat-cocina')")
    const r = await p.pedir<Produccion>(t, 'POST', '/producciones', {
      turno: 'dia', depositoVentaId: 'comedor',
      items: [{ productoId: EMPANADA, cocinado: 4, guardado: 6, depositoId: 'camara2' }, { productoId: MARINERA, cocinado: 0, guardado: 2 }],
    })
    expect(r.status).toBe(200)
    expect(r.body.depositoVentaId).toBe('comedor')
    expect(r.body.items.map((i) => [i.productoId, i.depositoId])).toEqual([[EMPANADA, 'camara2'], [MARINERA, 'frio']])
    expect(await stock(p, 'cocina', EMPANADA, undefined, 'camara2')).toBe(6)
    expect(await stock(p, 'cocina', EMPANADA, undefined, 'comedor')).toBe(4)
    // Lo guardado no va a un depósito de venta, ni lo del horno a un almacén.
    const aVenta = await p.pedir(t, 'POST', '/producciones', { turno: 'dia', items: [{ productoId: EMPANADA, cocinado: 0, guardado: 1, depositoId: 'venta' }] })
    expect(aVenta.body.error.mensaje).toBe('Lo guardado va a un almacén, no a «Venta frente».')
    const hornoAFrio = await p.pedir(t, 'POST', '/producciones', { turno: 'dia', depositoVentaId: 'frio', items: [{ productoId: EMPANADA, cocinado: 1, guardado: 0 }] })
    expect(hornoAFrio.body.error.mensaje).toBe('«C1» no es un depósito de venta. Elegí Venta frente o Venta comedor.')
    const malo = await p.pedir(t, 'POST', '/producciones', { turno: 'dia', items: [{ productoId: EMPANADA, cocinado: 0, guardado: 1, depositoId: 'nada' }] })
    expect(malo.status).toBe(400)
    expect(malo.body.error.mensaje).toBe('Ese depósito no existe. Recargá la página y probá de nuevo.')
    await p.sql("INSERT INTO depositos (id, nombre, activo) VALUES ('viejo', 'Cámara vieja', 0)")
    const apagado = await p.pedir(t, 'POST', '/producciones', { turno: 'dia', items: [{ productoId: EMPANADA, cocinado: 0, guardado: 1, depositoId: 'viejo' }] })
    expect(apagado.body.error.mensaje).toBe('El depósito Cámara vieja ya no existe. Elegí otro.')
  })

  it('lo del horno no va a un depósito de venta que no recibe su categoría (I4)', async () => {
    const p = await nuevaPrueba()
    const lotes = [{ id: await loteMP(p), cantidad: 1 }]
    const chiperia = await p.entrar('chiperia')
    const r = await p.pedir(chiperia, 'POST', '/producciones', {
      turno: 'dia', depositoVentaId: 'comedor', lotesMP: lotes, items: [{ productoId: CHIPA, cocinado: 5, guardado: 0 }],
    })
    expect(r.status).toBe(400)
    expect(r.body.error.mensaje).toBe('Venta comedor no recibe Chipas. Elegí Venta frente.')
    expect((await p.sql("SELECT COUNT(*) AS n FROM producciones"))[0].n).toBe(0)
    // Lo guardado (congelador) no pasa por la venta: con el horno en 0 se puede elegir cualquier venta.
    const soloFrio = await p.pedir(chiperia, 'POST', '/producciones', {
      turno: 'dia', depositoVentaId: 'comedor', lotesMP: lotes, items: [{ productoId: CHIPA, cocinado: 0, guardado: 5 }],
    })
    expect(soloFrio.status).toBe(200)
    // Si ningún depósito de venta la recibe, lo dice.
    await p.sql("DELETE FROM deposito_categorias WHERE categoria_id = 'cat-cocina'")
    const cocina = await p.entrar('cocina')
    const ninguno = await p.pedir(cocina, 'POST', '/producciones', { turno: 'dia', items: [{ productoId: EMPANADA, cocinado: 2, guardado: 0 }] })
    expect(ninguno.body.error.mensaje).toBe(
      'Venta frente no recibe Cocina, y ningún otro depósito de venta los recibe. Pedile al administrador que sume la categoría a un depósito de venta.')
  })

  it('valida turno, cantidades y productos', async () => {
    const p = await nuevaPrueba()
    const t = await p.entrar('cocina')
    const enviar = (cuerpo: unknown) => p.pedir(t, 'POST', '/producciones', cuerpo)
    const item = { productoId: EMPANADA, cocinado: 1, guardado: 1 }
    const casos: [unknown, RegExp][] = [
      [{ items: [item] }, /turno/],
      [{ turno: 'tarde', items: [item] }, /turno/i],
      [{ turno: 'dia' }, /Cargá al menos una cantidad/],
      [{ turno: 'dia', items: [] }, /Cargá al menos una cantidad/],
      [{ turno: 'dia', items: [{ productoId: EMPANADA, cocinado: 0, guardado: 0 }] }, /Cargá al menos una cantidad/],
      [{ turno: 'dia', items: [{ productoId: EMPANADA, cocinado: -1, guardado: 3 }] }, /cocinada/],
      [{ turno: 'dia', items: [{ productoId: EMPANADA, cocinado: 1.5, guardado: 3 }] }, /entero/],
      [{ turno: 'dia', items: [{ productoId: EMPANADA, cocinado: '4', guardado: 3 }] }, /entero/],
      [{ turno: 'dia', items: [item, item] }, /una sola vez/],
      [{ turno: 'dia', items: [{ productoId: 'no-existe', cocinado: 1, guardado: 0 }] }, /no existe/],
      [{ turno: 'dia', items: [{ productoId: CHIPA, cocinado: 1, guardado: 0 }] }, /no es un producto de este sector/],
    ]
    for (const [cuerpo, mensaje] of casos) {
      const r = await enviar(cuerpo)
      expect(r.status, JSON.stringify(cuerpo)).toBe(400)
      expect(r.body.error.codigo).toBe('datos_invalidos')
      expect(r.body.error.mensaje).toMatch(mensaje)
    }
    await p.sql("UPDATE productos SET activo = 0 WHERE id = ?", MARINERA)
    const inactivo = await enviar({ turno: 'dia', items: [{ productoId: MARINERA, cocinado: 1, guardado: 0 }] })
    expect(inactivo.status).toBe(400)
    expect(inactivo.body.error.mensaje).toMatch(/desactivado/)
    expect(await p.sql('SELECT COUNT(*) AS n FROM producciones')).toEqual([{ n: 0 }])
    expect(await p.sql('SELECT COUNT(*) AS n FROM movimientos')).toEqual([{ n: 0 }])
  })

  it('pide sesión', async () => {
    const p = await nuevaPrueba()
    expect((await p.pedir(null, 'GET', '/producciones')).status).toBe(401)
    expect((await p.pedir(null, 'POST', '/producciones', { turno: 'dia', items: [] })).status).toBe(401)
  })
})

describe('sector de cada usuario (A03)', () => {
  it('un operador carga y ve solo su sector', async () => {
    const p = await nuevaPrueba()
    const cocina = await p.entrar('cocina')
    const chipitas = await p.entrar('chipitas')
    await registrarAnexo(p, cocina)
    const propia = await p.pedir<Produccion>(chipitas, 'POST', '/producciones', {
      turno: 'dia', items: [{ productoId: 'prod-chipitas-01', cocinado: 10, guardado: 5 }],
    })
    expect(propia.status).toBe(200)
    expect(propia.body.sector).toBe('chipitas')

    const otra = await p.pedir(chipitas, 'POST', '/producciones', {
      sector: 'cocina', turno: 'dia', items: [{ productoId: EMPANADA, cocinado: 1, guardado: 0 }],
    })
    expect(otra.status).toBe(403)
    // Tampoco puede meter un producto de otro sector en el suyo.
    const ajeno = await p.pedir(chipitas, 'POST', '/producciones', {
      turno: 'dia', items: [{ productoId: EMPANADA, cocinado: 1, guardado: 0 }],
    })
    expect(ajeno.status).toBe(400)

    const lista = await p.pedir<Produccion[]>(chipitas, 'GET', '/producciones')
    expect(lista.body.map((x) => x.sector)).toEqual(['chipitas'])
    expect((await p.pedir(chipitas, 'GET', '/producciones?sector=cocina')).status).toBe(403)
    expect((await p.pedir(chipitas, 'GET', '/producciones?sector=chipitas')).status).toBe(200)
  })

  it('admin y supervisión ven los autores y turnos de todos los sectores, sin truncar el historial', async () => {
    const p = await nuevaPrueba()
    const cocina = await p.entrar('cocina')
    const dia = await registrarAnexo(p, cocina)
    const noche = await p.pedir<Produccion>(await p.entrar('panaderia'), 'POST', '/producciones', {
      turno: 'noche', items: [{ productoId: 'prod-panaderia-01', cocinado: 40, guardado: 0 }],
    })
    for (const rol of ['admin', 'supervisor']) {
      const token = await p.entrar(rol)
      const { body } = await p.pedir<PaginaProducciones>(token, 'GET', '/producciones?pagina=1')
      expect(body.total).toBe(2)
      expect(body.registros).toEqual(expect.arrayContaining([
        expect.objectContaining({ usuarioNombre: dia.body.usuarioNombre, turno: 'dia', sector: 'cocina' }),
        expect.objectContaining({ usuarioNombre: noche.body.usuarioNombre, turno: 'noche', sector: 'panaderia' }),
      ]))
      expect((await p.pedir<PaginaProducciones>(token, 'GET', '/producciones?pagina=1&sector=panaderia')).body.total).toBe(1)
    }
    expect((await p.pedir<PaginaProducciones>(cocina, 'GET', '/producciones?pagina=1')).body.total).toBe(1)
    expect((await p.pedir(cocina, 'GET', '/producciones?pagina=1&sector=panaderia')).status).toBe(403)
    expect((await p.pedir(cocina, 'GET', '/producciones?pagina=0')).status).toBe(400)
    await p.sql(`WITH RECURSIVE n(i) AS (VALUES(1) UNION ALL SELECT i + 1 FROM n WHERE i < 1000)
      INSERT INTO producciones (id, sector, usuario_id, fecha, dia, turno)
      SELECT 'extra-' || i, sector, usuario_id, fecha, dia, turno FROM n, producciones WHERE id = ?`, dia.body.id)
    const sup = await p.entrar('supervisor')
    const inicio = (await p.pedir<PaginaProducciones>(sup, 'GET', '/producciones?pagina=1')).body
    expect(inicio.total).toBe(1002)
    expect(inicio.paginas).toBe(21)
    const fin = (await p.pedir<PaginaProducciones>(sup, 'GET', `/producciones?pagina=${inicio.paginas}`)).body
    expect(fin.registros).toHaveLength(2)
    expect(fin.registros.every((r) => !inicio.registros.some((otro) => otro.id === r.id))).toBe(true)
  })

  it('el administrador ve todos los sectores o uno, pero no registra producción (la carga cada sector)', async () => {
    const p = await nuevaPrueba()
    const admin = await p.entrar('admin')
    await registrarAnexo(p, await p.entrar('cocina'))
    await p.pedir(await p.entrar('panaderia'), 'POST', '/producciones', {
      turno: 'noche', items: [{ productoId: 'prod-panaderia-01', cocinado: 40, guardado: 0 }],
    })
    expect((await p.pedir<Produccion[]>(admin, 'GET', '/producciones')).body).toHaveLength(2)
    const soloCocina = await p.pedir<Produccion[]>(admin, 'GET', '/producciones?sector=cocina')
    expect(soloCocina.body.map((x) => x.sector)).toEqual(['cocina'])
    expect((await p.pedir(admin, 'GET', '/producciones?sector=otro')).status).toBe(400)

    const sinSector = await p.pedir(admin, 'POST', '/producciones', { turno: 'dia', items: [{ productoId: EMPANADA, cocinado: 1, guardado: 0 }] })
    expect(sinSector.status).toBe(403)
    const conSector = await p.pedir(admin, 'POST', '/producciones', {
      sector: 'cocina', turno: 'dia', items: [{ productoId: EMPANADA, cocinado: 1, guardado: 2 }],
    })
    expect(conSector.status).toBe(403)
    expect(conSector.body.error.mensaje).toMatch(/cada sector/)
    // No quedó nada cargado ni movido.
    expect((await p.pedir<Produccion[]>(admin, 'GET', '/producciones')).body).toHaveLength(2)
    expect(await p.sql("SELECT COUNT(*) AS n FROM movimientos WHERE usuario_id = 'usr-admin'")).toEqual([{ n: 0 }])
  })

  it('filtra por días en hora de Paraguay, el más nuevo primero', async () => {
    const p = await nuevaPrueba()
    const t = await p.entrar('cocina')
    const hoy = diaPY()
    const ayer = sumarDias(hoy, -1)
    await p.sql(
      "INSERT INTO producciones (id, sector, usuario_id, fecha, dia, turno) VALUES ('vieja', 'cocina', 'usr-cocina', ?, ?, 'noche')",
      `${ayer}T23:00:00.000Z`, ayer,
    )
    await p.sql("INSERT INTO produccion_items (produccion_id, producto_id, cocinado, guardado) VALUES ('vieja', ?, 4, 0)", MARINERA)
    const nueva = await registrarAnexo(p, t)

    const todas = await p.pedir<Produccion[]>(t, 'GET', '/producciones')
    expect(todas.body.map((x) => x.id)).toEqual([nueva.body.id, 'vieja'])
    const deHoy = await p.pedir<Produccion[]>(t, 'GET', `/producciones?desde=${hoy}&hasta=${hoy}`)
    expect(deHoy.body.map((x) => x.id)).toEqual([nueva.body.id])
    const deAyer = await p.pedir<Produccion[]>(t, 'GET', `/producciones?desde=${ayer}&hasta=${ayer}`)
    expect(deAyer.body.map((x) => x.id)).toEqual(['vieja'])
    expect(deAyer.body[0].items).toEqual([{ productoId: MARINERA, productoNombre: 'Marinera de carne', cocinado: 4, guardado: 0, depositoId: 'frio', depositoVentaId: 'venta' }])
    expect((await p.pedir(t, 'GET', '/producciones?desde=10-10-2026')).status).toBe(400)
    expect((await p.pedir(t, 'GET', `/producciones?desde=${hoy}&hasta=${ayer}`)).status).toBe(400)
  })
})

describe('Chipería: lotes de materia prima y de chipa (E02–E04)', () => {
  it('liga la producción al lote de harina, crea su lote y guarda horno y congelador (anexo E02–E04)', async () => {
    const p = await nuevaPrueba()
    const t = await p.entrar('chiperia')
    const harina = await loteMP(p, { insumo: 'Harina', proveedor: 'Molino Central', codigo: 'MOL-261218-1' })
    const r = await p.pedir<Produccion>(t, 'POST', '/producciones', {
      turno: 'dia', lotesMP: [{ id: harina, cantidad: 1 }], items: [{ productoId: CHIPA, cocinado: 200, guardado: 300 }],
    })
    expect(r.status).toBe(200)
    const codigo = `CH-${diaPY().slice(2).replaceAll('-', '')}-1`
    expect(r.body.items).toEqual([{ productoId: CHIPA, productoNombre: 'Chipa tradicional', cocinado: 200, guardado: 300, depositoId: 'frio', depositoVentaId: 'venta' }])
    expect(r.body.lote).toMatchObject({
      codigo, amasada: 1, dia: diaPY(), produccionId: r.body.id, horno: 200, congelador: 300, stock: 300,
      lotesMP: [{ id: harina, descripcion: 'Harina · MOL-261218-1', cantidad: 1, unidad: 'kg' }],
    })
    expect(await p.sql('SELECT lote_mp_id, cantidad FROM lote_mp_usos')).toEqual([{ lote_mp_id: harina, cantidad: 1 }])
    // Horno a Directo a Venta y congelador a Frío, los dos con el código del lote.
    const movs = await p.sql('SELECT tipo, cantidad, lote, deposito_id, produccion_id FROM movimientos ORDER BY cantidad')
    expect(movs).toEqual([
      { tipo: 'produccion', cantidad: 200, lote: codigo, deposito_id: 'venta', produccion_id: r.body.id },
      { tipo: 'produccion', cantidad: 300, lote: codigo, deposito_id: 'frio', produccion_id: r.body.id },
    ])
    expect(await stock(p, 'chiperia', CHIPA, codigo)).toBe(300)
  })

  it('numera las amasadas del día y pone el lote en cada movimiento', async () => {
    const p = await nuevaPrueba()
    const t = await p.entrar('chiperia')
    const queso = await loteMP(p, { insumo: 'Queso', proveedor: 'Lácteos Tatiana', codigo: '' })
    const almidon = await loteMP(p, { insumo: 'Almidón', proveedor: 'Codipsa', codigo: 'COD-261218-1' })
    const prefijo = `CH-${diaPY().slice(2).replaceAll('-', '')}-`
    const codigos: string[] = []
    for (let i = 0; i < 3; i++) {
      const r = await p.pedir<Produccion>(t, 'POST', '/producciones', {
        turno: 'noche', lotesMP: [{ id: queso, cantidad: 2 }, { id: almidon, cantidad: 3.5 }],
        items: [{ productoId: CHIPA, cocinado: 10, guardado: 20 }, { productoId: QUESU, cocinado: 0, guardado: 5 }],
      })
      expect(r.status).toBe(200)
      expect(r.body.lote!.amasada).toBe(i + 1)
      expect(r.body.lote!.lotesMP.map((l) => l.id).sort()).toEqual([queso, almidon].sort())
      expect(r.body.lote!.lotesMP.map((l) => [l.id, l.cantidad]).sort()).toEqual([[queso, 2], [almidon, 3.5]].sort())
      expect(r.body.lote!.lotesMP.find((l) => l.id === queso)!.descripcion).toBe('Queso · Lácteos Tatiana')
      codigos.push(r.body.lote!.codigo)
    }
    expect(codigos).toEqual([`${prefijo}1`, `${prefijo}2`, `${prefijo}3`])
    const movs = await p.sql("SELECT lote, producto_id, deposito_id, cantidad FROM movimientos WHERE lote = ? ORDER BY producto_id, deposito_id", codigos[1])
    expect(movs).toEqual([
      { lote: codigos[1], producto_id: CHIPA, deposito_id: 'frio', cantidad: 20 },
      { lote: codigos[1], producto_id: CHIPA, deposito_id: 'venta', cantidad: 10 },
      { lote: codigos[1], producto_id: QUESU, deposito_id: 'frio', cantidad: 5 },
    ])
    const lista = await p.pedir<Produccion[]>(t, 'GET', '/producciones')
    expect(lista.body.map((x) => x.lote?.codigo)).toEqual([...codigos].reverse())
  })

  it('exige al menos un lote de materia prima disponible (E02, E07)', async () => {
    const p = await nuevaPrueba()
    const t = await p.entrar('chiperia')
    const items = [{ productoId: CHIPA, cocinado: 1, guardado: 1 }]
    const sinLotes = await p.pedir(t, 'POST', '/producciones', { turno: 'dia', items, lotesMP: [] })
    expect(sinLotes.status).toBe(400)
    expect(sinLotes.body.error.mensaje).toMatch(/lotes de materia prima/)

    const bueno = await loteMP(p)
    const bloqueado = await loteMP(p, { insumo: 'Queso', bloqueado: true })
    for (const [lotes, texto] of [[[bueno, bloqueado], /bloqueado/], [[bueno, 'no-existe'], /ya no existe/]] as const) {
      const r = await p.pedir(t, 'POST', '/producciones', { turno: 'dia', items, lotesMP: lotes.map((id) => ({ id, cantidad: 1 })) })
      expect(r.status).toBe(409)
      expect(r.body.error.codigo).toBe('lote_mp_no_disponible')
      expect(r.body.error.mensaje).toMatch(texto)
    }
    expect(await p.sql('SELECT COUNT(*) AS n FROM producciones')).toEqual([{ n: 0 }])
    expect(await p.sql('SELECT COUNT(*) AS n FROM lotes_chipa')).toEqual([{ n: 0 }])
  })

  it('Chipería carga con lote; los otros sectores no crean lotes', async () => {
    const p = await nuevaPrueba()
    const mp = await loteMP(p)
    const r = await p.pedir<Produccion>(await p.entrar('chiperia'), 'POST', '/producciones', {
      turno: 'dia', lotesMP: [{ id: mp, cantidad: 1 }], items: [{ productoId: CHIPA, cocinado: 5, guardado: 0 }],
    })
    expect(r.status).toBe(200)
    expect(r.body.lote?.amasada).toBe(1)
    expect(r.body.lote?.congelador).toBe(0)
    // Sin guardado solo entra lo del horno, en Directo a Venta.
    expect(await p.sql('SELECT deposito_id, cantidad FROM movimientos')).toEqual([{ deposito_id: 'venta', cantidad: 5 }])

    const cocina = await p.pedir<Produccion>(await p.entrar('cocina'), 'POST', '/producciones', {
      turno: 'dia', lotesMP: [{ id: mp, cantidad: 1 }], materiaPrima: [{ productoId: MP_DE_PRUEBA, cantidad: 1 }],
      items: [{ productoId: EMPANADA, cocinado: 5, guardado: 2 }],
    })
    expect(cocina.status).toBe(200)
    expect(cocina.body.lote).toBeNull()
    expect(await p.sql('SELECT COUNT(*) AS n FROM lotes_chipa')).toEqual([{ n: 1 }])
  })
})

describe('corrección del administrador (C04)', () => {
  it('corrige cantidades, ajusta el stock y anota quién y cuándo', async () => {
    const p = await nuevaPrueba()
    const admin = await p.entrar('admin')
    const original = await registrarAnexo(p, await p.entrar('cocina'))
    const antes = Date.now()
    const r = await p.pedir<Produccion>(admin, 'PATCH', `/producciones/${original.body.id}`, {
      items: [{ productoId: EMPANADA, cocinado: 32, guardado: 6 }],
    })
    expect(r.status).toBe(200)
    expect(r.body.corregidoPor).toBe('usr-admin')
    expect(r.body.corregidoPorNombre).toBe('Administración')
    expect(Date.parse(r.body.corregidoEn!)).toBeGreaterThanOrEqual(antes - 1000)
    // El autor y la fecha original no cambian; lo que no vino en el pedido queda igual.
    expect(r.body).toMatchObject({ usuarioId: 'usr-cocina', fecha: original.body.fecha })
    expect(r.body.items).toEqual([
      { productoId: EMPANADA, productoNombre: 'Empanada frita (carne)', cocinado: 32, guardado: 6, depositoId: 'frio', depositoVentaId: 'venta' },
      { productoId: MARINERA, productoNombre: 'Marinera de carne', cocinado: 15, guardado: 0, depositoId: 'frio', depositoVentaId: 'venta' },
      { productoId: HAMBURGUESA, productoNombre: 'Hamburguesa', cocinado: 3, guardado: 0, depositoId: 'frio', depositoVentaId: 'venta' },
    ])

    // Lo cocinado sube 2 en Directo a Venta y lo guardado baja 2 en Frío.
    const ajustes = await p.sql("SELECT * FROM movimientos WHERE tipo = 'ajuste' ORDER BY cantidad")
    expect(ajustes).toHaveLength(2)
    expect(ajustes[0]).toMatchObject({
      sector: 'cocina', producto_id: EMPANADA, cantidad: -2, lote: null, motivo: 'Corrección de producción', deposito_id: 'frio',
      produccion_id: original.body.id, usuario_id: 'usr-admin',
    })
    expect(ajustes[1]).toMatchObject({ producto_id: EMPANADA, cantidad: 2, deposito_id: 'venta' })
    expect(await stock(p, 'cocina', EMPANADA)).toBe(6)
    expect(await stock(p, 'cocina', EMPANADA, undefined, 'venta')).toBe(32)

    const [aud] = await p.sql("SELECT * FROM auditoria WHERE tabla = 'producciones'")
    expect(aud).toMatchObject({ registro_id: original.body.id, accion: 'corregir', usuario_id: 'usr-admin' })
    expect(JSON.parse(aud.antes).items[0]).toMatchObject({ productoId: EMPANADA, cocinado: 30, guardado: 8 })
    expect(JSON.parse(aud.despues).items[0]).toMatchObject({ productoId: EMPANADA, cocinado: 32, guardado: 6 })

    // Subir lo guardado suma a Frío; cambiar lo cocinado corrige Directo a Venta.
    await p.pedir(admin, 'PATCH', `/producciones/${original.body.id}`, { items: [{ productoId: EMPANADA, cocinado: 32, guardado: 9 }] })
    await p.pedir(admin, 'PATCH', `/producciones/${original.body.id}`, { items: [{ productoId: MARINERA, cocinado: 14, guardado: 0 }] })
    expect(await stock(p, 'cocina', EMPANADA)).toBe(9)
    expect(await stock(p, 'cocina', MARINERA, undefined, 'venta')).toBe(14)
    // Dos correcciones pueden compartir el mismo milisegundo. Comprobar los cuatro ajustes por cantidad.
    expect(await p.sql("SELECT deposito_id, cantidad FROM movimientos WHERE tipo = 'ajuste' ORDER BY cantidad")).toEqual([
      { deposito_id: 'frio', cantidad: -2 }, { deposito_id: 'venta', cantidad: -1 }, { deposito_id: 'venta', cantidad: 2 }, { deposito_id: 'frio', cantidad: 3 },
    ])
    expect(await p.sql("SELECT COUNT(*) AS n FROM auditoria WHERE tabla = 'producciones'")).toEqual([{ n: 3 }])
  })

  it('agrega un producto olvidado y lo suma al stock', async () => {
    const p = await nuevaPrueba()
    const admin = await p.entrar('admin')
    const original = await registrarAnexo(p, await p.entrar('cocina'))
    const r = await p.pedir<Produccion>(admin, 'PATCH', `/producciones/${original.body.id}`, {
      items: [{ productoId: 'prod-cocina-16', cocinado: 0, guardado: 4 }],
    })
    expect(r.status).toBe(200)
    expect(r.body.items.map((i) => i.productoId)).toContain('prod-cocina-16')
    expect(await stock(p, 'cocina', 'prod-cocina-16')).toBe(4)
    // Pero no uno de otro sector.
    const ajeno = await p.pedir(admin, 'PATCH', `/producciones/${original.body.id}`, { items: [{ productoId: CHIPA, cocinado: 1, guardado: 0 }] })
    expect(ajeno.status).toBe(400)
  })

  it('no agrega al horno un producto que el depósito de venta de la carga no recibe (I5, ronda 2)', async () => {
    const p = await nuevaPrueba()
    const admin = await p.entrar('admin')
    const cocina = await p.entrar('cocina')
    await p.pedir(admin, 'PATCH', '/productos/prod-cocina-16', { categoriaId: 'cat-buffet' })
    const original = await p.pedir<Produccion>(cocina, 'POST', '/producciones', {
      turno: 'dia', depositoVentaId: 'comedor', items: [{ productoId: 'prod-cocina-16', cocinado: 5, guardado: 0 }],
    })
    expect(original.status, JSON.stringify(original.body)).toBe(200)
    const ruta = `/producciones/${original.body.id}`
    for (const quien of [cocina, admin]) {
      const r = await p.pedir(quien, 'PATCH', ruta, { items: [{ productoId: EMPANADA, cocinado: 3, guardado: 0 }] })
      expect(r.status).toBe(400)
      // Ronda 3: en la corrección no se elige el depósito de venta; el mensaje dice lo que sí se puede hacer.
      expect(r.body.error.mensaje).toBe('Venta comedor no recibe Cocina: cargalo como guardado o hacé una carga nueva a Venta frente.')
    }
    expect(await stock(p, 'cocina', EMPANADA, undefined, 'comedor')).toBe(0)
    // Lo guardado no va a la venta: eso sí se puede agregar.
    expect((await p.pedir(cocina, 'PATCH', ruta, { items: [{ productoId: EMPANADA, cocinado: 0, guardado: 2 }] })).status).toBe(200)
  })

  it('en Chipería el ajuste va al lote de esa producción', async () => {
    const p = await nuevaPrueba()
    const admin = await p.entrar('admin')
    const mp = await loteMP(p)
    const r = await p.pedir<Produccion>(await p.entrar('chiperia'), 'POST', '/producciones', {
      turno: 'dia', lotesMP: [{ id: mp, cantidad: 1 }], items: [{ productoId: CHIPA, cocinado: 200, guardado: 300 }],
    })
    const codigo = r.body.lote!.codigo
    const c = await p.pedir<Produccion>(admin, 'PATCH', `/producciones/${r.body.id}`, {
      items: [{ productoId: CHIPA, cocinado: 210, guardado: 290 }],
    })
    expect(c.status).toBe(200)
    expect(c.body.lote).toMatchObject({ codigo, horno: 210, congelador: 290, stock: 290 })
    expect(await p.sql("SELECT lote, deposito_id, cantidad FROM movimientos WHERE tipo = 'ajuste' ORDER BY cantidad")).toEqual([
      { lote: codigo, deposito_id: 'frio', cantidad: -10 }, { lote: codigo, deposito_id: 'venta', cantidad: 10 },
    ])
  })

  it('no deja bajar lo guardado si ese stock ya salió, y no cambia nada (409)', async () => {
    const p = await nuevaPrueba()
    const admin = await p.entrar('admin')
    const original = await registrarAnexo(p, await p.entrar('cocina'))
    // Salen 5 de las 8 empanadas guardadas (lo carga el módulo de stock; acá, directo en la base).
    await p.sql(
      "INSERT INTO movimientos (id, sector, producto_id, deposito_id, tipo, cantidad, usuario_id, fecha, dia) VALUES ('s1', 'cocina', ?, 'frio', 'envio', -5, 'usr-cocina', ?, ?)",
      EMPANADA, new Date().toISOString(), diaPY(),
    )
    const r = await p.pedir(admin, 'PATCH', `/producciones/${original.body.id}`, {
      items: [{ productoId: EMPANADA, cocinado: 30, guardado: 2 }, { productoId: MARINERA, cocinado: 20, guardado: 0 }],
    })
    expect(r.status).toBe(409)
    expect(r.body.error.codigo).toBe('stock_insuficiente')
    const despues = await p.pedir<Produccion[]>(admin, 'GET', '/producciones')
    expect(despues.body[0].items).toEqual(original.body.items)
    expect(despues.body[0].corregidoPor).toBeNull()
    expect(await p.sql("SELECT COUNT(*) AS n FROM movimientos WHERE tipo = 'ajuste'")).toEqual([{ n: 0 }])
    expect(await p.sql('SELECT COUNT(*) AS n FROM auditoria')).toEqual([{ n: 0 }])
    // Bajar hasta lo que queda sí se puede.
    const ok = await p.pedir(admin, 'PATCH', `/producciones/${original.body.id}`, { items: [{ productoId: EMPANADA, cocinado: 30, guardado: 5 }] })
    expect(ok.status).toBe(200)
    expect(await stock(p, 'cocina', EMPANADA)).toBe(0)
  })

  it('el administrador corrige cualquier carga (otro sector no), y valida el pedido', async () => {
    const p = await nuevaPrueba()
    const admin = await p.entrar('admin')
    const cocina = await p.entrar('cocina')
    const original = await registrarAnexo(p, cocina)
    const ruta = `/producciones/${original.body.id}`
    // Un sector solo corrige lo propio y reciente (tests/revision-control.test.ts); lo de otro sector, nunca.
    const op = await p.pedir(await p.entrar('panaderia'), 'PATCH', ruta, { items: [{ productoId: EMPANADA, cocinado: 1, guardado: 1 }] })
    expect(op.status).toBe(403)
    expect(op.body.error.codigo).toBe('prohibido')

    expect((await p.pedir(admin, 'PATCH', '/producciones/no-existe', { items: [{ productoId: EMPANADA, cocinado: 1, guardado: 1 }] })).status).toBe(404)
    const sinCambios = await p.pedir(admin, 'PATCH', ruta, { items: [{ productoId: EMPANADA, cocinado: 30, guardado: 8 }] })
    expect(sinCambios.status).toBe(400)
    expect(sinCambios.body.error.mensaje).toMatch(/No hay cambios/)
    const vacio = await p.pedir(admin, 'PATCH', ruta, {
      items: [EMPANADA, MARINERA, HAMBURGUESA].map((productoId) => ({ productoId, cocinado: 0, guardado: 0 })),
    })
    expect(vacio.status).toBe(400)
    expect(vacio.body.error.mensaje).toMatch(/al menos una cantidad/)
    expect((await p.pedir(admin, 'PATCH', ruta, { items: [{ productoId: EMPANADA, cocinado: -3, guardado: 1 }] })).status).toBe(400)
    expect((await p.pedir(admin, 'PATCH', ruta, {})).status).toBe(400)

    // Un producto que se desactivó después igual se puede corregir en un registro viejo.
    await p.sql('UPDATE productos SET activo = 0 WHERE id = ?', EMPANADA)
    const viejo = await p.pedir(admin, 'PATCH', ruta, { items: [{ productoId: EMPANADA, cocinado: 31, guardado: 8 }] })
    expect(viejo.status).toBe(200)
  })
})

describe('consumo de materia prima por lote (E03)', () => {
  const ITEMS = [{ productoId: CHIPA, cocinado: 10, guardado: 5 }]

  it('guarda la cantidad usada de cada lote y la API muestra lo consumido y el saldo', async () => {
    const p = await nuevaPrueba()
    const t = await p.entrar('chiperia')
    const harina = await loteMP(p, { insumo: 'Harina' }) // 50 kg
    const queso = await loteMP(p, { insumo: 'Queso', codigo: '' })
    const r = await p.pedir<Produccion>(t, 'POST', '/producciones', {
      turno: 'dia', items: ITEMS, lotesMP: [{ id: harina, cantidad: 7.5 }, { id: queso, cantidad: 12 }],
    })
    expect(r.status).toBe(200)
    expect(r.body.lote!.lotesMP.map((l) => [l.id, l.cantidad, l.unidad]).sort())
      .toEqual([[harina, 7.5, 'kg'], [queso, 12, 'kg']].sort())
    expect(await p.sql('SELECT lote_mp_id, cantidad FROM lote_mp_usos ORDER BY cantidad')).toEqual([
      { lote_mp_id: harina, cantidad: 7.5 }, { lote_mp_id: queso, cantidad: 12 },
    ])

    const lotes = await p.pedir<LoteMP[]>(t, 'GET', '/lotes-mp')
    expect(lotes.body.find((l) => l.id === harina)).toMatchObject({ cantidad: 50, consumido: 7.5, saldo: 42.5, agotado: false, disponible: true })

    // Una segunda amasada descuenta del mismo saldo.
    const otra = await p.pedir<Produccion>(t, 'POST', '/producciones', { turno: 'noche', items: ITEMS, lotesMP: [{ id: harina, cantidad: 2.25 }] })
    expect(otra.status).toBe(200)
    const despues = await p.pedir<LoteMP[]>(t, 'GET', '/lotes-mp?disponibles=1')
    expect(despues.body.find((l) => l.id === harina)).toMatchObject({ consumido: 9.75, saldo: 40.25 })
  })

  it('rechaza cantidades faltantes, cero, negativas, no numéricas, repetidas o que pasan del saldo (400) sin guardar nada', async () => {
    const p = await nuevaPrueba()
    const t = await p.entrar('chiperia')
    const harina = await loteMP(p) // 50 kg
    const casos: [unknown, RegExp][] = [
      [[{ id: harina }], /Cargá cuánto usaste/],
      [[{ id: harina, cantidad: 0 }], /mayor que cero/],
      [[{ id: harina, cantidad: -3 }], /mayor que cero/],
      [[{ id: harina, cantidad: '5' }], /número/],
      [[{ id: harina, cantidad: null }], /Cargá cuánto usaste/],
      [[harina], /lote de materia prima/], // el formato anterior (solo el id) ya no vale
      [[{ id: harina, cantidad: 5 }, { id: harina, cantidad: 5 }], /una sola vez/],
      [[{ id: harina, cantidad: 50.5 }], /solo quedan 50 kg/],
    ]
    for (const [lotes, texto] of casos) {
      const r = await p.pedir(t, 'POST', '/producciones', { turno: 'dia', items: ITEMS, lotesMP: lotes })
      expect(r.status, JSON.stringify(lotes)).toBe(400)
      expect(r.body.error.mensaje).toMatch(texto)
    }
    expect(await p.sql('SELECT COUNT(*) AS n FROM producciones')).toEqual([{ n: 0 }])
    expect(await p.sql('SELECT COUNT(*) AS n FROM lote_mp_usos')).toEqual([{ n: 0 }])
    // Justo el saldo sí se puede.
    expect((await p.pedir(t, 'POST', '/producciones', { turno: 'dia', items: ITEMS, lotesMP: [{ id: harina, cantidad: 50 }] })).status).toBe(200)
  })

  it('no deja pasar del saldo que queda después de otras amasadas, y avisa cuánto queda', async () => {
    const p = await nuevaPrueba()
    const t = await p.entrar('chiperia')
    const harina = await loteMP(p)
    expect((await p.pedir(t, 'POST', '/producciones', { turno: 'dia', items: ITEMS, lotesMP: [{ id: harina, cantidad: 30 }] })).status).toBe(200)
    const r = await p.pedir(t, 'POST', '/producciones', { turno: 'dia', items: ITEMS, lotesMP: [{ id: harina, cantidad: 20.5 }] })
    expect(r.status).toBe(400)
    expect(r.body.error.mensaje).toMatch(/solo quedan 20 kg/)
    expect(await p.sql('SELECT COUNT(*) AS n FROM producciones')).toEqual([{ n: 1 }])
  })

  it('un lote sin saldo ya no se puede elegir, pero sigue en la lista y en el historial', async () => {
    const p = await nuevaPrueba()
    const t = await p.entrar('chiperia')
    const harina = await loteMP(p)
    const queso = await loteMP(p, { insumo: 'Queso' })
    const usada = await p.pedir<Produccion>(t, 'POST', '/producciones', {
      turno: 'dia', items: ITEMS, lotesMP: [{ id: harina, cantidad: 50 }, { id: queso, cantidad: 1 }],
    })
    expect(usada.status).toBe(200)

    const lista = await p.pedir<LoteMP[]>(t, 'GET', '/lotes-mp')
    expect(lista.body.find((l) => l.id === harina)).toMatchObject({ consumido: 50, saldo: 0, agotado: true, disponible: false, bloqueado: false })
    const disponibles = await p.pedir<LoteMP[]>(t, 'GET', '/lotes-mp?disponibles=1')
    expect(disponibles.body.map((l) => l.id)).toEqual([queso])

    const otra = await p.pedir(t, 'POST', '/producciones', { turno: 'dia', items: ITEMS, lotesMP: [{ id: harina, cantidad: 1 }] })
    expect(otra.status).toBe(409)
    expect(otra.body.error.codigo).toBe('lote_mp_no_disponible')
    expect(otra.body.error.mensaje).toMatch(/ya no tiene saldo/)

    // En el historial sigue ligado con su cantidad.
    const traza = await p.pedir(await p.entrar('supervisor'), 'GET', `/trazabilidad/mp/${harina}`)
    expect(traza.body.lotesChipa).toHaveLength(1)
    expect(traza.body.lotesChipa[0].lotesMP.find((m: any) => m.id === harina)).toMatchObject({ cantidad: 50, unidad: 'kg' })
  })

  it('la base impide que dos cargas simultáneas dejen el saldo en negativo', async () => {
    const p = await nuevaPrueba()
    const harina = await loteMP(p)
    await p.sql(`INSERT INTO producciones (id, sector, usuario_id, fecha, dia, turno, deposito_venta_id)
      VALUES ('p1', 'chiperia', 'usr-chiperia', ?, ?, 'dia', 'venta'), ('p2', 'chiperia', 'usr-chiperia', ?, ?, 'dia', 'venta')`,
    new Date().toISOString(), diaPY(), new Date().toISOString(), diaPY())
    await p.sql('INSERT INTO lote_mp_usos (produccion_id, lote_mp_id, cantidad) VALUES (?, ?, 40)', 'p1', harina)
    await expect(p.sql('INSERT INTO lote_mp_usos (produccion_id, lote_mp_id, cantidad) VALUES (?, ?, 11)', 'p2', harina))
      .rejects.toThrow(/SALDO_LOTE_INSUFICIENTE/)
    await p.sql('INSERT INTO lote_mp_usos (produccion_id, lote_mp_id, cantidad) VALUES (?, ?, 10)', 'p2', harina)
  })

  it('corregir una producción no toca la materia prima ni su cantidad', async () => {
    const p = await nuevaPrueba()
    const admin = await p.entrar('admin')
    const harina = await loteMP(p)
    const r = await p.pedir<Produccion>(await p.entrar('chiperia'), 'POST', '/producciones', {
      turno: 'dia', items: [{ productoId: CHIPA, cocinado: 200, guardado: 300 }], lotesMP: [{ id: harina, cantidad: 8 }],
    })
    const c = await p.pedir<Produccion>(admin, 'PATCH', `/producciones/${r.body.id}`, { items: [{ productoId: CHIPA, cocinado: 210, guardado: 290 }] })
    expect(c.status).toBe(200)
    expect(c.body.lote!.lotesMP).toEqual([expect.objectContaining({ id: harina, cantidad: 8 })])
    expect((await p.pedir<LoteMP[]>(admin, 'GET', '/lotes-mp')).body[0]).toMatchObject({ consumido: 8, saldo: 42 })
  })
})

describe('producción en dos tablas: lo usado y el resultado (Mati, 2026-12-18)', () => {
  it('lo usado es obligatorio fuera de Chipería, y cualquier materia prima sirve (Cocina no compra materia prima)', async () => {
    const p = await nuevaPrueba()
    const cocina = await p.entrar('cocina')
    const sinUsado = await p.pedir(cocina, 'POST', '/producciones', { turno: 'dia', materiaPrima: [], items: [{ productoId: EMPANADA, cocinado: 5, guardado: 0 }] })
    expect(sinUsado.status).toBe(400)
    expect(sinUsado.body.error.mensaje).toBe('Cargá lo usado: al menos una materia prima con su cantidad.')
    // Una cantidad en 0 no cuenta como usada.
    const enCero = await p.pedir(cocina, 'POST', '/producciones', {
      turno: 'dia', materiaPrima: [{ productoId: MP_DE_PRUEBA, cantidad: 0 }], items: [{ productoId: EMPANADA, cocinado: 5, guardado: 0 }],
    })
    expect(enCero.status).toBe(400)
    const ok = await p.pedir<Produccion>(cocina, 'POST', '/producciones', {
      turno: 'dia', materiaPrima: [{ productoId: MP_DE_PRUEBA, cantidad: 2.5 }], items: [{ productoId: EMPANADA, cocinado: 5, guardado: 0 }],
    })
    expect(ok.status, JSON.stringify(ok.body)).toBe(200)
    expect(ok.body.materiaPrima).toEqual([{ productoId: MP_DE_PRUEBA, productoNombre: 'Materia prima de prueba', cantidad: 2.5, unidad: 'kg' }])
    // Lo que no es materia prima no va en lo usado.
    const malo = await p.pedir(cocina, 'POST', '/producciones', {
      turno: 'dia', materiaPrima: [{ productoId: MARINERA, cantidad: 1 }], items: [{ productoId: EMPANADA, cocinado: 5, guardado: 0 }],
    })
    expect(malo.body.error.mensaje).toBe('Marinera de carne no es materia prima.')
  })

  it('cada producto del resultado va a su depósito de venta; la corrección lo respeta', async () => {
    const p = await nuevaPrueba()
    const cocina = await p.entrar('cocina')
    // Un postre: va a Venta comedor (que recibe Postres); la empanada (Cocina), a Venta frente.
    await p.sql("UPDATE productos SET categoria_id = 'cat-postres' WHERE id = ?", MARINERA)
    const r = await p.pedir<Produccion>(cocina, 'POST', '/producciones', {
      turno: 'dia',
      items: [
        { productoId: EMPANADA, cocinado: 10, guardado: 4, depositoVentaId: 'venta' },
        { productoId: MARINERA, cocinado: 6, guardado: 0, depositoVentaId: 'comedor' },
      ],
    })
    expect(r.status, JSON.stringify(r.body)).toBe(200)
    expect(r.body.items.map((i) => [i.productoId, i.cocinado, i.depositoVentaId, i.guardado, i.depositoId])).toEqual([
      [EMPANADA, 10, 'venta', 4, 'frio'], [MARINERA, 6, 'comedor', 0, 'frio'],
    ])
    expect(await stock(p, 'cocina', MARINERA, undefined, 'comedor')).toBe(6)
    expect(await stock(p, 'cocina', EMPANADA, undefined, 'venta')).toBe(10)
    // La corrección suma o resta en el depósito de venta de cada producto.
    const admin = await p.entrar('admin')
    const c = await p.pedir<Produccion>(admin, 'PATCH', `/producciones/${r.body.id}`, { items: [{ productoId: MARINERA, cocinado: 8, guardado: 0 }] })
    expect(c.status, JSON.stringify(c.body)).toBe(200)
    expect(await stock(p, 'cocina', MARINERA, undefined, 'comedor')).toBe(8)
    expect(await stock(p, 'cocina', MARINERA, undefined, 'venta')).toBe(0)
    // Un destino de venta que no recibe la categoría se rechaza.
    const mal = await p.pedir(cocina, 'POST', '/producciones', { turno: 'dia', items: [{ productoId: EMPANADA, cocinado: 1, guardado: 0, depositoVentaId: 'comedor' }] })
    expect(mal.status).toBe(400)
    expect(mal.body.error.mensaje).toBe('Venta comedor no recibe Cocina. Elegí Venta frente.')
    // Un depósito frío no es destino de venta.
    const frio = await p.pedir(cocina, 'POST', '/producciones', { turno: 'dia', items: [{ productoId: EMPANADA, cocinado: 1, guardado: 0, depositoVentaId: 'frio' }] })
    expect(frio.body.error.mensaje).toBe('«C1» no es un depósito de venta. Elegí Venta frente o Venta comedor.')
  })
})
