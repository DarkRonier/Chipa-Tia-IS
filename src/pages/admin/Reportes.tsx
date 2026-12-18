// H01–H04: reporte del administrador para cualquier rango de fechas (todos los sectores o uno), exportación
// a Excel y envío de un resumen de prueba por correo. El enlace del correo abre esta pantalla con
// ?desde=…&hasta=… (si hace falta entrar primero, se recuerda el enlace hasta después del login).
import { SECTORES_CON_LOTES } from '../../shared/permisos'
import { useEffect, useState, type ReactNode } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { post } from '../../cliente/api'
import { useSectores } from '../../cliente/catalogo'
import { mensajeDe, useAccion, useConsulta } from '../../cliente/consultas'
import { usePuede } from '../../cliente/sesion'
import { nombreArchivoReporte } from '../../cliente/imprimir'
import { celdaDia, celdaFechaHora, descargarExcel, negrita, type Celda, type Hoja } from '../../cliente/excel'
import { Aviso, ConDatos } from '../../components/Estado'
import { BotonPDF, EncabezadoImpresion } from '../../components/Impresion'
import {
  diaLegible, diaPY, esDiaValido, fechaHoraPY, inicioDeMes, inicioDeSemana, rangoResumen, sumarDias,
} from '../../shared/hora'
import {
  NOMBRE_ESTADO, NOMBRE_MOMENTO, NOMBRE_TIPO_INCIDENCIA, SECTOR_IDS, cantidadConUnidad, nombreSalida, textoUsoMP,
  type Configuracion, type Incidencia, type Lectura, type PeriodoResumen, type Reporte, type ResumenCorreo, type SectorId,
} from '../../shared/tipos'
import '../../styles/reportes.css'
import BotonIcono from '../../components/BotonIcono'

type Atajo = 'hoy' | 'ayer' | 'semana' | 'semanaPasada' | 'mes' | 'mesPasado'
const ATAJOS: [Atajo, string][] = [
  ['hoy', 'Hoy'], ['ayer', 'Ayer'], ['semana', 'Esta semana'], ['semanaPasada', 'Semana pasada'], ['mes', 'Este mes'], ['mesPasado', 'Mes pasado'],
]

function rangoDe(a: Atajo, hoy: string): [string, string] {
  switch (a) {
    case 'hoy': return [hoy, hoy]
    case 'ayer': return [sumarDias(hoy, -1), sumarDias(hoy, -1)]
    case 'semana': return [inicioDeSemana(hoy), hoy]
    case 'semanaPasada': {
      const r = rangoResumen('semanal', hoy)
      return [r.desde, r.hasta]
    }
    case 'mes': return [inicioDeMes(hoy), hoy]
    case 'mesPasado': {
      const r = rangoResumen('mensual', hoy)
      return [r.desde, r.hasta]
    }
  }
}

const num = (n: number) => n.toLocaleString('es-PY')
const grados = (t: number | null) => (t === null ? '—' : `${String(t).replace('.', ',').replace('-', '−')} °C`)
const periodoLegible = (desde: string, hasta: string) =>
  desde === hasta ? `el ${diaLegible(desde)}` : `del ${diaLegible(desde)} al ${diaLegible(hasta)}`

