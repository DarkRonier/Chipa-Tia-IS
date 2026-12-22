// G03 y F04–F05 para el administrador: limpiezas del sector elegido en la pantalla (o de todos) con el
// "Controlado por" de la planilla en papel, y las lecturas de máquinas con las temperaturas fuera de
// rango y las fallas en rojo. Filtros por sector y fechas.
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ErrorDeApi, post } from '../../cliente/api'
import { useSectores } from '../../cliente/catalogo'
import { invalidar, useAccion, useConsulta } from '../../cliente/consultas'
import { usePuede } from '../../cliente/sesion'
import { RangoFechas } from '../../components/Fecha'
import { Aviso, ConDatos } from '../../components/Estado'
import { SelectorSector } from '../../components/Layout'
import { diaPY, esDiaValido, fechaHoraPY, inicioDeMes, sumarDias } from '../../shared/hora'
import { SECTOR_IDS, type Lectura, type Limpieza, type SectorId } from '../../shared/tipos'
import { TarjetaLimpieza } from '../sector/Limpieza'
import { TablaLecturas } from '../sector/Maquinas'
import '../../styles/controles.css'
import BotonIcono from '../../components/BotonIcono'

type Vista = 'limpieza' | 'temperaturas'
type Rango = 'hoy' | 'semana' | 'mes'

function rango(r: Rango, hoy: string): [string, string] {
  if (r === 'hoy') return [hoy, hoy]
  if (r === 'semana') return [sumarDias(hoy, -6), hoy]
  return [inicioDeMes(hoy), hoy]
}

