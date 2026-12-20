// Revisión crítica del 30/11 (agente «control»): reportes (I1, I2, I3, C2), permisos por URL y API (I6), modo
// super-administrador (I8), los cuatro «a definir» del mapa de funciones, avisos del sector (M3), registro de cambios en
// palabras (M4), historial del sector (M9), textos (M10), temperatura una sola vez en el Resumen (M11) y la máquina de
// un depósito frío (M13).
import { PERFILES, q } from './quien'
import { describe, expect, it } from 'vitest'
import { describirCambio } from '../src/cliente/registroCambios'
import { maquinasConAvisoDeTemperatura, type Alerta } from '../src/shared/alertas'
import { diaPY, sumarDias } from '../src/shared/hora'
import { MINUTOS_CORRECCION_PROPIA, puede, puedeCorregirPropia, veAdministracion } from '../src/shared/permisos'
import {
  nombreSalida, type Auditoria, type Incidencia, type LoteMP, type Movimiento, type Produccion, type Producto, type Reporte,
  type ResumenCorreo, type StockFila, type Venta,
} from '../src/shared/tipos'
import { nuevaPrueba, type Prueba } from './ayuda'

const EMPANADA = 'prod-cocina-10'
const CHIPA = 'prod-chiperia-01'

const hoy = () => diaPY()
const reporteDeHoy = async (p: Prueba, token: string) =>
  (await p.pedir<Reporte>(token, 'GET', `/reportes?desde=${hoy()}&hasta=${hoy()}`)).body

/** Queso Paraguay (materia prima de Chipería, en kg) con 10,5 kg comprados por Chipería y 2,5 kg usados en una amasada. */
async function quesoUsado(p: Prueba, admin: string) {
  const queso = (await p.pedir<Producto>(admin, 'POST', '/productos', { sector: 'chiperia', nombre: 'Queso Paraguay', unidad: 'kg', tipo: 'materia_prima' })).body
  const chiperia = await p.entrar('chiperia')
  const compra = await p.pedir(chiperia, 'POST', '/compras', {
    items: [{ productoId: queso.id, cantidad: 10.5, precioUnitario: 30000, lote: 'Q-1', vencimiento: sumarDias(hoy(), 20) }],
  })
  expect(compra.status).toBe(200)
  const lote = (await p.pedir<LoteMP[]>(admin, 'GET', '/lotes-mp')).body.find((l) => l.productoId === queso.id)!
  const prod = await p.pedir<Produccion>(chiperia, 'POST', '/producciones', {
    turno: 'dia', lotesMP: [{ id: lote.id, cantidad: 2.5 }], items: [{ productoId: CHIPA, cocinado: 100, guardado: 0 }],
  })
  expect(prod.status).toBe(200)
  return { queso, chiperia }
}

