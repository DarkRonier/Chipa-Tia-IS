// Tipos compartidos entre la API (src/server) y las pantallas (src/pages).
// Todo lo que viaja por /api tiene la forma que se declara acá.

export type SectorId = 'chiperia' | 'chipitas' | 'panaderia' | 'cocina'
/**
 * Cinco roles (Mati, 2026-12-18). Dev, admin y supervisor tienen alcance global. Vendedor y productor, un alcance
 * limitado: las cajas (`puntos`) o los sectores (`sectores`) que tienen permitidos, uno o varios.
 */
export type Rol = 'dev' | 'admin' | 'supervisor' | 'vendedor' | 'productor'
export const SECTOR_IDS: SectorId[] = ['chiperia', 'chipitas', 'panaderia', 'cocina']
/** En este orden se listan en Usuarios. */
export const ROLES: Rol[] = ['productor', 'vendedor', 'supervisor', 'admin', 'dev']

/**
 * Tipos de punto de venta (Mati, 2026-12-18). El precio, el depósito y el talonario van por tipo: todas las cajas del
 * comedor cobran lo mismo y descuentan de Venta comedor. El comedor además tiene mesas y pesaje.
 */
export type TipoPunto = 'frente' | 'comedor'
export const TIPOS_PUNTO: TipoPunto[] = ['frente', 'comedor']
export const NOMBRE_TIPO_PUNTO: Record<TipoPunto, string> = { frente: 'Frente', comedor: 'Comedor' }
/**
 * Un punto de venta (una caja): «frente», «comedor», «comedor-2»… Los crea el usuario Dev. El id empieza con su tipo,
 * así el tipo se sabe sin ir a la base (ver `tipoDePunto`). Cada punto tiene su caja: como mucho una abierta.
 */
export type PuntoCaja = string
export const tipoDePunto = (id: PuntoCaja): TipoPunto => (id === 'comedor' || id.startsWith('comedor-') ? 'comedor' : 'frente')
/** Orden de siempre: primero los del frente, después los del comedor; dentro de cada tipo, el de siempre y los demás por número. */
export function ordenarPuntos<T extends PuntoCaja>(ids: readonly T[]): T[] {
  const clave = (id: string) => {
    const n = Number(id.split('-')[1] ?? 1)
    return [TIPOS_PUNTO.indexOf(tipoDePunto(id)), Number.isFinite(n) ? n : 999] as const
  }
  return [...ids].sort((a, b) => clave(a)[0] - clave(b)[0] || clave(a)[1] - clave(b)[1] || a.localeCompare(b))
}

export interface PuntoVenta {
  id: PuntoCaja
  nombre: string
  tipo: TipoPunto
  activo: boolean
  orden: number
  /** Si ahora tiene la caja abierta. */
  cajaAbierta: boolean
}

export type Turno = 'dia' | 'noche'
export type TipoMovimiento =
  | 'produccion' | 'stock_inicial' | 'envio' | 'merma' | 'vencimiento' | 'ajuste'
  /** «Sacar para la venta»: pasa de un almacén (Frío) a un depósito de venta. Un par: sale de uno y entra en el otro. */
  | 'salida_venta'
  /** Pasa de un depósito a otro. Un par: sale de uno y entra en el otro. */
  | 'transferencia'
  /** Lo comprado a un proveedor suma al stock (M10). Al anular la compra se descuenta con el mismo tipo. */
  | 'compra'
  /** Lo vendido en caja descuenta de Venta frente (M11). Al anular la venta vuelve con el mismo tipo. */
  | 'venta'

/**
 * Depósitos fijos. `venta` es «Venta frente» (la caja del cajero descuenta de acá) y `comedor` «Venta comedor». `frio`
 * es el primer almacén en frío (el super-administrador crea y borra otros) y `materia_prima` el de lo comprado para
 * producir. Las sucursales no son un depósito: solo se registra lo que se les envía.
 */
export const DEPOSITO = { venta: 'venta', comedor: 'comedor', frio: 'frio', materiaPrima: 'materia_prima' } as const

/**
 * Tipo de depósito (Mati, 2026-11-21): venta directa (Venta frente, Venta comedor) o depósito frío ('almacen' en la
 * base: cámaras, freezers, Materia prima…). Las sucursales son el tercer tipo, pero no tienen stock: viven en su tabla.
 */
export type TipoDeposito = 'venta' | 'almacen'
export const NOMBRE_TIPO_DEPOSITO: Record<TipoDeposito | 'sucursal', string> = {
  venta: 'Venta directa',
  almacen: 'Almacén',
  sucursal: 'Sucursal',
}

/** Última medición de la máquina vinculada a un depósito frío. */
export interface MedicionDeposito {
  fecha: string
  temperatura: number | null
  estado: EstadoMaquina
  fueraDeRango: boolean
  usuarioNombre: string
}

export interface Deposito {
  codigo: string | null
  id: string
  nombre: string
  descripcion: string
  /** Venta frente, Venta comedor y Materia prima: se renombran pero no se borran. */
  sistema: boolean
  activo: boolean
  tipo: TipoDeposito
  /** Depósito frío: máquina vinculada (opcional), con su rango y su última medición. */
  maquina: { id: string; nombre: string; tempMin: number | null; tempMax: number | null; ultima: MedicionDeposito | null } | null
  /** Venta directa: categorías de producto que admite. Vacío en los fríos (admiten cualquiera). */
  categorias: string[]
}
export type TipoAjuste = 'merma' | 'vencimiento' | 'ajuste' | 'stock_inicial'
export type Marca = 'X' | 'XX' | '-'
export type EstadoMaquina = 'funciona' | 'con_fallas' | 'fuera_de_servicio'
export type Momento = 'inicio' | 'fin' | 'inicial' | 'intermedia' | 'otro'
export type TipoMaquina = 'heladera' | 'congelador' | 'exhibidora_fria' | 'exhibidora_caliente' | 'otra'
export type Periodo = 'diario' | 'semanal' | 'mensual'
/** Lo que acepta el resumen por correo: los períodos automáticos y 'hoy' (parcial, solo para la prueba manual). */
export type PeriodoResumen = Periodo | 'hoy'

