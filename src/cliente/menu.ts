// Qué opciones muestra la barra lateral para cada rol, agrupadas. Sale de la misma tabla de permisos que las rutas
// (src/shared/permisos.ts), así el menú nunca ofrece una pantalla que el rol no puede abrir.
import type { NombreIcono } from '../components/Iconos'
import { entraASector, puede as puedeRol, veTodosLosSectores, type Quien } from '../shared/permisos'
import type { SectorId } from '../shared/tipos'

export type OpcionMenu = {
  a: string
  texto: string
  icono: NombreIcono
  /** Solo se marca en la ruta exacta (no en las de abajo). */
  exacta?: boolean
  /** Pestaña de la pantalla (?ver=…) con la que se marca; '' es la pestaña que se abre sin ?ver. */
  ver?: string[]
  /** Entrada de un sector (administrador, o productor con varios): al tocarla se elige ese sector y se abre su vista. */
  sector?: SectorId
}

/** Sigla de cada sector (Chipería y Chipitas empiezan igual, así que cada uno tiene la suya). */
export const SIGLA_SECTOR: Record<SectorId, string> = { chiperia: 'CP', chipitas: 'CT', panaderia: 'PA', cocina: 'CO' }

/** Rutas de la vista de un sector que no son de una opción propia del menú (Lotes y Máquinas tienen la suya). */
export function esVistaDeSector(ruta: string) {
  return (ruta === '/sector' || ruta.startsWith('/sector/')) && ruta !== '/sector/envio' && !ruta.startsWith('/sector/lotes') && !ruta.startsWith('/sector/maquinas')
}

export type GrupoMenu = { titulo: string; opciones: OpcionMenu[] }

/**
 * Grupos del menú de un usuario, sin los grupos vacíos. `conLotes`: el sector que se mira trabaja con lotes (Chipería).
 * `sectores`: los que puede mirar (el administrador, todos; el productor, los suyos); hay una entrada por cada uno que
 * lleva a su vista (al productor, solo si tiene más de uno).
 */
