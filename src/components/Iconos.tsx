// Íconos de las acciones de la app: SVG en línea, de trazo (sin relleno), que toman el color del texto
// (currentColor) y miden 1em salvo que se pase otro tamaño. Todos comparten la grilla de 24 × 24.
import type { ReactNode } from 'react'

const ENGRANAJE =
  'M10.8 4.8L10.88 2.57L13.12 2.57L13.2 4.8L16.24 6.06L17.88 4.54L19.46 6.12L17.94 7.76L19.2 10.8L21.43 10.88L21.43 13.12L19.2 13.2L17.94 16.24L19.46 17.88L17.88 19.46L16.24 17.94L13.2 19.2L13.12 21.43L10.88 21.43L10.8 19.2L7.76 17.94L6.12 19.46L4.54 17.88L6.06 16.24L4.8 13.2L2.57 13.12L2.57 10.88L4.8 10.8L6.06 7.76L4.54 6.12L6.12 4.54L7.76 6.06z'

const DIBUJOS = {
  // Bandeja con tres chipas y vapor.
  produccion: (
    <>
      <circle cx="6.5" cy="13" r="2.7" />
      <circle cx="12" cy="13" r="2.7" />
      <circle cx="17.5" cy="13" r="2.7" />
      <path d="M2.5 17.5h19l-1.6 3.5H4.1z" />
      <path d="M9 3.5c-1 1-1 2 0 3M12 2.5c-1 1.2-1 2.6 0 3.8M15 3.5c-1 1-1 2 0 3" />
    </>
  ),
  // Copo de nieve: stock guardado en frío.
  stock: (
    <>
      <path d="M12 12L12 2.5M12 12L20.2 7.3M12 12L20.2 16.8M12 12L12 21.5M12 12L3.8 16.8M12 12L3.8 7.2" />
      <path d="M10.2 4.1L12 5.7L13.8 4.1M18 6.5L17.5 8.8L19.8 9.6M19.8 14.4L17.5 15.1L18 17.5M13.8 19.9L12 18.3L10.2 19.9M6 17.5L6.5 15.2L4.2 14.4M4.2 9.6L6.5 8.8L6 6.5" />
    </>
  ),
  // Bolsa con flecha hacia arriba: sale para la venta.
  venta: (
    <>
      <path d="M4.5 8h15l-1.2 12.2a1 1 0 0 1-1 .8H6.7a1 1 0 0 1-1-.8z" />
      <path d="M8.5 8V6.5a3.5 3.5 0 0 1 7 0V8" />
      <path d="M12 17.2v-6M9.2 13.8l2.8-2.8 2.8 2.8" />
    </>
  ),
  // Camioncito de reparto.
  envio: (
    <>
      <path d="M2.5 6.5a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1V16h-12z" />
      <path d="M14.5 9h3.7l3.3 3.6V16h-7z" />
      <circle cx="7" cy="17.8" r="2.1" />
      <circle cx="17.5" cy="17.8" r="2.1" />
    </>
  ),
  // Reloj con flecha que vuelve atrás.
  historial: (
    <>
      <path d="M3.2 12a8.8 8.8 0 1 0 2.6-6.2" />
      <path d="M3.4 3.8v4.6h4.6" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  // Termómetro.
  maquinas: (
    <>
      <path d="M14.2 14.4V5.2a2.2 2.2 0 0 0-4.4 0v9.2a4.2 4.2 0 1 0 4.4 0z" />
      <path d="M12 9.5v7" />
      <circle cx="12" cy="17.2" r="1.1" />
      <path d="M17.5 5.5h2.5M17.5 9h2.5M17.5 12.5h2.5" />
    </>
  ),
  // Balde con brillos.
  limpieza: (
    <>
      <path d="M4.5 10h13l-1.4 10.2a1 1 0 0 1-1 .8H6.9a1 1 0 0 1-1-.8z" />
      <path d="M7.5 10a4 4 0 0 1 7 -2.6" />
      <path d="M18.5 2.5v4M16.5 4.5h4" />
      <path d="M20.7 9.5v2.2M19.6 10.6h2.2" />
    </>
  ),
  // Etiqueta con ojal y código.
  lotes: (
    <>
      <path d="M3 4.2v7.2c0 .3.1.6.3.8l8.4 8.4a1.1 1.1 0 0 0 1.5 0l7-7a1.1 1.1 0 0 0 0-1.5L11.8 3.7a1.1 1.1 0 0 0-.8-.3H3.8a.8.8 0 0 0-.8.8z" />
      <circle cx="7.6" cy="8" r="1.4" />
      <path d="M11.2 12.6l2.8 2.8M13.2 10.6l2.8 2.8" />
    </>
  ),
  // Camino con dos nodos.
  trazabilidad: (
    <>
      <circle cx="5" cy="5" r="2" />
      <circle cx="19" cy="19" r="2" />
      <path d="M7 5h7a3.5 3.5 0 0 1 0 7h-4a3.5 3.5 0 0 0 0 7h7" />
    </>
  ),
  // Tablero con cuatro paneles.
  resumen: (
    <>
      <rect x="3" y="3" width="8" height="10" rx="1.6" />
      <rect x="13" y="3" width="8" height="5.5" rx="1.6" />
      <rect x="13" y="11" width="8" height="10" rx="1.6" />
      <rect x="3" y="15.5" width="8" height="5.5" rx="1.6" />
    </>
  ),
  // Gráfico de barras.
  reportes: (
    <>
      <path d="M3.5 3.5v17h17" />
      <rect x="7" y="12" width="3" height="5.5" rx=".7" />
      <rect x="12" y="7" width="3" height="10.5" rx=".7" />
      <rect x="17" y="10" width="3" height="7.5" rx=".7" />
    </>
  ),
  // Dos personas.
  usuarios: (
    <>
      <circle cx="9" cy="8" r="3.4" />
      <path d="M2.5 20.5v-1a6.5 6.5 0 0 1 13 0v1" />
      <path d="M15.5 4.8a3.4 3.4 0 0 1 0 6.4M18.5 14.2a6.5 6.5 0 0 1 3 5.3v1" />
    </>
  ),
  // Llave inglesa: mantenimiento (máquinas y limpieza).
  mantenimiento: (
    <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9z" />
  ),
  // Lista con viñetas.
  catalogos: (
    <>
      <path d="M9.5 6h11M9.5 12h11M9.5 18h11" />
      <circle cx="4.5" cy="6" r="1.2" />
      <circle cx="4.5" cy="12" r="1.2" />
      <circle cx="4.5" cy="18" r="1.2" />
    </>
  ),
  // Balanza: ajustar lo que hay en stock.
  ajustes: (
    <>
      <path d="M12 3.5v16.5M7 21h10" />
      <path d="M4.5 6.5h15" />
      <path d="M4.5 6.5L2 13.2a3.1 3.1 0 0 0 5 0z" />
      <path d="M19.5 6.5L17 13.2a3.1 3.1 0 0 0 5 0z" />
    </>
  ),
  // Lápiz: registros y correcciones.
  registros: (
    <>
      <path d="M4 20l1-4.5L16.8 3.7a2 2 0 0 1 2.8 0l.7.7a2 2 0 0 1 0 2.8L8.5 19z" />
      <path d="M14.5 6l3.5 3.5M4 20l4.5-1" />
    </>
  ),
  // Portapapeles con tilde: controles.
  controles: (
    <>
      <rect x="4.5" y="4.5" width="15" height="17" rx="2" />
      <path d="M9 4.5V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v.5a.5.5 0 0 1-.5.5h-5a.5.5 0 0 1-.5-.5z" />
      <path d="M8.5 13.5l2.5 2.5 4.5-5" />
    </>
  ),
  // Cilindro de base de datos.
  datos: (
    <>
      <ellipse cx="12" cy="5.5" rx="8" ry="3" />
      <path d="M4 5.5v13c0 1.7 3.6 3 8 3s8-1.3 8-3v-13" />
      <path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" />
    </>
  ),
  // Engranaje.
  configuracion: (
    <>
      <path d={ENGRANAJE} />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  // Carrito: compras a proveedores.
  compras: (
    <>
      <path d="M2.5 3.5h2.6l2.3 11.2a1.3 1.3 0 0 0 1.3 1h8.7a1.3 1.3 0 0 0 1.3-1l1.6-7.2H6" />
      <circle cx="9.5" cy="19.6" r="1.4" />
      <circle cx="17" cy="19.6" r="1.4" />
    </>
  ),
  // Caja registradora.
  caja: (
    <>
      <path d="M3.5 13.5h17v6.5a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1z" />
      <path d="M5.5 13.5l1.5-6h10l1.5 6" />
      <path d="M9 4h6v3.5H9zM7 17.2h10" />
    </>
  ),
  // Mesa con dos sillas, vista desde arriba.
  mesas: (
    <>
      <rect x="3" y="7" width="18" height="10" rx="2" />
      <path d="M8 7V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v3M8 17v3a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-3" />
    </>
  ),
  // Billete: ingresos y egresos.
  dinero: (
    <>
      <rect x="2.5" y="6" width="19" height="12" rx="1.5" />
      <circle cx="12" cy="12" r="2.6" />
      <path d="M6 9.5v5M18 9.5v5" />
    </>
  ),
  // ——— Acciones de botones (reemplazan a los botones con forma de link) ———
  editar: (
    <>
      <path d="M4 20h4L19 9l-4-4L4 16z" />
      <path d="M13 7l4 4" />
    </>
  ),
  desactivar: (
    <>
      <path d="M12 3v8" />
      <path d="M6.6 6.6a8 8 0 1 0 10.8 0" />
    </>
  ),
  activar: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8 12.5l2.8 2.8L16.5 9.5" />
    </>
  ),
  ver: (
    <>
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  cuenta: (
    <>
      <path d="M6 3h9l4 4v14H6z" />
      <path d="M14 3v5h5" />
      <path d="M9 12h7M9 16h5" />
    </>
  ),
  anular: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M5.7 5.7l12.6 12.6" />
    </>
  ),
  cancelar: <path d="M6 6l12 12M18 6L6 18" />,
  imprimir: (
    <>
      <path d="M7 9V3h10v6" />
      <rect x="3" y="9" width="18" height="8" rx="1.5" />
      <path d="M7 14h10v7H7z" />
    </>
  ),
  basurero: (
    <>
      <path d="M4 7h16" />
      <path d="M9 7V4h6v3" />
      <path d="M6 7l1 13h10l1-13" />
      <path d="M10 11v6M14 11v6" />
    </>
  ),
  descargar: (
    <>
      <path d="M12 4v11" />
      <path d="M7 10l5 5 5-5" />
      <path d="M4 20h16" />
    </>
  ),
  foto: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <circle cx="9" cy="10" r="1.8" />
      <path d="M21 16l-5-5-8 8" />
    </>
  ),
  salir: (
    <>
      <path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4" />
      <path d="M10 8l-4 4 4 4" />
      <path d="M6 12h10" />
    </>
  ),
  volver: (
    <>
      <path d="M19 12H5" />
      <path d="M11 6l-6 6 6 6" />
    </>
  ),
  arriba: (
    <>
      <path d="M12 19V5" />
      <path d="M6 11l6-6 6 6" />
    </>
  ),
  abajo: (
    <>
      <path d="M12 5v14" />
      <path d="M6 13l6 6 6-6" />
    </>
  ),
  quitarFiltros: (
    <>
      <path d="M3 5h14l-5.5 7v6l-3 1.5V12z" />
      <path d="M16 14l5 5M21 14l-5 5" />
    </>
  ),
  check: <path d="M5 12.5l4.5 4.5L19 7" />,
  checkTodo: (
    <>
      <path d="M2 12.5l4.5 4.5L16 7" />
      <path d="M11.5 16.5l.5.5L22 7" />
    </>
  ),
  candado: (
    <>
      <rect x="5" y="11" width="14" height="10" rx="1.5" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </>
  ),
  candadoAbierto: (
    <>
      <rect x="5" y="11" width="14" height="10" rx="1.5" />
      <path d="M8 11V7a4 4 0 0 1 7.6-1.7" />
    </>
  ),
  clave: (
    <>
      <circle cx="8" cy="15" r="4" />
      <path d="M10.8 12.2L20 3M16.5 6.5l3 3M14 9l2 2" />
    </>
  ),
  enlace: (
    <>
      <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
      <path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
    </>
  ),
  mas: <path d="M12 5v14M5 12h14" />,
  buscar: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16l4.5 4.5" />
    </>
  ),
  // ——— Menú lateral ———
  // Tres rayas: abre el menú en el celular.
  menu: <path d="M4 6.5h16M4 12h16M4 17.5h16" />,
  // Panel con la columna izquierda: plegar o desplegar la barra lateral.
  plegar: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M9 4v16" />
      <path d="M15.5 9.5L13 12l2.5 2.5" />
    </>
  ),
  desplegar: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M9 4v16" />
      <path d="M13 9.5l2.5 2.5-2.5 2.5" />
    </>
  ),
  // Caja de cartón: productos.
  productos: (
    <>
      <path d="M12 2.8l8.5 4.6v9.2L12 21.2l-8.5-4.6V7.4z" />
      <path d="M3.5 7.4L12 12l8.5-4.6M12 12v9.2" />
      <path d="M7.8 5.1l8.5 4.6" />
    </>
  ),
  // Casita: inicio del sector.
  inicio: (
    <>
      <path d="M3.5 11L12 3.5l8.5 7.5" />
      <path d="M5.5 9.5V20a1 1 0 0 0 1 1h4v-6h3v6h4a1 1 0 0 0 1-1V9.5" />
    </>
  ),
  // Local con toldo: proveedores.
  proveedores: (
    <>
      <path d="M3.5 9.5L5 4h14l1.5 5.5" />
      <path d="M3.5 9.5a2.8 2.8 0 0 0 5.67 0 2.8 2.8 0 0 0 5.66 0 2.8 2.8 0 0 0 5.67 0z" />
      <path d="M5 12.3V20h14v-7.7M10 20v-4.5h4V20" />
    </>
  ),
} satisfies Record<string, ReactNode>