export const NOMBRE_TIPO_MOVIMIENTO: Record<TipoMovimiento, string> = {
  produccion: 'Producción',
  stock_inicial: 'Stock inicial',
  salida_venta: 'Salida a venta',
  envio: 'Envío',
  merma: 'Merma',
  vencimiento: 'Vencimiento',
  ajuste: 'Ajuste',
  transferencia: 'Transferencia',
  compra: 'Compra',
  venta: 'Venta',
}
export const NOMBRE_ESTADO: Record<EstadoMaquina, string> = {
  funciona: 'Funciona',
  con_fallas: 'Con fallas',
  fuera_de_servicio: 'Fuera de servicio',
}
export const NOMBRE_MOMENTO: Record<Momento, string> = {
  inicio: 'Inicio de jornada',
  fin: 'Fin de jornada',
  inicial: 'T° inicial (buffet)',
  intermedia: 'T° intermedia (buffet)',
  otro: 'Otro momento',
}
export const NOMBRE_TIPO_MAQUINA: Record<TipoMaquina, string> = {
  heladera: 'Heladera (refrigeración)',
  congelador: 'Freezer / congelador',
  exhibidora_fria: 'Exhibidora fría',
  exhibidora_caliente: 'Exhibidora caliente',
  otra: 'Otra (sin temperatura)',
}
/**
 * Máquinas que se pueden vincular a un depósito frío: heladeras, freezers y cámaras (revisión 2026-11-30, M13). Un horno,
 * una amasadora o una exhibidora no guardan stock.
 */
export const TIPOS_MAQUINA_DEPOSITO_FRIO: readonly TipoMaquina[] = ['heladera', 'congelador']
export const NOMBRE_MARCA: Record<Marca, string> = { X: 'Diaria', XX: 'Profunda', '-': 'No se hizo' }

// ---------- Entidades ----------

/** Falla o incidencia de una máquina que reporta el supervisor o el administrador. */
export type TipoIncidencia = 'falla' | 'incidencia'
export const NOMBRE_TIPO_INCIDENCIA: Record<TipoIncidencia, string> = {
  falla: 'Falla',
  incidencia: 'Incidencia',
}

export interface Incidencia {
  id: string
  maquinaId: string
  maquinaNombre: string
  maquinaNumero: number
  sector: SectorId
  tipo: TipoIncidencia
  descripcion: string
  usuarioId: string
  usuarioNombre: string
  fecha: string
  dia: string
  /** null mientras sigue abierta. */
  resueltaEn: string | null
  resueltaPor: string | null
  resueltaPorNombre: string | null
  resolucion: string | null
}

export interface Sector {
  id: SectorId
  nombre: string
  /** El sector hace lotes de lo que produce (tiene prefijo). */
  conLotes: boolean
  /** Prefijo del lote de lo producido: CH, CS, PN; null = sin lote (Cocina y buffet). */
  prefijoLote: string | null
}

/** Aspecto de la app que eligió el usuario en Configuración. «sistema» sigue el tema claro u oscuro del equipo. */
export type Tema = 'claro' | 'oscuro' | 'sistema'
export const TEMAS: readonly Tema[] = ['claro', 'oscuro', 'sistema']

export interface Usuario {
  id: string
  nombre: string
  usuario: string
  rol: Rol
  /** Productor: los sectores en los que trabaja (uno o varios). Vacío para los demás roles. */
  sectores: SectorId[]
  /** Vendedor: los puntos de venta (cajas) en los que vende, uno o varios. Vacío para los demás roles. */
  puntos: PuntoCaja[]
  activo: boolean
  debeCambiarClave: boolean
  /** El aspecto guardado en su cuenta: lo sigue a cualquier aparato en el que entre (Mati, 2026-12-20). */
  tema: Tema
  creadoEn: string
}

export interface Producto {
  depositoDefaultId: string | null
  id: string
  sector: SectorId
  nombre: string
  unidad: string
  activo: boolean
  /** Categoría (Materia prima, Chipas, Cocina, Minutas, Postres, Buffet, Bebidas, Panificados, Amandau, Chipa Sticks, Otros). También decide qué sectores la compran (M10). */
  categoriaId: string | null
  /** Subcategoría, texto libre (ej.: Gaseosas). */
  subcategoria: string
  /** Sin stock: solo se registran sus ventas (el buffet por kilo). */
  sinStock: boolean
  /** Precio en la caja del frente (M11), en guaraníes; null = la caja del frente no lo vende. */
  precioVenta: number | null
  /** Foto del producto: cambia con cada foto nueva (sirve de versión para pedirla); null = sin foto (se muestran las iniciales). */
  imagen: string | null
  /** Precio en la caja del comedor (Mati, 2026-12-18), en guaraníes; null = la caja del comedor no lo vende. Por kilo: el precio del kilo. */
  precioComedor: number | null
  /** Envíos a sucursales y grandes clientes, en guaraníes; null = sin definir. */
  precioMayorista: number | null
  /** Eventos, en guaraníes; null = sin definir. */
  precioEventos: number | null
  /** Umbral de stock en la unidad del producto; cero deshabilita la alerta. */
  cantidadAlerta: number
  /** IVA de la factura: 10, 5 o 0 (exenta). */
  iva: Iva
  /** Código del producto (opcional), para buscarlo. */
  codigo: string
  /** Elaborado (se produce), materia prima o venta directa (reventa). Solo los dos últimos se compran. */
  tipo: TipoProducto
}

/** Elaborado: se produce (chipa, sopa). Materia prima: se compra para producir (queso, harina). Reventa: se compra y se vende así (gaseosa). */
export type TipoProducto = 'elaborado' | 'materia_prima' | 'reventa' | 'insumo_interno'
export const TIPOS_PRODUCTO: TipoProducto[] = ['elaborado', 'materia_prima', 'reventa', 'insumo_interno']
/** Categoría «Materia prima»: la que se propone a un producto nuevo de tipo materia prima. */
export const CATEGORIA_MATERIA_PRIMA = 'cat-materia-prima'
export const NOMBRE_TIPO_PRODUCTO: Record<TipoProducto, string> = {
  insumo_interno: 'Insumo interno (se compra y se consume)',
  elaborado: 'Elaborado (se produce)',
  materia_prima: 'Materia prima (se compra)',
  reventa: 'Venta directa (se compra y se vende)',
}

export interface Maquina {
  id: string
  sector: SectorId
  numero: number
  nombre: string
  tipo: TipoMaquina
  tempMin: number | null
  tempMax: number | null
  activo: boolean
}

export interface TareaLimpieza {
  id: string
  areaId: string
  nombre: string
  pideNumero: boolean
  activo: boolean
}

export interface AreaLimpieza {
  id: string
  nombre: string
  codigo: string
  sectores: SectorId[]
  activo: boolean
  /** G08: cada cuántos días como máximo hay que limpiar el área (1 = todos los días); null = sin exigencia. */
  frecuenciaDias: number | null
  tareas: TareaLimpieza[]
}

/** Opciones habituales de frecuencia mínima de limpieza (G08). */
export const FRECUENCIAS_LIMPIEZA: { dias: number | null; nombre: string }[] = [
  { dias: null, nombre: 'Sin exigencia' },
  { dias: 1, nombre: 'Todos los días' },
  { dias: 2, nombre: 'Cada 2 días' },
  { dias: 7, nombre: 'Cada semana' },
  { dias: 15, nombre: 'Cada 15 días' },
  { dias: 30, nombre: 'Cada mes' },
]

export interface Sucursal {
  id: string
  nombre: string
  activo: boolean
}

