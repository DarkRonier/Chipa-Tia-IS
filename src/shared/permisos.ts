// Qué puede hacer cada rol. La API (src/server/sesion.ts → `requiere`) y las pantallas (menú, rutas y botones)
// usan esta misma tabla, así un permiso se cambia en un solo lugar.
//
// Roles (Mati, 2026-12-18: cinco roles, enfocados en lo que hace cada uno; antes eran nueve):
// - Dev: todo lo del administrador y, además, lo que antes habilitaba el modo super-administrador (crear y borrar
//   depósitos fríos y sucursales, agregar, desactivar y reactivar máquinas, crear mesas). Solo para Mati.
// - Administrador: todo menos registrar ventas (Mati, 2026-11-21: solo vende el vendedor) y registrar producción.
//   Abre y cierra la caja, anula ventas e imprime facturas.
// - Supervisor: «admin liviano». Ve producción, stock, máquinas, limpieza, lotes, trazabilidad y reportes de
//   producción de todos los sectores. Reporta fallas o incidencias de máquinas (no carga estado ni temperatura) y
//   da el visto bueno de la limpieza. No carga producción ni mueve stock, pero registra mermas y vencimientos en
//   cualquier depósito (`stock.merma`, Mati 10/12). Gestiona proveedores, registra compras de
//   cualquier categoría y consulta saldos y pagos sin poder registrarlos ni anularlos. Ve, crea y edita productos.
// - Vendedor (antes Cajero y Caja Comedor): abre y cierra la caja (sin ver cuánto dinero debería haber: arquear es de
//   administración, `caja.arquear`; Mati, 20/12), registra ventas e imprime facturas, en las
//   cajas que tiene permitidas (frente, comedor o las dos). Caja y nada más: nunca entra a las pantallas de
//   administración ni al historial de salidas. Anula SU última venta durante 5 minutos (en el frente, solo mientras
//   sea la última de la caja; `ventas.anular_propia`) y ve el
//   stock del depósito de su caja en solo lectura (`stock.ver_caja`). Con el comedor, además maneja las mesas y el
//   pesaje del buffet por kilo (`mesas.operar`). Es el único que vende.
// - Productor (antes un rol por sector): carga y ve lo de los sectores que tiene permitidos (uno o varios), siempre por
//   las pantallas de sector (/sector/…). Con varios, elige en el menú en cuál trabaja; cada pedido va con ese sector.
//   Lotes si algún sector los maneja, sin trazabilidad. Carga compras de las categorías habilitadas para su sector; no marca
//   pagos. Sin reportes ni ventas.
//
// Decidido en la revisión del 30/11 (los «a definir» del mapa de funciones):
// - Fallas de máquinas: los sectores también reportan fallas e incidencias de las máquinas de SU sector (son quienes
//   las usan): `maquinas.reportar`. Marcarlas como resueltas sigue siendo del supervisor y del administrador
//   (`maquinas.incidencia`).
// - Pérdida o merma: el administrador y el supervisor (`stock.merma`; Mati, 10/12: el supervisor también la reporta).
//   El vencimiento es una pérdida del mismo tipo y va con el mismo permiso. Desde la venta solo se vende o se da de
//   baja como merma. Los ajustes libres (suman o restan después de contar) y el stock inicial siguen siendo solo del
//   administrador (`stock.ajustar`).
// - Corregir producción: el administrador corrige cualquier carga (`produccion.corregir`). Cada sector corrige solo lo
//   que cargó él mismo, el mismo día y dentro de los 30 minutos de cargarlo (`produccion.corregir_propia`, ver
//   `puedeCorregirPropia`); la corrección queda en el historial con quién y cuándo.
// - Reportes del supervisor: ve el reporte de producción y control (cantidades, nunca montos de plata ni costos) y los
//   simples de compras y pagos. El reporte detallado (cajas, ingresos y egresos, sueldos) es solo del administrador.
// - Pantallas de administración (/admin/registros, /admin/controles, /admin/historial): solo administrador y
//   supervisor (`veAdministracion`). El botón «Controlar» de la limpieza, solo con `limpieza.controlar`.
import { diaPY, sumarDias } from './hora'
import { tipoDePunto, type PuntoCaja, type Rol, type SectorId } from './tipos'