describe('reportes (I1, I2, I3, C2)', () => {
  it('I1: una venta anulada no cuenta como vendida', async () => {
    const p = await nuevaPrueba()
    let admin = await p.entrar('admin')
    await p.pedir(admin, 'PATCH', `/productos/${EMPANADA}`, { precioVenta: 5000 })
    const ajuste = await p.pedir(admin, 'POST', '/ajustes', { sector: 'cocina', tipo: 'stock_inicial', productoId: EMPANADA, cantidad: 20, motivo: 'Inicial', depositoId: 'venta' })
    expect(ajuste.status).toBe(200)
    const cajero = await p.entrar('cajero')
    expect((await p.pedir(cajero, 'POST', '/caja/abrir', { fondoInicial: 0 })).status).toBe(200)
    const vender = (cantidad: number) => p.pedir<Venta>(cajero, 'POST', '/ventas', { items: [{ productoId: EMPANADA, cantidad }], medio: 'efectivo' })
    expect((await vender(3)).status).toBe(200)
    const anulada = await vender(2)
    expect(anulada.status).toBe(200)
    expect((await p.pedir(admin, 'POST', `/ventas/${anulada.body.id}/anular`, { motivo: 'Se equivocó de producto' })).status).toBe(200)

    const r = await reporteDeHoy(p, admin)
    expect(r.salidas.filter((s) => s.tipo === 'venta')).toEqual([{ sector: 'cocina', tipo: 'venta', cantidad: 3, unidad: 'unidades', materiaPrima: false }])
  })

  it('I2 y C2: la materia prima va aparte, con su unidad, y da el mismo número en Depósitos, Reportes y Lotes', async () => {
    const p = await nuevaPrueba()
    let admin = await p.entrar('admin')
    const { queso } = await quesoUsado(p, admin)
    const r = await reporteDeHoy(p, admin)

    const fila = r.stock.find((s) => s.productoId === queso.id)!
    expect(fila).toMatchObject({ materiaPrima: true, unidad: 'kg', total: 8 })
    // Nunca se suma con los productos: lo que no es materia prima está en unidades.
    expect(r.stock.filter((s) => !s.materiaPrima).every((s) => s.unidad === 'unidades')).toBe(true)
    // La salida de materia prima por producción se llama «Materia prima usada (kg)», no «Producción».
    const usada = r.salidas.find((s) => s.materiaPrima)!
    expect(usada).toEqual({ sector: 'chiperia', tipo: 'produccion', cantidad: 2.5, unidad: 'kg', materiaPrima: true })
    expect(nombreSalida(usada)).toBe('Materia prima usada (kg)')
    expect(nombreSalida({ tipo: 'merma', unidad: 'kg', materiaPrima: true })).toBe('Merma de materia prima (kg)')
    expect(nombreSalida({ tipo: 'venta', unidad: 'unidades', materiaPrima: false })).toBe('Venta')

    // C2 (PR #57) sigue bien: un solo número.
    const deposito = (await p.pedir<StockFila[]>(admin, 'GET', '/stock?todos=1')).body.find((f) => f.productoId === queso.id)!.porDeposito.materia_prima
    const lotes = (await p.pedir<LoteMP[]>(admin, 'GET', '/lotes-mp')).body.filter((l) => l.productoId === queso.id).reduce((s, l) => s + l.saldo, 0)
    expect([deposito, fila.porDeposito.materia_prima, fila.total, Math.round(lotes * 1000) / 1000]).toEqual([8, 8, 8, 8])
  })

  it('I3: «Máquinas con fallas» trae las fallas e incidencias sin resolver, también en el correo', async () => {
    const p = await nuevaPrueba()
    let admin = await p.entrar('admin')
    const sup = await p.entrar('supervisor')
    const falla = await p.pedir<Incidencia>(sup, 'POST', '/incidencias', { maquinaId: 'maq-cocina-1', tipo: 'falla', descripcion: 'Hace ruido el motor' })
    expect(falla.status).toBe(200)
    // Una de hace una semana, sin resolver, y otra vieja ya resuelta.
    const hace = sumarDias(hoy(), -7)
    await p.sql(`INSERT INTO incidencias (id, maquina_id, usuario_id, fecha, dia, tipo, descripcion) VALUES ('inc-vieja', 'maq-cocina-1', 'usr-supervisor', ?, ?, 'incidencia', 'Burlete roto')`, `${hace}T12:00:00.000Z`, hace)
    await p.sql(`INSERT INTO incidencias (id, maquina_id, usuario_id, fecha, dia, tipo, descripcion, resuelta_en, resuelta_por) VALUES ('inc-resuelta', 'maq-cocina-1', 'usr-supervisor', ?, ?, 'falla', 'Ya está', ?, 'usr-admin')`, `${hace}T12:00:00.000Z`, hace, `${hace}T15:00:00.000Z`)

    const r = await reporteDeHoy(p, admin)
    expect(r.incidencias.map((i) => i.descripcion).sort()).toEqual(['Burlete roto', 'Hace ruido el motor'])
    expect(r.maquinasConFallas).toEqual([])

    const correo = await p.pedir<ResumenCorreo>(admin, 'POST', '/reportes/enviar', { periodo: 'hoy' })
    expect(correo.status).toBe(200)
    expect(correo.body.html).toContain('Máquinas con fallas')
    expect(correo.body.html).toContain('Hace ruido el motor')
    expect(correo.body.html).toContain('Sin resolver')
  })
})