/**
 * Un producto dentro de un lote de proveedor (Mati, 2026-12-18): el código PPP-AAMMDD-N lo comparten todos los
 * productos de la misma factura del proveedor en el día; sin proveedor, VAR-AAMMDD. Sin vencimiento.
 */
export interface LoteMP {
  id: string
  /** LAC-261218-1, VAR-261218. */
  codigo: string
  insumo: string
  proveedor: string
  proveedorId: string | null
  fechaIngreso: string
  cantidad: number
  unidad: string
  bloqueado: boolean
  /** Lo que las producciones ya usaron de este lote, en su misma unidad. */
  consumido: number
  /** Lo que queda: cantidad menos consumido, nunca negativo. */
  saldo: number
  /** Sin saldo: se usó todo. Sigue visible en el historial pero no se puede elegir. */
  agotado: boolean
  /** Bloqueado o agotado: no se puede elegir para producir (E07). */
  disponible: boolean
  descripcion: string
  creadoEn: string
  /** Producto de materia prima (si entró con una compra): lo que usan las amasadas sale del depósito Materia prima. */
  productoId: string | null
  /** Compra con la que entró; null solo en lotes anteriores al 2026-12-20, cuando todavía se cargaban a mano. */
  compraId: string | null
}

/** Un lote de materia prima usado por un lote de chipa; `cantidad` es null en los registros anteriores a E03 ("sin dato"). */
export interface UsoLoteMP {
  id: string
  descripcion: string
  cantidad: number | null
  unidad: string
}

const formatoCantidadMP = new Intl.NumberFormat('es-PY', { maximumFractionDigits: 2 })

/** "12,5 kg". */
export const cantidadConUnidad = (n: number, unidad: string) => `${formatoCantidadMP.format(n)} ${unidad}`

/** "Harina · Molinos del Sur · lote H-1 (7,5 kg)"; los registros anteriores a E03 no tienen cantidad. */
export const textoUsoMP = (u: UsoLoteMP) => (u.cantidad === null ? u.descripcion : `${u.descripcion} (${cantidadConUnidad(u.cantidad, u.unidad)})`)

export interface LoteChipa {
  id: string
  codigo: string
  produccionId: string | null
  amasada: number
  dia: string
  /** Sector que lo produjo (CH Chipería, CS Chipitas, PN Panadería). */
  sector: SectorId
  horno: number
  congelador: number
  /** Lo que queda guardado de este lote (en los almacenes; no cuenta lo que está en venta). */
  stock: number
  lotesMP: UsoLoteMP[]
}

export interface ProduccionItem {
  productoId: string
  productoNombre: string
  cocinado: number
  guardado: number
  /** Depósito al que fue lo guardado. */
  depositoId: string
  /** Depósito de venta al que fue lo cocinado (cada producto el suyo; Mati, 2026-12-18). */
  depositoVentaId: string
}

export interface PaginaProducciones {
  registros: Produccion[]
  total: number
  paginas: number
}

export interface Produccion {
  id: string
  sector: SectorId
  usuarioId: string
  usuarioNombre: string
  fecha: string
  dia: string
  turno: Turno
  /** Depósito de venta al que fue lo del horno. */
  depositoVentaId: string
  items: ProduccionItem[]
  lote: LoteChipa | null
  /** Materia prima que salió del depósito Materia prima con esta producción. */
  materiaPrima: { productoId: string; productoNombre: string; cantidad: number; unidad: string }[]
  corregidoPor: string | null
  corregidoPorNombre: string | null
  corregidoEn: string | null
}

export interface PaginaMovimientos {
  registros: Movimiento[]
  total: number
  paginas: number
  porUnidad: { unidad: string; salieron: number; entraron: number }[]
}

export interface Movimiento {
  id: string
  sector: SectorId
  productoId: string
  productoNombre: string
  unidad: string
  lote: string | null
  tipo: TipoMovimiento
  cantidad: number
  depositoId: string
  depositoNombre: string
  motivo: string | null
  sucursalId: string | null
  sucursalNombre: string | null
  envioId: string | null
  produccionId: string | null
  usuarioId: string
  usuarioNombre: string
  fecha: string
  dia: string
}

export interface StockFila {
  tipoProducto?: TipoProducto
  productoId: string
  productoNombre: string
  /** Sector que lo produce (y que lo puede mover). */
  sector: SectorId
  categoriaId: string | null
  subcategoria: string
  unidad: string
  activo: boolean
  total: number
  /** Del total, cuánto hay en cada depósito (id → cantidad). Los depósitos sin nada no aparecen. */
  porDeposito: Record<string, number>
  lotes: { lote: string; cantidad: number; porDeposito: Record<string, number> }[]
}

/** GET /stock/caja: lo que hay en el depósito de una caja (solo lectura, para el cajero y la caja del comedor). */
export interface StockCaja {
  deposito: { id: string; nombre: string }
  filas: { productoId: string; productoNombre: string; categoria: string | null; unidad: string; cantidad: number }[]
}

export interface Lectura {
  id: string
  maquinaId: string
  maquinaNombre: string
  maquinaNumero: number
  sector: SectorId
  usuarioId: string
  usuarioNombre: string
  fecha: string
  dia: string
  momento: Momento
  estado: EstadoMaquina
  temperatura: number | null
  fueraDeRango: boolean
  observacion: string
  mantenimiento: string | null
  mantenimientoPor: string | null
  tieneFoto: boolean
}

export interface MarcaLimpieza {
  tareaId: string
  tareaNombre: string
  marca: Marca
  numero: string | null
}

export interface Limpieza {
  id: string
  areaId: string
  areaNombre: string
  sector: SectorId
  usuarioId: string
  usuarioNombre: string
  fecha: string
  dia: string
  comentario: string
  marcas: MarcaLimpieza[]
  controladoPor: string | null
  controladoPorNombre: string | null
  controladoEn: string | null
  /** G06: hay foto guardada; los bytes se piden aparte (`GET /limpiezas/:id/foto`). */
  tieneFoto: boolean
  /** Planilla mal cargada que el supervisor o el administrador anuló: no cuenta para nada, solo queda en el historial. */
  anuladaEn: string | null
  anuladaPorNombre: string | null
  motivoAnulacion: string | null
}

export interface PaginaAuditoria {
  total: number
  paginas: number
  registros: Auditoria[]
}

export interface Auditoria {
  id: string
  tabla: string
  registroId: string
  accion: string
  usuarioId: string
  usuarioNombre: string
  fecha: string
  antes: string | null
  despues: string | null
}

export interface Copia {
  clave: string
  fecha: string
  dia: string
  bytes: number
  origen: 'automatica' | 'manual'
}

export interface Configuracion {
  /** Correo que recibe los resúmenes (H04). */
  correoReportes: string
  /** Dirección pública del sistema, para el enlace del correo. */
  urlPublica: string
}