export type Permiso =
  // Producción
  | 'produccion.ver'
  | 'produccion.cargar'
  | 'produccion.corregir'
  /** Corregir una carga propia: el mismo día y dentro del plazo (ver `puedeCorregirPropia`). Los sectores. */
  | 'produccion.corregir_propia'
  // Stock por depósito
  | 'stock.ver'
  /** Ver, en solo lectura, el stock del depósito de su caja (Venta frente o Venta comedor). Las cajas (Mati, 10/12). */
  | 'stock.ver_caja'
  /** Sacar para la venta, envíos a sucursales y transferencias entre depósitos. */
  | 'stock.mover'
  /** Mermas y vencimientos (pérdidas): administrador y supervisor. */
  | 'stock.merma'
  /** Ajustes libres (suman o restan) y stock inicial: solo el administrador. */
  | 'stock.ajustar'
  /** Historial de salidas (los movimientos del stock). Administrador, supervisor y sectores; nunca las cajas. */
  | 'historial.ver'
  // Máquinas
  | 'maquinas.ver'
  /** Lecturas: estado, temperatura, mantenimiento y foto. */
  | 'maquinas.lectura'
  /** Reportar fallas o incidencias de una máquina (los sectores, solo de las máquinas de su sector). */
  | 'maquinas.reportar'
  /** Marcar fallas o incidencias como resueltas. Supervisor y administrador. */
  | 'maquinas.incidencia'
  // Limpieza
  | 'limpieza.ver'
  | 'limpieza.cargar'
  /** Visto bueno («Controlado por») de una planilla de limpieza. */
  | 'limpieza.controlar'
  // Lotes y trazabilidad
  | 'lotes.ver'
  | 'lotes.bloquear'
  | 'trazabilidad.ver'
  // Reportes
  /** Reportes de producción y control, con Excel. */
  | 'reportes.ver'
  /** Configurar y probar el resumen por correo. */
  | 'reportes.correo'
  // Administración
  | 'clientes.gestionar'
  | 'clientes.mayorista'
  | 'catalogos.editar'
  /** Ver la lista de productos y crear o editar productos (precio, categoría, tipo…). */
  | 'productos.editar'
  | 'usuarios.gestionar'
  | 'datos.gestionar'
  // Compras y proveedores (M10)
  /** Cargar compras. Los sectores, cualquier producto de las categorías habilitadas para ellos (Catálogos). */
  | 'compras.registrar'
  /** Anular una compra sin pagos y revertir su ingreso a stock. */
  | 'compras.anular'
  /** Registrar o anular pagos a proveedores desde Administración. */
  | 'compras.pagar'
  /** Alta y edición de proveedores. */
  | 'proveedores.gestionar'
  /** Reportes simples de compras y pagos a proveedores. */
  | 'reportes.compras'
  // Caja, ventas y facturas (M11–M13)
  /** Abrir y cerrar la caja. */
  | 'caja.operar'
  /** Ver el efectivo esperado y hacer arqueos. El vendedor solo declara su recuento al cerrar. */
  | 'caja.arquear'
  /** Validar cierres o devolverlos a pendientes. Exclusivo de Administración. */
  | 'caja.revisar'
  /** Registrar ventas (con la caja abierta). Solo el cajero y la caja del comedor. */
  | 'ventas.registrar'
  /** Anular cualquier venta de la caja abierta. Solo el administrador. */
  | 'ventas.anular'
  /** Anular SU última venta, con la caja abierta y dentro de MINUTOS_ANULAR_PROPIA (ver `anulablePropiaHasta`). Las cajas. */
  | 'ventas.anular_propia'
  /** Mesas del comedor: pesar platos, cargarlos a la mesa y cobrar la mesa. Solo la caja del comedor. */
  | 'mesas.operar'
  /** Imprimir la factura preimpresa de una venta. */
  | 'facturas.generar'
  /** Formato, numeración y calibración de la factura preimpresa. */
  | 'facturas.configurar'
  /** En ingresos y egresos, solo los egresos por pagos a proveedores. */
  | 'ie.egresos_proveedores'
  /** Ingresos y egresos completos, gastos fijos y sueldos. */
  | 'ie.completo'
  /** Reportes detallados: cajas, ingresos y egresos, sueldos. */
  | 'reportes.detallados'

