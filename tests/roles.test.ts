// Etapa 1 de la ampliación: los 7 roles (supervisor y cajero nuevos), incidencias de máquinas y stock (hoy, por depósitos).
import { PERFILES, q } from './quien'
import { describe, expect, it } from 'vitest'
import type { Alerta } from '../src/shared/alertas'
import { entraASector, PERMISOS, permisosDe, puede } from '../src/shared/permisos'
import type { AreaLimpieza, Incidencia, Producto, StockFila, Usuario } from '../src/shared/tipos'
import { nuevaPrueba, type Prueba } from './ayuda'

const EMPANADA = 'prod-cocina-10'
const COCIDO = 'prod-cocina-02'

async function limpiezaDePanaderia(p: Prueba, token: string) {
  const areas = await p.pedir<AreaLimpieza[]>(token, 'GET', '/areas')
  const area = areas.body.find((a) => a.id === 'panaderia')!
  const r = await p.pedir(token, 'POST', '/limpiezas', { areaId: area.id, marcas: area.tareas.map((t) => ({ tareaId: t.id, marca: 'X' })) })
  expect(r.status).toBe(200)
  return r.body.id as string
}

describe('tabla de permisos', () => {
  it('el administrador tiene todos los permisos menos vender y registrar producción: opera la caja, anula y factura, pero no registra ventas', () => {
    // Tampoco cobra mesas del comedor (mesas.operar): mira el tablero, no vende.
    expect(permisosDe(q('admin'))).toEqual(PERMISOS.filter((p) => !['ventas.registrar', 'mesas.operar', 'produccion.cargar', 'produccion.corregir_propia'].includes(p)))
    for (const p of permisosDe(q('cajero'))) expect(puede(q('admin'), p)).toBe(p !== 'ventas.registrar')
    // Mati (10/12): las cajas anulan solo SU última venta durante 15 minutos (no cualquiera) y ven el stock de su
    // depósito en solo lectura (no Depósitos completo, ni mueven ni ajustan).
    for (const r of ['cajero', 'caja_comedor'] as const) {
      expect(puede(q(r), 'ventas.anular')).toBe(false)
      expect(puede(q(r), 'ventas.anular_propia')).toBe(true)
      expect(puede(q(r), 'stock.ver')).toBe(false)
      expect(puede(q(r), 'stock.ver_caja')).toBe(true)
      for (const x of ['stock.mover', 'stock.merma', 'stock.ajustar', 'historial.ver', 'lotes.ver'] as const) expect(puede(q(r), x)).toBe(false)
    }
    for (const r of ['supervisor', 'chiperia', 'cocina'] as const) {
      expect(puede(q(r), 'ventas.anular_propia')).toBe(false)
      expect(puede(q(r), 'stock.ver_caja')).toBe(false)
    }
    expect(puede(q('supervisor'), 'ventas.registrar')).toBe(false)
    expect(puede(q('cajero'), 'ventas.registrar')).toBe(true)
  })

  it('los sectores siguen igual: cargan lo suyo, sin reportes, ventas ni administración; lotes solo Chipería', () => {
    for (const s of ['chiperia', 'chipitas', 'panaderia', 'cocina'] as const) {
      for (const p of ['produccion.cargar', 'stock.mover', 'maquinas.lectura', 'limpieza.cargar'] as const) expect(puede(q(s), p)).toBe(true)
      for (const p of ['reportes.ver', 'ventas.registrar', 'caja.operar', 'usuarios.gestionar', 'stock.ajustar', 'compras.pagar'] as const) {
        expect(puede(q(s), p)).toBe(false)
      }
      expect(puede(q(s), 'lotes.ver')).toBe(s === 'chiperia')
    }
  })

  it('el supervisor ve y controla, pero no carga producción, no mueve stock y no carga lecturas', () => {
    for (const p of ['produccion.ver', 'stock.ver', 'stock.merma', 'maquinas.ver', 'maquinas.incidencia', 'limpieza.ver', 'limpieza.controlar', 'lotes.ver', 'trazabilidad.ver', 'reportes.ver'] as const) {
      expect(puede(q('supervisor'), p)).toBe(true)
    }
    for (const p of ['produccion.cargar', 'stock.mover', 'stock.ajustar', 'maquinas.lectura', 'limpieza.cargar', 'catalogos.editar', 'usuarios.gestionar', 'datos.gestionar', 'ie.completo', 'reportes.correo'] as const) {
      expect(puede(q('supervisor'), p)).toBe(false)
    }
  })

  it('Productos: lo ven y editan el administrador y el supervisor (el precio, solo el administrador); los sectores y las cajas no', () => {
    expect(puede(q('admin'), 'productos.editar')).toBe(true)
    expect(puede(q('supervisor'), 'productos.editar')).toBe(true)
    for (const r of ['chiperia', 'chipitas', 'panaderia', 'cocina', 'cajero', 'caja_comedor'] as const) expect(puede(q(r), 'productos.editar')).toBe(false)
  })

  it('el administrador ve y corrige la producción y entra a los sectores, pero no la registra (Mati, 2026-11-30)', () => {
    expect(puede(q('admin'), 'produccion.cargar')).toBe(false)
    for (const p of ['produccion.ver', 'produccion.corregir', 'stock.mover', 'limpieza.cargar', 'trazabilidad.ver'] as const) expect(puede(q('admin'), p)).toBe(true)
    expect(entraASector(q('admin'))).toBe(true)
    for (const s of ['chiperia', 'chipitas', 'panaderia', 'cocina'] as const) expect(entraASector(q(s))).toBe(true)
    for (const r of ['supervisor', 'cajero', 'caja_comedor'] as const) expect(entraASector(q(r))).toBe(false)
  })

  it('todos los roles tienen su fila', () => {
    for (const r of PERFILES) expect(Array.isArray(permisosDe(q(r)))).toBe(true)
  })
})

