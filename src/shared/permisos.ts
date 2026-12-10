// Qué puede hacer cada rol. La API (src/server/sesion.ts → `requiere`) y las pantallas (menú, rutas y botones)
// usan esta misma tabla, así un permiso se cambia en un solo lugar.
//
// Roles (Mati, 2026-11-14):
// - Administrador: todo menos registrar ventas (Mati, 2026-11-21: solo el cajero vende). Abre y cierra la caja,
//   anula ventas e imprime facturas.
// - Supervisor: «admin liviano». Ve producción, stock, máquinas, limpieza, lotes, trazabilidad y reportes de
//   producción de todos los sectores. Reporta fallas o incidencias de máquinas (no carga estado ni temperatura) y
//   da el visto bueno de la limpieza. No carga producción ni mueve stock, pero registra mermas y vencimientos en
//   cualquier depósito (`stock.merma`, Mati 10/12). Gestiona proveedores, registra compras de
//   cualquier categoría, marca pagos y ve los reportes simples de compras y pagos. Ve, crea y edita productos.
// - Cajero: abre, arquea y cierra la caja del frente, registra ventas e imprime facturas. Caja y nada más:
//   nunca entra a las pantallas de administración ni al historial de salidas (revisión 2026-11-30, I6). No anula ventas
//   (eso es del administrador) ni ve Depósitos: en Vender ve «Quedan N» de su depósito porque se lo da la caja.
// - Caja Comedor (Mati, 2026-11-21): lo mismo que el cajero, pero en la caja del comedor; lo que vende sale de Venta
//   comedor. Además maneja las mesas y el pesaje del buffet por kilo (`mesas.operar`). Cajero y Caja Comedor son los
//   únicos que venden.
// - Sectores (Chipería, Chipitas, Panadería, Cocina/Buffet): cargan y ven lo de su sector, siempre por las pantallas
//   de sector (/sector/…), nunca por las de /admin. Lotes y trazabilidad son solo de Chipería. Cargan compras de
//   cualquier producto de las categorías que el administrador les habilitó; no marcan pagos. Sin reportes ni ventas.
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
//   que cargó él mismo, el mismo día y dentro de las 2 horas de cargarlo (`produccion.corregir_propia`, ver
//   `puedeCorregirPropia`); la corrección queda en el historial con quién y cuándo.
// - Reportes del supervisor: ve el reporte de producción y control (cantidades, nunca montos de plata ni costos) y los
//   simples de compras y pagos. El reporte detallado (cajas, ingresos y egresos, sueldos) es solo del administrador.
// - Pantallas de administración (/admin/registros, /admin/controles, /admin/historial): solo administrador y
//   supervisor (`veAdministracion`). El botón «Controlar» de la limpieza, solo con `limpieza.controlar`.
import { diaPY } from './hora'
import type { Rol, SectorId } from './tipos'
import { SECTOR_IDS } from './tipos'

export type Permiso =
  // Producción
  | 'produccion.ver'
  | 'produccion.cargar'
  | 'produccion.corregir'
  /** Corregir una carga propia: el mismo día y dentro del plazo (ver `puedeCorregirPropia`). Los sectores. */
  | 'produccion.corregir_propia'
  // Stock por depósito
  | 'stock.ver'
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
  // Lotes de Chipería
  | 'lotes.ver'
  | 'lotes.cargar'
  | 'lotes.bloquear'
  | 'trazabilidad.ver'
  // Reportes
  /** Reportes de producción y control, con Excel. */
  | 'reportes.ver'
  /** Configurar y probar el resumen por correo. */
  | 'reportes.correo'
  // Administración
  | 'catalogos.editar'
  /** Ver la lista de productos y crear o editar productos (precio, categoría, tipo…). */
  | 'productos.editar'
  | 'usuarios.gestionar'
  | 'datos.gestionar'
  // Compras y proveedores (M10)
  /** Cargar compras. Los sectores, cualquier producto de las categorías habilitadas para ellos (Catálogos). */
  | 'compras.registrar'
  /** Marcar compras como pagadas (pagos parciales o totales), anular compras y pagos, ver saldos. */
  | 'compras.pagar'
  /** Alta y edición de proveedores. */
  | 'proveedores.gestionar'
  /** Reportes simples de compras y pagos a proveedores. */
  | 'reportes.compras'
  // Caja, ventas y facturas (M11–M13)
  /** Abrir la caja, cargar ingresos y retiros, arquear y cerrar. */
  | 'caja.operar'
  /** Registrar ventas (con la caja abierta). Solo el cajero y la caja del comedor. */
  | 'ventas.registrar'
  /** Anular una venta de la caja abierta. Solo el administrador. */
  | 'ventas.anular'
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
  'stock.ver', 'stock.mover', 'stock.merma', 'stock.ajustar', 'historial.ver',
  'maquinas.ver', 'maquinas.lectura', 'maquinas.reportar', 'maquinas.incidencia',
  'limpieza.ver', 'limpieza.cargar', 'limpieza.controlar',
  'lotes.ver', 'lotes.cargar', 'lotes.bloquear', 'trazabilidad.ver',
  'reportes.ver', 'reportes.correo',
  'catalogos.editar', 'productos.editar', 'usuarios.gestionar', 'datos.gestionar',
  'compras.registrar', 'compras.pagar', 'proveedores.gestionar', 'reportes.compras',
  'caja.operar', 'ventas.registrar', 'ventas.anular', 'mesas.operar', 'facturas.generar', 'facturas.configurar',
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
 * `ventas.anular` (una venta mal hecha la anula el administrador) ni `stock.ver` (no ven Depósitos; lo que queda de cada
 * producto se lo muestra la caja al vender).
 */