// ---------- Reporte (H01–H03) ----------

/** Las cuatro medidas por día y sector de GET /reportes/serie (las mismas definiciones que el reporte). */
export interface MedidasSerie {
  cocinado: number
  guardado: number
  enviado: number
  /** Unidades sacadas del frío para la venta (salida_venta). */
  vendido: number
}
export type MedidaSerie = keyof MedidasSerie

/** Un día de la serie, con todos los sectores (en cero si no hubo nada). */
export interface DiaSerie {
  dia: string
  sectores: Record<SectorId, MedidasSerie>
}

/** GET /reportes/serie: un elemento por cada día del rango, también los días sin datos. */
export interface SerieReporte {
  desde: string
  hasta: string
  dias: DiaSerie[]
}

export interface Reporte {
  /** Solo Administración, al cierre de un único día ya terminado. */
  productosAComprar?: {
    productoId: string; productoNombre: string; unidad: string; saldo: number; cantidadAlerta: number
  }[]
  desde: string
  hasta: string
  generadoEn: string
  produccion: {
    sector: SectorId
    productoId: string
    productoNombre: string
    cocinado: number
    guardado: number
  }[]
  /**
   * Stock actual por producto. La materia prima (`materiaPrima`, en kg, l…) va en las mismas filas pero se muestra
   * aparte, con su unidad: nunca se suma con los productos (revisión 2026-11-30, I2).
   */
  stock: {
    sector: SectorId; productoId: string; productoNombre: string; total: number; porDeposito: Record<string, number>
    unidad: string; materiaPrima: boolean
  }[]
  /** Los depósitos, en orden, para nombrar las columnas del stock. */
  depositos: Deposito[]
  envios: { sucursalId: string; sucursalNombre: string; productoNombre: string; sector: SectorId; cantidad: number }[]
  /**
   * Lo que salió del stock por tipo. Las ventas anuladas no cuentan (I1). La materia prima va en filas propias con su
   * unidad (`materiaPrima`): la que usa la producción es «Materia prima usada (kg)», no «Producción» (I2).
   */
  salidas: { sector: SectorId; tipo: TipoMovimiento; cantidad: number; unidad: string; materiaPrima: boolean }[]
  lotesChipa: LoteChipa[]
  temperaturasFueraDeRango: Lectura[]
  maquinasConFallas: Lectura[]
  /**
   * Fallas e incidencias reportadas (I3): las del período y las de antes que siguen sin resolver. Van en «Máquinas con
   * fallas» junto con las lecturas «con fallas» o «fuera de servicio».
   */
  incidencias: Incidencia[]
  limpiezas: {
    sector: SectorId
    areaNombre: string
    cantidad: number
    sinControlar: number
    tareasNoHechas: number
  }[]
  totales: {
    cargasProduccion: number
    unidadesCocinadas: number
    unidadesGuardadas: number
    unidadesEnviadas: number
    temperaturasFueraDeRango: number
    limpiezas: number
    limpiezasSinControlar: number
  }
}

/**
 * Nombre de una fila de «Salidas del stock»: «Venta», «Merma»… y, para la materia prima, con su unidad: «Materia prima
 * usada (kg)» (lo que usó la producción) o «Merma de materia prima (kg)».
 */
export function nombreSalida(s: Pick<Reporte['salidas'][number], 'tipo' | 'unidad' | 'materiaPrima'>): string {
  if (!s.materiaPrima) return NOMBRE_TIPO_MOVIMIENTO[s.tipo]
  const unidad = s.unidad && s.unidad !== 'unidades' ? s.unidad : 'unidades'
  if (s.tipo === 'produccion') return `Materia prima usada (${unidad})`
  return `${NOMBRE_TIPO_MOVIMIENTO[s.tipo]} de materia prima (${unidad})`
}

/**
 * Corrección de una producción (ronda 3): el depósito de venta de la carga no se cambia, así que lo que no recibe va como
 * guardado o en una carga nueva. «Venta comedor no recibe Cocina: cargalo como guardado o hacé una carga nueva
 * a Venta frente.» Lo usan el servidor y la pantalla, en la fila, antes de guardar.
 */
export function textoNoRecibeEnCorreccion(venta: string, categorias: string, productos: number, otraVenta: string | null, conLotes = false): string {
  const cargalo = `${productos > 1 ? 'cargalos' : 'cargalo'} ${conLotes ? 'en el congelador' : 'como guardado'}`
  return otraVenta
    ? `${venta} no recibe ${categorias}: ${cargalo} o hacé una carga nueva a ${otraVenta}.`
    : `${venta} no recibe ${categorias}: ${cargalo}.`
}

// ---------- Trazabilidad (E05, E06) ----------

/** Índice para buscar un lote sin descargar sus movimientos ni el detalle de cada producción. */
export interface LoteParaTrazar {
  codigo: string
  dia: string
  sector: SectorId
  sectorNombre: string
  usuarioId: string | null
  usuarioNombre: string | null
}

/** Hacia adelante: un lote de materia prima → lotes de chipa → sucursales. */
export interface TrazabilidadMP {
  loteMP: LoteMP
  lotesChipa: LoteChipa[]
  /** Movimientos de envío de esos lotes de chipa. */
  envios: Movimiento[]
}

/** Un lote de chipa: de qué materia prima salió y adónde fue. */
export interface TrazabilidadLote {
  lote: LoteChipa
  produccion: Produccion | null
  envios: Movimiento[]
  /** Salidas a venta, mermas, vencimientos y ajustes del lote. */
  otrosMovimientos: Movimiento[]
}

/** Hacia atrás: qué recibió una sucursal y de qué lotes de materia prima. */
export interface TrazabilidadSucursal {
  sucursal: Sucursal
  envios: Movimiento[]
  lotesChipa: LoteChipa[]
  lotesMP: LoteMP[]
}

export interface RespuestaEnvio {
  envioId: string
  movimientos: Movimiento[]
}

/** Exportación completa (I02): cada tabla como lista de filas, sin contraseñas ni sesiones. */
export interface Exportacion {
  generadoEn: string
  tablas: Record<string, Record<string, string | number | null>[]>
}

export interface ResumenCorreo {
  enviado: boolean
  destino: string
  asunto: string
  html: string
  motivo?: string
}

// ---------- Cuerpos de pedidos ----------

export interface PedidoLogin { usuario: string; clave: string }
export interface RespuestaLogin { token: string; usuario: Usuario }