describe('supervisor', () => {
  it('el administrador crea un supervisor y un cajero; entran con su rol', async () => {
    const p = await nuevaPrueba()
    const admin = await p.entrar('admin')
    for (const rol of ['supervisor', 'vendedor']) {
      const r = await p.pedir<Usuario>(admin, 'POST', '/usuarios', { nombre: `Nuevo ${rol}`, usuario: `nuevo.${rol}`, rol, puntos: ['frente'], clave: 'clave-segura' })
      expect(r.status).toBe(200)
      expect(r.body).toMatchObject({ rol, debeCambiarClave: false, puntos: rol === 'vendedor' ? ['frente'] : [] })
      const t = await p.entrar(`nuevo.${rol}`, 'clave-segura')
      expect((await p.pedir<Usuario>(t, 'GET', '/auth/yo')).body.rol).toBe(rol)
    }
  })

  it('ve producción, stock, salidas, máquinas, limpieza, lotes, trazabilidad y reportes de todos los sectores', async () => {
    const p = await nuevaPrueba()
    const cocina = await p.entrar('cocina')
    await p.pedir(cocina, 'POST', '/producciones', { turno: 'dia', items: [{ productoId: EMPANADA, cocinado: 10, guardado: 5 }] })
    const sup = await p.entrar('supervisor')
    const prod = await p.pedir(sup, 'GET', '/producciones')
    expect(prod.status).toBe(200)
    expect(prod.body).toHaveLength(1)
    for (const ruta of [
      '/stock?sector=cocina', '/depositos', '/movimientos?sector=cocina', '/lecturas', '/incidencias', '/limpiezas',
      '/limpieza/alertas', '/lotes-mp', '/lotes-chipa', '/lotes/alertas', '/reportes', '/reportes/serie', '/alertas',
    ]) {
      expect((await p.pedir(sup, 'GET', ruta)).status, ruta).toBe(200)
    }
    const stock = await p.pedir<StockFila[]>(sup, 'GET', '/stock?sector=cocina')
    expect(stock.body.find((f) => f.productoId === EMPANADA)).toMatchObject({ total: 15, porDeposito: { venta: 10, frio: 5 } })
  })

  it('no carga producción, no mueve ni ajusta stock, no carga lecturas ni limpieza y no corrige', async () => {
    const p = await nuevaPrueba()
    const cocina = await p.entrar('cocina')
    const carga = await p.pedir(cocina, 'POST', '/producciones', { turno: 'dia', items: [{ productoId: EMPANADA, cocinado: 10, guardado: 5 }] })
    const sup = await p.entrar('supervisor')
    const intentos: [string, string, unknown][] = [
      ['POST', '/producciones', { sector: 'cocina', turno: 'dia', items: [{ productoId: EMPANADA, cocinado: 1, guardado: 1 }] }],
      ['PATCH', `/producciones/${carga.body.id}`, { items: [{ productoId: EMPANADA, cocinado: 1, guardado: 1 }] }],
      ['POST', '/salidas', { sector: 'cocina', productoId: EMPANADA, cantidad: 1 }],
      ['POST', '/envios', { sector: 'cocina', sucursalId: 'suc-centro', items: [{ productoId: EMPANADA, cantidad: 1 }] }],
      ['POST', '/transferencias', { sector: 'cocina', productoId: EMPANADA, cantidad: 1, desde: 'frio', hacia: 'sucursales' }],
      ['POST', '/ventas', { items: [{ productoId: EMPANADA, cantidad: 1 }], pagos: [{ medio: 'efectivo', importe: 1 }] }],
      ['POST', '/depositos', { nombre: 'Cámara 2' }],
      ['POST', '/categorias', { nombre: 'Nueva' }],
      // Merma y vencimiento sí (Mati, 10/12: ver abajo); ajustes libres y stock inicial, no.
      ['POST', '/ajustes', { sector: 'cocina', productoId: EMPANADA, tipo: 'ajuste', sentido: -1, cantidad: 1, motivo: 'x' }],
      ['POST', '/ajustes', { sector: 'cocina', productoId: EMPANADA, tipo: 'stock_inicial', cantidad: 1, motivo: 'x' }],
      ['POST', '/lecturas', { maquinaId: 'maq-cocina-1', momento: 'inicio', estado: 'funciona', temperatura: 3 }],
      ['POST', '/limpiezas', { areaId: 'panaderia', sector: 'panaderia', marcas: [] }],
      ['POST', '/lotes-mp', { insumo: 'Queso', proveedor: 'X', fechaIngreso: '2026-11-01', cantidad: 1, vencimiento: '2026-12-01' }],
      ['GET', '/usuarios', undefined],
      ['GET', '/config', undefined],
      ['GET', '/exportar', undefined],
      ['GET', '/auditoria', undefined],
      ['POST', '/reportes/enviar', { periodo: 'diario' }],
    ]
    for (const [metodo, ruta, cuerpo] of intentos) {
      expect((await p.pedir(sup, metodo, ruta, cuerpo)).status, `${metodo} ${ruta}`).toBe(403)
    }
    const lectura = await p.pedir(sup, 'POST', '/lecturas', { maquinaId: 'maq-cocina-1', momento: 'inicio', estado: 'funciona', temperatura: 3 })
    expect(lectura.body.error.mensaje).toMatch(/falla o incidencia/)
    // Nada quedó cargado.
    expect(await p.sql("SELECT id FROM movimientos WHERE usuario_id = 'usr-supervisor'")).toEqual([])
  })

  it('registra mermas y vencimientos en cualquier depósito, pero no ajustes libres ni stock inicial (Mati, 10/12)', async () => {
    const p = await nuevaPrueba()
    const cocina = await p.entrar('cocina')
    await p.pedir(cocina, 'POST', '/producciones', { turno: 'dia', items: [{ productoId: EMPANADA, cocinado: 10, guardado: 5 }] })
    const sup = await p.entrar('supervisor')
    const merma = await p.pedir(sup, 'POST', '/ajustes', { sector: 'cocina', productoId: EMPANADA, tipo: 'merma', cantidad: 2, motivo: 'Se cayó la bandeja', depositoId: 'venta' })
    expect(merma.status, JSON.stringify(merma.body)).toBe(200)
    expect(merma.body).toMatchObject({ tipo: 'merma', cantidad: -2, depositoId: 'venta', usuarioId: 'usr-supervisor' })
    const vence = await p.pedir(sup, 'POST', '/ajustes', { sector: 'cocina', productoId: EMPANADA, tipo: 'vencimiento', cantidad: 1, motivo: 'Vencida', depositoId: 'frio' })
    expect(vence.status, JSON.stringify(vence.body)).toBe(200)
    const stock = await p.pedir<StockFila[]>(sup, 'GET', '/stock?sector=cocina')
    expect(stock.body.find((f) => f.productoId === EMPANADA)).toMatchObject({ total: 12, porDeposito: { venta: 8, frio: 4 } })
    // No resta más de lo que hay (la misma regla que para el administrador).
    expect((await p.pedir(sup, 'POST', '/ajustes', { sector: 'cocina', productoId: EMPANADA, tipo: 'merma', cantidad: 50, motivo: 'x', depositoId: 'venta' })).status).toBe(409)
    // Ajustes libres y stock inicial siguen siendo del administrador.
    for (const pedido of [
      { tipo: 'ajuste', sentido: 1, cantidad: 3, motivo: 'Conteo' },
      { tipo: 'stock_inicial', cantidad: 3, motivo: 'Inicial' },
    ]) {
      const r = await p.pedir(sup, 'POST', '/ajustes', { sector: 'cocina', productoId: EMPANADA, depositoId: 'venta', ...pedido })
      expect(r.status, pedido.tipo).toBe(403)
      expect(r.body.error.mensaje).toBe('Los ajustes y el stock inicial los hace el administrador. Vos podés registrar mermas y vencimientos.')
    }
    expect((await p.pedir(await p.entrar('admin'), 'POST', '/ajustes', { sector: 'cocina', productoId: EMPANADA, tipo: 'ajuste', sentido: 1, cantidad: 3, motivo: 'Conteo', depositoId: 'venta' })).status).toBe(200)
    // Los sectores y las cajas, ni la merma.
    for (const rol of ['cocina', 'cajero', 'comedor']) {
      const r = await p.pedir(await p.entrar(rol), 'POST', '/ajustes', { sector: 'cocina', productoId: EMPANADA, tipo: 'merma', cantidad: 1, motivo: 'x', depositoId: 'venta' })
      expect(r.status, rol).toBe(403)
    }
    expect((await p.sql<{ tipo: string }>("SELECT tipo FROM movimientos WHERE usuario_id = 'usr-supervisor' ORDER BY fecha, rowid")).map((x) => x.tipo)).toEqual(['merma', 'vencimiento'])
  })

  it('da el visto bueno de la limpieza', async () => {
    const p = await nuevaPrueba()
    const id = await limpiezaDePanaderia(p, await p.entrar('panaderia'))
    const sup = await p.entrar('supervisor')
    const r = await p.pedir(sup, 'POST', `/limpiezas/${id}/control`)
    expect(r.status).toBe(200)
    expect(r.body).toMatchObject({ controladoPor: 'usr-supervisor', controladoPorNombre: 'Supervisión' })
    // Un sector sigue sin poder hacerlo.
    const otro = await limpiezaDePanaderia(p, await p.entrar('panaderia'))
    expect((await p.pedir(await p.entrar('panaderia'), 'POST', `/limpiezas/${otro}/control`)).status).toBe(403)
  })
})