const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`

export type FiltroControles = {
  sector: SectorId | undefined
  desde: string
  hasta: string
}

export default function Controles() {
  const sectores = useSectores()
  const [params, setParams] = useSearchParams()
  const vista: Vista = params.get('ver') === 'temperaturas' ? 'temperaturas' : 'limpieza'
  const hoy = diaPY()
  // Reportes manda el rango exacto. Resumen solo manda el pendiente más viejo: ampliar los 7 días si hace falta.
  const pedido = params.get('desde')
  const fin = params.get('hasta')
  const semana = rango('semana', hoy)[0]
  const desde = esDiaValido(pedido) && (esDiaValido(fin) || pedido < semana) ? pedido : semana
  const hasta = esDiaValido(fin) ? fin : hoy
  const sector = SECTOR_IDS.find((id) => id === params.get('sector'))
  const rangoMal = desde > hasta
  const filtro: FiltroControles = { sector, desde, hasta }
  const fijar = (cambio: Partial<FiltroControles> & { ver?: Vista }) => {
    const { sector: id, desde: d, hasta: h, ver } = { ...filtro, ver: vista, ...cambio }
    setParams({ desde: d, hasta: h, ...(id && { sector: id }), ...(ver === 'temperaturas' && { ver }) }, { replace: true })
  }

  const elegido = (['hoy', 'semana', 'mes'] as Rango[]).find((r) => {
    const [d, h] = rango(r, hoy)
    return d === desde && h === hasta
  })

  return (
    <>
      <h1>Limpieza y temperatura</h1>
      <div className="segmentado" role="group" aria-label="Qué controlar">
        {([['limpieza', 'Limpieza'], ['temperaturas', 'Temperaturas y máquinas']] as [Vista, string][]).map(([v, t]) => (
          <button
            key={v} type="button" aria-pressed={vista === v} className={vista === v ? 'activo' : ''}
            onClick={() => fijar({ ver: v })}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="tarjeta ctl-filtros ctl-cuatro">
        <div className="campo ctl-ancho">
          <span>Sector</span>
          <SelectorSector
            todos={{ activo: !sector, cambiar: (todos) => { if (todos) fijar({ sector: undefined }) } }}
            filtro={{ id: sector, elegir: (id) => fijar({ sector: id }) }}
          />
        </div>
        <div className="campo ctl-ancho">
          <span>Período</span>
          <div className="segmentado chico" role="group" aria-label="Período">
            {([['hoy', 'Hoy'], ['semana', '7 días'], ['mes', 'Este mes']] as [Rango, string][]).map(([r, t]) => (
              <button
                key={r} type="button" aria-pressed={elegido === r} className={elegido === r ? 'activo' : ''}
                onClick={() => {
                  const [d, h] = rango(r, hoy)
                  fijar({ desde: d, hasta: h })
                }}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
        <RangoFechas desde={desde} hasta={hasta} obligatorio setDesde={(d) => fijar({ desde: d })} setHasta={(h) => fijar({ hasta: h })} />
      </div>

      {rangoMal ? (
        <Aviso>La fecha desde no puede ser posterior a la fecha hasta.</Aviso>
      ) : vista === 'limpieza' ? (
        <ControlLimpiezas filtro={filtro} nombreSector={sectores.nombre} />
      ) : (
        <ControlTemperaturas filtro={filtro} nombreSector={sector ? undefined : sectores.nombre} />
      )}
    </>
  )
}

// ---------- Limpiezas: "Controlado por" ----------

function ControlLimpiezas({ filtro, nombreSector }: { filtro: FiltroControles; nombreSector: (s: SectorId) => string }) {
  const [soloPendientes, setSoloPendientes] = useState(true)
  const [hecho, setHecho] = useState<string | null>(null)
  // El visto bueno, solo con `limpieza.controlar` (revisión 2026-11-30, I6): sin él no se ofrece el botón.
  const controla = usePuede()('limpieza.controlar')
  const consulta = useConsulta<Limpieza[]>('/limpiezas', { ...filtro })
  const alControlar = (l: Limpieza) =>
    setHecho(`Controlaste ${l.areaNombre} (${nombreSector(l.sector)}) del ${fechaHoraPY(l.fecha)}.`)

  return (
    <ConDatos consulta={consulta}>
      {(todas) => {
        // Las anuladas no esperan visto bueno.
        const pendientes = todas.filter((l) => !l.controladoPor && !l.anuladaEn)
        const completas = pendientes.filter((l) => !l.marcas.some((m) => m.marca === '-'))
        const individuales = pendientes.length - completas.length
        const lista = soloPendientes ? pendientes : todas
        return (
          <>
            <div className="segmentado chico" role="group" aria-label="Qué limpiezas ver">
              <button type="button" aria-pressed={soloPendientes} className={soloPendientes ? 'activo' : ''} onClick={() => setSoloPendientes(true)}>
                Sin controlar ({pendientes.length})
              </button>
              <button type="button" aria-pressed={!soloPendientes} className={!soloPendientes ? 'activo' : ''} onClick={() => setSoloPendientes(false)}>
                Todas ({todas.length})
              </button>
            </div>
            <Aviso tipo="ok">{hecho}</Aviso>
            {controla && soloPendientes && individuales > 0 && (
              <p className="suave chico">Para revisar una por una: {plural(individuales, 'planilla', 'planillas')} con tareas sin hacer.</p>
            )}
            {controla && soloPendientes && completas.length > 1 && (
              <ControlarTodas
                key={completas.map((l) => l.id).join(',')}
                lista={completas}
                alTerminar={(n) => setHecho(n === 1 ? 'Controlaste 1 limpieza.' : `Controlaste ${n} limpiezas.`)}
              />
            )}
            {lista.length === 0 ? (
              <p className="suave">
                {soloPendientes && todas.length > 0
                  ? 'Todas las limpiezas de estas fechas ya están controladas.'
                  : 'No hay limpiezas cargadas en estas fechas.'}
              </p>
            ) : (
              <>
                <p className="suave chico ctl-resumen">
                  {plural(lista.length, 'reporte', 'reportes')}
                  {' · '}
                  {plural(lista.filter((l) => !l.anuladaEn).reduce((s, l) => s + l.marcas.filter((m) => m.marca === '-').length, 0), 'tarea sin hacer', 'tareas sin hacer')}
                </p>
                {lista.map((l) => (
                  <TarjetaLimpieza
                    key={l.id} l={l} nombreSector={nombreSector(l.sector)}
                    accion={l.controladoPor || !controla ? undefined : <BotonControlar l={l} alControlar={alControlar} />}
                  />
                ))}
              </>
            )}
          </>
        )
      }}
    </ConDatos>
  )
}

function BotonControlar({ l, alControlar }: { l: Limpieza; alControlar: (l: Limpieza) => void }) {
  const controlar = useAccion(async () => {
    try {
      return await post<Limpieza>(`/limpiezas/${l.id}/control`)
    } catch (e) {
      // Ya la controló otra persona: se recarga para mostrar quién.
      if (e instanceof ErrorDeApi && e.codigo === 'ya_controlada') invalidar()
      throw e
    }
  }, 'limpieza')
  return (
    <>
      <Aviso>{controlar.error}</Aviso>
      <button
        type="button" className="btn-secundario" disabled={controlar.enviando}
        onClick={async () => {
          const r = await controlar.ejecutar()
          if (r) alControlar(r)
        }}
      >
        {controlar.enviando ? 'Guardando…' : 'Controlar'}
      </button>
    </>
  )
}

/** Visto bueno solo a las planillas completas, con confirmación en la misma pantalla. */
function ControlarTodas({ lista, alTerminar }: { lista: Limpieza[]; alTerminar: (n: number) => void }) {
  const [confirmar, setConfirmar] = useState(false)
  const controlar = useAccion(async (ids: string[]) => {
    let n = 0
    try {
      for (const id of ids) {
        try {
          await post<Limpieza>(`/limpiezas/${id}/control?enGrupo=1`)
          n++
        } catch (e) {
          // Si otra persona la controló mientras tanto, se sigue con las demás.
          if (!(e instanceof ErrorDeApi && e.codigo === 'ya_controlada')) throw e
        }
      }
    } catch (e) {
      // Las que ya se controlaron quedan: se recarga la lista para mostrarlo.
      invalidar()
      throw e
    }
    return n
  }, 'limpieza')
  const n = lista.length

  if (!confirmar) {
    return (
      <div className="fila-acciones">
        <BotonIcono icono="checkTodo" texto={`Controlar las ${n} completas`} palabra="Controlar completas" tono="positivo" onClick={() => setConfirmar(true)} />
      </div>
    )
  }
  return (
    <div className="tarjeta ctl-confirmar">
      <p>
        ¿Das el visto bueno a las <strong>{n} planillas completas</strong>? Las que tienen tareas sin hacer quedan pendientes.
      </p>
      <Aviso>{controlar.error}</Aviso>
      <div className="fila-acciones">
        <button
          type="button" className="btn-primario" disabled={controlar.enviando}
          onClick={async () => {
            const r = await controlar.ejecutar(lista.map((l) => l.id))
            if (r !== undefined) {
              setConfirmar(false)
              alTerminar(r)
            }
          }}
        >
          {controlar.enviando ? 'Guardando…' : `Sí, controlar las ${n}`}
        </button>
        <BotonIcono icono="cancelar" texto="Cancelar" palabra="Cancelar" disabled={controlar.enviando} onClick={() => setConfirmar(false)} />
      </div>
    </div>
  )
}

// ---------- Temperaturas y estado de las máquinas ----------

const conProblema = (l: Lectura) => l.fueraDeRango || l.estado !== 'funciona'

type VistaLecturas = 'ultimas' | 'problemas' | 'todas'

/** La lectura más reciente de cada máquina (la lista viene de la más nueva a la más vieja). */
function ultimaPorMaquina(lecturas: Lectura[]): Lectura[] {
  const vistas = new Set<string>()
  return lecturas.filter((l) => {
    if (vistas.has(l.maquinaId)) return false
    vistas.add(l.maquinaId)
    return true
  })
}

function ControlTemperaturas({ filtro, nombreSector }: { filtro: FiltroControles; nombreSector?: (s: SectorId) => string }) {
  // Lo que más se mira es cómo está cada máquina ahora: la última lectura de cada una (Mati, 2026-11-24).
  // El historial completo sigue a un toque.
  const [ver, setVer] = useState<VistaLecturas>('ultimas')
  const consulta = useConsulta<Lectura[]>('/lecturas', { ...filtro })

  return (
    <ConDatos consulta={consulta}>
      {(todas) => {
        const ultimas = ultimaPorMaquina(todas)
        const problemas = todas.filter(conProblema)
        const base = ver === 'ultimas' ? ultimas : todas
        const fuera = base.filter((l) => l.fueraDeRango).length
        const fallas = base.filter((l) => l.estado !== 'funciona').length
        const lista = ver === 'ultimas' ? ultimas : ver === 'problemas' ? problemas : todas
        const opciones: [VistaLecturas, string][] = [
          ['ultimas', `Última de cada máquina (${ultimas.length})`],
          ['problemas', `Fuera de rango o con fallas (${problemas.length})`],
          ['todas', `Historial completo (${todas.length})`],
        ]
        return (
          <>
            <div className="segmentado chico" role="group" aria-label="Qué lecturas ver">
              {opciones.map(([v, t]) => (
                <button key={v} type="button" aria-pressed={ver === v} className={ver === v ? 'activo' : ''} onClick={() => setVer(v)}>
                  {t}
                </button>
              ))}
            </div>
            <p className="suave chico ctl-resumen">
              {ver === 'ultimas' ? plural(ultimas.length, 'máquina', 'máquinas') : plural(todas.length, 'lectura', 'lecturas')}
              {' · '}
              <span className={fuera ? 'rojo' : ''}>{plural(fuera, 'fuera de rango', 'fuera de rango')}</span>
              {' · '}
              <span className={fallas ? 'rojo' : ''}>{plural(fallas, 'con fallas o fuera de servicio', 'con fallas o fuera de servicio')}</span>
            </p>
            {ver === 'ultimas' && lista.length > 0 && (
              <p className="suave chico">Tocá una máquina para ver todas sus lecturas.</p>
            )}
            {lista.length === 0 ? (
              <p className="suave">
                {ver === 'problemas' && todas.length > 0
                  ? 'Ninguna lectura de estas fechas quedó fuera de rango ni con fallas.'
                  : 'No hay lecturas cargadas en estas fechas.'}
              </p>
            ) : (
              <TablaLecturas lecturas={lista} conMaquina nombreSector={nombreSector} enlaceMaquina={ver === 'ultimas'} />
            )}
          </>
        )
      }}
    </ConDatos>
  )
}
