// Botón de una acción con su ícono (editar, desactivar, anular, imprimir…). Reemplaza a los botones con forma de link.
// El texto completo de la acción queda como cartel al pasar el mouse (title) y para lectores de pantalla. Con `palabra`
// (I15, revisión del 30/11) se ve además una palabra corta al lado del ícono («Editar», «Contraseña», «Desactivar»):
// en el celular no hay mouse para ver el cartel, así que las acciones que cambian datos tienen que llevarla.
import type { ButtonHTMLAttributes } from 'react'
import { Link, type LinkProps } from 'react-router-dom'
import { Icono, type NombreIcono } from './Iconos'

type Tono = 'normal' | 'peligro' | 'positivo'

interface Props extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'title'> {
  icono: NombreIcono
  /** Qué hace el botón: es el cartel al pasar el mouse y lo que lee el lector de pantalla. */
  texto: string
  /** Palabra corta que se ve al lado del ícono («Editar»). Conviene que `texto` empiece con ella. */
  palabra?: string
  tono?: Tono
  /** Para los que abren y cierran algo (por ejemplo, la cuenta de un proveedor): se ve presionado. */
  presionado?: boolean
}

const clases = (tono: Tono, presionado?: boolean, palabra?: string, extra?: string) =>
  ['btn-icono-accion', palabra && 'con-palabra', tono !== 'normal' && tono, presionado && 'presionado', extra].filter(Boolean).join(' ')

export default function BotonIcono({ icono, texto, palabra, tono = 'normal', presionado, className, type = 'button', ...resto }: Props) {
  return (
    <button
      type={type} className={clases(tono, presionado, palabra, className)} title={texto} aria-label={texto}
      aria-pressed={presionado} {...resto}
    >
      <Icono nombre={icono} />
      {palabra && <span className="btn-icono-palabra" aria-hidden="true">{palabra}</span>}
    </button>
  )
}

/** Igual que BotonIcono pero navega a otra página. */
export function LinkIcono({ icono, texto, palabra, tono = 'normal', className, ...resto }: Omit<LinkProps, 'children' | 'title'> & {
  icono: NombreIcono; texto: string; palabra?: string; tono?: Tono
}) {
  return (
    <Link className={clases(tono, false, palabra, className)} title={texto} aria-label={texto} {...resto}>
      <Icono nombre={icono} />
      {palabra && <span className="btn-icono-palabra" aria-hidden="true">{palabra}</span>}
    </Link>
  )
}

/** Fila de botones con ícono, alineados y con un poco de aire entre ellos. */
export function Acciones({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={`acciones-icono${className ? ` ${className}` : ''}`}>{children}</div>
}