export interface PedidoProduccion {
  /** Solo el administrador lo indica; un operador carga siempre en su sector. */
  sector?: SectorId
  turno: Turno
  /** A qué depósito de venta va lo del horno de los productos que no dicen el suyo (Venta frente por defecto). */
  depositoVentaId?: string
  /** Por producto: lo cocinado va a `depositoVentaId` (o al de la carga) y lo guardado a `depositoId` (un depósito frío). */
  items: { productoId: string; cocinado: number; guardado: number; depositoId?: string; depositoVentaId?: string }[]
  /** Chipería: lotes de materia prima usados y cuánto de cada uno, en la unidad del lote (E02, E03). */
  lotesMP?: { id: string; cantidad: number }[]
  /** Los otros sectores: materia prima usada (de su sector), que sale del depósito Materia prima. Obligatoria (Mati, 2026-12-18). */
  materiaPrima?: { productoId: string; cantidad: number }[]
}

/** «Sacar para la venta»: pasa `cantidad` de `desde` (por defecto, Frío) a `hacia` (por defecto, Venta frente). */
export interface PedidoSalida {
  sector?: SectorId; productoId: string; lote?: string | null; cantidad: number; desde?: string; hacia?: string
  /** Con lotes (Chipería): si el lote no alcanza, sigue con los siguientes, el más viejo primero (M1). Sin `lote`, arranca del más viejo. */
  seguir?: boolean
}

/** De qué lote sale cada parte de una salida o de una línea de envío (M1). */
export interface ParteLote { lote: string | null; cantidad: number }

/** `POST /salidas`: el movimiento que sale (el del primer lote) y de qué lotes salió todo. */
export type RespuestaSalida = Movimiento & { partes: ParteLote[] }

/** Lo vendido de un producto en un depósito de venta, en un período. */
export interface VendidoFila { productoId: string; productoNombre: string; depositoId: string; cantidad: number }

/** Lo enviado a una sucursal de un producto (las sucursales no tienen stock en el sistema). */
export interface EnvioResumen {
  sucursalId: string
  sucursalNombre: string
  productoId: string
  productoNombre: string
  cantidad: number
  /** En cuántos envíos. */
  envios: number
  /** Día del último envío. */
  ultimo: string
}

/** Un envío de hoy y, si ya se imprimió, el número de su factura. */
export interface EnvioHoy {
  envioId: string
  fecha: string
  sucursal: string
  deposito: string
  productos: number
  unidades: number
  factura: string | null
}

export interface PedidoEnvio {
  sector?: SectorId
  sucursalId: string
  /** De qué depósito sale (el primer almacén por defecto). */
  desde?: string
  /** `seguir`: con lotes, si el lote no alcanza sigue con los siguientes, el más viejo primero (M1). */
  items: { productoId: string; lote?: string | null; cantidad: number; seguir?: boolean }[]
}

export interface LineaAjuste {
  productoId: string
  lote?: string | null
  /** Positivo. Merma y vencimiento restan, stock inicial suma, el ajuste usa `sentido`. */
  cantidad: number
  sentido?: 1 | -1
}

export interface PedidoAjuste {
  tipo: TipoAjuste
  depositoId: string
  motivo: string
  items: LineaAjuste[]
}

export interface BloqueAjuste {
  id: string
  fecha: string
  tipo: TipoAjuste
  usuarioNombre: string
  motivo: string | null
  items: Pick<Movimiento, 'id' | 'productoId' | 'productoNombre' | 'unidad' | 'lote' | 'cantidad'>[]
}

/** Pasa `cantidad` de un producto (y lote) del depósito `desde` al depósito `hacia`. */
export interface PedidoTransferencia {
  sector?: SectorId
  productoId: string
  lote?: string | null
  cantidad: number
  desde: string
  hacia: string
}

export interface PedidoLectura {
  maquinaId: string
  momento: Momento
  estado: EstadoMaquina
  temperatura: number | null
  observacion?: string
  mantenimiento?: string | null
  mantenimientoPor?: string | null
  /** Imagen ya achicada en el navegador, como data URL JPEG. */
  foto?: string | null
}

export interface PedidoIncidencia {
  maquinaId: string
  tipo: TipoIncidencia
  descripcion: string
}

export interface PedidoLimpieza {
  areaId: string
  /** Solo el administrador lo indica cuando el área la cargan varios sectores. */
  sector?: SectorId
  marcas: { tareaId: string; marca: Marca; numero?: string | null }[]
  comentario?: string
  /** Imagen ya achicada en el navegador, como data URL JPEG. */
  foto?: string | null
}

export interface ErrorRespuesta { error: { codigo: string; mensaje: string } }

export type Iva = 0 | 5 | 10
export const IVAS: Iva[] = [10, 5, 0]
export const NOMBRE_IVA: Record<Iva, string> = { 10: 'IVA 10 %', 5: 'IVA 5 %', 0: 'Exenta' }

// ---------- Compras, proveedores y pagos (M10) ----------

/** Medios de pago (pagos a proveedores, ventas y caja). */
export type MedioPago = 'efectivo' | 'transferencia' | 'tarjeta' | 'qr' | 'cheque'
export const MEDIOS_PAGO: MedioPago[] = ['efectivo', 'transferencia', 'tarjeta', 'qr', 'cheque']
/** Solo para pagos nuevos. El historial conserva los medios originales. */
export const MEDIOS_PROVEEDOR: readonly MedioPago[] = ['transferencia', 'efectivo']
export const NOMBRE_MEDIO_PAGO: Record<MedioPago, string> = {
  efectivo: 'Efectivo',
  transferencia: 'Transferencia',
  tarjeta: 'Tarjeta',
  qr: 'QR / billetera',
  cheque: 'Cheque',
}

/**
 * Una parte de un pago (pago híbrido): una factura o una venta se paga con varias partes de distintos medios.
 * Ejemplo: 1.300.000 en cheque del Banco Regional + 145.000 en cheque del Continental + 115.000 en efectivo.
 */
export interface PartePago {
  medio: MedioPago
  importe: number
  /** Banco del cheque (obligatorio en cheque) o de la transferencia (opcional). Vacío en los demás medios. */
  banco: string
  /** Número del cheque (opcional). Vacío en los demás medios. */
  chequeNumero: string
}

/** Medios que llevan banco: el cheque (obligatorio) y la transferencia (opcional). */
export const MEDIO_CON_BANCO: Record<MedioPago, boolean> = { efectivo: false, transferencia: true, tarjeta: false, qr: false, cheque: true }

/** Bancos de Paraguay que se sugieren al cargar un cheque o una transferencia (se puede escribir otro). */
export const BANCOS_SUGERIDOS = [
  // Sin Regional (se fusionó con Sudameris en 2023), Río (con Continental en 2025) ni Visión (hoy ueno).
  'Banco Continental', 'Itaú', 'Sudameris', 'Banco Nacional de Fomento', 'ueno bank', 'Banco Basa', 'Banco Familiar',
  'Banco Atlas', 'Interfisa Banco', 'Zeta Banco', 'Banco do Brasil', 'Banco de la Nación Argentina', 'Citibank', 'Bancop',
]

