// Botones de página de las tablas paginadas (Productos, detalle de un depósito): anterior, números y siguiente.
import { botonesPagina } from '../cliente/productos'
import { Flecha } from './Volver'
import '../styles/productos.css'

export default function Paginacion({ actual, paginas, ir }: { actual: number; paginas: number; ir: (n: number) => void }) {
  if (paginas <= 1) return null
  return (
    <nav className="prod-paginas" aria-label="Páginas de la tabla">
      <button type="button" className="prod-pag" disabled={actual === 1} onClick={() => ir(actual - 1)} aria-label="Página anterior"><Flecha /></button>
      {botonesPagina(actual, paginas).map((n, i) =>
        n === null ? <span key={`s${i}`} className="prod-pag-salto" aria-hidden="true">…</span> : (
          <button
            key={n} type="button" className={`prod-pag${n === actual ? ' actual' : ''}`}
            aria-current={n === actual ? 'page' : undefined} aria-label={`Página ${n}`} onClick={() => ir(n)}
          >
            {n}
          </button>
        ))}
      <button type="button" className="prod-pag" disabled={actual === paginas} onClick={() => ir(actual + 1)} aria-label="Página siguiente"><Flecha derecha /></button>
    </nav>
  )
}