export type NombreIcono = keyof typeof DIBUJOS

type Props = {
  nombre: NombreIcono
  /** Tamaño en px o en cualquier unidad CSS; sin él, 1em (hereda el tamaño del texto). */
  tamano?: number | string
  className?: string
}

export function Icono({ nombre, tamano = '1em', className }: Props) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={tamano}
      height={tamano}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {DIBUJOS[nombre]}
    </svg>
  )
}

type Corto = Omit<Props, 'nombre'>
export const IconoProduccion = (p: Corto) => <Icono nombre="produccion" {...p} />
export const IconoStock = (p: Corto) => <Icono nombre="stock" {...p} />
export const IconoVenta = (p: Corto) => <Icono nombre="venta" {...p} />
export const IconoEnvio = (p: Corto) => <Icono nombre="envio" {...p} />
export const IconoHistorial = (p: Corto) => <Icono nombre="historial" {...p} />
export const IconoMaquinas = (p: Corto) => <Icono nombre="maquinas" {...p} />
export const IconoLimpieza = (p: Corto) => <Icono nombre="limpieza" {...p} />
export const IconoLotes = (p: Corto) => <Icono nombre="lotes" {...p} />
export const IconoTrazabilidad = (p: Corto) => <Icono nombre="trazabilidad" {...p} />
export const IconoResumen = (p: Corto) => <Icono nombre="resumen" {...p} />
export const IconoReportes = (p: Corto) => <Icono nombre="reportes" {...p} />
export const IconoUsuarios = (p: Corto) => <Icono nombre="usuarios" {...p} />
export const IconoCatalogos = (p: Corto) => <Icono nombre="catalogos" {...p} />
export const IconoAjustes = (p: Corto) => <Icono nombre="ajustes" {...p} />
export const IconoRegistros = (p: Corto) => <Icono nombre="registros" {...p} />
export const IconoControles = (p: Corto) => <Icono nombre="controles" {...p} />
export const IconoDatos = (p: Corto) => <Icono nombre="datos" {...p} />
export const IconoConfiguracion = (p: Corto) => <Icono nombre="configuracion" {...p} />