describe('permisos por URL y en la API (I6)', () => {
  it('las pantallas de /admin son solo de administrador y supervisor; el historial nunca de las cajas', () => {
    for (const rol of PERFILES) expect(veAdministracion(q(rol)), rol).toBe(rol === 'admin' || rol === 'dev' || rol === 'supervisor')
    for (const rol of PERFILES) {
      expect(puede(q(rol), 'historial.ver'), rol).toBe(rol !== 'cajero' && rol !== 'caja_comedor')
      expect(puede(q(rol), 'limpieza.controlar'), rol).toBe(rol === 'admin' || rol === 'dev' || rol === 'supervisor')
    }
  })

  it('la API: las cajas no leen movimientos y un sector no ve los de otro aunque pida todos', async () => {
    const p = await nuevaPrueba()
    let admin = await p.entrar('admin')
    await p.pedir(admin, 'POST', '/ajustes', { sector: 'cocina', tipo: 'stock_inicial', productoId: EMPANADA, cantidad: 5, motivo: 'Inicial' })
    expect((await p.pedir(await p.entrar('cajero'), 'GET', '/movimientos')).status).toBe(403)
    const chiperia = await p.entrar('chiperia')
    const todos = await p.pedir<Movimiento[]>(chiperia, 'GET', '/movimientos?todos=1')
    expect(todos.status).toBe(200)
    expect(todos.body.filter((m) => m.sector === 'cocina')).toEqual([])
    expect((await p.pedir(chiperia, 'GET', '/movimientos?sector=cocina')).status).toBe(403)
    // Controlar una limpieza sigue siendo del supervisor y del administrador.
    expect((await p.pedir(chiperia, 'POST', '/limpiezas/cualquiera/control')).status).toBe(403)
  })
})

describe('modo super-administrador (I8)', () => {
  it('el error no explica cómo activarlo; sigue con la contraseña del administrador', async () => {
    const p = await nuevaPrueba()
    let admin = await p.entrar('admin')
    const r = await p.pedir(admin, 'POST', '/depositos', { nombre: 'Cámara 9' })
    expect(r.status).toBe(403)
    expect(r.body.error.mensaje).toBe('Esto lo hace solo el usuario Dev.')
    admin = await p.entrar('dev')
    expect((await p.pedir(admin, 'POST', '/depositos', { nombre: 'Cámara 9' })).status).toBe(200)
  })
})