describe('incidencias de máquinas', () => {
  it('el supervisor reporta una falla: queda abierta, avisa al sector y se marca como resuelta', async () => {
    const p = await nuevaPrueba()
    const sup = await p.entrar('supervisor')
    const r = await p.pedir<Incidencia>(sup, 'POST', '/incidencias', { maquinaId: 'maq-cocina-1', tipo: 'falla', descripcion: 'No enfría bien' })
    expect(r.status).toBe(200)
    expect(r.body).toMatchObject({
      maquinaId: 'maq-cocina-1', sector: 'cocina', tipo: 'falla', descripcion: 'No enfría bien',
      usuarioId: 'usr-supervisor', usuarioNombre: 'Supervisión', resueltaEn: null,
    })
    // No es una lectura: no carga estado ni temperatura.
    expect(await p.sql('SELECT id FROM lecturas')).toEqual([])

    // El sector la ve y le aparece como aviso; otro sector no.
    const cocina = await p.entrar('cocina')
    expect((await p.pedir<Incidencia[]>(cocina, 'GET', '/incidencias')).body).toHaveLength(1)
    const avisos = await p.pedir<Alerta[]>(cocina, 'GET', '/alertas')
    expect(avisos.body).toContainEqual(expect.objectContaining({ tipo: 'incidencia_maquina', sector: 'cocina', enlace: '/maquinas?maquina=maq-cocina-1' }))
    const chipitas = await p.entrar('chipitas')
    expect((await p.pedir<Incidencia[]>(chipitas, 'GET', '/incidencias')).body).toEqual([])
    expect((await p.pedir(chipitas, 'GET', '/incidencias?sector=cocina')).status).toBe(403)

    // Un sector reporta solo fallas de las máquinas de SU sector (revisión 2026-11-30: tests/revision-control.test.ts) y
    // no las resuelve.
    expect((await p.pedir(chipitas, 'POST', '/incidencias', { maquinaId: 'maq-cocina-1', tipo: 'falla', descripcion: 'x' })).status).toBe(403)
    expect((await p.pedir(cocina, 'POST', `/incidencias/${r.body.id}/resolver`, {})).status).toBe(403)

    const resuelta = await p.pedir<Incidencia>(sup, 'POST', `/incidencias/${r.body.id}/resolver`, { resolucion: 'Vino el técnico' })
    expect(resuelta.status).toBe(200)
    expect(resuelta.body).toMatchObject({ resueltaPor: 'usr-supervisor', resolucion: 'Vino el técnico' })
    expect(resuelta.body.resueltaEn).toEqual(expect.any(String))
    expect((await p.pedir(sup, 'POST', `/incidencias/${r.body.id}/resolver`, {})).status).toBe(409)
    expect((await p.pedir<Alerta[]>(cocina, 'GET', '/alertas')).body.filter((a) => a.tipo === 'incidencia_maquina')).toEqual([])
    expect((await p.pedir<Incidencia[]>(sup, 'GET', '/incidencias?abiertas=1')).body).toEqual([])
    // Queda en la auditoría.
    expect(await p.sql("SELECT accion FROM auditoria WHERE tabla = 'incidencias' ORDER BY fecha")).toEqual([{ accion: 'crear' }, { accion: 'resolver' }])
  })

  it('valida los datos y el administrador también puede reportar', async () => {
    const p = await nuevaPrueba()
    const admin = await p.entrar('admin')
    expect((await p.pedir(admin, 'POST', '/incidencias', { maquinaId: 'maq-cocina-1', tipo: 'otra', descripcion: 'x' })).status).toBe(400)
    expect((await p.pedir(admin, 'POST', '/incidencias', { maquinaId: 'maq-cocina-1', tipo: 'falla', descripcion: '  ' })).status).toBe(400)
    expect((await p.pedir(admin, 'POST', '/incidencias', { maquinaId: 'no-existe', tipo: 'falla', descripcion: 'x' })).status).toBe(404)
    expect((await p.pedir(admin, 'POST', '/incidencias', { maquinaId: 'maq-cocina-1', tipo: 'incidencia', descripcion: 'Burlete roto' })).status).toBe(200)
  })
})