export function menuDe(quien: Quien, conLotes: boolean, sectores: { id: SectorId; nombre: string }[] = []): GrupoMenu[] {
  const p = (permiso: Parameters<typeof puedeRol>[1]) => puedeRol(quien, permiso)
  const aSector = (s: { id: SectorId; nombre: string }) => ({ a: '/sector', texto: s.nombre, icono: 'inicio' as const, sector: s.id })
  const grupos: GrupoMenu[] = []
  const agregar = (titulo: string, opciones: (OpcionMenu | false)[]) => {
    const visibles = opciones.filter((o): o is OpcionMenu => Boolean(o))
    if (visibles.length) grupos.push({ titulo, opciones: visibles })
  }

  if (veTodosLosSectores(quien)) {
    // Administrador y supervisor: todo lo de todos los sectores, más la gestión.
    // Administración va primero (pedido de Mati, 2026-11-20), con el Resumen adentro.
    agregar('Administración', [
      p('reportes.ver') && { a: '/admin', texto: 'Resumen', icono: 'resumen', exacta: true },
      p('reportes.ver') && { a: '/admin/reportes', texto: 'Reportes', icono: 'reportes' },
      // Productos, Catálogos (categorías) y Mantenimiento (máquinas y limpieza) son pantallas separadas (Mati, 2026-11-21).
      p('productos.editar') && { a: '/admin/productos', texto: 'Productos', icono: 'productos' },
      p('catalogos.editar') && { a: '/admin/catalogos', texto: 'Catálogos', icono: 'catalogos' },
      p('catalogos.editar') && { a: '/admin/mantenimiento', texto: 'Mantenimiento', icono: 'mantenimiento' },
      p('usuarios.gestionar') && { a: '/admin/usuarios', texto: 'Usuarios', icono: 'usuarios' },
      p('datos.gestionar') && { a: '/admin/datos', texto: 'Datos', icono: 'datos' },
    ])
    agregar('Sectores', entraASector(quien) ? sectores.map(aSector) : [])
    agregar('Producción', [
      p('produccion.ver') && { a: '/admin/registros', texto: 'Producción', icono: 'produccion' },
      p('stock.ver') && { a: '/depositos', texto: 'Depósitos', icono: 'stock' },
      p('stock.mover') && { a: '/sector/envio', texto: 'Envío a sucursal', icono: 'envio' },
      p('historial.ver') && { a: '/admin/historial', texto: 'Salidas', icono: 'historial' },
      p('maquinas.ver') && { a: '/sector/maquinas', texto: 'Máquinas', icono: 'maquinas' },
      p('limpieza.controlar') && { a: '/admin/controles', texto: 'Limpieza y temperatura', icono: 'limpieza' },
      p('lotes.ver') && { a: '/sector/lotes', texto: 'Lotes', icono: 'lotes' },
      p('trazabilidad.ver') && { a: '/trazabilidad', texto: 'Trazabilidad', icono: 'trazabilidad' },
    ])
    agregar('Ventas y compras', [
      p('caja.operar') && { a: '/caja', texto: 'Caja', icono: 'caja' },
      p('clientes.gestionar') && { a: '/admin/clientes', texto: 'Clientes', icono: 'usuarios' },
      p('compras.registrar') && { a: '/compras', texto: 'Compras', icono: 'compras' },
      p('proveedores.gestionar') && { a: '/proveedores', texto: 'Proveedores', icono: 'proveedores' },
      p('ie.completo')
        ? { a: '/finanzas', texto: 'Finanzas', icono: 'dinero' }
        : p('ie.egresos_proveedores') && { a: '/finanzas', texto: 'Egresos', icono: 'dinero' },
    ])
    return grupos
  }

  if (quien.rol === 'productor') {
    // Con varios sectores, primero elige en cuál trabaja.
    if (sectores.length > 1) agregar('Mis sectores', sectores.map(aSector))
    // Las mismas tareas que los botones del inicio de su sector.
    agregar(sectores.length > 1 ? 'En este sector' : 'Mi sector', [
      { a: '/sector', texto: 'Inicio', icono: 'inicio', exacta: true },
      p('produccion.cargar') && { a: '/sector/produccion', texto: 'Registrar producción', icono: 'produccion' },
      p('produccion.corregir_propia') && { a: '/sector/registros', texto: 'Mis cargas de producción', icono: 'registros' },
      p('stock.ver') && { a: '/depositos', texto: 'Depósitos', icono: 'stock' },
      p('stock.mover') && { a: '/sector/salida', texto: 'Sacar para la venta', icono: 'venta' },
      p('stock.mover') && { a: '/sector/envio', texto: 'Envío a sucursal', icono: 'envio' },
      p('historial.ver') && { a: '/sector/historial', texto: 'Historial de salidas', icono: 'historial' },
    ])
    agregar('Control', [
      p('maquinas.ver') && { a: '/sector/maquinas', texto: 'Máquinas y temperatura', icono: 'maquinas' },
      p('limpieza.cargar') && { a: '/sector/limpieza', texto: 'Limpieza', icono: 'limpieza' },
      conLotes && p('lotes.ver') && { a: '/sector/lotes', texto: 'Materia prima y lotes', icono: 'lotes' },
    ])
    agregar('Compras', [p('compras.registrar') && { a: '/compras', texto: 'Compras', icono: 'compras' }])
    return grupos
  }

  // El vendedor de Comedor también tiene el tablero de mesas.
  agregar('Ventas', [
    p('caja.operar') && { a: '/caja', texto: 'Caja', icono: 'caja' },
    p('mesas.operar') && { a: '/mesas', texto: 'Mesas', icono: 'mesas' },
    p('stock.ver')
      ? { a: '/depositos', texto: 'Depósitos', icono: 'stock' }
      : p('stock.ver_caja') && { a: '/depositos', texto: 'Stock de mi caja', icono: 'stock' },
  ])
  return grupos
}
