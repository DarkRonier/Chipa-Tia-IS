// Registro de cambios (Datos): cada cambio en una frase completa, sin nombres internos ni JSON (revisión 2026-11-30, M4).
// «Caja cerró la caja del frente: ventas Gs. 24.000, contó Gs. 23.000, faltaron Gs. 1.000.» Solo se muestran los
// datos que tienen un nombre en castellano (CAMPO); los identificadores y las listas internas quedan afuera.
import { gs } from '../shared/dinero'
import { diaLegible, fechaHoraPY } from '../shared/hora'
import { NOMBRE_ROL } from '../shared/permisos'
import {
  NOMBRE_MEDIO_PAGO, NOMBRE_TIPO_DEPOSITO, NOMBRE_TIPO_MAQUINA, NOMBRE_TIPO_MOVIMIENTO, NOMBRE_TIPO_INCIDENCIA,
  NOMBRE_TIPO_PRODUCTO, SECTOR_IDS, type Auditoria, type SectorId,
} from '../shared/tipos'

export const ACCION: Record<string, string> = {
  crear: 'Creó',
  editar: 'Editó',
  desactivar: 'Desactivó',
  activar: 'Reactivó',
  corregir: 'Corrigió',
  ajustar: 'Registró un ajuste en',
  bloquear: 'Bloqueó',
  desbloquear: 'Desbloqueó',
  controlar: 'Dio el visto bueno a',
  resolver: 'Marcó como resuelta',
  restablecer_clave: 'Restableció la contraseña de',
  anular: 'Anuló',
  borrar: 'Borró',
  cerrar: 'Cerró',
  quitar: 'Quitó',
}

export const QUE: Record<string, string> = {
  producciones: 'un registro de producción',
  movimientos: 'el stock',
  lotes_mp: 'un lote de materia prima',
  limpiezas: 'una limpieza',
  incidencias: 'una falla o incidencia de máquina',
  usuarios: 'un usuario',
  productos: 'un producto',
  maquinas: 'una máquina',
  areas_limpieza: 'un área de limpieza',
  tareas_limpieza: 'una tarea de limpieza',
  sucursales: 'una sucursal',
  sectores: 'un sector',
  configuracion: 'la configuración',
  copias: 'una copia de seguridad',
  proveedores: 'un proveedor',
  categorias: 'una categoría',
  depositos: 'un depósito',
  compras: 'una compra',
  pagos_proveedor: 'un pago a un proveedor',
  ventas: 'una venta',
  cajas: 'la caja',
  gastos_fijos: 'un gasto fijo',
  mesas: 'una mesa',
  mesa_items: 'un producto de una mesa',
  mesa_pagos: 'un pago de una mesa',
}

/** Nombre de cada dato que se muestra. Lo que no está acá (ids, listas internas) no se muestra. */
const CAMPO: Record<string, string> = {
  correoReportes: 'Correo de reportes', urlPublica: 'Dirección pública', nombre: 'Nombre', usuario: 'Usuario', rol: 'Rol',
  activo: 'Activo', activa: 'Activa', debeCambiarClave: 'Tiene que cambiar la contraseña', unidad: 'Unidad', numero: 'N°', tipo: 'Tipo',
  tempMin: 'Temperatura mínima', tempMax: 'Temperatura máxima', codigo: 'Código', sectores: 'Sectores', pideNumero: 'Pide N° de equipo',
  bloqueado: 'Bloqueado', lote: 'Lote', producto: 'Producto', stock: 'Stock', cantidad: 'Cantidad', motivo: 'Motivo',
  sector: 'Sector', controladoEn: 'Controlada el', corregidoEn: 'Corregido el', bytes: 'Tamaño',
  origen: 'Origen', dia: 'Día', creadoEn: 'Creado el', stockMinimo: 'Stock mínimo', stockObligatorio: 'Stock obligatorio',
  descripcion: 'Descripción', resolucion: 'Qué se hizo', resueltaEn: 'Resuelta el', deposito: 'Depósito',
  precioVenta: 'Precio frente', precioComedor: 'Precio comedor', iva: 'IVA', subcategoria: 'Subcategoría', sinStock: 'Solo registra ventas (sin stock)',
  ruc: 'RUC', telefono: 'Teléfono', direccion: 'Dirección', notas: 'Notas', contacto: 'Contacto', correo: 'Correo',
  importe: 'Importe', monto: 'Importe', total: 'Total', medio: 'Medio de pago', comprobante: 'Comprobante',
  vencimiento: 'Vence', diaVence: 'Vence el día', anuladaEn: 'Anulada el', categorias: 'Categorías',
}