const DE_CAJA: Permiso[] = ['caja.operar', 'ventas.registrar', 'facturas.generar']

const TABLA: Record<Rol, readonly Permiso[]> = {
  // Todo menos vender (las ventas las registra solo el cajero) y registrar producción (cada sector carga la suya;
  // Mati, 2026-11-30). El administrador sigue viendo y corrigiendo la producción de todos.
  // Tampoco cobra mesas (`mesas.operar`): mira el tablero del comedor, pero no vende.
  admin: PERMISOS.filter((p) => p !== 'ventas.registrar' && p !== 'mesas.operar' && p !== 'produccion.cargar' && p !== 'produccion.corregir_propia'),
  supervisor: [
    'produccion.ver',
    // Mati, 10/12: el supervisor también registra mermas y vencimientos (no ajustes libres ni stock inicial).
    'stock.ver', 'stock.merma', 'historial.ver',
    'maquinas.ver', 'maquinas.reportar', 'maquinas.incidencia',
    'limpieza.ver', 'limpieza.controlar',
    'lotes.ver', 'trazabilidad.ver',
    'reportes.ver',
    'compras.registrar', 'compras.pagar', 'proveedores.gestionar', 'reportes.compras', 'ie.egresos_proveedores',
    // Mati, 2026-11-30: el supervisor también entra a Productos; como registra compras de cualquier categoría,
    // puede dar de alta la materia prima nueva y corregir productos. El precio de venta y el IVA, y las categorías, siguen
    // siendo solo del administrador (catalogos.editar).
    'productos.editar',
  ],
  cajero: DE_CAJA,
  caja_comedor: [...DE_CAJA, 'mesas.operar'],
  chiperia: [...DE_SECTOR, 'lotes.ver', 'lotes.cargar', 'trazabilidad.ver'],
  chipitas: DE_SECTOR,
  panaderia: DE_SECTOR,
  cocina: DE_SECTOR,
}

export function puede(rol: Rol, permiso: Permiso): boolean {
  return TABLA[rol]?.includes(permiso) ?? false
}

export function permisosDe(rol: Rol): readonly Permiso[] {
  return TABLA[rol] ?? []
}

/** Sector propio de un rol de sector; null para administrador, supervisor y las cajas (no están atados a un sector). */
export function sectorDeRol(rol: Rol): SectorId | null {
  return (SECTOR_IDS as string[]).includes(rol) ? (rol as SectorId) : null
}

/**
 * Entra al inicio de un sector (/sector) para trabajar en él: los sectores en el suyo y el administrador en cualquiera
 * (sacar para la venta, envíos, limpieza). Registrar producción es aparte: `produccion.cargar`, solo los sectores.
 */
export const entraASector = (rol: Rol) => puede(rol, 'stock.mover')

/** Roles que miran todos los sectores y eligen cuál ver arriba. */
export const veTodosLosSectores = (rol: Rol) => rol === 'admin' || rol === 'supervisor'

/**
 * Pantallas de administración (/admin/…): solo administrador y supervisor (revisión 2026-11-30, I6). Los sectores ven
 * lo suyo por las pantallas de sector; las cajas, solo la caja.
 */
export const veAdministracion = veTodosLosSectores

/** Minutos que tiene un sector para corregir una carga propia de producción (además, tiene que ser del mismo día). */
export const MINUTOS_CORRECCION_PROPIA = 120

/**
 * Si quien tiene `produccion.corregir_propia` puede corregir esta carga: la cargó él, es de hoy (hora de Paraguay) y
 * no pasaron más de MINUTOS_CORRECCION_PROPIA minutos. El administrador corrige siempre (`produccion.corregir`).
 */
export function puedeCorregirPropia(carga: { usuarioId: string; fecha: string; dia: string }, usuarioId: string, ahora = new Date()): boolean {
  if (carga.usuarioId !== usuarioId || carga.dia !== diaPY(ahora)) return false
  const pasaron = ahora.getTime() - Date.parse(carga.fecha)
  return pasaron >= -60_000 && pasaron <= MINUTOS_CORRECCION_PROPIA * 60_000
}

export const NOMBRE_ROL_GENERAL: Record<Exclude<Rol, SectorId>, string> = {
  admin: 'Administrador',
  supervisor: 'Supervisor',
  cajero: 'Cajero',
  caja_comedor: 'Caja Comedor',
}

/** Pantalla de inicio de cada rol. */
export function inicioDe(rol: Rol): string {
  if (rol === 'admin' || rol === 'supervisor') return '/admin'
  if (rol === 'cajero' || rol === 'caja_comedor') return '/caja'
  return '/sector'
}

/** Minutos que dura el modo super-administrador después de activarlo. */
export const MINUTOS_SUPER = 30
