// Ventana modal con <dialog> del navegador: tapa la pantalla, atrapa el foco del teclado y se cierra con Escape,
// con la X o tocando fuera. Al cerrarse devuelve el foco al botón que la abrió (lo hace el navegador).
import { useId, useLayoutEffect, useRef, type ReactNode } from 'react'
import { Icono } from './Iconos'
import '../styles/modal.css'

export default function Modal({ titulo, alCerrar, children, ancho = 'normal', mostrarCerrar = true, compacto = false }: {
  titulo: string
  alCerrar: () => void
  children: ReactNode
  ancho?: 'normal' | 'grande'
  mostrarCerrar?: boolean
  compacto?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  const cerrar = useRef(alCerrar)
  cerrar.current = alCerrar

  // Cerrar antes de retirar el dialog del DOM para que el navegador devuelva el foco.
  useLayoutEffect(() => {
    const d = ref.current
    if (d && !d.open) d.showModal?.()
    return () => d?.close?.()
  }, [])

  return (
    <dialog
      ref={ref} className={`modal modal-${ancho}${compacto ? ' modal-compacto' : ''} no-imprimir`} aria-labelledby={id}
      onCancel={(e) => { e.preventDefault(); cerrar.current() }}
      // Tocar el fondo oscuro (fuera de la caja) cierra; el clic dentro de la caja tiene otro target.
      onMouseDown={(e) => { if (e.target === e.currentTarget) cerrar.current() }}
    >
      <div className="modal-caja">
        <header className="modal-cabeza">
          <h2 id={id}>{titulo}</h2>
          {mostrarCerrar && (
            <button type="button" className="modal-cerrar" aria-label="Cerrar" title="Cerrar" onClick={() => cerrar.current()}>
              <Icono nombre="cancelar" />
            </button>
          )}
        </header>
        {children}
      </div>
    </dialog>
  )
}