/** Datos que son plata (se muestran como «Gs. 24.000»). */
const PLATA = new Set(['precioVenta', 'precioComedor', 'importe', 'monto', 'total', 'subtotal', 'descuento', 'esperado', 'contado', 'diferencia'])

type Obj = Record<string, unknown>
const esObjeto = (v: unknown): v is Obj => !!v && typeof v === 'object' && !Array.isArray(v)

export function leerJson(v: string | null): unknown {
  if (v === null) return undefined
  try {
    return JSON.parse(v)
  } catch {
    return v
  }
}

const esSector = (v: unknown): v is SectorId => typeof v === 'string' && (SECTOR_IDS as string[]).includes(v)

/** Roles de antes de los cinco roles (2026-12-18), para el registro de cambios viejo. */
const ROLES_VIEJOS: Record<string, string> = { cajero: 'Cajero', caja_comedor: 'Caja Comedor' }

/** Un valor en palabras: plata, fechas en hora de Paraguay, sí/no, nombres de sector, rol y tipo. null = no se muestra. */
function valor(tabla: string, k: string, v: unknown, sector: (s: SectorId) => string): string | null {
  if (v === undefined || v === null || v === '') return 'vacío'
  if (typeof v === 'boolean') return v ? 'sí' : 'no'
  if (PLATA.has(k) && typeof v === 'number') return gs(v)
  if (k === 'bytes' && typeof v === 'number') return `${Math.max(1, Math.round(v / 1024)).toLocaleString('es-PY')} KB`
  if (k === 'iva' && typeof v === 'number') return v === 0 ? 'exenta' : `${v} %`
  if (k === 'sector' && esSector(v)) return sector(v)
  if (k === 'rol' && typeof v === 'string') return esSector(v) ? sector(v) : (ROLES_VIEJOS[v] ?? (NOMBRE_ROL as Record<string, string>)[v]) ?? null
  if (k === 'medio' && typeof v === 'string') return (NOMBRE_MEDIO_PAGO as Record<string, string>)[v] ?? null
  if (k === 'tipo' && typeof v === 'string') {
    const nombres: Record<string, Record<string, string>> = {
      productos: NOMBRE_TIPO_PRODUCTO, maquinas: NOMBRE_TIPO_MAQUINA, depositos: NOMBRE_TIPO_DEPOSITO, incidencias: NOMBRE_TIPO_INCIDENCIA,
      movimientos: NOMBRE_TIPO_MOVIMIENTO,
    }
    return nombres[tabla]?.[v] ?? null
  }
  if (k === 'sectores' && Array.isArray(v) && v.every(esSector)) return v.length ? v.map(sector).join(', ') : 'ninguno'
  if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(v)) return fechaHoraPY(v)
  if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)) return diaLegible(v)
  if (typeof v === 'number') return v.toLocaleString('es-PY')
  if (typeof v === 'string') return v.length > 140 ? `${v.slice(0, 140)}…` : v
  // Listas y objetos internos: no se muestran crudos.
  return null
}