describe('cajero', () => {
  it('entra a la caja y nada más: no ve producción, máquinas, limpieza, lotes, reportes ni Depósitos', async () => {
    const p = await nuevaPrueba()
    const caja = await p.entrar('cajero')
    expect((await p.pedir<Usuario>(caja, 'GET', '/auth/yo')).body).toMatchObject({ rol: 'vendedor', puntos: ['frente'] })
    for (const ruta of [
      '/producciones', '/lecturas', '/incidencias', '/limpiezas', '/lotes-mp',
      '/trazabilidad/lote/CH-1', '/reportes', '/usuarios',
    ]) {
      expect((await p.pedir(caja, 'GET', ruta)).status, ruta).toBe(403)
    }
    expect((await p.pedir(caja, 'POST', '/salidas', { sector: 'cocina', productoId: EMPANADA, cantidad: 1 })).status).toBe(403)
    // Depósitos no (acordado con Mati): lo que queda de cada producto lo ve al vender («Quedan N»), que se lo da la caja.
    for (const ruta of ['/stock', '/stock/vendido']) expect((await p.pedir(caja, 'GET', ruta)).status, ruta).toBe(403)
    expect((await p.pedir(caja, 'GET', '/ventas/productos')).status).toBe(200)
    expect((await p.pedir(caja, 'POST', '/transferencias', { productoId: EMPANADA, cantidad: 1, desde: 'frio', hacia: 'venta' })).status).toBe(403)
    // Sin avisos que no le corresponden; el catálogo sí (lo va a necesitar para vender).
    expect((await p.pedir(caja, 'GET', '/alertas')).body).toEqual([])
    expect((await p.pedir<Producto[]>(caja, 'GET', '/productos')).body.length).toBeGreaterThan(0)
  })
})

