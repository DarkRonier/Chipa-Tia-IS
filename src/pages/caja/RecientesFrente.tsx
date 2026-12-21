// Frente y Comedor: las últimas ventas de la caja. El servidor indica cuál se puede anular y hasta cuándo.
import { memo, useState, type ReactNode } from 'react'
import { post } from '../../cliente/api'
import { useAccion, useConsulta, useRefresco } from '../../cliente/consultas'
import BotonIcono from '../../components/BotonIcono'
import { Aviso, ConDatos } from '../../components/Estado'
import { gs, miles } from '../../shared/dinero'
import { fechaHoraPY } from '../../shared/hora'
import { NOMBRE_MEDIO_PAGO, describirParte, type PuntoCaja, type Venta } from '../../shared/tipos'

/** Cómo se cobró: «Efectivo» o, si fue en partes, «Efectivo 40.000 + Tarjeta 20.000». */
export function detalleCobro(v: Pick<Venta, 'medio' | 'pagos' | 'recibido' | 'vuelto'>): string {
  // Si hubo vuelto, mostrar lo entregado y lo devuelto, no descontar dos veces el efectivo.
  if (v.vuelto && v.recibido !== null) {
    const partes = v.pagos.filter((x) => x.medio !== 'efectivo').map((x) => `${describirParte(x)} ${miles(x.importe)}`)
    if (v.recibido) partes.push(`Efectivo ${miles(v.recibido)}`)
    return `${partes.join(' + ')}, vuelto ${gs(v.vuelto)}`
  }
  if (v.pagos.length <= 1) return v.pagos[0] ? describirParte(v.pagos[0]) : NOMBRE_MEDIO_PAGO[v.medio]
  return v.pagos.map((x, i) => {
    const signo = x.importe < 0 ? ' − ' : i ? ' + ' : ''
    return `${signo}${describirParte(x)} ${miles(Math.abs(x.importe))}`
  }).join('')
}

/** Lo que queda para anular, en minutos y segundos: «4:32». */
export function restoParaAnular(hasta: string, ahora = Date.now()) {
  const s = Math.max(0, Math.ceil((Date.parse(hasta) - ahora) / 1000))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

function BotonAnular({ hasta, numero, presionado, alVencer, onClick }: {
  hasta: string; numero: number; presionado: boolean; alVencer: () => void; onClick: () => void
}) {
  const [ahora, setAhora] = useState(() => Date.now())
  useRefresco(() => {
    const t = Date.now()
    if (t >= Date.parse(hasta)) alVencer()
    else setAhora(t)
  }, 1000)
  return <BotonIcono icono="anular" texto={`Anular la venta N° ${numero}`} palabra={`Anular ${restoParaAnular(hasta, ahora)}`}
    tono="peligro" presionado={presionado} onClick={onClick} />
}

function RecientesFrente({ punto, imprimir, ocupado, error, recuperada, enviadaA, children }: {
  punto: PuntoCaja
  children?: ReactNode
  enviadaA?: string
  recuperada?: { cantidad: number; total: number; revisarDescuento: boolean; descartar?: () => void } | null
  imprimir: (ruta: string) => void
  ocupado: boolean
  error: string | null
}) {
  const ventas = useConsulta<Venta[]>('/ventas', { punto })
  const [anulando, setAnulando] = useState<string | null>(null)
  const [motivo, setMotivo] = useState('')
  const anular = useAccion((id: string) => post<Venta>(`/ventas/${id}/anular`, { motivo: motivo.trim() }), 'venta')
  // Solo el botón se actualiza cada segundo. Al vencer se ocultan también los campos de anulación.
  const [, revisar] = useState(0)
  const ahora = Date.now()
  return (
    <section className="tarjeta frente-recientes" aria-label="Actividad reciente">
      <h2>Actividad reciente</h2>
      {children}
      {enviadaA && (
        <p className="frente-aviso" role="status">Pedido enviado a <strong>{enviadaA}</strong>. Pendiente de cobro.</p>
      )}
      {recuperada && (
        <div className="frente-aviso frente-recuperada">
          <div role="status">
            <strong>Venta recuperada sin cobrar</strong>
            <div className="frente-par">
              <span>{recuperada.cantidad} {recuperada.cantidad === 1 ? 'producto' : 'productos'}</span>
              <strong>{gs(recuperada.total)}</strong>
            </div>
            {recuperada.revisarDescuento && <span>Volvé a elegir el descuento en porcentaje antes de cobrar.</span>}
          </div>
          {recuperada.descartar && <button type="button" className="btn-discreto" onClick={recuperada.descartar}>Descartar venta</button>}
        </div>
      )}
      <Aviso>{error ?? anular.error}</Aviso>
      <ConDatos consulta={ventas}>
        {(lista) => !lista.length ? <p className="suave">Sin ventas en esta caja.</p> : (
          <ul>
            {lista.map((v) => {
              const anulable = !!v.anulableHasta && Date.parse(v.anulableHasta) > ahora
              return (
                <li key={v.id}>
                  <div className={v.anulada ? 'frente-reciente apagado' : 'frente-reciente'}>
                    <div className="frente-par">
                      <span><strong>N° {v.numero}</strong> <span className="suave">{fechaHoraPY(v.fecha).slice(11)}</span></span>
                      <strong>{gs(v.total)}</strong>
                    </div>
                    {/* Si los botones no entran al lado del cliente, bajan de renglón en vez de aplastar el texto. */}
                    <div className="frente-reciente-pie">
                    <span className="suave chico">
                      {v.mesa && `${v.mesa} · `}{v.clienteNombre || 'Varios'}<br />
                      {v.total === 0 ? 'Sin cobro' : detalleCobro(v)}
                    </span>
                    {v.anulada ? <span className="etq-compra anulada">Anulada</span> : (
                      <span className="acciones-icono">
                        <BotonIcono icono="imprimir" texto={`${v.factura ? 'Reimprimir' : 'Imprimir'} la factura de la venta N° ${v.numero}`} palabra="Imprimir"
                          disabled={ocupado} onClick={() => imprimir(`/ventas/${v.id}/factura`)} />
                        {anulable && v.anulableHasta && (
                          <BotonAnular key={v.anulableHasta} hasta={v.anulableHasta} numero={v.numero} alVencer={() => revisar((n) => n + 1)}
                            presionado={anulando === v.id} onClick={() => { setAnulando(anulando === v.id ? null : v.id); setMotivo(''); anular.limpiarError() }} />
                        )}
                      </span>
                    )}
                    </div>
                  </div>
                  {anulando === v.id && anulable && (
                    <div className="frente-anular">
                      <input aria-label="Motivo de la anulación" placeholder="Motivo" value={motivo} maxLength={300} autoFocus onChange={(e) => setMotivo(e.target.value)} />
                      <button type="button" className="btn-primario" disabled={anular.enviando || !motivo.trim()}
                        onClick={() => void anular.ejecutar(v.id).then((r) => r && setAnulando(null))}>Anular</button>
                      <button type="button" className="btn-secundario" disabled={anular.enviando} onClick={() => setAnulando(null)}>Volver</button>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </ConDatos>
    </section>
  )
}

export default memo(RecientesFrente)