/** Producción corregida: qué cambió en cada producto, en palabras. */
function cambiosDeItems(antes: unknown, despues: unknown): string[] {
  type Item = { productoId?: string; productoNombre?: string; cocinado?: number; guardado?: number }
  if (!Array.isArray(antes) || !Array.isArray(despues)) return []
  const a = antes as Item[]
  const d = despues as Item[]
  const ids = [...new Set([...a, ...d].map((i) => i.productoId))]
  return ids.flatMap((id) => {
    const x = a.find((i) => i.productoId === id)
    const y = d.find((i) => i.productoId === id)
    const nombre = y?.productoNombre ?? x?.productoNombre ?? 'un producto'
    const partes = (['cocinado', 'guardado'] as const)
      .filter((c) => (x?.[c] ?? 0) !== (y?.[c] ?? 0))
      .map((c) => `${c} de ${(x?.[c] ?? 0).toLocaleString('es-PY')} a ${(y?.[c] ?? 0).toLocaleString('es-PY')}`)
    return partes.length ? [`${nombre}: ${partes.join(' y ')}.`] : []
  })
}

/** Nombre del registro tocado, si lo trae: «Empanada frita», «Queso · Proveedor · lote 12». */
function nombreDe(antes: unknown, despues: unknown): string | null {
  for (const v of [despues, antes]) {
    if (!esObjeto(v)) continue
    for (const k of ['nombre', 'producto', 'lote', 'usuario']) if (typeof v[k] === 'string' && v[k]) return v[k] as string
  }
  return null
}

export interface CambioLegible {
  /** La frase principal: «Caja cerró la caja del frente». Sin el quién (va aparte, con la hora). */
  titulo: string
  /** Detalle en frases cortas. */
  detalle: string[]
}

const num = (v: unknown) => (typeof v === 'number' ? v : 0)

/** Casos con frase propia: el cierre de caja y las anulaciones de plata. */
function especial(a: Auditoria, antes: unknown, despues: unknown, sector: (s: SectorId) => string): CambioLegible | null {
  const x = esObjeto(antes) ? antes : {}
  const y = esObjeto(despues) ? despues : {}
  if (a.tabla === 'cajas' && (a.accion === 'revisar' || a.accion === 'pendiente')) {
    const accion = a.accion === 'revisar' ? y.confirmada === true ? 'Confirmó la recepción' : 'Revisó' : 'Devolvió a pendientes'
    const entrega = a.accion === 'revisar' ? y.entregado : x.entregado
    const detalle = []
    if (typeof x.declarado === 'number') detalle.push(`Declarado al cierre: ${gs(x.declarado)}`)
    if (typeof entrega === 'number') detalle.push(`Efectivo entregado: ${gs(entrega)}`)
    return { titulo: `${accion} el cierre de ${x.puntoNombre} del ${x.dia}`, detalle }
  }
  if (a.tabla === 'cajas' && a.accion === 'cerrar') {
    // Cajas viejas guardaban solo el id («frente», «comedor»); las nuevas, también el nombre del punto («Comedor 2»).
    const punto = typeof x.puntoNombre === 'string' ? `caja ${x.puntoNombre}`
      : x.punto === 'frente' ? 'caja del frente' : x.punto === 'comedor' ? 'caja del comedor' : null
    const diferencia = num(y.diferencia)
    const ventas = `Ventas: ${gs(num(x.totalVentas))}${typeof x.cantidadVentas === 'number' ? ` (${x.cantidadVentas === 1 ? '1 venta' : `${x.cantidadVentas} ventas`})` : ''}.`
    // Algunos cierres históricos solo registraban la hora.
    const detalle = typeof y.contado !== 'number' ? [ventas, `Efectivo que tenía que haber: ${gs(num(y.esperado))}. Cerró sin contar el efectivo.`] : [
      ventas,
      `Efectivo que tenía que haber: ${gs(num(y.esperado))}. Contó ${gs(num(y.contado))}.`,
      diferencia === 0 ? 'No faltó ni sobró nada.' : diferencia < 0 ? `Faltaron ${gs(-diferencia)}.` : `Sobraron ${gs(diferencia)}.`,
    ]
    if (typeof y.nota === 'string' && y.nota) detalle.push(`Nota: ${y.nota}`)
    return { titulo: punto ? `Cerró la ${punto}` : 'Cerró la caja', detalle }
  }
  if (a.tabla === 'ventas' && a.accion === 'anular') {
    return {
      titulo: `Anuló la venta N° ${num(x.numero)} por ${gs(num(x.total))}`,
      detalle: typeof y.motivo === 'string' && y.motivo ? [`Motivo: ${y.motivo}`] : [],
    }
  }
  if (a.tabla === 'compras' && a.accion === 'anular') {
    const prov = typeof x.proveedorNombre === 'string' && x.proveedorNombre ? ` de ${x.proveedorNombre}` : ''
    return {
      titulo: `Anuló una compra${prov} por ${gs(num(x.total))}`,
      detalle: typeof y.motivo === 'string' && y.motivo ? [`Motivo: ${y.motivo}`] : [],
    }
  }
  if (a.tabla === 'pagos_proveedor' && a.accion === 'anular') {
    const prov = typeof x.proveedorNombre === 'string' && x.proveedorNombre ? ` a ${x.proveedorNombre}` : ''
    return {
      titulo: `Anuló un pago${prov} de ${gs(num(x.importe))}`,
      detalle: typeof y.motivoAnulacion === 'string' && y.motivoAnulacion ? [`Motivo: ${y.motivoAnulacion}`] : [],
    }
  }
  if (a.tabla === 'producciones' && a.accion === 'corregir') {
    const s = esSector(x.sector) ? ` de ${sector(x.sector)}` : ''
    return { titulo: `Corrigió un registro de producción${s}`, detalle: cambiosDeItems(x.items, y.items) }
  }
  return null
}

