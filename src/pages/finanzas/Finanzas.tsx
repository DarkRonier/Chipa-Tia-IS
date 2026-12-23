// M14 y reportes detallados. El administrador ve y carga ingresos y egresos, define los gastos fijos y sueldos y
// mira el reporte detallado (ventas, cajas, ingresos y egresos, sueldos). El supervisor solo ve los egresos por pagos
// a proveedores.
import { Fragment, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { get, patch, post } from '../../cliente/api'
import { useAccion, useConsulta } from '../../cliente/consultas'
import { celdaDia, descargarExcel, negrita, type Hoja } from '../../cliente/excel'
import { usePuede } from '../../cliente/sesion'
import { estadoRecepcion } from '../../cliente/recepcionCaja'
import { RangoFechas, SelectorFecha, SelectorMes } from '../../components/Fecha'
import { Aviso, ConDatos } from '../../components/Estado'
import { Icono } from '../../components/Iconos'
import Volver from '../../components/Volver'
import { cifra, gs, leerImporte, miles } from '../../shared/dinero'
import { diaLegible, diaPY, fechaHoraPY, inicioDeMes } from '../../shared/hora'
import {
  MEDIOS_PAGO, NOMBRE_MEDIO_PAGO,
  type GastoFijo, type GastoFijoMes, type MedioPago, type ReporteDetallado, type ResumenIE,
} from '../../shared/tipos'
import { RecepcionCaja, TablaTotales } from '../caja/Caja'
import '../../styles/compras.css'
import BotonIcono, { Acciones } from '../../components/BotonIcono'

type Pestana = 'ie' | 'fijos' | 'reporte'

export default function Finanzas() {
  const puede = usePuede()
  const completo = puede('ie.completo')
  const [params, setParams] = useSearchParams()
  const pestanas: [Pestana, string][] = completo
    ? [['ie', 'Ingresos y egresos'], ['fijos', 'Gastos fijos y sueldos'], ['reporte', 'Reporte detallado']]
    : [['ie', 'Egresos a proveedores']]
  const pedida = params.get('ver')
  const pestana: Pestana = pestanas.some(([p]) => p === pedida) ? (pedida as Pestana) : 'ie'
  const hoy = diaPY()
  const [desde, setDesde] = useState(inicioDeMes(hoy))
  const [hasta, setHasta] = useState(hoy)
  return (
    <>
      <Volver titulo={completo ? 'Finanzas' : 'Egresos a proveedores'} icono={<Icono nombre="dinero" />} a="/admin" />
      {pestanas.length > 1 && (
        <div className="segmentado" role="tablist">
          {pestanas.map(([p, t]) => (
            <button key={p} type="button" role="tab" aria-selected={pestana === p} className={pestana === p ? 'activo' : ''}
              onClick={() => setParams({ ver: p }, { replace: true })}>{t}</button>
          ))}
        </div>
      )}
      {pestana !== 'fijos' && (
        <div className="tarjeta filtros">
          <RangoFechas desde={desde} hasta={hasta} setDesde={setDesde} setHasta={setHasta} obligatorio />
        </div>
      )}
      {pestana === 'ie' && <IngresosEgresos desde={desde} hasta={hasta} completo={completo} />}
      {pestana === 'fijos' && <GastosFijos />}
      {pestana === 'reporte' && <Reporte desde={desde} hasta={hasta} />}
    </>
  )
}

function CampoImporte({ etiqueta, valor, onChange }: { etiqueta: string; valor: number; onChange: (n: number) => void }) {
  return (
    <label className="campo">
      <span>{etiqueta}</span>
      <input inputMode="numeric" value={valor ? miles(valor) : ''} placeholder="0" onChange={(e) => onChange(leerImporte(e.target.value))} />
    </label>
  )
}

const ORIGEN = { manual: 'Cargado a mano', gasto_fijo: 'Gasto fijo', venta: 'Ventas (automático)', proveedor: 'Pago a proveedor (automático)' }

// ---------- Ingresos y egresos ----------

function IngresosEgresos({ desde, hasta, completo }: { desde: string; hasta: string; completo: boolean }) {
  const r = useConsulta<ResumenIE>('/ie', { desde, hasta })
  const [anulando, setAnulando] = useState<string | null>(null)
  const [motivo, setMotivo] = useState('')
  const anular = useAccion((id: string) => post(`/ie/${id}/anular`, { motivo }), 'finanzas')
  const exportar = useAccion(async () => {
    const d = await get<ResumenIE>('/ie', { desde, hasta })
    await descargarExcel(`ingresos-egresos-${d.desde}-a-${d.hasta}.xlsx`, [{
      nombre: 'Ingresos y egresos',
      arriba: [[negrita(`Ingresos y egresos · ${diaLegible(d.desde)} al ${diaLegible(d.hasta)}`)]],
      encabezados: ['Fecha', 'Tipo', 'Concepto', 'Categoría', 'Medio', 'Importe', 'Origen', 'Anulado', 'Cuenta en el resultado'],
      filas: d.movimientos.map((m) => [
        celdaDia(m.dia), m.tipo === 'ingreso' ? 'Ingreso' : 'Egreso', m.concepto, m.categoria, m.medio ? NOMBRE_MEDIO_PAGO[m.medio] : '',
        m.tipo === 'ingreso' ? m.importe : -m.importe, ORIGEN[m.origen], m.anulado ? 'Sí' : '',
        !m.anulado && (m.origen === 'venta' || m.origen === 'proveedor') ? 'Sí' : 'No',
      ]),
    }])
  }, 'lectura')
  return (
    <>
      {completo && <NuevoMovimiento />}
      <ConDatos consulta={r}>
        {(d) => (
          <>
            <div className="cifras">
              {!d.soloProveedores && <div className="cifra"><span className="suave chico">Ingresos</span><strong>{gs(d.ingresos)}</strong></div>}
              <div className="cifra"><span className="suave chico">Egresos</span><strong>{gs(d.egresos)}</strong></div>
              {!d.soloProveedores && <div className="cifra"><span className="suave chico">Resultado</span><strong className={d.resultado < 0 ? 'diferencia-negativa' : ''}>{gs(d.resultado)}</strong></div>}
            </div>
            {completo && <p className="suave chico">Resultado: ventas de todas las cajas menos pagos a proveedores. Los sueldos, gastos fijos y movimientos manuales se muestran aparte y no afectan este cálculo.</p>}
            {d.porCategoria.length > 0 && (
              <>
                <h2>Por categoría</h2>
                <table className="tabla tabla-caja">
                  <tbody>{d.porCategoria.map((k) => <tr key={`${k.tipo}${k.categoria}`}><td>{k.tipo === 'ingreso' ? '＋' : '−'} {k.categoria}</td><td>{miles(k.importe)}</td></tr>)}</tbody>
                </table>
              </>
            )}
            <div className="fila-acciones">
              <h2>Movimientos</h2>
              <BotonIcono icono="descargar" texto="Descargar Excel" palabra="Excel" disabled={exportar.enviando} onClick={() => void exportar.ejecutar()} />
            </div>
            <Aviso>{exportar.error ?? anular.error}</Aviso>
            {d.movimientos.length ? (
              <table className="tabla tabla-tarjetas">
                <thead>
                  <tr>
                    <th>Concepto</th><th>Fecha</th><th>Categoría</th><th>Medio</th><th className="num">Importe</th>
                    {completo && <th className="acciones"><span className="solo-lector">Acciones</span></th>}
                  </tr>
                </thead>
                <tbody>
                  {d.movimientos.map((m) => {
                    const anulable = completo && !m.anulado && (m.origen === 'manual' || m.origen === 'gasto_fijo')
                    const notas = [m.desdeCaja && 'de la caja', (m.origen === 'venta' || m.origen === 'proveedor') && 'automático', (m.origen === 'manual' || m.origen === 'gasto_fijo') && 'fuera del resultado', m.anulado && 'anulado'].filter(Boolean).join(' · ')
                    return (
                      <Fragment key={m.id}>
                        <tr className={`${m.anulado ? 'apagado' : ''}${anulando === m.id ? ' con-detalle' : ''}`}>
                          <td data-etiqueta="Concepto">{m.concepto}{notas && <span className="suave chico"> · {notas}</span>}</td>
                          <td data-etiqueta="Fecha">{diaLegible(m.dia)}</td>
                          <td data-etiqueta="Categoría">{m.categoria}</td>
                          <td data-etiqueta="Medio" className={m.medio ? undefined : 'vacia'}>{m.medio ? NOMBRE_MEDIO_PAGO[m.medio] : <span className="suave">—</span>}</td>
                          <td data-etiqueta="Importe" className={`num ${m.tipo === 'egreso' || m.importe < 0 ? 'negativo' : 'positivo'}`}>
                            <strong>{m.tipo === 'egreso' ? '−' : m.importe < 0 ? '' : '+'}{miles(m.importe)}</strong>
                          </td>
                          {completo && (
                            <td className="acciones">
                              {anulable && (
                                <BotonIcono icono="anular" texto="Anular este movimiento" palabra="Anular" tono="peligro" presionado={anulando === m.id}
                                  onClick={() => { setAnulando(anulando === m.id ? null : m.id); setMotivo('') }} />
                              )}
                            </td>
                          )}
                        </tr>
                        {anulando === m.id && (
                          <tr className="fila-detalle">
                            <td colSpan={completo ? 6 : 5}>
                              <div className="filtros anular">
                                <label className="campo"><span>Motivo</span><input value={motivo} maxLength={300} autoFocus onChange={(e) => setMotivo(e.target.value)} /></label>
                                <button type="button" className="btn-primario" disabled={!motivo.trim() || anular.enviando} onClick={() => void anular.ejecutar(m.id).then((x) => x && setAnulando(null))}>Anular</button>
                                <BotonIcono icono="cancelar" texto="Cancelar" palabra="Cancelar" onClick={() => setAnulando(null)} />
                              </div>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    )
                  })}
                </tbody>
              </table>
            ) : <p className="suave">No hay movimientos en ese período.</p>}
          </>
        )}
      </ConDatos>
    </>
  )
}

function NuevoMovimiento() {
  const categorias = useConsulta<{ ingreso: string[]; egreso: string[] }>('/ie/categorias')
  const vacio = { tipo: 'egreso' as 'ingreso' | 'egreso', dia: diaPY(), concepto: '', categoria: '', importe: 0, medio: 'efectivo' as MedioPago }
  const [d, setD] = useState(vacio)
  const [ok, setOk] = useState(false)
  const guardar = useAccion(() => post('/ie', d), 'finanzas')
  const opciones = categorias.datos?.[d.tipo] ?? []
  return (
    <details className="tarjeta">
      <summary><strong>Cargar un ingreso o egreso</strong> <span className="suave chico">(lo que no viene de ventas ni de compras)</span></summary>
      <div className="filtros">
        <label className="campo">
          <span>Tipo</span>
          <select value={d.tipo} onChange={(e) => setD({ ...d, tipo: e.target.value as 'ingreso' | 'egreso', categoria: '' })}>
            <option value="egreso">Egreso (gasto)</option>
            <option value="ingreso">Ingreso</option>
          </select>
        </label>
        <SelectorFecha titulo="Fecha" valor={d.dia} hoy={diaPY()} elegir={(dia) => setD({ ...d, dia })} obligatorio />
        <label className="campo"><span>Concepto</span><input value={d.concepto} maxLength={200} placeholder="Factura de la ANDE" onChange={(e) => setD({ ...d, concepto: e.target.value })} /></label>
        <label className="campo">
          <span>Categoría</span>
          <input list="categorias-ie" value={d.categoria} maxLength={60} placeholder="Elegí una de abajo o escribí otra" onChange={(e) => setD({ ...d, categoria: e.target.value })} />
          <datalist id="categorias-ie">{opciones.map((o) => <option key={o} value={o} />)}</datalist>
        </label>
        {/* Las categorías a la vista, para no tener que adivinarlas (revisión 2026-11-30, M10). */}
        {opciones.length > 0 && (
          <div className="segmentado chico" style={{ gridColumn: '1 / -1' }} role="group" aria-label="Categorías">
            {opciones.map((o) => (
              <button key={o} type="button" className={d.categoria === o ? 'activo' : ''} aria-pressed={d.categoria === o} onClick={() => setD({ ...d, categoria: o })}>
                {o}
              </button>
            ))}
          </div>
        )}
        <CampoImporte etiqueta="Importe (Gs.)" valor={d.importe} onChange={(n) => setD({ ...d, importe: n })} />
        <label className="campo">
          <span>Medio</span>
          <select value={d.medio} onChange={(e) => setD({ ...d, medio: e.target.value as MedioPago })}>
            {MEDIOS_PAGO.map((m) => <option key={m} value={m}>{NOMBRE_MEDIO_PAGO[m]}</option>)}
          </select>
        </label>
      </div>
      <Aviso>{guardar.error}</Aviso>
      {ok && <Aviso tipo="ok">Guardado.</Aviso>}
      <button type="button" className="btn-primario" disabled={guardar.enviando} onClick={() => void guardar.ejecutar().then((r) => { if (r) { setOk(true); setD({ ...vacio, tipo: d.tipo }) } })}>Guardar</button>
    </details>
  )
}

// ---------- Gastos fijos y sueldos ----------

function GastosFijos() {
  const [periodo, setPeriodo] = useState(diaPY().slice(0, 7))
  const c = useConsulta<GastoFijoMes[]>('/gastos-fijos', { periodo })
  const [nuevo, setNuevo] = useState({ nombre: '', categoria: '', importe: 0, diaDelMes: 5, esSueldo: false })
  const crear = useAccion(() => post<GastoFijo>('/gastos-fijos', nuevo), 'finanzas')
  return (
    <>
      <p className="suave">
        Los gastos que se repiten cada mes (alquiler, luz, internet) y los sueldos. Solo el administrador define y cambia
        sus importes. Cada mes, al pagarlo, tocá el botón de pagar (el billete): queda en Movimientos, separado de los pagos a proveedores.
      </p>
      <SelectorMes valor={periodo} elegir={setPeriodo} />
      <ConDatos consulta={c}>
        {(lista) => lista.length ? (
          <>
            <p className="chico">
              Sueldos: {gs(lista.filter((g) => g.esSueldo && g.activo).reduce((s, g) => s + g.importe, 0))} · Otros gastos fijos: {gs(lista.filter((g) => !g.esSueldo && g.activo).reduce((s, g) => s + g.importe, 0))}
              {' · '}Falta pagar: {gs(lista.filter((g) => !g.pagado && g.activo).reduce((s, g) => s + g.importe, 0))}
            </p>
            <table className="tabla tabla-tarjetas">
              <thead>
                <tr>
                  <th>Gasto</th><th>Categoría</th><th>Vence</th><th className="num">Importe</th><th>Estado</th>
                  <th className="acciones"><span className="solo-lector">Acciones</span></th>
                </tr>
              </thead>
              <tbody>{lista.map((g) => <FilaGasto key={g.id} g={g} />)}</tbody>
            </table>
          </>
        ) : <p className="suave">Todavía no hay gastos fijos.</p>}
      </ConDatos>
      <h2>Nuevo gasto fijo o sueldo</h2>
      <div className="tarjeta filtros">
        <label className="campo"><span>Nombre</span><input value={nuevo.nombre} maxLength={100} placeholder="Sueldo de María" onChange={(e) => setNuevo({ ...nuevo, nombre: e.target.value })} /></label>
        <label className="check"><input type="checkbox" checked={nuevo.esSueldo} onChange={(e) => setNuevo({ ...nuevo, esSueldo: e.target.checked })} /><span>Es un sueldo</span></label>
        {!nuevo.esSueldo && <label className="campo"><span>Categoría</span><input value={nuevo.categoria} maxLength={60} placeholder="Alquiler" onChange={(e) => setNuevo({ ...nuevo, categoria: e.target.value })} /></label>}
        <CampoImporte etiqueta="Importe mensual (Gs.)" valor={nuevo.importe} onChange={(n) => setNuevo({ ...nuevo, importe: n })} />
        <label className="campo"><span>Vence el día</span><input inputMode="numeric" value={String(nuevo.diaDelMes)} onChange={(e) => setNuevo({ ...nuevo, diaDelMes: Number(e.target.value.replace(/\D/g, '')) || 1 })} /></label>
        <button type="button" className="btn-primario" disabled={crear.enviando} onClick={() => void crear.ejecutar().then((r) => r && setNuevo({ nombre: '', categoria: '', importe: 0, diaDelMes: 5, esSueldo: false }))}>Agregar</button>
      </div>
      <Aviso>{crear.error}</Aviso>
    </>
  )
}

function FilaGasto({ g }: { g: GastoFijoMes }) {
  const [editando, setEditando] = useState(false)
  const [importe, setImporte] = useState(g.importe)
  const [medio, setMedio] = useState<MedioPago>('transferencia')
  const [pagando, setPagando] = useState(false)
  const guardar = useAccion((cambios: Partial<GastoFijo>) => patch<GastoFijo>(`/gastos-fijos/${g.id}`, cambios), 'finanzas')
  const pagar = useAccion(() => post(`/gastos-fijos/${g.id}/pagar`, { periodo: g.periodo, medio }), 'finanzas')
  const estado = g.pagado ? 'pagada' : g.vence < diaPY() ? 'vencida' : 'pendiente'
  const abierto = editando || pagando
  return (
    <>
      <tr className={`${g.activo ? '' : 'apagado'}${abierto ? ' con-detalle' : ''}`}>
        <td data-etiqueta="Gasto"><strong>{g.nombre}</strong>{!g.activo && <span className="etiqueta apagada">Desactivado</span>}</td>
        <td data-etiqueta="Categoría">{g.esSueldo ? 'Sueldo' : g.categoria}</td>
        <td data-etiqueta="Vence">{diaLegible(g.vence)}</td>
        <td data-etiqueta="Importe" className="num">
          <strong>{gs(g.importe)}</strong>
          {g.pagado && g.importePagado !== g.importe && <div className="suave chico">se pagó {gs(g.importePagado ?? 0)}</div>}
        </td>
        <td data-etiqueta="Estado"><span className={`etq-compra ${estado}`}>{g.pagado ? 'Pagado' : estado === 'vencida' ? 'Vencido' : 'Pendiente'}</span></td>
        <td className="acciones">
          <Acciones>
            {!g.pagado && g.activo && (
              <BotonIcono icono="dinero" texto={`Marcar pagado ${g.nombre}`} palabra="Pagado" tono="positivo" presionado={pagando} onClick={() => { setEditando(false); setPagando(!pagando) }} />
            )}
            <BotonIcono icono="editar" texto={`Cambiar el importe de ${g.nombre}`} palabra="Importe" presionado={editando} onClick={() => { setPagando(false); setImporte(g.importe); setEditando(!editando) }} />
            <BotonIcono
              icono={g.activo ? 'desactivar' : 'activar'} texto={`${g.activo ? 'Desactivar' : 'Activar'} ${g.nombre}`} palabra={g.activo ? 'Desactivar' : 'Activar'} tono={g.activo ? 'peligro' : 'positivo'}
              disabled={guardar.enviando} onClick={() => void guardar.ejecutar({ activo: !g.activo })}
            />
          </Acciones>
        </td>
      </tr>
      {(abierto || guardar.error || pagar.error) && (
        <tr className="fila-detalle">
          <td colSpan={6}>
            {editando && (
              <div className="filtros">
                <CampoImporte etiqueta="Importe mensual (Gs.)" valor={importe} onChange={setImporte} />
                <button type="button" className="btn-primario" disabled={guardar.enviando} onClick={() => void guardar.ejecutar({ importe }).then((r) => r && setEditando(false))}>Guardar</button>
                <BotonIcono icono="cancelar" texto="Cancelar" palabra="Cancelar" onClick={() => setEditando(false)} />
              </div>
            )}
            {pagando && (
              <div className="filtros">
                <label className="campo">
                  <span>Medio</span>
                  <select value={medio} onChange={(e) => setMedio(e.target.value as MedioPago)}>
                    {MEDIOS_PAGO.map((m) => <option key={m} value={m}>{NOMBRE_MEDIO_PAGO[m]}</option>)}
                  </select>
                </label>
                <button type="button" className="btn-primario" disabled={pagar.enviando} onClick={() => void pagar.ejecutar().then((r) => r && setPagando(false))}>Marcar pagado {gs(g.importe)}</button>
                <BotonIcono icono="cancelar" texto="Cancelar" palabra="Cancelar" onClick={() => setPagando(false)} />
              </div>
            )}
            <Aviso>{guardar.error ?? pagar.error}</Aviso>
          </td>
        </tr>
      )}
    </>
  )
}

// ---------- Reporte detallado ----------

/** Dos cierres con diferencias opuestas no equivalen a dos cajas que cuadraron. */
function resumenCierres(cajas: ReporteDetallado['cajas']) {
  let conArqueo = 0, sinArqueo = 0, faltantes = 0, sobrantes = 0
  for (const c of cajas) {
    if (c.abierta) continue
    if (c.diferencia === null) {
      sinArqueo++
      continue
    }
    conArqueo++
    if (c.diferencia < 0) faltantes -= c.diferencia
    else sobrantes += c.diferencia
  }
  return { conArqueo, sinArqueo, faltantes, sobrantes }
}

function ResumenCierres({ reporte }: { reporte: ReporteDetallado }) {
  const { conArqueo, sinArqueo, faltantes, sobrantes } = resumenCierres(reporte.cajas)
  if (!conArqueo && !sinArqueo) return <p className="suave">Todavía no hay cierres en el período.</p>
  return (
    <p className="suave">
      Cierres con arqueo: {conArqueo} de {conArqueo + sinArqueo}.
      {reporte.diferenciasCaja !== null && ` Diferencias de lo declarado al cierre: faltantes ${gs(faltantes)} · sobrantes ${gs(sobrantes)} · neto ${gs(reporte.diferenciasCaja)}.`}
    </p>
  )
}

/** Misma escala para las dos series; los importes siguen siendo legibles sin el color. */
function FlujoDiario({ dias }: { dias: ResumenIE['porDia'] }) {
  const maximo = dias.reduce((m, d) => Math.max(m, d.ingresos, d.egresos), 1)
  if (!dias.length) return null
  return (
    <div className="flujo-diario" role="region" aria-label="Ventas y pagos por día" tabIndex={0}>
      <table className="tabla">
        <thead><tr><th>Día</th><th>Ventas de cajas</th><th>Pagos a proveedores</th></tr></thead>
        <tbody>{dias.map((d) => (
          <tr key={d.dia}>
            <th scope="row">{diaLegible(d.dia)}</th>
            <td>{gs(d.ingresos)}<span aria-hidden="true" style={{ width: `${100 * d.ingresos / maximo}%` }} /></td>
            <td>{gs(d.egresos)}<span aria-hidden="true" style={{ width: `${100 * d.egresos / maximo}%` }} /></td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  )
}

function Reporte({ desde, hasta }: { desde: string; hasta: string }) {
  const r = useConsulta<ReporteDetallado>('/reportes/detallado', { desde, hasta })
  const exportar = useAccion(async () => {
    const d = await get<ReporteDetallado>('/reportes/detallado', { desde, hasta })
    const cierres = resumenCierres(d.cajas)
    const arriba = [[negrita(`Reporte detallado · ${diaLegible(d.desde)} al ${diaLegible(d.hasta)}`)]]
    const hojas: Hoja[] = [
      {
        nombre: 'Resumen', arriba, encabezados: ['Concepto', 'Importe (Gs.)'],
        filas: [
          ['Ventas (cantidad)', d.ventas.cantidad], ['Ventas brutas', d.ventas.bruto], ['Descuentos', d.ventas.descuentos], ['Ventas netas', d.ventas.total],
          ['Ticket promedio', d.ventas.ticketPromedio], ['Ventas anuladas', d.ventas.anuladas], ['Sin cobro', d.ventas.sinCobro],
          ['Cierres con arqueo', cierres.conArqueo], ['Cierres sin arqueo', cierres.sinArqueo],
          ['Faltantes según cierre declarado', cierres.conArqueo ? cierres.faltantes : null], ['Sobrantes según cierre declarado', cierres.conArqueo ? cierres.sobrantes : null],
          ['Diferencia neta según cierre declarado', d.diferenciasCaja ?? 'Sin arqueos'],
          ['Ingresos', d.ie.ingresos], ['Egresos', d.ie.egresos], ['Resultado', d.ie.resultado],
          ['Sueldos pagados', d.sueldos.pagados], ['Sueldos pendientes', d.sueldos.pendientes],
          ['Gastos fijos pagados', d.gastosFijos.pagados], ['Gastos fijos pendientes', d.gastosFijos.pendientes],
          ['Compras', d.compras.total], ['Pagado a proveedores', d.compras.pagado], ['Deuda con proveedores hoy', d.compras.deudaTotal],
        ],
      },
      { nombre: 'Ventas por día', arriba, encabezados: ['Día', 'Ventas', 'Importe'], filas: d.ventas.porDia.map((x) => [celdaDia(x.dia), x.cantidad, x.importe]) },
      { nombre: 'Por producto', arriba, encabezados: ['Producto', 'Cantidad', 'Peso (kg)', 'Bruto (Gs.)'],
        filas: d.ventas.porProducto.map((x) => [x.nombre, x.cantidad, x.pesoGramos === null ? null : x.pesoGramos / 1000, x.importe]) },
      { nombre: 'Flujo diario', arriba, encabezados: ['Día', 'Ventas de cajas', 'Pagos a proveedores', 'Resultado'],
        filas: d.ie.porDia.map((x) => [celdaDia(x.dia), x.ingresos, x.egresos, x.ingresos - x.egresos]) },
      {
        nombre: 'Cajas', arriba, encabezados: ['Día', 'Caja', 'Apertura', 'Abrió', 'Cerró', 'Fondo', 'Ventas', ...MEDIOS_PAGO.map((m) => `Esperado: ${NOMBRE_MEDIO_PAGO[m]}`),
          'Declarado al cierre', 'Declarado − esperado', 'Recepción', 'Efectivo recibido', 'Recibido − esperado', 'Recibido − declarado'],
        filas: d.cajas.map((c) => [celdaDia(c.dia), c.puntoNombre, fechaHoraPY(c.abiertaEn), c.abiertaPorNombre, c.cerradaPorNombre ?? 'Abierta', c.fondoInicial, c.totalVentas,
          ...MEDIOS_PAGO.map((m) => m === 'efectivo' ? c.esperadoEfectivo : c.totales.find((t) => t.medio === m)?.esperado ?? 0), c.contadoEfectivo, c.diferencia,
          estadoRecepcion(c), c.entregadoEfectivo,
          c.entregadoEfectivo === null ? null : c.entregadoEfectivo - c.esperadoEfectivo,
          c.entregadoEfectivo === null || c.contadoEfectivo === null ? null : c.entregadoEfectivo - c.contadoEfectivo]),
      },
      { nombre: 'Categorías I-E', arriba, encabezados: ['Tipo', 'Categoría', 'Importe'], filas: d.ie.porCategoria.map((k) => [k.tipo === 'ingreso' ? 'Ingreso' : 'Egreso', k.categoria, k.importe]) },
      {
        nombre: 'Sueldos', arriba, encabezados: ['Mes', 'Nombre', 'Importe', 'Pagado'],
        filas: d.sueldos.detalle.map((s) => [s.periodo, s.nombre, s.importe, s.pagado ? s.importePagado : 'No']),
      },
    ]
    await descargarExcel(`reporte-detallado-${d.desde}-a-${d.hasta}.xlsx`, hojas)
  }, 'lectura')
  return (
    <>
      <button type="button" className="btn-secundario" disabled={exportar.enviando} onClick={() => void exportar.ejecutar()}>Descargar Excel</button>
      <Aviso>{exportar.error}</Aviso>
      <ConDatos consulta={r}>
        {(d) => (
          <>
            <h2>Ventas</h2>
            <div className="cifras">
              <div className="cifra"><span className="suave chico">Vendido ({d.ventas.cantidad})</span><strong>{gs(d.ventas.total)}</strong></div>
              <div className="cifra"><span className="suave chico">Descuentos</span><strong>{gs(d.ventas.descuentos)}</strong></div>
              <div className="cifra"><span className="suave chico">Ticket promedio</span><strong>{gs(d.ventas.ticketPromedio)}</strong></div>
              <div className="cifra"><span className="suave chico">Anuladas · con factura</span><strong>{d.ventas.anuladas} · {d.ventas.facturas}</strong></div>
            </div>
            {d.ventas.sinCobro > 0 && <p className="suave">Sin cobro: {d.ventas.sinCobro}. El promedio solo incluye ventas cobradas.</p>}
            {d.ventas.porMedio.length > 0 && <p className="suave">Por medio: {d.ventas.porMedio.map((m) => `${NOMBRE_MEDIO_PAGO[m.medio]} ${gs(m.importe)} (${m.cantidad})`).join(' · ')}</p>}
            {d.ventas.porProducto.length > 0 && (
              <div className="marco-desliza">
                <table className="tabla tabla-caja">
                  <thead><tr><th>Producto</th><th>Cantidad</th><th>Peso (kg)</th><th>Bruto (Gs.)</th></tr></thead>
                  <tbody>{d.ventas.porProducto.slice(0, 15).map((x) => (
                    <tr key={x.productoId}><td>{x.nombre}</td><td>{cifra(x.cantidad)}</td>
                      <td>{x.pesoGramos === null ? '—' : cifra(x.pesoGramos / 1000)}</td><td>{miles(x.importe)}</td></tr>
                  ))}</tbody>
                </table>
              </div>
            )}
            <h2>Cajas</h2>
            {d.cajas.length ? (
              <>
                <ResumenCierres reporte={d} />
                <div className="lista">
                  {d.cajas.map((c) => (
                    <details key={c.id} className="item">
                      <summary>{c.puntoNombre} · {fechaHoraPY(c.abiertaEn)} · {c.abiertaPorNombre} · ventas {gs(c.totalVentas)} · {estadoRecepcion(c)}</summary>
                      <TablaTotales caja={c} />
                      <RecepcionCaja caja={c} />
                    </details>
                  ))}
                </div>
              </>
            ) : <p className="suave">No hubo cajas en el período.</p>}
            <h2>Ingresos y egresos</h2>
            <div className="cifras">
              <div className="cifra"><span className="suave chico">Ingresos</span><strong>{gs(d.ie.ingresos)}</strong></div>
              <div className="cifra"><span className="suave chico">Egresos</span><strong>{gs(d.ie.egresos)}</strong></div>
              <div className="cifra"><span className="suave chico">Resultado</span><strong className={d.ie.resultado < 0 ? 'diferencia-negativa' : ''}>{gs(d.ie.resultado)}</strong></div>
            </div>
            <p className="suave chico">Ventas de todas las cajas menos pagos a proveedores. No incluye fondos iniciales, sueldos ni otros movimientos.</p>
            <FlujoDiario dias={d.ie.porDia} />
            <h2>Sueldos y gastos fijos</h2>
            <div className="cifras">
              <div className="cifra"><span className="suave chico">Sueldos pagados</span><strong>{gs(d.sueldos.pagados)}</strong></div>
              <div className="cifra"><span className="suave chico">Sueldos por pagar</span><strong>{gs(d.sueldos.pendientes)}</strong></div>
              <div className="cifra"><span className="suave chico">Gastos fijos pagados</span><strong>{gs(d.gastosFijos.pagados)}</strong></div>
              <div className="cifra"><span className="suave chico">Gastos fijos por pagar</span><strong>{gs(d.gastosFijos.pendientes)}</strong></div>
            </div>
            <h2>Compras</h2>
            <p>Comprado {gs(d.compras.total)} · pagado a proveedores {gs(d.compras.pagado)} · deuda hoy {gs(d.compras.deudaTotal)}</p>
          </>
        )}
      </ConDatos>
    </>
  )
}