describe('los «a definir» del mapa de funciones', () => {
  it('a) un sector reporta fallas de las máquinas de su sector (no de otro) y no las resuelve', async () => {
    const p = await nuevaPrueba()
    const cocina = await p.entrar('cocina')
    const r = await p.pedir<Incidencia>(cocina, 'POST', '/incidencias', { maquinaId: 'maq-cocina-1', tipo: 'falla', descripcion: 'No enfría' })
    expect(r.status).toBe(200)
    expect(r.body).toMatchObject({ sector: 'cocina', usuarioId: 'usr-cocina', resueltaEn: null })
    const otro = await p.pedir(await p.entrar('panaderia'), 'POST', '/incidencias', { maquinaId: 'maq-cocina-1', tipo: 'falla', descripcion: 'x' })
    expect(otro.status).toBe(403)
    expect(otro.body.error.mensaje).toBe('Solo podés reportar fallas de las máquinas de tu sector.')
    expect((await p.pedir(cocina, 'POST', `/incidencias/${r.body.id}/resolver`, {})).status).toBe(403)
    // Las cajas, nada.
    expect((await p.pedir(await p.entrar('cajero'), 'POST', '/incidencias', { maquinaId: 'maq-cocina-1', tipo: 'falla', descripcion: 'x' })).status).toBe(403)
  })

  it('b) la merma la registran el administrador y el supervisor (Mati, 10/12); los ajustes libres, solo el administrador', async () => {
    for (const rol of PERFILES) expect(puede(q(rol), 'stock.ajustar'), rol).toBe(rol === 'admin' || rol === 'dev')
    for (const rol of PERFILES) expect(puede(q(rol), 'stock.merma'), rol).toBe(rol === 'admin' || rol === 'dev' || rol === 'supervisor')
    const p = await nuevaPrueba()
    const merma = { sector: 'cocina', productoId: EMPANADA, tipo: 'merma', cantidad: 1, motivo: 'Se cayó' }
    expect((await p.pedir(await p.entrar('cocina'), 'POST', '/ajustes', merma)).status).toBe(403)
  })

  it('c) un sector corrige su carga hasta 30 minutos el mismo día; el administrador siempre', async () => {
    const p = await nuevaPrueba()
    const cocina = await p.entrar('cocina')
    const carga = await p.pedir<Produccion>(cocina, 'POST', '/producciones', { turno: 'dia', items: [{ productoId: EMPANADA, cocinado: 10, guardado: 5 }] })
    expect(carga.status).toBe(200)
    const ruta = `/producciones/${carga.body.id}`
    const r = await p.pedir<Produccion>(cocina, 'PATCH', ruta, { items: [{ productoId: EMPANADA, cocinado: 9, guardado: 5 }] })
    expect(r.status).toBe(200)
    expect(r.body).toMatchObject({ corregidoPor: 'usr-cocina' })
    expect(await p.sql("SELECT accion, usuario_id FROM auditoria WHERE tabla = 'producciones'")).toEqual([{ accion: 'corregir', usuario_id: 'usr-cocina' }])

    // Pasado el plazo, ya no; el administrador sí.
    await p.sql('UPDATE producciones SET fecha = ? WHERE id = ?', new Date(Date.now() - (MINUTOS_CORRECCION_PROPIA + 5) * 60_000).toISOString(), carga.body.id)
    const tarde = await p.pedir(cocina, 'PATCH', ruta, { items: [{ productoId: EMPANADA, cocinado: 8, guardado: 5 }] })
    expect(tarde.status).toBe(403)
    expect(tarde.body.error.mensaje).toMatch(/Pasó el plazo.*30 minutos/)
    expect((await p.pedir(await p.entrar('admin'), 'PATCH', ruta, { items: [{ productoId: EMPANADA, cocinado: 8, guardado: 5 }] })).status).toBe(200)
  })

  it('c) la regla del plazo', () => {
    const ahora = new Date('2026-12-10T15:00:00.000Z') // 12:00 en Paraguay
    const carga = { usuarioId: 'u1', fecha: '2026-12-10T14:30:00.000Z', dia: '2026-12-10' }
    expect(puedeCorregirPropia(carga, 'u1', ahora)).toBe(true)
    expect(puedeCorregirPropia(carga, 'u1', new Date(ahora.getTime() + 1))).toBe(false)
    const anoche = { ...carga, fecha: '2026-12-11T02:55:00.000Z' }
    expect(puedeCorregirPropia(anoche, 'u1', new Date('2026-12-11T03:00:00Z'))).toBe(false)
    expect(puedeCorregirPropia(carga, 'u2', ahora)).toBe(false)
    expect(puedeCorregirPropia({ ...carga, fecha: '2026-12-10T12:30:00.000Z' }, 'u1', ahora)).toBe(false)
    expect(puedeCorregirPropia({ ...carga, dia: '2026-12-09' }, 'u1', ahora)).toBe(false)
    expect(puede(q('admin'), 'produccion.corregir')).toBe(true)
    expect(puede(q('cocina'), 'produccion.corregir')).toBe(false)
    expect(puede(q('supervisor'), 'produccion.corregir_propia')).toBe(false)
  })

  it('d) el supervisor ve el reporte de producción sin montos y no el detallado', async () => {
    const p = await nuevaPrueba()
    const sup = await p.entrar('supervisor')
    const r = await p.pedir(sup, 'GET', `/reportes?desde=${hoy()}&hasta=${hoy()}`)
    expect(r.status).toBe(200)
    expect(JSON.stringify(r.body)).not.toMatch(/"(precio\w*|importe|costo\w*|totalVentas|monto)"/i)
    expect((await p.pedir(sup, 'GET', '/reportes/detallado')).status).toBe(403)
    expect((await p.pedir(sup, 'GET', '/cajas')).status).toBe(403)
  })
})

