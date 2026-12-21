import type { CSSProperties } from 'react'
import { Icono } from '../../components/Iconos'
import type { Mesa } from '../../shared/mesas'
import { puestos } from '../../shared/plano-mesas'
import { gs } from '../../shared/dinero'
import '../../styles/plano-mesas.css'

/** El dibujo es solo la referencia visual. Las acciones operan sobre la mesa real y su cuenta. */
export default function PlanoMesas({ mesas, elegida, alElegir }: {
  mesas: Mesa[]
  elegida?: string
  alElegir: (mesa: Mesa) => void
}) {
  return (
    <div className="plano-mesas" role="group" aria-label="Plano del comedor">
      <svg viewBox="0 0 100 150" preserveAspectRatio="none" aria-hidden="true">
        <path className="plano-piso" d="M26 1H99V149H1V85H26Z" />
        <path className="plano-servicio" d="M74 15H99V65H74ZM75 70H99V119H75Z" />
        <path className="plano-muro" d="M26 85V1H99V119H92M99 136V149H1V85H52M69 85H99" />
        <path className="plano-muro" d="M74 15V65M75 70V119H85" />
      </svg>
      <span className="plano-referencia plano-buffet">
        <svg viewBox="0 0 24 24" width="1.65em" height="1.65em" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
          <path d="M2 18h20M4 15a8 8 0 0 1 16 0ZM12 7V4M10 4h4" />
        </svg>
        Buffet
      </span>
      <span className="plano-referencia plano-caja"><Icono nombre="caja" tamano="1.45em" />Caja</span>
      <span className="plano-referencia plano-amandau">
        <svg viewBox="0 0 24 24" width="1.65em" height="1.65em" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
          <path d="M7 11a2 2 0 0 1-1-3.73V7a6 6 0 0 1 12 0v.27A2 2 0 0 1 17 11ZM7 11l5 11 5-11" />
        </svg>
        Amandau
      </span>
      {mesas.map((mesa) => {
        const lugar = puestos[mesa.orden - 1]
        if (!lugar) return null
        const { x, y, forma, xAngosto } = lugar
        const cuenta = mesa.cuenta
        const estado = cuenta ? `Ocupada · ${gs(cuenta.total)}` : 'Libre'
        const etiqueta = `${mesa.nombre} · ${estado}`
        return (
          <button key={mesa.id} type="button" className={`plano-puesto ${forma} ${cuenta ? 'ocupada' : 'libre'}`}
            style={{ '--x': `${x}%`, '--x-angosto': `${xAngosto}%`, top: `${y / 150 * 100}%` } as CSSProperties}
            title={etiqueta} aria-label={etiqueta} aria-pressed={mesa.id === elegida} onClick={() => alElegir(mesa)}>
            <span>{mesa.nombre.match(/^Mesa (\d{1,3})$/i)?.[1] ?? mesa.orden}</span>
          </button>
        )
      })}
    </div>
  )
}