describe('productos para el supervisor', () => {
  it('el supervisor ve todos los productos (también los desactivados), crea uno y lo edita; un sector no puede', async () => {
    const p = await nuevaPrueba()
    const admin = await p.entrar('admin')
    const sup = await p.entrar('supervisor')
    const todosAdmin = await p.pedir<Producto[]>(admin, 'GET', '/productos?todos=1')
    const todosSup = await p.pedir<Producto[]>(sup, 'GET', '/productos?todos=1')
    expect(todosSup.status).toBe(200)
    expect(todosSup.body.length).toBe(todosAdmin.body.length)
    const nuevo = await p.pedir<Producto>(sup, 'POST', '/productos', { sector: 'cocina', nombre: 'Queso Paraguay nuevo', unidad: 'kg', tipo: 'materia_prima' })
    expect(nuevo.status).toBe(200)
    const editado = await p.pedir<Producto>(sup, 'PATCH', `/productos/${nuevo.body.id}`, { nombre: 'Queso Paraguay', subcategoria: 'Quesos' })
    expect(editado.status).toBe(200)
    expect(editado.body).toMatchObject({ nombre: 'Queso Paraguay', subcategoria: 'Quesos' })
    // El precio de venta y el IVA los pone solo el administrador (mandar el mismo valor no molesta).
    expect((await p.pedir(sup, 'PATCH', `/productos/${nuevo.body.id}`, { precioVenta: 45000 })).status).toBe(403)
    expect((await p.pedir(sup, 'PATCH', `/productos/${nuevo.body.id}`, { iva: 5 })).status).toBe(403)
    expect((await p.pedir(sup, 'PATCH', `/productos/${nuevo.body.id}`, { precioVenta: null, iva: 10, unidad: 'kg' })).status).toBe(200)
    expect((await p.pedir(sup, 'POST', '/productos', { sector: 'cocina', nombre: 'Con precio', tipo: 'reventa', precioVenta: 5000 })).status).toBe(403)
    expect((await p.pedir(admin, 'PATCH', `/productos/${nuevo.body.id}`, { precioVenta: 45000 })).status).toBe(200)
    // Las categorías siguen siendo solo del administrador.
    expect((await p.pedir(sup, 'POST', '/categorias', { nombre: 'Nueva' })).status).toBe(403)
    const cocina = await p.entrar('cocina')
    expect((await p.pedir(cocina, 'POST', '/productos', { sector: 'cocina', nombre: 'Otro', unidad: 'kg' })).status).toBe(403)
    expect((await p.pedir(cocina, 'PATCH', `/productos/${nuevo.body.id}`, { precioVenta: 1 })).status).toBe(403)
  })
})