describe('menores', () => {
  it('M3: en la vista de un sector, el administrador ve solo los avisos de ese sector', async () => {
    const p = await nuevaPrueba()
    let admin = await p.entrar('admin')
    await p.pedir(admin, 'POST', '/gastos-fijos', { nombre: 'Alquiler del local', categoria: 'Alquiler', importe: 1_000_000, diaDelMes: 1 })
    await p.pedir(await p.entrar('supervisor'), 'POST', '/incidencias', { maquinaId: 'maq-cocina-1', tipo: 'falla', descripcion: 'x' })
    const general = (await p.pedir<Alerta[]>(admin, 'GET', '/alertas')).body.map((a) => a.tipo)
    expect(general).toContain('gasto_fijo_pendiente')
    const cocina = (await p.pedir<Alerta[]>(admin, 'GET', '/alertas?sector=cocina')).body
    expect(cocina.map((a) => a.tipo)).toEqual(['incidencia_maquina'])
    expect((await p.pedir<Alerta[]>(admin, 'GET', '/alertas?sector=chiperia')).body.every((a) => a.sector === 'chiperia')).toBe(true)
  })

  it('M4: el registro de cambios en frases completas, sin nombres internos ni JSON', () => {
    const base: Auditoria = { id: 'a', tabla: 'cajas', registroId: 'c', accion: 'cerrar', usuarioId: 'u', usuarioNombre: 'Caja', fecha: '2026-12-10T15:00:00Z', antes: null, despues: null }
    const sector = (s: string) => ({ chipitas: 'Chipitas', cocina: 'Cocina' } as Record<string, string>)[s] ?? s
    const cierre = describirCambio({
      ...base,
      antes: JSON.stringify({ punto: 'frente', abiertaPorNombre: 'Caja', totalVentas: 24000, cantidadVentas: 2, totales: [{ medio: 'efectivo', ventas: 24000 }] }),
      despues: JSON.stringify({ esperado: 24000, contado: 23000, diferencia: -1000, nota: '' }),
    }, sector)
    expect(cierre.titulo).toBe('Cerró la caja del frente')
    expect(cierre.detalle).toEqual(['Ventas: Gs. 24.000 (2 ventas).', 'Efectivo que tenía que haber: Gs. 24.000. Contó Gs. 23.000.', 'Faltaron Gs. 1.000.'])
    // Mati (20/12): el vendedor cierra marcando la hora, sin contar el efectivo.
    const sinContar = describirCambio({
      ...base,
      antes: JSON.stringify({ puntoNombre: 'Frente', totalVentas: 24000, cantidadVentas: 2 }),
      despues: JSON.stringify({ esperado: 24000, contado: null, diferencia: null, nota: '' }),
    }, sector)
    expect(sinContar.detalle).toEqual(['Ventas: Gs. 24.000 (2 ventas).', 'Efectivo que tenía que haber: Gs. 24.000. Cerró sin contar el efectivo.'])

    const producto = describirCambio({
      ...base, tabla: 'productos', accion: 'crear',
      despues: JSON.stringify({ id: 'x', nombre: 'Gaseosa', sector: 'chipitas', tipo: 'reventa', subcategoria: '', sinStock: false, ruc: '', categoriaId: 'cat-1', precioVenta: 8000 }),
    }, sector)
    expect(producto.titulo).toBe('Creó un producto «Gaseosa»')
    const texto = [producto.titulo, ...producto.detalle].join(' ')
    expect(texto).not.toMatch(/[{}[\]]|categoriaId|subcategoria|sinStock|Sector|chipitas/)
    expect(producto.detalle).toContain('Precio frente: Gs. 8.000.')
    expect(texto).not.toContain('reventa')

    const venta = describirCambio({ ...base, tabla: 'ventas', accion: 'anular', antes: JSON.stringify({ numero: 7, total: 10000 }), despues: JSON.stringify({ anulada: true, motivo: 'Error' }) }, sector)
    expect(venta).toEqual({ titulo: 'Anuló la venta N° 7 por Gs. 10.000', detalle: ['Motivo: Error'] })
  })

  it('M9: el historial de un sector no trae las ventas ni mermas de lo comprado que movió otro', async () => {
    const p = await nuevaPrueba()
    let admin = await p.entrar('admin')
    const [{ id: bebidas }] = await p.sql<{ id: string }>("SELECT id FROM categorias WHERE lower(nombre) = 'bebidas'")
    const agua = (await p.pedir<Producto>(admin, 'POST', '/productos', { sector: 'cocina', nombre: 'Agua 500 ml', tipo: 'reventa', categoriaId: bebidas, precioVenta: 5000 })).body
    // El administrador carga agua en Venta frente (no es de Chipería); Chipería compra agua (sí).
    expect((await p.pedir(admin, 'POST', '/ajustes', { sector: 'cocina', tipo: 'stock_inicial', productoId: agua.id, cantidad: 10, motivo: 'Inicial', depositoId: 'venta' })).status).toBe(200)
    const chiperia = await p.entrar('chiperia')
    expect((await p.pedir(chiperia, 'POST', '/compras', { items: [{ productoId: agua.id, cantidad: 6, precioUnitario: 3000 }] })).status).toBe(200)
    const lista = (await p.pedir<Movimiento[]>(chiperia, 'GET', '/movimientos')).body.filter((m) => m.productoId === agua.id)
    expect(lista.map((m) => [m.tipo, m.cantidad])).toEqual([['compra', 6]])
    // La cocina (o el administrador mirando Cocina) sí ve lo que hizo el administrador con lo que elabora; el agua no es elaborada.
    const deCocina = (await p.pedir<Movimiento[]>(admin, 'GET', '/movimientos?sector=cocina')).body.filter((m) => m.productoId === agua.id)
    expect(deCocina).toEqual([])
  })

  it('M10: al cargar un egreso sin categoría se dice cuáles hay', async () => {
    const p = await nuevaPrueba()
    let admin = await p.entrar('admin')
    const r = await p.pedir(admin, 'POST', '/ie', { tipo: 'egreso', concepto: 'Factura de la ANDE', categoria: '', importe: 100000, medio: 'efectivo' })
    expect(r.status).toBe(400)
    expect(r.body.error.mensaje).toMatch(/^Elegí una categoría: Servicios \(luz, agua, internet\), Alquiler, .*Otros gastos\.$/)
  })

  it('M11: una temperatura que ya está en los avisos no se repite', () => {
    const avisos: Alerta[] = [
      { tipo: 'temperatura_fuera_de_rango', sector: 'cocina', texto: 'x', enlace: '/maquinas?maquina=maq-cocina-1' },
      { tipo: 'incidencia_maquina', sector: 'cocina', texto: 'y', enlace: '/maquinas?maquina=maq-cocina-2' },
    ]
    expect(maquinasConAvisoDeTemperatura(avisos)).toEqual(new Set(['maq-cocina-1']))
    expect(maquinasConAvisoDeTemperatura(undefined)).toBeNull()
  })

  it('M13: a un depósito frío solo se le vincula una heladera, un freezer o una cámara', async () => {
    const p = await nuevaPrueba()
    let admin = await p.entrar('admin')
    const maquinas = (await p.pedir<{ id: string; tipo: string; nombre: string }[]>(admin, 'GET', '/maquinas')).body
    const horno = maquinas.find((m) => m.tipo === 'otra')!
    const freezer = maquinas.find((m) => m.tipo === 'congelador')!
    const mal = await p.pedir(admin, 'PATCH', '/depositos/frio', { maquinaId: horno.id })
    expect(mal.status).toBe(400)
    expect(mal.body.error.mensaje).toBe(`${horno.nombre} no guarda mercadería en frío. Elegí una heladera, un freezer o una cámara.`)
    expect((await p.pedir(admin, 'PATCH', '/depositos/frio', { maquinaId: freezer.id })).status).toBe(200)
  })
})
