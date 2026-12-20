import { useState, type ReactNode } from 'react'
import Modal from './Modal'
import { Flecha } from './Volver'
import { diaDeSemana, diaLegible, diaPY, esDiaValido, inicioDeMes, sumarDias } from '../shared/hora'
import '../styles/calendario.css'

interface Fecha {
  valor: string
  hoy: string
  elegir: (dia: string) => void
  minimo?: string
  maximo?: string
  futuro?: boolean
  obligatorio?: boolean
}

const mesLegible = new Intl.DateTimeFormat('es-PY', { month: 'long', year: 'numeric', timeZone: 'UTC' })

function CampoCalendario({ titulo, texto, deshabilitado, opcional, alAbrir, children }: {
  titulo: string; texto: string; deshabilitado?: boolean; opcional?: boolean
  alAbrir?: () => void
  children: (cerrar: () => void) => ReactNode
}) {
  const [abierto, setAbierto] = useState(false)
  const cerrar = () => setAbierto(false)
  return (
    <div className="campo cal-campo">
      <span>{titulo}{opcional && <span className="opcional"> (opcional)</span>}</span>
      <button type="button" className="cal-abrir" disabled={deshabilitado} aria-haspopup="dialog"
        aria-label={`${titulo}: ${texto}`} onClick={() => { alAbrir?.(); setAbierto(true) }}>
        {texto}
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <rect x="3" y="5" width="18" height="16" rx="3" /><path d="M7 2v6m10-6v6M3 11h18" />
        </svg>
      </button>
      {abierto && !deshabilitado && (
        <Modal titulo={`${titulo}: ${texto}`} alCerrar={cerrar}>{children(cerrar)}</Modal>
      )}
    </div>
  )
}

export function SelectorFecha({ titulo, deshabilitado, opcional, ...fecha }: Fecha & {
  titulo: string; deshabilitado?: boolean; opcional?: boolean
}) {
  const texto = fecha.valor ? diaLegible(fecha.valor) : opcional ? 'Sin fecha' : 'Sin límite'
  return (
    <CampoCalendario titulo={titulo} texto={texto} deshabilitado={deshabilitado} opcional={opcional}>
      {(cerrar) => <Calendario {...fecha} elegir={(dia) => { fecha.elegir(dia); cerrar() }} />}
    </CampoCalendario>
  )
}

/** Los dos extremos son inclusivos. Limpiar un filtro quita solo su límite. */
export function RangoFechas({ desde, hasta, setDesde, setHasta, hoy = diaPY(), minimo, obligatorio, deshabilitado }: {
  desde: string; hasta: string; setDesde: (dia: string) => void; setHasta: (dia: string) => void
  hoy?: string; minimo?: string; obligatorio?: boolean; deshabilitado?: boolean
}) {
  const comunes = { hoy, obligatorio, deshabilitado }
  return (
    <>
      <SelectorFecha {...comunes} titulo="Desde" valor={desde} minimo={minimo} maximo={hasta} elegir={setDesde} />
      <SelectorFecha {...comunes} titulo="Hasta" valor={hasta} minimo={desde || minimo} elegir={setHasta} />
    </>
  )
}

export function Calendario({ valor, hoy, elegir, minimo, maximo, futuro, obligatorio }: Fecha) {
  const inicio = esDiaValido(minimo) ? minimo : ''
  const fin = esDiaValido(maximo) && (futuro || maximo < hoy) ? maximo : futuro ? '' : hoy
  const fuera = (dia: string) => dia < inicio || (!!fin && dia > fin)
  const [mes, setMes] = useState(() => {
    const dia = esDiaValido(valor) ? valor : hoy
    return inicioDeMes(dia < inicio ? inicio : fin && dia > fin ? fin : dia)
  })
  const anterior = inicioDeMes(sumarDias(mes, -1))
  const siguiente = inicioDeMes(sumarDias(mes, 31))
  const cantidad = Number(sumarDias(siguiente, -1).slice(-2))
  return (
    <div className="cal-registro">
      <div className="cal-mes">
        <button type="button" aria-label="Mes anterior" disabled={!!inicio && mes <= inicio} onClick={() => setMes(anterior)}><Flecha /></button>
        <strong aria-live="polite">{mesLegible.format(new Date(mes))}</strong>
        <button type="button" aria-label="Mes siguiente" disabled={!!fin && siguiente > fin} onClick={() => setMes(siguiente)}><Flecha derecha /></button>
      </div>
      <div className="cal-grilla">
        {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map((d) => <span key={d}>{d}</span>)}
        {Array.from({ length: cantidad }, (_, i) => {
          const dia = sumarDias(mes, i)
          return (
            <button key={dia} type="button" className="cal-dia" disabled={fuera(dia)}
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
        {!obligatorio && <button type="button" className="btn-discreto" onClick={() => elegir('')}>Limpiar</button>}
        <button type="button" className="btn-discreto" disabled={fuera(hoy)} onClick={() => elegir(hoy)}>Hoy</button>
      </div>
    </div>
  )
}

/** Los gastos fijos se consultan por mes completo, incluso para períodos futuros. */
export function SelectorMes({ valor, elegir }: { valor: string; elegir: (mes: string) => void }) {
  const actual = diaPY().slice(0, 7)
  const [anio, setAnio] = useState(Number(valor.slice(0, 4)))
  const texto = mesLegible.format(new Date(`${valor}-01`))
  return (
    <CampoCalendario titulo="Mes" texto={texto} alAbrir={() => setAnio(Number(valor.slice(0, 4)))}>
      {(cerrar) => {
        const seleccionar = (mes: string) => { elegir(mes); cerrar() }
        return (
          <div className="cal-registro">
            <div className="cal-mes">
              <button type="button" aria-label="Año anterior" onClick={() => setAnio(anio - 1)}><Flecha /></button>
              <strong aria-live="polite">{anio}</strong>
              <button type="button" aria-label="Año siguiente" onClick={() => setAnio(anio + 1)}><Flecha derecha /></button>
            </div>
            <div className="cal-grilla cal-meses">
              {Array.from({ length: 12 }, (_, i) => {
                const mes = `${anio}-${String(i + 1).padStart(2, '0')}`
                const nombre = mesLegible.format(new Date(`${mes}-01`)).split(' ')[0]
                return <button key={mes} type="button" className="cal-dia" aria-pressed={mes === valor}
                  aria-current={mes === actual ? 'date' : undefined} onClick={() => seleccionar(mes)}>{nombre}</button>
              })}
            </div>
            <div className="cal-pie">
              <button type="button" className="btn-discreto" onClick={() => seleccionar(actual)}>Este mes</button>
            </div>
          </div>
        )
      }}
    </CampoCalendario>
  )
}