/** Texto corto de una parte: «Cheque Banco Regional N° 1234». */
export function describirParte(p: Pick<PartePago, 'medio' | 'banco' | 'chequeNumero'>): string {
  return [NOMBRE_MEDIO_PAGO[p.medio], p.banco, p.chequeNumero && `N° ${p.chequeNumero}`].filter(Boolean).join(' ')
}

export interface Categoria {
  id: string
  nombre: string
  /** Clave versionada de la portada; sin foto se muestran las iniciales. */
  imagen: string | null
  activo: boolean
  /** Sectores que pueden cargar compras de los productos de esta categoría. */
  sectores: SectorId[]
  /** «Otros», la de los productos que no entran en ninguna: no se desactiva. */
  sistema: boolean
}

export interface Proveedor {
  id: string
  nombre: string
  /** 3 letras para sus lotes de materia prima (LAC-261218-1). Vacío = todavía sin código (no se le puede comprar materia prima). */
  codigo: string
  ruc: string
  telefono: string
  notas: string
  activo: boolean
  /** Lo que se le debe (compras sin anular menos pagos sin anular). Solo para quien consulta saldos; si no, null. */
  saldo: number | null
}

/** pendiente = no se pagó nada; parcial = se pagó una parte; pagada = saldo 0; anulada = no cuenta. */
export type EstadoCompra = 'pendiente' | 'parcial' | 'pagada' | 'anulada'
export const NOMBRE_ESTADO_COMPRA: Record<EstadoCompra, string> = {
  pendiente: 'Pendiente',
  parcial: 'Pago parcial',
  pagada: 'Pagada',
  anulada: 'Anulada',
}

export interface CompraItem {
  id: string
  /** null = renglón de texto libre (flete, servicio…), que no toca el stock. */
  productoId: string | null
  productoNombre: string | null
  /** Sector del producto: ahí suma el stock. */
  sector: SectorId | null
  detalle: string
  cantidad: number
  precioUnitario: number
  subtotal: number
  lote: string | null
  /** Materia prima de Chipería: vencimiento del lote de materia prima que creó este renglón. */
  vencimiento: string | null
  /** Venta directa: nombre del depósito de venta en el que entró (Venta frente, Venta comedor). */
  depositoVenta?: string | null
}

export interface PagoProveedor {
  id: string
  compraId: string
  proveedorId: string
  proveedorNombre: string
  comprobante: string
  /** Fecha del pago (AAAA-MM-DD). */
  diaPago: string
  importe: number
  medio: MedioPago
  /** Banco del cheque o de la transferencia ('' si no corresponde). */
  banco: string
  chequeNumero: string
  /** Las partes que se cargaron juntas (un pago híbrido) comparten este valor. */
  registro: string
  nota: string
  usuarioId: string
  usuarioNombre: string
  fecha: string
  anulado: boolean
  motivoAnulacion: string | null
}

export interface Compra {
  id: string
  proveedorId: string
  proveedorNombre: string
  /** Sector que la cargó; null si la cargó el administrador o el supervisor. */
  sector: SectorId | null
  comprobante: string
  /** Fecha del comprobante (AAAA-MM-DD). */
  diaCompra: string
  vencimiento: string | null
  total: number
  pagado: number
  saldo: number
  estado: EstadoCompra
  /** Pendiente o parcial con el vencimiento ya pasado. */
  vencida: boolean
  nota: string
  usuarioId: string
  usuarioNombre: string
  fecha: string
  anuladaEn: string | null
  anuladaPorNombre: string | null
  motivoAnulacion: string | null
  items: CompraItem[]
  /** Solo en el detalle (GET /compras/:id) y para quien puede ver pagos. */
  pagos?: PagoProveedor[]
}

/** Recepción y stock, sin información del pago al proveedor. */
export type CompraOperativa = Pick<Compra,
  'id' | 'proveedorId' | 'proveedorNombre' | 'sector' | 'comprobante' | 'diaCompra' | 'total' | 'nota' |
  'usuarioId' | 'usuarioNombre' | 'fecha' | 'items' | 'anuladaEn' | 'anuladaPorNombre' | 'motivoAnulacion'>
export type CompraVisible = CompraOperativa | Compra

export interface PedidoCompraItem {
  productoId?: string | null
  detalle?: string | null
  cantidad: number
  precioUnitario: number
  /** Se ignora: la materia prima entra con el lote del proveedor del día (PPP-AAMMDD-N). */
  lote?: string | null
  /** Se ignora (el vencimiento quedó fuera de alcance). */
  vencimiento?: string | null
  /** Venta directa: depósito de venta en el que entra (uno de `ProductoCompra.depositosVenta`). Vacío = el de por defecto. */
  depositoId?: string | null
}

export interface PedidoCompra {
  /** Vacío = proveedor «Sin nombre» (proveedores locales que no dan nombre ni factura). */
  proveedorId?: string | null
  comprobante?: string
  diaCompra?: string
  vencimiento?: string | null
  nota?: string
  items: PedidoCompraItem[]
}

/** Producto que el usuario puede comprar, con el nombre de su sector y categoría. */
export interface ProductoCompra {
  id: string
  nombre: string
  unidad: string
  codigo: string
  /** Igual que loteMP (se mantiene por compatibilidad). */
  conLotes: boolean
  /** Materia prima: al comprarla entra con el lote del proveedor del día (PPP-AAMMDD-N). */
  loteMP: boolean
  tipo: TipoProducto
  categoriaId: string | null
  categoriaNombre: string | null
  /** Solo venta directa: depósitos de venta que reciben su categoría (Venta frente primero). Se elige si hay más de uno. */
  depositosVenta?: DepositoCompra[]
  /** Solo insumos internos: almacenes habilitados para la recepción. */
  almacenes?: DepositoCompra[]
  depositoDefaultId?: string | null
}

export interface DepositoCompra {
  id: string
  nombre: string
}

/** Cuenta corriente de un proveedor: compras y pagos en orden, con el saldo después de cada uno. */
export interface CuentaProveedor {
  proveedor: Proveedor
  totalComprado: number
  totalPagado: number
  saldo: number
  movimientos: {
    tipo: 'compra' | 'pago'
    id: string
    compraId: string
    dia: string
    fecha: string
    comprobante: string
    detalle: string
    /** Compra: suma; pago: resta (en positivo). */
    importe: number
    saldo: number
  }[]
}

export interface ReporteCompras {
  desde: string
  hasta: string
  /** Compras del período (por fecha del comprobante), sin las anuladas. */
  cantidadCompras: number
  totalComprado: number
  /** Pagos hechos en el período (por fecha de pago), de cualquier compra. */
  totalPagado: number
  /** Lo que queda por pagar de las compras del período. */
  pendientePeriodo: number
  /** Lo que se debe hoy a todos los proveedores (todas las fechas). */
  deudaTotal: number
  /** Deuda vencida hoy. */
  deudaVencida: number
  porProveedor: { proveedorId: string; proveedorNombre: string; comprado: number; pagado: number; saldo: number }[]
  porCategoria: { categoriaId: string | null; categoriaNombre: string; importe: number }[]
  porMedio: { medio: MedioPago; importe: number }[]
  pagos: PagoProveedor[]
  /** Compras con saldo y vencimiento hasta 7 días desde hoy (o ya vencidas), la más urgente primero. */
  porVencer: Compra[]
}