describe('stock sin campos por producto (depósitos)', () => {
  it('los productos ya no tienen stock mínimo, stock obligatorio ni «la venta descuenta stock»', async () => {
    const p = await nuevaPrueba()
    const columnas = (await p.sql("SELECT name FROM pragma_table_info('productos')")).map((c) => c.name)
    for (const c of ['stock_minimo', 'stock_obligatorio', 'venta_descuenta_stock']) expect(columnas).not.toContain(c)
    const admin = await p.entrar('admin')
    const nuevo = await p.pedir<Producto>(admin, 'POST', '/productos', { sector: 'cocina', nombre: 'Azúcar', unidad: 'kg', stockObligatorio: false, stockMinimo: 3 })
    expect(nuevo.status).toBe(200)
    expect(Object.keys(nuevo.body)).not.toContain('stockObligatorio')
    expect(Object.keys(nuevo.body)).not.toContain('stockMinimo')
  })

  it('ninguna salida de un sector deja un depósito en negativo', async () => {
    const p = await nuevaPrueba()
    const cocina = await p.entrar('cocina')
    expect((await p.pedir(cocina, 'POST', '/salidas', { productoId: COCIDO, cantidad: 1 })).status).toBe(409)
    expect((await p.pedir(cocina, 'POST', '/envios', { sucursalId: 'suc-centro', items: [{ productoId: COCIDO, cantidad: 1 }] })).status).toBe(409)
    // Transferir es de un frío a otro: a la venta se pasa con «Sacar para la venta».
    expect((await p.pedir(cocina, 'POST', '/transferencias', { productoId: COCIDO, cantidad: 1, desde: 'frio', hacia: 'comedor' })).status).toBe(400)
    expect(await p.sql('SELECT id FROM movimientos')).toEqual([])
  })
})