export const PERMISOS: readonly Permiso[] = [
  'produccion.ver', 'produccion.cargar', 'produccion.corregir', 'produccion.corregir_propia',
  'stock.ver', 'stock.ver_caja', 'stock.mover', 'stock.merma', 'stock.ajustar', 'historial.ver',
  'maquinas.ver', 'maquinas.lectura', 'maquinas.reportar', 'maquinas.incidencia',
  'limpieza.ver', 'limpieza.cargar', 'limpieza.controlar',
  'lotes.ver', 'lotes.bloquear', 'trazabilidad.ver',
  'reportes.ver', 'reportes.correo',
  'clientes.gestionar', 'clientes.mayorista', 'catalogos.editar', 'productos.editar', 'usuarios.gestionar', 'datos.gestionar',
  'compras.registrar', 'compras.anular', 'compras.pagar', 'proveedores.gestionar', 'reportes.compras',
  'caja.operar', 'caja.arquear', 'caja.revisar', 'ventas.registrar', 'ventas.anular', 'ventas.anular_propia', 'mesas.operar', 'facturas.generar', 'facturas.configurar',
  'ie.egresos_proveedores', 'ie.completo', 'reportes.detallados',
]

/** Lo que hace cualquier sector en lo suyo. */
const DE_SECTOR: Permiso[] = [
  'produccion.ver', 'produccion.cargar', 'produccion.corregir_propia',
  'stock.ver', 'stock.mover', 'historial.ver',
  'maquinas.ver', 'maquinas.lectura', 'maquinas.reportar',
  'limpieza.ver', 'limpieza.cargar',
  'compras.registrar',
]

/**
 * Lo que hacen el cajero y la caja del comedor, cada uno en su caja (acordado con Mati: caja y nada más). Sin
 * `ventas.anular` (cualquier venta la anula el administrador) ni `stock.ver` (no ven Depósitos completo). Mati (10/12):
 * anulan su última venta durante 5 minutos (`ventas.anular_propia`) y ven el stock de su depósito (`stock.ver_caja`).
 * Mati (20/12): sin `caja.arquear`; no saben cuánto dinero debería haber en la caja.
 */
const DE_CAJA: Permiso[] = ['caja.operar', 'ventas.registrar', 'ventas.anular_propia', 'facturas.generar', 'stock.ver_caja']

/** Lo que hace el administrador: todo menos vender, cobrar mesas y registrar producción. */
const DE_ADMIN: Permiso[] = PERMISOS.filter((p) => p !== 'ventas.registrar' && p !== 'mesas.operar' && p !== 'produccion.cargar' && p !== 'produccion.corregir_propia')

const TABLA: Record<Exclude<Rol, 'vendedor' | 'productor'>, readonly Permiso[]> = {
  // Dev puede consultar el historial pero no certificar cierres por Administración.
  dev: DE_ADMIN.filter((p) => p !== 'caja.revisar'),
  // Todo menos vender (las ventas las registra solo el vendedor) y registrar producción (cada productor carga la suya;
  // Mati, 2026-11-30). El administrador sigue viendo y corrigiendo la producción de todos.
  // Tampoco cobra mesas (`mesas.operar`): mira el tablero del comedor, pero no vende.
  admin: DE_ADMIN,
  supervisor: [
    'clientes.gestionar',
    'produccion.ver',
    // Mati, 10/12: el supervisor también registra mermas y vencimientos (no ajustes libres ni stock inicial).
    'stock.ver', 'stock.merma', 'historial.ver',
    'maquinas.ver', 'maquinas.reportar', 'maquinas.incidencia',
    'limpieza.ver', 'limpieza.controlar',
    'lotes.ver', 'trazabilidad.ver',
    'reportes.ver',
    'compras.registrar', 'compras.anular', 'proveedores.gestionar', 'reportes.compras', 'ie.egresos_proveedores',
    // Mati, 2026-11-30: el supervisor también entra a Productos; como registra compras de cualquier categoría,
    // puede dar de alta la materia prima y corregir los datos básicos. Activación, «Sin stock»,
    // precios, IVA y categorías son de administración (catalogos.editar).
    'productos.editar',
  ],
}

/** Quién pide: el rol y su alcance (vendedor: cajas; productor: sectores). */
export interface Quien {
  rol: Rol
  sectores?: readonly SectorId[]
  puntos?: readonly PuntoCaja[]
}

/** Sectores que hacen lotes de lo que producen (Mati, 2026-12-18): Chipería CH, Chipitas CS, Panadería PN. */
export const SECTORES_CON_LOTES: readonly SectorId[] = ['chiperia', 'chipitas', 'panaderia']