// ---------- Caja (M13) ----------

/** Totales por medio de pago dentro de una caja. */
export interface TotalesMedio {
  medio: MedioPago
  ventas: number
  ingresos: number
  retiros: number
  /** Fondo inicial (solo efectivo) + ventas + ingresos − retiros. */
  esperado: number
}

export interface MovimientoCaja {
  id: string
  tipo: 'ingreso' | 'retiro'
  medio: MedioPago
  importe: number
  concepto: string
  /** manual = cargado en la caja; ie = gasto o ingreso de Ingresos y egresos; proveedor = pago a un proveedor. */
  origen: 'manual' | 'ie' | 'proveedor'
  usuarioNombre: string
  fecha: string
  anulado: boolean
  /** Por qué se anuló (los manuales piden motivo). */
  motivoAnulacion?: string | null
}

export interface Arqueo {
  id: string
  usuarioNombre: string
  fecha: string
  esperado: number
  contado: number
  /** contado − esperado: positivo sobra, negativo falta. */
  diferencia: number
  nota: string
  esCierre: boolean
}

export interface Caja {
  id: string
  /** Punto de venta (id), su nombre y su tipo. */
  punto: PuntoCaja
  puntoNombre: string
  tipo: TipoPunto
  abierta: boolean
  abiertaPorNombre: string
  abiertaEn: string
  dia: string
  fondoInicial: number
  cerradaPorNombre: string | null
  cerradaEn: string | null
  revisadaPorNombre: string | null
  revisadaEn: string | null
  /** Ventas cobradas (sin las anuladas ni las de Gs. 0), igual que en Finanzas y en el reporte detallado. */
  cantidadVentas: number
  /** Ventas de Gs. 0 (descuento total, con motivo): se cuentan aparte. */
  ventasSinCobro?: number
  totalVentas: number
  totales: TotalesMedio[]
  /** Efectivo que debería haber en la caja ahora (o al cerrar). */
  esperadoEfectivo: number
  /** Declaración de quien cerró, sin reemplazarla por el importe entregado. */
  contadoEfectivo: number | null
  /** Efectivo que recibió Administración al revisar. Null si no se registró. */
  entregadoEfectivo: number | null
  diferencia: number | null
  notaCierre: string
  /** Solo en el detalle. */
  movimientos?: MovimientoCaja[]
  arqueos?: Arqueo[]
  /** Solo en GET /caja: se abrió un día anterior; hasta cerrarla no se vende ni se carga a las mesas. */
  deOtroDia?: boolean
}

/**
 * La caja como la recibe quien la opera sin `caja.arquear` (los vendedores; Mati, 20/12): sin el fondo, lo vendido, lo
 * esperado ni los movimientos. Cuánto dinero debería haber lo sabe solo administración.
 */
export type CajaSinImportes = Pick<Caja, 'id' | 'punto' | 'puntoNombre' | 'tipo' | 'abierta' | 'abiertaPorNombre' | 'abiertaEn' | 'dia' | 'cerradaPorNombre' | 'cerradaEn' | 'deOtroDia'>

// ---------- Ventas (M11) y factura (M12) ----------

export interface ProductoVenta {
  categoriaId: string | null
  imagen: string | null
  id: string
  codigo: string
  nombre: string
  sector: SectorId
  sectorNombre: string
  precio: number
  iva: Iva
  /** Lo que hay en Venta frente, o en Materia prima si es materia prima (puede ser negativo si se vendió sin cargarlo). */
  stock: number
  /** Sin stock (el buffet): solo se registra la venta. */
  sinStock: boolean
  /** Producto por kilo del comedor (Buffet general, Buffet Asados, Ensaladas): se cobra pesando el plato. */
  porKilo: boolean
}

export interface VentaItem {
  productoId: string
  nombre: string
  cantidad: number
  precioUnitario: number
  subtotal: number
  iva: Iva
  /** Código del producto (columna COD de la factura); vacío si no tiene. */
  codigo: string
  /** Plato pesado de un producto por kilo: peso en gramos (cantidad 1, precio unitario = precio del kilo). */
  pesoGramos?: number | null
  /** En una mesa del comedor: de quién era ('' = de la mesa). */
  comensal?: string
}

/**
 * Talonarios de factura preimpresa (Mati, 2026-11-24): cada uno es otra hoja de la imprenta, con su timbrado y su
 * numeración. Qué talonario usa cada caja y los envíos a sucursal se elige en Caja → Factura (`UsosFactura`).
 */
export const TALONARIOS = ['frente', 'comedor', 'chipasticks'] as const
export type TalonarioId = (typeof TALONARIOS)[number]
export const NOMBRE_TALONARIO: Record<TalonarioId, string> = {
  frente: 'Chipa Tía (frente)',
  comedor: 'Chipa Tía Comedor',
  chipasticks: 'ChipaSticks',
}
/**
 * Dónde se factura (Mati, 2026-11-30): frente → Chipa Tía, comedor → Chipa Tía Comedor, Chipitas → ChipaSticks. Los
 * envíos a sucursal de Chipitas van con su talonario; los de los demás sectores, con el de `envios`.
 */
export const USOS_FACTURA = ['frente', 'comedor', 'chipitas', 'envios'] as const
export type UsoFactura = (typeof USOS_FACTURA)[number]
export const NOMBRE_USO_FACTURA: Record<UsoFactura, string> = {
  frente: 'Caja del frente',
  comedor: 'Caja del comedor',
  chipitas: 'Chipitas (sus envíos a sucursal)',
  envios: 'Envíos a sucursal de los demás sectores',
}
export type UsosFactura = Record<UsoFactura, TalonarioId>

export interface Factura {
  id: string
  talonario: TalonarioId
  /** "001-001-0000123" */
  numeroCompleto: string
  prefijo: string
  numero: number
  timbrado: string
  fecha: string
  impresiones: number
  anulada: boolean
}

