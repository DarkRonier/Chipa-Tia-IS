import { useState } from 'react'
import Modal from '../../components/Modal'
import { Flecha } from '../../components/Volver'
import { diaDeSemana, diaLegible, inicioDeMes, sumarDias } from '../../shared/hora'

interface Fecha {
  valor: string
  hoy: string
  elegir: (dia: string) => void
}

const mesLegible = new Intl.DateTimeFormat('es-PY', { month: 'long', year: 'numeric', timeZone: 'UTC' })

export default function FechaRegistro({ titulo, valor, hoy, elegir }: Fecha & { titulo: string }) {
  const [abierto, setAbierto] = useState(false)
  const texto = valor ? diaLegible(valor) : 'Sin límite'
  return (
    <div className="campo">
      <span>{titulo}</span>
      <button type="button" className="cal-abrir" aria-haspopup="dialog" aria-label={`${titulo}: ${texto}`} onClick={() => setAbierto(true)}>
        {texto}
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <rect x="3" y="5" width="18" height="16" rx="3" /><path d="M7 2v6m10-6v6M3 11h18" />
        </svg>
      </button>
      {abierto && (
        <Modal titulo={`${titulo}: ${texto}`} alCerrar={() => setAbierto(false)}>
          <Calendario valor={valor} hoy={hoy} elegir={(dia) => { elegir(dia); setAbierto(false) }} />
        </Modal>
      )}
    </div>
  )
}

export function Calendario({ valor, hoy, elegir }: Fecha) {
  const [mes, setMes] = useState(() => inicioDeMes(valor || hoy))
  const anterior = inicioDeMes(sumarDias(mes, -1))
  const siguiente = inicioDeMes(sumarDias(mes, 31))
  const cantidad = Number(sumarDias(siguiente, -1).slice(-2))
  return (
    <div className="cal-registro">
      <div className="cal-mes">
        <button type="button" aria-label="Mes anterior" onClick={() => setMes(anterior)}><Flecha /></button>
        <strong aria-live="polite">{mesLegible.format(new Date(mes))}</strong>
        <button type="button" aria-label="Mes siguiente" disabled={siguiente > hoy} onClick={() => setMes(siguiente)}><Flecha derecha /></button>
      </div>
      <div className="cal-grilla">
        {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map((d) => <span key={d}>{d}</span>)}
        {Array.from({ length: cantidad }, (_, i) => {
          const dia = sumarDias(mes, i)
          return (
            <button key={dia} type="button" className="cal-dia" disabled={dia > hoy}
              style={i === 0 ? { gridColumnStart: diaDeSemana(mes) + 1 } : undefined}
              aria-label={diaLegible(dia)} aria-current={dia === hoy ? 'date' : undefined}
              aria-pressed={dia === valor} onClick={() => elegir(dia)}>{i + 1}</button>
          )
        })}
      </div>
      <div className="cal-guia">
        <span>Disponible</span><span>Hoy</span><span>Selección</span>
      </div>
      <div className="cal-pie">
        <button type="button" className="btn-discreto" onClick={() => elegir('')}>Limpiar</button>
        <button type="button" className="btn-discreto" onClick={() => elegir(hoy)}>Hoy</button>
      </div>
    </div>
  )
}