/** El cambio en palabras: título y detalle, sin ids, nombres internos ni JSON. */
export function describirCambio(a: Auditoria, sector: (s: SectorId) => string): CambioLegible {
  const antes = leerJson(a.antes)
  const despues = leerJson(a.despues)
  const propio = especial(a, antes, despues, sector)
  if (propio) return propio

  const nombre = nombreDe(antes, despues)
  const titulo = `${ACCION[a.accion] ?? 'Cambió'} ${QUE[a.tabla] ?? 'un dato'}${nombre ? ` «${nombre}»` : ''}`
  // Un producto que no es elaborado (venta directa, materia prima) no es de un sector: no se muestra el sector.
  const sinSector = a.tabla === 'productos' && [antes, despues].some((v) => esObjeto(v) && typeof v.tipo === 'string' && v.tipo !== 'elaborado')
  const mostrar = (k: string) => k in CAMPO && !(sinSector && k === 'sector') && k !== 'nombre'
  const linea = (k: string, v: unknown) => {
    const t = valor(a.tabla, k, v, sector)
    return t === null ? null : `${CAMPO[k]}: ${t}.`
  }
  let detalle: (string | null)[] = []
  if (esObjeto(antes) && esObjeto(despues)) {
    detalle = [...new Set([...Object.keys(antes), ...Object.keys(despues)])]
      .filter((k) => (mostrar(k) || k === 'nombre') && JSON.stringify(antes[k]) !== JSON.stringify(despues[k]))
      .map((k) => {
        const de = valor(a.tabla, k, antes[k], sector)
        const a2 = valor(a.tabla, k, despues[k], sector)
        if (de === null || a2 === null) return null
        return antes[k] === undefined ? `${CAMPO[k] ?? 'Nombre'}: ${a2}.` : `${CAMPO[k] ?? 'Nombre'}: de ${de} a ${a2}.`
      })
  } else if (esObjeto(despues) || esObjeto(antes)) {
    const o = (esObjeto(despues) ? despues : antes) as Obj
    detalle = Object.entries(o).filter(([k, v]) => mostrar(k) && v !== '' && v !== null && v !== undefined).slice(0, 6).map(([k, v]) => linea(k, v))
  }
  return { titulo, detalle: detalle.filter((d): d is string => d !== null) }
}