export interface Venta {
  id: string
  numero: number
  cajaId: string
  cajaCerrada?: boolean
  clienteNombre: string
  clienteRuc: string
  clienteDireccion: string
  subtotal: number
  descuento: number
  total: number
  /** Medio principal (la parte más grande); el detalle está en `pagos`. */
  medio: MedioPago
  /** Partes netas. Solo el efectivo puede ser negativo, si se dio más vuelto que efectivo recibido. */
  pagos: PartePago[]
  /** Efectivo entregado por el cliente; puede ser cero si se da vuelto de otro medio. */
  recibido: number | null
  vuelto: number | null
  usuarioId: string
  usuarioNombre: string
  /** La caja (punto de venta) donde se hizo: id y nombre. */
  punto: PuntoCaja
  puntoNombre: string
  fecha: string
  dia: string
  anulada: boolean
  anuladaEn: string | null
  motivoAnulacion: string | null
  /**
   * Solo para las cajas, en GET /ventas: hasta cuándo (ISO) pueden anular su última venta (5 minutos).
   * En Frente debe ser también la última de la caja. null o ausente: la anula el administrador.
   */
  anulableHasta?: string | null
  /** Por qué se hizo el descuento (obligatorio con descuento o venta de Gs. 0). */
  motivoDescuento?: string
  /** Venta de una mesa del comedor: su nombre; null si fue en el mostrador. */
  mesa?: string | null
  items: VentaItem[]
  factura: Factura | null
}

export interface ClientePadron {
  nombre: string
  ruc: string
  mayorista: boolean
}

export interface PedidoVenta {
  /** Subtotal antes del descuento que se mostró al confirmar. */
  subtotalEsperado?: number
  /** Por unidad (`cantidad`) o, un producto por kilo, por peso (`pesoGramos`: lo que marca la balanza, ya sin el plato). */
  items: { productoId: string; cantidad?: number; pesoGramos?: number }[]
  /** Descuento en guaraníes sobre el total. */
  descuento?: number
  /** Motivo del descuento (o de una venta de Gs. 0). */
  motivoDescuento?: string
  /** Un solo medio por el total (forma corta) … */
  medio?: MedioPago
  /** … o partes positivas, con el efectivo neto si lo hay. El excedente no efectivo requiere vuelto. */
  pagos?: { medio: MedioPago; importe: number; banco?: string; chequeNumero?: string }[]
  recibido?: number | null
  /** Vuelto en efectivo mostrado al cobrar. El servidor comprueba el importe. */
  vuelto?: number
  clienteNombre?: string
  clienteRuc?: string
  clienteDireccion?: string
}

/** Posición de un dato en la hoja preimpresa, en milímetros desde la esquina de arriba a la izquierda. */
export interface PosicionFactura { x: number; y: number }

/**
 * Formato de la factura preimpresa (M12): numeración y dónde va cada dato sobre la hoja de la imprenta. Los márgenes
 * corren todo junto para calibrar con la impresora. La hoja trae original y duplicado: el duplicado repite todo, corrido
 * `duplicado` mm (normalmente solo hacia abajo).
 */
export interface ConfigFactura {
  /** De qué talonario es este formato (cada uno guarda el suyo). */
  talonario: TalonarioId
  /** Versión del formato: 4 = hoja de Chipa Tía (oficio 216 × 330 mm, original y duplicado, medida de la foto enderezada). */
  version: number
  timbrado: string
  /** "001-002": establecimiento y punto de expedición. */
  prefijo: string
  /** Número con el que sigue la numeración (si es más alto que la última factura del sistema). */
  numeroInicial: number
  /** Último número del talonario autorizado (0 = sin límite). */
  numeroFinal: number
  /** Fin de vigencia del timbrado, AAAA-MM-DD ('' = sin control). */
  venceTimbrado: string
  anchoHoja: number
  altoHoja: number
  margenIzquierdo: number
  margenSuperior: number
  tamanoLetra: number
  /** Dónde empieza el duplicado respecto del original (x a la derecha, y hacia abajo). */
  duplicado: PosicionFactura
  fecha: PosicionFactura
  /** La X de «Contado» (las ventas de la caja son al contado). */
  contado: PosicionFactura
  cliente: PosicionFactura
  ruc: PosicionFactura
  direccion: PosicionFactura
  /** Primer renglón del detalle; los siguientes bajan `altoRenglon`. */
  detalle: PosicionFactura
  altoRenglon: number
  maxRenglones: number
  /** Columnas del detalle (x en mm): código e inicio de la descripción a la izquierda; las demás, su borde derecho. */
  columnaCodigo: number
  columnaCantidad: number
  columnaDescripcion: number
  columnaPrecio: number
  columnaExentas: number
  columna5: number
  columna10: number
  /** Fila «Valor parcial» (solo cuenta y), total (x = borde derecho), total en letras y liquidación del IVA. */
  subtotales: PosicionFactura
  total: PosicionFactura
  totalLetras: PosicionFactura
  iva5: PosicionFactura
  iva10: PosicionFactura
  totalIva: PosicionFactura
}

// ---------- Ingresos y egresos (M14) ----------

export interface GastoFijo {
  id: string
  nombre: string
  categoria: string
  importe: number
  diaDelMes: number
  esSueldo: boolean
  activo: boolean
}

/** Estado de un gasto fijo en un mes: si ya se pagó y con qué movimiento. */
export interface GastoFijoMes extends GastoFijo {
  periodo: string
  pagado: boolean
  movimientoId: string | null
  importePagado: number | null
  vence: string
}

export type OrigenIE = 'manual' | 'gasto_fijo' | 'venta' | 'proveedor'

export interface MovimientoIE {
  id: string
  tipo: 'ingreso' | 'egreso'
  dia: string
  concepto: string
  categoria: string
  importe: number
  medio: MedioPago | null
  /** Ventas y pagos a proveedores entran solos (no se cargan a mano). */
  origen: OrigenIE
  usuarioNombre: string | null
  anulado: boolean
  /** Solo en los manuales y gastos fijos. */
  desdeCaja: boolean
}

export interface ResumenIE {
  desde: string
  hasta: string
  /** El supervisor solo ve los egresos por pagos a proveedores. */
  soloProveedores: boolean
  ingresos: number
  egresos: number
  resultado: number
  porDia: { dia: string; ingresos: number; egresos: number }[]
  porCategoria: { tipo: 'ingreso' | 'egreso'; categoria: string; importe: number }[]
  porMedio: { medio: MedioPago; ingresos: number; egresos: number }[]
  movimientos: MovimientoIE[]
}

export interface ReporteDetallado {
  desde: string
  hasta: string
  ventas: {
    cantidad: number
    sinCobro: number
    bruto: number
    descuentos: number
    total: number
    anuladas: number
    ticketPromedio: number
    porMedio: { medio: MedioPago; cantidad: number; importe: number }[]
    porDia: { dia: string; cantidad: number; importe: number }[]
    porProducto: { productoId: string; nombre: string; cantidad: number; pesoGramos: number | null; importe: number }[]
    facturas: number
  }
  cajas: Caja[]
  diferenciasCaja: number | null
  ie: Omit<ResumenIE, 'movimientos' | 'soloProveedores' | 'desde' | 'hasta'>
  sueldos: { pagados: number; pendientes: number; detalle: GastoFijoMes[] }
  gastosFijos: { pagados: number; pendientes: number }
  compras: { total: number; pagado: number; deudaTotal: number }
}