export function permisosDe(q: Quien): readonly Permiso[] {
  if (q.rol === 'vendedor') return q.puntos?.some((p) => tipoDePunto(p) === 'comedor') ? [...DE_CAJA, 'mesas.operar'] : DE_CAJA
  if (q.rol === 'productor') {
    return q.sectores?.some((s) => SECTORES_CON_LOTES.includes(s)) ? [...DE_SECTOR, 'lotes.ver'] : DE_SECTOR
  }
  return TABLA[q.rol] ?? []
}

export function puede(q: Quien, permiso: Permiso): boolean {
  return permisosDe(q).includes(permiso)
}

/** Dev: lo que antes era el modo super-administrador (Mati, 2026-12-18). */
export const esDev = (q: Quien) => q.rol === 'dev'

/** Roles con alcance global: ven todo y no tienen sectores ni cajas propias. */
export const esGlobal = (rol: Rol) => rol === 'dev' || rol === 'admin' || rol === 'supervisor'

/**
 * Entra al inicio de un sector (/sector) para trabajar en él: el productor en los suyos y el administrador en cualquiera
 * (sacar para la venta, envíos, limpieza). Registrar producción es aparte: `produccion.cargar`, solo el productor.
 */
export const entraASector = (q: Quien) => puede(q, 'stock.mover')

/** Roles que miran todos los sectores y eligen cuál ver arriba. */
export const veTodosLosSectores = (q: Quien) => esGlobal(q.rol)

/**
 * Pantallas de administración (/admin/…): solo dev, administrador y supervisor (revisión 2026-11-30, I6). El productor
 * ve lo suyo por las pantallas de sector; el vendedor, solo la caja.
 */
export const veAdministracion = veTodosLosSectores

/** Hoy y los seis días calendario anteriores en Paraguay. No modifica el saldo del stock. */
export function semanaEnvios(hoy = diaPY()) {
  return { desde: sumarDias(hoy, -6), hasta: hoy }
}

/** Solo limita a quienes mueven stock sin alcance global. No concede permisos de lectura ni de factura. */
export function limiteEnvios(q: Quien, hoy = diaPY()) {
  return puede(q, 'stock.mover') && !veTodosLosSectores(q) ? semanaEnvios(hoy) : null
}

/** Minutos que tiene un sector para corregir una carga propia de producción (además, tiene que ser del mismo día). */
export const MINUTOS_CORRECCION_PROPIA = 30

/**
 * Si quien tiene `produccion.corregir_propia` puede corregir esta carga: la cargó él, es de hoy (hora de Paraguay) y
 * no pasaron más de MINUTOS_CORRECCION_PROPIA minutos. El administrador corrige siempre (`produccion.corregir`).
 */
export function puedeCorregirPropia(carga: { usuarioId: string; fecha: string; dia: string }, usuarioId: string, ahora = new Date()): boolean {
  if (carga.usuarioId !== usuarioId || carga.dia !== diaPY(ahora)) return false
  const pasaron = ahora.getTime() - Date.parse(carga.fecha)
  return pasaron >= -60_000 && pasaron <= MINUTOS_CORRECCION_PROPIA * 60_000
}

/** Plazo para anular la última venta propia, tanto en Frente como en Comedor. */
export const MINUTOS_ANULAR_PROPIA = 5

/**
 * Hasta cuándo (ISO) quien tiene `ventas.anular_propia` puede anular esta venta, o null si ya no puede: es la ÚLTIMA
 * venta que registró él en esa caja (`ultimaId`, contando también las anuladas: anulada la última, la anterior no pasa a
 * ser anulable), no está anulada y no pasaron más de MINUTOS_ANULAR_PROPIA minutos. Que la caja siga abierta lo controla
 * quien llama. El administrador anula cualquiera (`ventas.anular`).
 */
export function anulablePropiaHasta(
  venta: { id: string; fecha: string; anulada: boolean }, ultimaId: string | null, ahora = new Date(),
): string | null {
  if (venta.anulada || venta.id !== ultimaId) return null
  const hasta = Date.parse(venta.fecha) + MINUTOS_ANULAR_PROPIA * 60_000
  return ahora.getTime() <= hasta ? new Date(hasta).toISOString() : null
}

export const NOMBRE_ROL: Record<Rol, string> = {
  dev: 'Dev',
  admin: 'Administrador',
  supervisor: 'Supervisor',
  vendedor: 'Vendedor',
  productor: 'Productor',
}

/** Pantalla de inicio de cada rol. */
export function inicioDe(rol: Rol): string {
  if (esGlobal(rol)) return '/admin'
  if (rol === 'vendedor') return '/caja'
  return '/sector'
}