export default function Reportes() {
  const hoy = diaPY()
  const [params, setParams] = useSearchParams()
  const sectores = useSectores()
  const puede = usePuede()
  const pDesde = params.get('desde')
  const pHasta = params.get('hasta')
  const desde = esDiaValido(pDesde) ? pDesde : hoy
  const hasta = esDiaValido(pHasta) ? pHasta : esDiaValido(pDesde) ? pDesde : hoy
  const sector = (SECTOR_IDS as string[]).includes(params.get('sector') ?? '') ? (params.get('sector') as SectorId) : ''
  const rangoMal = desde > hasta
  const consulta = useConsulta<Reporte>(rangoMal ? null : '/reportes', { desde, hasta, sector })

  const fijar = (v: { desde?: string; hasta?: string; sector?: string }) => {
    const nuevo = { desde, hasta, sector, ...v }
    setParams(Object.fromEntries(Object.entries(nuevo).filter(([, x]) => x)), { replace: true })
  }
  const elegido = ATAJOS.find(([a]) => {
    const [d, h] = rangoDe(a, hoy)
    return d === desde && h === hasta
  })?.[0]

  return (
    <div className="rep-pagina">
      <h1>Reportes</h1>
      <div className="tarjeta no-imprimir">
        <div className="segmentado rep-periodos" role="group" aria-label="Período">
          {ATAJOS.map(([a, t]) => (
            <button
              key={a} type="button" className={elegido === a ? 'activo' : ''} aria-pressed={elegido === a}
              onClick={() => {
                const [d, h] = rangoDe(a, hoy)
                fijar({ desde: d, hasta: h })
              }}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="rep-fechas">
          <label className="campo"><span>Desde</span>
            <input type="date" value={desde} max={hoy} onChange={(e) => e.target.value && fijar({ desde: e.target.value })} />
          </label>
          <label className="campo"><span>Hasta</span>
            <input type="date" value={hasta} onChange={(e) => e.target.value && fijar({ hasta: e.target.value })} />
          </label>
          <label className="campo rep-sector"><span>Sector</span>
            <select value={sector} onChange={(e) => fijar({ sector: e.target.value })}>
              <option value="">Todos los sectores</option>
              {sectores.lista.map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}
            </select>
          </label>
        </div>
      </div>

      {rangoMal ? (
        <Aviso>La fecha desde no puede ser posterior a la fecha hasta.</Aviso>
      ) : (
        <ConDatos consulta={consulta}>
          {(r) => <VistaReporte r={r} sector={sector} nombre={sectores.nombre} actualizando={consulta.cargando} />}
        </ConDatos>
      )}

      {puede('reportes.correo') && (
        <ResumenPorCorreo verPeriodo={(d, h) => {
          fijar({ desde: d, hasta: h, sector: '' })
          window.scrollTo({ top: 0, behavior: 'smooth' })
        }} />
      )}
    </div>
  )
}

// ---------- Reporte en pantalla ----------

interface Columna {
  titulo: string
  num?: boolean
}

/** Tabla del reporte. Con `tarjetas`, en el celular cada fila se ve como una tarjeta con el nombre de cada dato. */
function Tabla({ columnas, children, tarjetas = false, etiqueta }: {
  columnas: Columna[]; children: ReactNode; tarjetas?: boolean; etiqueta: string
}) {
  const tabla = (
    <table className={`tabla rep-tabla${tarjetas ? ' rep-tarjetas' : ''}`} aria-label={etiqueta}>
      <thead><tr>{columnas.map((c) => <th key={c.titulo} className={c.num ? 'num' : undefined}>{c.titulo}</th>)}</tr></thead>
      <tbody>{children}</tbody>
    </table>
  )
  // Sin tarjetas, una tabla con muchas columnas (stock por depósito) se desliza de costado dentro de su marco en vez de
  // ensanchar la página.
  return tarjetas ? tabla : <div className="rep-marco">{tabla}</div>
}

function Seccion({ titulo, detalle, children }: { titulo: string; detalle?: ReactNode; children: ReactNode }) {
  return (
    <section className="rep-seccion">
      <h2>{titulo}{detalle && <span className="suave chico">{detalle}</span>}</h2>
      {children}
    </section>
  )
}

const Vacio = ({ children }: { children: ReactNode }) => <p className="suave">{children}</p>

function VistaReporte({ r, sector, nombre, actualizando }: {
  r: Reporte; sector: SectorId | ''; nombre: (s: SectorId) => string; actualizando: boolean
}) {
  const [excel, setExcel] = useState<{ estado: 'armando' | 'listo' | 'error'; texto?: string } | null>(null)
  const t = r.totales
  const columnasDeposito = depositosConStock(r)
  // I2: los productos (unidades) y la materia prima (kg, l…) van en tablas separadas y nunca se suman entre sí.
  const stockProductos = r.stock.filter((f) => !f.materiaPrima)
  const stockMP = r.stock.filter((f) => f.materiaPrima)
  const salidasProductos = r.salidas.filter((f) => !f.materiaPrima)
  const salidasMP = r.salidas.filter((f) => f.materiaPrima)
  const sectoresCon = <T extends { sector: SectorId }>(xs: T[]) =>
    SECTOR_IDS.map((s) => ({ s, filas: xs.filter((x) => x.sector === s) })).filter((g) => g.filas.length > 0)

  const bajarExcel = async () => {
    setExcel({ estado: 'armando' })
    try {
      const archivo = `reporte-chipa-tia-${r.desde}${r.hasta !== r.desde ? `-a-${r.hasta}` : ''}${sector ? `-${sector}` : ''}.xlsx`
      await descargarExcel(archivo, hojasDelReporte(r, sector, nombre))
      setExcel({ estado: 'listo', texto: `Listo: se descargó ${archivo}.` })
    } catch (e) {
      console.error(e)
      setExcel({ estado: 'error', texto: `No se pudo armar el Excel. ${mensajeDe(e)}` })
    }
  }

  const sucursales = new Map<string, { nombre: string; total: number; filas: Reporte['envios'] }>()
  for (const e of r.envios) {
    const s = sucursales.get(e.sucursalId) ?? { nombre: e.sucursalNombre, total: 0, filas: [] }
    s.total += e.cantidad
    s.filas.push(e)
    sucursales.set(e.sucursalId, s)
  }

  return (
    <div aria-busy={actualizando}>
      <EncabezadoImpresion
        titulo="Reporte de producción"
        detalle={<>{sector ? nombre(sector) : 'Todos los sectores'} · {periodoLegible(r.desde, r.hasta)}</>}
        generado={r.generadoEn}
      />
      <p className="suave rep-rango">
        {sector ? nombre(sector) : 'Todos los sectores'} · {periodoLegible(r.desde, r.hasta)}
        <br /><span className="chico">Generado el {fechaHoraPY(r.generadoEn)}{actualizando ? ' · actualizando…' : ''}</span>
      </p>

      <div className="cifras">
        <div className="cifra"><strong>{num(t.cargasProduccion)}</strong><span>cargas de producción</span></div>
        <div className="cifra"><strong>{num(t.unidadesCocinadas)}</strong><span>unidades cocinadas</span></div>
        <div className="cifra"><strong>{num(t.unidadesGuardadas)}</strong><span>unidades guardadas en frío</span></div>
        <div className="cifra"><strong>{num(t.unidadesEnviadas)}</strong><span>unidades enviadas</span></div>
        <div className={t.temperaturasFueraDeRango ? 'cifra alerta' : 'cifra'}>
          <strong>{num(t.temperaturasFueraDeRango)}</strong><span>temperaturas fuera de rango</span>
        </div>
        <div className="cifra">
          <strong>{num(t.limpiezas)}</strong><span>limpiezas ({num(t.limpiezasSinControlar)} sin controlar)</span>
        </div>
      </div>

      <div className="rep-acciones">
        <button type="button" className="btn-primario" onClick={() => void bajarExcel()} disabled={excel?.estado === 'armando'}>
          {excel?.estado === 'armando' ? 'Armando el Excel…' : 'Descargar Excel'}
        </button>
        <BotonPDF archivo={nombreArchivoReporte(r.desde, r.hasta, sector ? nombre(sector) : '')} />
      </div>
      {/* El aviso de la descarga no va en el PDF del reporte (M9, ronda 2). */}
      {excel && excel.estado !== 'armando' && (
        <div className="no-imprimir">
          {excel.estado === 'listo' && <Aviso tipo="ok">{excel.texto}</Aviso>}
          {excel.estado === 'error' && <Aviso>{excel.texto}</Aviso>}
        </div>
      )}

      <Seccion titulo="Producción por producto">
        {r.produccion.length === 0 ? <Vacio>No se cargó producción en el período.</Vacio> : (
          <>
            <Tabla etiqueta="Producción por producto" columnas={[{ titulo: 'Producto' }, { titulo: 'Cocinado', num: true }, { titulo: 'Guardado', num: true }]}>
              {sectoresCon(r.produccion).map(({ s, filas }) => [
                <tr key={s} className="rep-grupo">
                  <td>{nombre(s)}</td>
                  <td className="num">{num(filas.reduce((a, f) => a + f.cocinado, 0))}</td>
                  <td className="num">{num(filas.reduce((a, f) => a + f.guardado, 0))}</td>
                </tr>,
                ...filas.map((f) => (
                  <tr key={`${s}-${f.productoId}`}>
                    <td>{f.productoNombre}</td>
                    <td className="num">{num(f.cocinado)}</td>
                    <td className="num">{num(f.guardado)}</td>
                  </tr>
                )),
              ])}
              <tr className="rep-total"><td>Total</td><td className="num">{num(t.unidadesCocinadas)}</td><td className="num">{num(t.unidadesGuardadas)}</td></tr>
            </Tabla>
          </>
        )}
      </Seccion>

      <Seccion titulo="Stock actual por depósito">
        {stockProductos.length === 0 ? <Vacio>No hay stock de productos.</Vacio> : (
          <Tabla etiqueta="Stock actual por depósito" columnas={[{ titulo: 'Producto' }, ...columnasDeposito.map((d) => ({ titulo: d.nombre, num: true })), { titulo: 'Unidades', num: true }]}>
            {sectoresCon(stockProductos).map(({ s, filas }) => [
              <tr key={s} className="rep-grupo">
                <td>{nombre(s)}</td>
                {columnasDeposito.map((d) => <td key={d.id} className="num">{num(filas.reduce((a, f) => a + (f.porDeposito[d.id] ?? 0), 0))}</td>)}
                <td className="num">{num(filas.reduce((a, f) => a + f.total, 0))}</td>
              </tr>,
              ...filas.map((f) => (
                <tr key={`${s}-${f.productoId}`}>
                  <td>{f.productoNombre}</td>
                  {columnasDeposito.map((d) => {
                    const n = f.porDeposito[d.id] ?? 0
                    return <td key={d.id} className={`num${n < 0 ? ' rep-negativo' : ''}`}>{num(n)}</td>
                  })}
                  <td className={`num${f.total < 0 ? ' rep-negativo' : ''}`}>{num(f.total)}</td>
                </tr>
              )),
            ])}
          </Tabla>
        )}
      </Seccion>

      {stockMP.length > 0 && (
        <Seccion titulo="Materia prima" detalle="lo que queda de cada insumo, con su unidad">
          <Tabla etiqueta="Materia prima" columnas={[{ titulo: 'Insumo' }, { titulo: 'Queda', num: true }]}>
            {sectoresCon(stockMP).map(({ s, filas }) => [
              <tr key={s} className="rep-grupo"><td colSpan={2}>{nombre(s)}</td></tr>,
              ...filas.map((f) => (
                <tr key={`${s}-${f.productoId}`}>
                  <td>{f.productoNombre}</td>
                  <td className={`num${f.total < 0 ? ' rep-negativo' : ''}`}>{cantidadConUnidad(f.total, f.unidad)}</td>
                </tr>
              )),
            ])}
          </Tabla>
        </Seccion>
      )}

      <Seccion titulo="Envíos por sucursal">
        {sucursales.size === 0 ? <Vacio>No hubo envíos en el período.</Vacio> : (
          <Tabla etiqueta="Envíos por sucursal" columnas={[{ titulo: 'Producto' }, { titulo: 'Unidades', num: true }]}>
            {[...sucursales.entries()].map(([id, s]) => [
              <tr key={id} className="rep-grupo"><td>{s.nombre}</td><td className="num">{num(s.total)}</td></tr>,
              ...s.filas.map((f, i) => (
                <tr key={`${id}-${i}`}>
                  <td>{f.productoNombre}{!sector && <div className="rep-muted">{nombre(f.sector)}</div>}</td>
                  <td className="num">{num(f.cantidad)}</td>
                </tr>
              )),
            ])}
            <tr className="rep-total"><td>Total enviado</td><td className="num">{num(t.unidadesEnviadas)}</td></tr>
          </Tabla>
        )}
      </Seccion>

      <Seccion titulo="Salidas del stock">
        {r.salidas.length === 0 ? <Vacio>No salió nada del frío en el período.</Vacio> : (
          <Tabla etiqueta="Salidas del stock" columnas={[{ titulo: 'Tipo' }, { titulo: 'Cantidad', num: true }]}>
            {sectoresCon(r.salidas).map(({ s }) => {
              const productos = salidasProductos.filter((f) => f.sector === s)
              const mp = salidasMP.filter((f) => f.sector === s)
              const fila = (f: Reporte['salidas'][number]) => (
                <tr key={`${s}-${f.tipo}-${f.materiaPrima}-${f.unidad}`}>
                  <td>
                    <span className={`rep-etiqueta${f.tipo === 'merma' || f.tipo === 'vencimiento' ? ' rep-rojo' : ''}`}>
                      {nombreSalida(f)}
                    </span>
                  </td>
                  <td className="num">{f.materiaPrima ? cantidadConUnidad(f.cantidad, f.unidad) : num(f.cantidad)}</td>
                </tr>
              )
              // El total del sector suma solo productos (unidades): la materia prima va abajo, cada una con su unidad.
              return [
                <tr key={s} className="rep-grupo">
                  <td>{nombre(s)}</td>
                  <td className="num">{productos.length ? `${num(productos.reduce((a, f) => a + f.cantidad, 0))} unidades` : ''}</td>
                </tr>,
                ...productos.map(fila),
                ...mp.map(fila),
              ]
            })}
          </Tabla>
        )}
      </Seccion>

      {(!sector || SECTORES_CON_LOTES.includes(sector)) && (
        <Seccion titulo="Lotes de producción" detalle={r.lotesChipa.length ? `${r.lotesChipa.length} ${r.lotesChipa.length === 1 ? 'lote' : 'lotes'}` : undefined}>
          {r.lotesChipa.length === 0 ? <Vacio>No hubo producción con lote en el período.</Vacio> : (
            <Tabla etiqueta="Lotes de producción" tarjetas columnas={[
              { titulo: 'Lote' }, { titulo: 'Día' }, { titulo: 'Horno', num: true }, { titulo: 'Congelador', num: true },
              { titulo: 'Queda', num: true }, { titulo: 'Materia prima' },
            ]}>
              {r.lotesChipa.map((l) => (
                <tr key={l.id}>
                  <td className="rep-nowrap"><Link className="btn-discreto chico" to={`/trazabilidad?lote=${encodeURIComponent(l.codigo)}`}>{l.codigo}</Link></td>
                  <td data-etiqueta="Día" className="rep-medio rep-nowrap">{diaLegible(l.dia)}</td>
                  <td data-etiqueta="Horno" className="num rep-medio">{num(l.horno)}</td>
                  <td data-etiqueta="Congelador" className="num rep-medio">{num(l.congelador)}</td>
                  <td data-etiqueta="Queda" className="num rep-medio">{num(l.stock)}</td>
                  <td data-etiqueta="Materia prima" className="chico">{l.lotesMP.map(textoUsoMP).join(' · ') || '—'}</td>
                </tr>
              ))}
            </Tabla>
          )}
        </Seccion>
      )}

      <Seccion titulo="Temperaturas fuera de rango" detalle={r.temperaturasFueraDeRango.length ? `${r.temperaturasFueraDeRango.length}` : undefined}>
        {r.temperaturasFueraDeRango.length === 0 ? <Vacio>Ninguna en el período.</Vacio> : (
          <TablaLecturas lecturas={r.temperaturasFueraDeRango} nombre={nombre} rojas etiqueta="Temperaturas fuera de rango" />
        )}
      </Seccion>

      <Seccion titulo="Máquinas con fallas" detalle={incidenciasAbiertas(r) ? `${incidenciasAbiertas(r)} sin resolver` : undefined}>
        {r.maquinasConFallas.length === 0 && r.incidencias.length === 0
          ? <Vacio>Ninguna máquina reportada con fallas o fuera de servicio.</Vacio>
          : (
            <>
              {r.incidencias.length > 0 && <TablaIncidencias incidencias={r.incidencias} nombre={nombre} />}
              {r.maquinasConFallas.length > 0 && <TablaLecturas lecturas={r.maquinasConFallas} nombre={nombre} etiqueta="Lecturas con fallas" />}
            </>
          )}
      </Seccion>

      <Seccion titulo="Limpiezas" detalle={t.limpiezas ? `${num(t.limpiezas)} ${t.limpiezas === 1 ? 'reporte' : 'reportes'} · ${num(t.limpiezasSinControlar)} sin controlar` : undefined}>
        {r.limpiezas.length === 0 ? <Vacio>No se reportaron limpiezas en el período.</Vacio> : (
          <>
            <Tabla etiqueta="Limpiezas" columnas={[
              { titulo: 'Área' }, { titulo: 'Reportes', num: true }, { titulo: 'Sin controlar', num: true }, { titulo: 'Tareas sin hacer', num: true },
            ]}>
              {sectoresCon(r.limpiezas).map(({ s, filas }) => [
                <tr key={s} className="rep-grupo"><td colSpan={4}>{nombre(s)}</td></tr>,
                ...filas.map((f) => (
                  <tr key={`${s}-${f.areaNombre}`}>
                    <td>{f.areaNombre}</td>
                    <td className="num">{num(f.cantidad)}</td>
                    <td className="num">{f.sinControlar ? <span className="rep-etiqueta">{num(f.sinControlar)}</span> : '0'}</td>
                    <td className="num">{f.tareasNoHechas ? <span className="rep-etiqueta rep-rojo">{num(f.tareasNoHechas)}</span> : '0'}</td>
                  </tr>
                )),
              ])}
            </Tabla>
            <p className="chico"><Link className="btn-discreto" to="/admin/controles">Ver las limpiezas y dar el visto bueno</Link></p>
          </>
        )}
      </Seccion>
    </div>
  )
}

const incidenciasAbiertas = (r: Reporte) => r.incidencias.filter((i) => !i.resueltaEn).length

/** I3: fallas e incidencias reportadas (por el supervisor, el administrador o el sector), con si siguen sin resolver. */
function TablaIncidencias({ incidencias, nombre }: { incidencias: Incidencia[]; nombre: (s: SectorId) => string }) {
  return (
    <Tabla etiqueta="Fallas e incidencias" tarjetas columnas={[{ titulo: 'Fecha y hora' }, { titulo: 'Máquina' }, { titulo: 'Qué pasó' }, { titulo: 'Estado' }]}>
      {incidencias.map((i) => (
        <tr key={i.id}>
          <td>{fechaHoraPY(i.fecha)}</td>
          <td data-etiqueta="Máquina">
            N° {i.maquinaNumero} · {i.maquinaNombre}
            <div className="rep-muted">{nombre(i.sector)} · {i.usuarioNombre}</div>
          </td>
          <td data-etiqueta="Qué pasó">
            <span className="rep-etiqueta rep-rojo">{NOMBRE_TIPO_INCIDENCIA[i.tipo]}</span> {i.descripcion}
          </td>
          <td data-etiqueta="Estado">
            {i.resueltaEn
              ? <>Resuelta el {fechaHoraPY(i.resueltaEn)}{i.resolucion ? <div className="rep-muted">{i.resolucion}</div> : null}</>
              : <strong>Sin resolver</strong>}
          </td>
        </tr>
      ))}
    </Tabla>
  )
}

function TablaLecturas({ lecturas, nombre, rojas = false, etiqueta }: {
  lecturas: Lectura[]; nombre: (s: SectorId) => string; rojas?: boolean; etiqueta: string
}) {
  return (
    <Tabla etiqueta={etiqueta} tarjetas columnas={[
      { titulo: 'Fecha y hora' }, { titulo: 'Máquina' }, rojas ? { titulo: 'Temperatura', num: true } : { titulo: 'Estado' }, { titulo: 'Observación' },
    ]}>
      {lecturas.map((l) => (
        <tr key={l.id} className={rojas ? 'fila-roja' : undefined}>
          <td>{fechaHoraPY(l.fecha)}</td>
          <td data-etiqueta="Máquina">
            N° {l.maquinaNumero} · {l.maquinaNombre}
            <div className="rep-muted">{nombre(l.sector)} · {NOMBRE_MOMENTO[l.momento]} · {l.usuarioNombre}</div>
          </td>
          {rojas
            ? <td data-etiqueta="Temperatura" className="num"><strong>{grados(l.temperatura)}</strong></td>
            : <td data-etiqueta="Estado"><span className="rep-etiqueta rep-rojo">{NOMBRE_ESTADO[l.estado]}</span></td>}
          <td data-etiqueta="Observación" className={l.observacion || l.mantenimiento ? undefined : 'rep-vacia'}>
            {l.observacion || (l.mantenimiento ? '' : '—')}
            {l.mantenimiento && <div className="rep-muted">Mantenimiento: {l.mantenimiento}{l.mantenimientoPor ? ` · ${l.mantenimientoPor}` : ''}</div>}
          </td>
        </tr>
      ))}
    </Tabla>
  )
}

// ---------- Excel (H03) ----------

function hojasDelReporte(r: Reporte, sector: SectorId | '', nombre: (s: SectorId) => string): Hoja[] {
  const periodo = r.desde === r.hasta ? diaLegible(r.desde) : `del ${diaLegible(r.desde)} al ${diaLegible(r.hasta)}`
  const arriba = (titulo: string): Celda[][] => [[negrita(`${titulo} · ${periodo}`)]]
  const t = r.totales
  const hojas: Hoja[] = [
    {
      nombre: 'Resumen',
      arriba: [
        [negrita('Chipa Tía · Reporte de producción', { fontSize: 14 })],
        ['Desde', celdaDia(r.desde)],
        ['Hasta', celdaDia(r.hasta)],
        ['Sectores', sector ? nombre(sector) : 'Todos'],
        ['Generado', celdaFechaHora(r.generadoEn)],
        ['Fechas y horas en hora de Paraguay.'],
      ],
      encabezados: ['Dato', 'Cantidad'],
      filas: [
        ['Cargas de producción', t.cargasProduccion],
        ['Unidades cocinadas', t.unidadesCocinadas],
        ['Unidades guardadas en frío', t.unidadesGuardadas],
        ['Unidades enviadas a sucursales', t.unidadesEnviadas],
        ['Temperaturas fuera de rango', t.temperaturasFueraDeRango],
        ['Limpiezas reportadas', t.limpiezas],
        ['Limpiezas sin controlar', t.limpiezasSinControlar],
      ],
      anchos: [34, 14],
    },
    {
      nombre: 'Producción',
      arriba: arriba('Producción por producto'),
      encabezados: ['Sector', 'Producto', 'Cocinado', 'Guardado', 'Total'],
      filas: r.produccion.map((p) => [nombre(p.sector), p.productoNombre, p.cocinado, p.guardado, p.cocinado + p.guardado]),
    },
    {
      nombre: 'Stock actual',
      arriba: [[negrita(`Stock por depósito al ${fechaHoraPY(r.generadoEn)}`)]],
      encabezados: ['Sector', 'Producto', ...depositosConStock(r).map((d) => d.nombre), 'Unidades'],
      filas: r.stock.filter((s) => !s.materiaPrima)
        .map((s) => [nombre(s.sector), s.productoNombre, ...depositosConStock(r).map((d) => s.porDeposito[d.id] ?? 0), s.total]),
    },
    {
      nombre: 'Materia prima',
      arriba: [[negrita(`Materia prima que queda al ${fechaHoraPY(r.generadoEn)}`)]],
      encabezados: ['Sector', 'Insumo', 'Queda', 'Unidad'],
      filas: r.stock.filter((s) => s.materiaPrima).map((s) => [nombre(s.sector), s.productoNombre, s.total, s.unidad]),
    },
    {
      nombre: 'Envíos',
      arriba: arriba('Envíos por sucursal'),
      encabezados: ['Sucursal', 'Sector', 'Producto', 'Unidades'],
      filas: r.envios.map((e) => [e.sucursalNombre, nombre(e.sector), e.productoNombre, e.cantidad]),
    },
    {
      nombre: 'Salidas',
      arriba: arriba('Salidas del stock por tipo'),
      encabezados: ['Sector', 'Tipo', 'Cantidad', 'Unidad'],
      filas: r.salidas.map((s) => [nombre(s.sector), nombreSalida(s), s.cantidad, s.materiaPrima ? s.unidad : 'unidades']),
    },
  ]
  if (!sector || SECTORES_CON_LOTES.includes(sector)) {
    hojas.push({
      nombre: 'Lotes',
      arriba: arriba('Lotes de producción (CH, CS, PN)'),
      encabezados: ['Lote', 'Día', 'N°', 'Horno', 'Congelador', 'Queda', 'Materia prima'],
      filas: r.lotesChipa.map((l) => [l.codigo, celdaDia(l.dia), l.amasada, l.horno, l.congelador, l.stock, l.lotesMP.map(textoUsoMP).join(' · ')]),
    }, {
      nombre: 'Consumo de materia prima',
      arriba: arriba('Materia prima usada en cada lote'),
      encabezados: ['Lote', 'Día', 'Materia prima', 'Cantidad usada', 'Unidad'],
      filas: r.lotesChipa.flatMap((l) => l.lotesMP.map((m): Celda[] => [l.codigo, celdaDia(l.dia), m.descripcion, m.cantidad ?? 'Sin dato', m.unidad])),
    })
  }
  const lecturas = (ls: Lectura[]): Celda[][] => ls.map((l) => [
    celdaFechaHora(l.fecha), nombre(l.sector), l.maquinaNumero, l.maquinaNombre, NOMBRE_MOMENTO[l.momento], NOMBRE_ESTADO[l.estado],
    l.temperatura, l.observacion, l.mantenimiento ?? '', l.mantenimientoPor ?? '', l.usuarioNombre,
  ])
  const columnasLectura = ['Fecha y hora', 'Sector', 'N°', 'Máquina', 'Momento', 'Estado', 'Temperatura (°C)', 'Observación', 'Mantenimiento', 'Hecho por', 'Usuario']
  hojas.push(
    { nombre: 'Temperaturas fuera de rango', arriba: arriba('Temperaturas fuera de rango'), encabezados: columnasLectura, filas: lecturas(r.temperaturasFueraDeRango) },
    {
      nombre: 'Fallas e incidencias',
      arriba: arriba('Fallas e incidencias de máquinas (las del período y las de antes sin resolver)'),
      encabezados: ['Fecha y hora', 'Sector', 'N°', 'Máquina', 'Tipo', 'Qué pasó', 'Reportó', 'Estado', 'Resuelta', 'Qué se hizo'],
      filas: r.incidencias.map((i) => [
        celdaFechaHora(i.fecha), nombre(i.sector), i.maquinaNumero, i.maquinaNombre, NOMBRE_TIPO_INCIDENCIA[i.tipo], i.descripcion,
        i.usuarioNombre, i.resueltaEn ? 'Resuelta' : 'Sin resolver', i.resueltaEn ? celdaFechaHora(i.resueltaEn) : '', i.resolucion ?? '',
      ]),
    },
    { nombre: 'Máquinas con fallas', arriba: arriba('Lecturas con fallas o fuera de servicio'), encabezados: columnasLectura, filas: lecturas(r.maquinasConFallas) },
    {
      nombre: 'Limpiezas',
      arriba: arriba('Limpiezas por sector y área'),
      encabezados: ['Sector', 'Área', 'Reportes', 'Sin controlar', 'Tareas sin hacer'],
      filas: r.limpiezas.map((l) => [nombre(l.sector), l.areaNombre, l.cantidad, l.sinControlar, l.tareasNoHechas]),
    },
  )
  return hojas
}

// ---------- Resumen por correo (H04) ----------

const PERIODOS: [PeriodoResumen, string][] = [
  ['hoy', 'Hoy (lo cargado hasta ahora)'], ['diario', 'Diario'], ['semanal', 'Semanal'], ['mensual', 'Mensual'],
]
const QUE_CUBRE: Record<PeriodoResumen, string> = {
  hoy: 'lo cargado hasta ahora en el día de hoy',
  diario: 'el día de ayer',
  semanal: 'la semana pasada, de lunes a domingo',
  mensual: 'el mes pasado completo',
}

function ResumenPorCorreo({ verPeriodo }: { verPeriodo: (desde: string, hasta: string) => void }) {
  const hoy = diaPY()
  const [periodo, setPeriodo] = useState<PeriodoResumen>('hoy')
  const [resultado, setResultado] = useState<ResumenCorreo | null>(null)
  const config = useConsulta<Configuracion>('/config')
  const enviar = useAccion((p: PeriodoResumen) => post<ResumenCorreo>('/reportes/enviar', { periodo: p }))
  const { desde, hasta } = periodo === 'hoy' ? { desde: hoy, hasta: hoy } : rangoResumen(periodo, hoy)
  const destino = config.datos?.correoReportes

  const mandar = async () => {
    setResultado(null)
    const r = await enviar.ejecutar(periodo)
    if (r) setResultado(r)
  }

  return (
    <section className="rep-seccion no-imprimir">
      <h2>Resumen por correo</h2>
      <div className="tarjeta">
        <p className="rep-nota">Se envía solo a las 06:00: a diario, los lunes y el día 1 de cada mes.</p>
        <div className="segmentado chico" role="group" aria-label="Resumen a enviar">
          {PERIODOS.map(([p, t]) => (
            <button key={p} type="button" className={periodo === p ? 'activo' : ''} aria-pressed={periodo === p}
              onClick={() => { setPeriodo(p); setResultado(null) }}>
              {t}
            </button>
          ))}
        </div>
        <p className="rep-nota">
          Cubre {QUE_CUBRE[periodo]}: {periodoLegible(desde, hasta)}.{' '}
          <BotonIcono icono="arriba" texto="Ver ese período arriba" className="en-texto" onClick={() => verPeriodo(desde, hasta)} />
        </p>
        <p className="rep-nota">
          {config.datos === undefined ? 'Buscando el correo configurado…'
            : destino ? <>Se envía a <strong>{destino}</strong>. <Link className="btn-discreto chico" to="/admin/datos">Cambiar</Link></>
              : <>Todavía no hay un correo para los resúmenes. <Link className="btn-discreto chico" to="/admin/datos">Cargalo en Datos</Link>.</>}
        </p>
        <button type="button" className="btn-secundario" onClick={() => void mandar()} disabled={enviar.enviando}>
          {enviar.enviando ? 'Armando el resumen…' : 'Enviar resumen de prueba'}
        </button>
        {enviar.error && <Aviso>{enviar.error}</Aviso>}
        {resultado && (
          <>
            {resultado.enviado
              ? <p className="ok" role="status">Listo: se envió «{resultado.asunto}» a {resultado.destino}.</p>
              : <p className="rep-aviso" role="status">No se envió: {resultado.motivo}</p>}
            <p className="suave chico">Vista previa · asunto: «{resultado.asunto}»</p>
            <iframe
              className="rep-vista"
              title="Vista previa del correo"
              sandbox="allow-popups allow-popups-to-escape-sandbox"
              srcDoc={resultado.html.replace('<head>', '<head><base target="_blank">')}
            />
          </>
        )}
      </div>
    </section>
  )
}

// ---------- Enlace del correo cuando hay que entrar primero ----------

const CLAVE_ENLACE = 'chipa-tia-enlace-reporte'
const VIGENCIA_ENLACE = 30 * 60_000

/** Sin sesión: si se abrió el enlace de un reporte, lo recuerda para después de entrar. */
export function RecordarEnlaceReporte() {
  const { pathname, search } = useLocation()
  useEffect(() => {
    if (pathname !== '/admin/reportes' || !search) return
    try {
      sessionStorage.setItem(CLAVE_ENLACE, JSON.stringify({ a: `${pathname}${search}`, t: Date.now() }))
    } catch {
      // sin almacenamiento: se entra a la pantalla de inicio
    }
  }, [pathname, search])
  return null
}

/** En la pantalla de inicio del administrador: si venía de un enlace de reporte, lo abre. */
export function IrAlEnlacePendiente() {
  const navigate = useNavigate()
  useEffect(() => {
    let destino: string | null = null
    try {
      const guardado = sessionStorage.getItem(CLAVE_ENLACE)
      sessionStorage.removeItem(CLAVE_ENLACE)
      const o = guardado ? (JSON.parse(guardado) as { a?: unknown; t?: unknown }) : null
      if (o && typeof o.a === 'string' && o.a.startsWith('/admin/reportes?') && typeof o.t === 'number' && Date.now() - o.t < VIGENCIA_ENLACE) {
        destino = o.a
      }
    } catch {
      // nada que abrir
    }
    if (destino) navigate(destino, { replace: true })
  }, [navigate])
  return null
}

/**
 * Depósitos que tienen algún producto en el stock del reporte, en su orden: las columnas de la tabla y del Excel. La
 * materia prima va en su propia tabla (no es un depósito, revisión 2026-11-30 C2/I2).
 */
export function depositosConStock(r: Reporte) {
  return r.depositos.filter((d) => r.stock.some((f) => !f.materiaPrima && (f.porDeposito[d.id] ?? 0) !== 0))
}
