// Comedor: las mesas se eligen acá y los productos se cargan en Caja con la mesa preseleccionada.
// - Cobrar reúne los consumos en una factura. Cuentas separadas factura solo los renglones marcados.
// - El administrador mira el tablero (no vende) y ve los precios del kilo (se cambian en Productos); las mesas se crean
//   en Configuración, solo para el usuario Dev: `GestionMesas`.
// - Hay varias cajas del comedor (Comedor 1, Comedor 2…): cualquiera abierta carga y cobra cualquier mesa. El tablero
//   manda en cada carga y cobro la caja en la que se está (?punto=). Una mesa con pagos parciales se termina de cobrar en
//   la caja que los recibió (lo controla el servidor).
import { createContext, useContext, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { patch, post } from '../../cliente/api'
import { useAccion, useConsulta, useRefresco } from '../../cliente/consultas'
import { usePuede } from '../../cliente/sesion'
import { parteNueva, type ParteForm } from '../../components/PartesPago'
import Modal from '../../components/Modal'
import { Aviso, ConDatos } from '../../components/Estado'
import { gs } from '../../shared/dinero'
import { Icono } from '../../components/Iconos'
import {
  textoPeso, textoPlato,
  type ConfigComedor, type CuentaMesa, type ItemMesa, type Mesa, type PagoMesa, type PedidoPagoMesa, type ResultadoPagoMesa,
} from '../../shared/mesas'
import { describirParte, type PedidoVenta, type Venta } from '../../shared/tipos'
import { descuentoFrente } from '../../cliente/borrador-venta'
import { calcularCobroFrente } from '../../cliente/cobro-frente'
import { ClienteFrente, DescuentoFrente, PagoFacturacion, varios, type EstadoCliente } from './VentaFrente'
import Avisos from '../../components/Avisos'
import { useFacturaDirecta } from './Factura'
import RecientesFrente from './RecientesFrente'
import PlanoMesas from './PlanoMesas'
import { puestos } from '../../shared/plano-mesas'
import '../../styles/caja.css'

/** La caja del comedor desde la que se opera el tablero (id del punto de venta), para las cargas y los cobros. */
const PuntoDeMesas = createContext<string | undefined>(undefined)
const conPunto = (ruta: string, punto: string | undefined) => (punto ? `${ruta}?punto=${encodeURIComponent(punto)}` : ruta)

/** La hora de la mesa no necesita redibujar los productos ni la cuenta. */
function TiempoMesa({ desde }: { desde: string }) {
  const [, actualizar] = useState(0)
  useRefresco(() => actualizar((n) => n + 1), 60_000)
  return textoMinutos(Math.max(0, Math.floor((Date.now() - Date.parse(desde)) / 60_000)))
}

const textoMinutos = (n: number) => (n < 1 ? 'recién' : n < 60 ? `hace ${n} min` : `hace ${Math.floor(n / 60)} h ${n % 60} min`)

// ---------- Tablero ----------

/** Cada cuánto se actualizan solas las mesas que mira el administrador (y el aviso de la caja del comedor cerrada). */
export const SEGUNDOS_REFRESCO_MESAS = 15

/** `soloCobrar`: la caja del comedor quedó abierta de otro día; las mesas abiertas se cobran o liberan, pero no se carga nada nuevo. */
export default function TableroMesas({ soloCobrar = false, punto }: { soloCobrar?: boolean; punto?: string } = {}) {
  return <PuntoDeMesas.Provider value={punto}><Tablero soloCobrar={soloCobrar} /></PuntoDeMesas.Provider>
}

function Tablero({ soloCobrar }: { soloCobrar: boolean }) {
  const puede = usePuede()
  const opera = puede('mesas.operar')
  const mesas = useConsulta<Mesa[]>('/mesas')
  const config = useConsulta<ConfigComedor>(puede('catalogos.editar') ? '/comedor/config' : null)
  // Cualquiera de las dos cajas puede ocupar o liberar una mesa.
  useRefresco(mesas.recargar, SEGUNDOS_REFRESCO_MESAS * 1000)
  const [elegida, setElegida] = useState<string | null>(null)
  const [cobrada, setCobrada] = useState<Venta | null>(null)
  const punto = useContext(PuntoDeMesas)
  const actividad = opera && !!punto
  const factura = useFacturaDirecta()
  const terminar = () => {
    factura.limpiarError()
    setCobrada(null)
  }
  const lista = mesas.datos ?? []
  const mesa = lista.find((m) => m.id === elegida) ?? null
  const elegir = (m: Mesa) => setElegida(m.id)
  const ocupadas = lista.filter((m) => m.cuenta)
  return (
    <>
      {cobrada && (
        <Modal titulo="¿Imprimir factura?" mostrarCerrar={false} alCerrar={() => { if (!factura.enviando) terminar() }}>
          <div className="fin-cobro">
            <div className="fin-cobro-venta">
              <Icono nombre="check" tamano={36} />
              <div><strong>{cobrada.mesa} · Venta N° {cobrada.numero}</strong>
                <div className="suave">Total cobrado: {gs(cobrada.total)}</div>
              </div>
            </div>
            {!!cobrada.vuelto && <div className="frente-par fin-cobro-vuelto"><span>Vuelto</span><strong>{gs(cobrada.vuelto)}</strong></div>}
            <Aviso>{factura.error}</Aviso>
            <div className="botones-par">
              <button type="button" className="btn-secundario" disabled={factura.enviando} onClick={terminar}>Listo</button>
              <button type="button" className="btn-primario" disabled={factura.enviando}
                onClick={async () => { if (await factura.imprimir(`/ventas/${cobrada.id}/factura`)) terminar() }}>
                <Icono nombre="imprimir" />Imprimir
              </button>
            </div>
          </div>
        </Modal>
      )}
      {!opera && <p className="suave">Así están las mesas del comedor ahora (se actualiza solo cada {SEGUNDOS_REFRESCO_MESAS} segundos). Las cobran las cajas del comedor.</p>}
      <ConDatos consulta={mesas}>
        {() => !lista.length ? (
          <p className="suave">
            Todavía no hay mesas cargadas.{opera && ' Pedile al administrador que las cargue. Mientras tanto, cobrá en «Caja».'}
          </p>
        ) : (
          <div className={`tablero-mesas${mesa ? ' con-mesa' : ''}${actividad ? ' con-actividad' : ''}`}>
            <SelectorMesas lista={lista} elegida={mesa?.id} alElegir={elegir} />
            {!mesa && (
              <section className="mesas-abiertas">
                <h2>Cuentas abiertas</h2>
                {!ocupadas.length && <p className="suave">Todas las mesas están libres.</p>}
                {ocupadas.map((m) => <TarjetaMesa key={m.id} mesa={m} elegida={false} alElegir={() => elegir(m)} />)}
              </section>
            )}
            {mesa && (
              <CuentaDeMesa key={mesa.id} mesa={mesa} opera={opera} soloCobrar={soloCobrar}
                alVolver={() => setElegida(null)} alCobrar={(v, pendiente) => {
                  factura.limpiarError()
                  setCobrada(v)
                  if (!pendiente) setElegida(null)
                }} />
            )}
            {actividad && (
              <RecientesFrente punto={punto} imprimir={factura.imprimir} ocupado={factura.enviando} error={cobrada ? null : factura.error}>
                {soloCobrar ? (
                  <p className="frente-aviso" role="alert">
                    Caja de otro día. Solo podés cobrar o liberar mesas. Para cerrar, <Link to={conPunto('/caja', punto)}>andá a Caja</Link>.
                  </p>
                ) : <Avisos tipos={['caja_sin_cerrar']} />}
              </RecientesFrente>
            )}
          </div>
        )}
      </ConDatos>
      {puede('catalogos.editar') && config.datos && <AjustesComedor config={config.datos} />}
      {factura.vista}
    </>
  )
}

function SelectorMesas({ lista, elegida, alElegir }: {
  lista: Mesa[]
  elegida?: string
  alElegir: (mesa: Mesa) => void
}) {
  const [enLista, setEnLista] = useState(false)
  const libres = lista.filter((m) => !m.cuenta).length
  const ubicadas = lista.filter((m) => puestos[m.orden - 1])
  const hayPlano = ubicadas.length > 0 && new Set(ubicadas.map((m) => m.orden)).size === ubicadas.length
  return (
    <div className="selector-mesas">
      <div className="vistas-mesas">
        {hayPlano && (
          <div className="segmentado chico" role="group" aria-label="Vista de mesas">
            <button type="button" className={!enLista ? 'activo' : ''} aria-pressed={!enLista} onClick={() => setEnLista(false)}>Plano</button>
            <button type="button" className={enLista ? 'activo' : ''} aria-pressed={enLista} onClick={() => setEnLista(true)}>Lista</button>
          </div>
        )}
        <div className="leyenda-mesas">
          <span>{libres} {libres === 1 ? 'libre' : 'libres'}</span>
          <span>{lista.length - libres} {lista.length - libres === 1 ? 'ocupada' : 'ocupadas'}</span>
        </div>
      </div>
      <div className="zona-mesas">
        {hayPlano && !enLista ? (
          <>
            {ubicadas.length !== lista.length && <button type="button" className="btn-discreto" onClick={() => setEnLista(true)}>Ver mesas fuera del plano en la lista</button>}
            <PlanoMesas mesas={ubicadas} elegida={elegida} alElegir={alElegir} />
          </>
        ) : (
          <div className="mesas-grilla" role="group" aria-label="Mesas">
            {lista.map((m) => <TarjetaMesa key={m.id} mesa={m} elegida={m.id === elegida} alElegir={() => alElegir(m)} />)}
          </div>
        )}
      </div>
    </div>
  )
}
function TarjetaMesa({ mesa, elegida, alElegir }: { mesa: Mesa; elegida: boolean; alElegir: () => void }) {
  const c = mesa.cuenta
  return (
    <button type="button" className={`mesa${c ? ' ocupada' : ' libre'}${elegida ? ' elegida' : ''}`} aria-pressed={elegida} onClick={alElegir}>
      <strong className="mesa-nombre">{mesa.nombre}</strong>
      {c ? (
        <>
          <span className="mesa-total">{gs(c.total)}</span>
          <span className="suave chico">{c.renglones} {c.renglones === 1 ? 'ítem' : 'ítems'} · <TiempoMesa desde={c.abiertaEn} /></span>
          {c.pagado > 0 && <span className="etq-compra parcial">Pagó {gs(c.pagado)}</span>}
        </>
      ) : <span className="suave">Libre</span>}
    </button>
  )
}

/** Ambos accesos desde Caja confirman exactamente la cuenta elegida, incluso si estaba libre. */
export function useEnviarPedido(punto: string, items: PedidoVenta['items'], subtotal: number) {
  return useAccion((mesaId: string, cuentaId: string | null) =>
    post<CuentaMesa>(conPunto(`/mesas/${encodeURIComponent(mesaId)}/items`, punto), { items, subtotal, cuentaId }), 'venta')
}

/** Caja envía el pedido sin cobrarlo. La cuenta que se confirma debe seguir siendo la que se eligió. */
export function EnviarAMesa({ punto, items, cantidad, subtotal, descuento, conCliente, alCerrar, enviarVersion }: {
  punto: string
  items: PedidoVenta['items']
  cantidad: number
  subtotal: number
  descuento: number
  conCliente: boolean
  alCerrar: () => void
  enviarVersion: (ejecutar: () => Promise<CuentaMesa | undefined>) => Promise<boolean>
}) {
  const mesas = useConsulta<Mesa[]>('/mesas')
  const [destino, setDestino] = useState<Mesa | null>(null)
  const enviar = useEnviarPedido(punto, items, subtotal)
  useRefresco(mesas.recargar, SEGUNDOS_REFRESCO_MESAS * 1000, !enviar.enviando)
  const revisar = descuento > 0 || conCliente
  const confirmar = async (mesa: Mesa) => {
    if (enviar.enviando) return
    const confirmado = await enviarVersion(() => enviar.ejecutar(mesa.id, mesa.cuenta?.id ?? null))
    if (!confirmado) {
      setDestino(null)
      mesas.recargar()
    }
  }
  return (
    <Modal titulo="Enviar a Mesa" ancho="grande" mostrarCerrar={!enviar.enviando} alCerrar={() => { if (!enviar.enviando) alCerrar() }}>
      <fieldset className="enviar-mesa" disabled={enviar.enviando}>
        <ConDatos consulta={mesas}>{(lista) => lista.length ? (
          <SelectorMesas lista={lista} elegida={destino?.id} alElegir={(m) => {
            enviar.limpiarError()
            setDestino(m)
            if (!revisar) void confirmar(m)
          }} />
        ) : <p>No hay mesas activas.</p>}</ConDatos>
        <div className="envio-resumen">
          <div className="envio-importe">
            <span>{cantidad} {cantidad === 1 ? 'producto' : 'productos'} · Sin cobrar</span>
            <strong>{gs(subtotal)}</strong>
          </div>
          <p>{revisar ? 'Elegí una mesa y confirmá el envío.' : 'Tocá una mesa para enviar el pedido.'}</p>
          {descuento > 0 && <p>Se enviará sin el descuento de {gs(descuento)}.</p>}
          {conCliente && <p>Los datos de facturación se eligen al cobrar la mesa.</p>}
          <Aviso>{enviar.error}</Aviso>
          {enviar.enviando && <p role="status">Enviando a {destino?.nombre}…</p>}
          <div className="envio-acciones">
            {revisar && <button type="button" className="btn-primario" disabled={!destino} onClick={() => destino && void confirmar(destino)}>
              {destino ? `Enviar a ${destino.nombre}` : 'Enviar'}
            </button>}
            <button type="button" className="btn-secundario" onClick={alCerrar}>Cancelar</button>
          </div>
        </div>
      </fieldset>
    </Modal>
  )
}
// ---------- Cuenta de una mesa ----------

const LA_MESA = ''
const nombreComensal = (c: string) => c || 'La mesa'

const totalConsumos = (items: ItemMesa[]) => items.reduce((s, i) => s + i.subtotal, 0)

function Consumo({ item }: { item: ItemMesa }) {
  return (
    <>
      <span>{item.nombre}{item.comensal && <small className="suave">{item.comensal}</small>}</span>
      <span className="suave">{item.pesoGramos !== null ? textoPeso(item.pesoGramos) : `× ${item.cantidad}`}</span>
      <strong>{gs(item.subtotal)}</strong>
    </>
  )
}

/** «0,452 kg Buffet Asados (Ana)» o «2 × Gaseosa (Ana)». */
function descripcion(i: ItemMesa) {
  const persona = i.comensal ? ` (${i.comensal})` : ''
  return i.pesoGramos !== null ? textoPlato(i.pesoGramos, i.nombre, i.comensal) : `${i.cantidad} × ${i.nombre}${persona}`
}

type AlCobrar = (venta: Venta, pendiente: boolean) => void

// Los consumos son inmutables salvo por el comensal y los pagos se identifican por registro.
function cambioCuenta(inicial: CuentaMesa, actual: CuentaMesa | null) {
  return !actual || inicial.id !== actual.id || inicial.falta !== actual.falta
    || inicial.items.length !== actual.items.length
    || inicial.items.some((item, i) => item.id !== actual.items[i].id || item.comensal !== actual.items[i].comensal)
    || inicial.pagos.length !== actual.pagos.length
    || inicial.pagos.some((pago, i) => pago.registro !== actual.pagos[i].registro)
}

function CuentaDeMesa({ mesa, opera, soloCobrar, alVolver, alCobrar }: {
  mesa: Mesa; opera: boolean; soloCobrar: boolean; alVolver: () => void; alCobrar: AlCobrar
}) {
  const consulta = useConsulta<CuentaMesa | null>(`/mesas/${mesa.id}/cuenta`)
  // El resumen puede ser idéntico aunque otra caja haya reasignado consumos.
  useRefresco(consulta.recargar, SEGUNDOS_REFRESCO_MESAS * 1000)
  const punto = useContext(PuntoDeMesas)
  const navegar = useNavigate()
  const cuenta = consulta.datos ?? null
  const [quitando, setQuitando] = useState<string | null>(null)
  const [marcados, setMarcados] = useState<string[] | null>(null)
  const [cobrando, setCobrando] = useState<{ cuenta: CuentaMesa; seleccion: ItemMesa[] | null } | null>(null)
  // Una selección vacía no equivale a cobrar toda la cuenta. Solo cuentan los renglones aún vigentes.
  const seleccion = marcados && cuenta ? cuenta.items.filter((i) => marcados.includes(i.id)) : null
  const total = seleccion ? totalConsumos(seleccion) : cuenta?.falta ?? 0
  const quedanGratis = seleccion && cuenta && seleccion.length < cuenta.items.length && total === cuenta.total
  const ruta = `/mesas/${mesa.id}`
  const quitar = useAccion((item: string) => post<CuentaMesa>(`${ruta}/items/${item}/quitar`), 'venta')
  const liberar = useAccion(() => post<Mesa>(`${ruta}/liberar`), 'venta')
  const ocupado = quitar.enviando || liberar.enviando
  const puedeSeparar = opera && !!cuenta?.items.length && !cuenta.pagado
  const agregarProducto = () => {
    if (!punto || consulta.datos === undefined) return
    const params = new URLSearchParams({ punto, mesa: mesa.id, cuenta: cuenta?.id ?? '' })
    navegar(`/caja?${params}`)
  }
  return (
    <section className="tarjeta cuenta-mesa" aria-label={`Cuenta de la ${mesa.nombre}`}>
      <header className="cuenta-cabeza">
        <button type="button" className="volver" aria-label="Todas las mesas" title="Todas las mesas" onClick={alVolver}>
          <Icono nombre="volver" />
        </button>
        <div>
          <h2>{mesa.nombre}</h2>
          <span className="suave chico">{cuenta ? <>Abierta <TiempoMesa desde={cuenta.abiertaEn} /></> : 'Libre'}</span>
        </div>
        {opera && (puedeSeparar || marcados) && (
          <button type="button" className="btn-discreto separar-cuenta" disabled={ocupado} aria-pressed={!!marcados}
            onClick={() => { setQuitando(null); setMarcados(marcados ? null : []) }}>
            {marcados ? 'Cancelar selección' : 'Cuentas separadas'}
          </button>
        )}
      </header>
      <div className="cuenta-cuerpo">
        {opera && <Aviso>{quitar.error || liberar.error}</Aviso>}
        <ConDatos consulta={consulta}>
          {(c) => (
            <>
              {!c?.items.length && <p className="suave">Sin consumos.</p>}
              <ul className="renglones-mesa" aria-label="Consumos">
                {c?.items.map((i) => (
                  <li key={i.id}>
                    {marcados ? (
                      <label className="renglon-mesa">
                        <input type="checkbox" checked={marcados.includes(i.id)} disabled={!puedeSeparar}
                          onChange={(e) => setMarcados(e.target.checked ? [...marcados, i.id] : marcados.filter((id) => id !== i.id))} />
                        <Consumo item={i} />
                      </label>
                    ) : (
                      <div className="renglon-mesa">
                        <Consumo item={i} />
                        {opera && (
                          <button type="button" aria-label={`Eliminar ${descripcion(i)}`} title="Eliminar producto"
                            aria-expanded={quitando === i.id} disabled={ocupado}
                            onClick={() => { quitar.limpiarError(); setQuitando(quitando === i.id ? null : i.id) }}>
                            <Icono nombre="basurero" />
                          </button>
                        )}
                      </div>
                    )}
                    {opera && quitando === i.id && (
                      <div className="confirmar-quitar">
                        <span>¿Eliminar {descripcion(i)} ({gs(i.subtotal)})?</span>
                        <button type="button" className="btn-secundario" disabled={ocupado} onClick={() => setQuitando(null)}>Cancelar</button>
                        <button type="button" className="btn-primario" disabled={ocupado}
                          onClick={() => void quitar.ejecutar(i.id).then(() => setQuitando(null))}>Sí, eliminar</button>
                      </div>
                    )}
                  </li>
                ))}
                {opera && !soloCobrar && punto && (
                  <li><button type="button" className="agregar-consumo" disabled={ocupado} onClick={agregarProducto}>
                    <Icono nombre="mas" />Agregar producto
                  </button></li>
                )}
              </ul>
              {!!c?.pagos.length && <PagosHechos ruta={ruta} pagos={c.pagos} opera={opera} />}
              {opera && c && !c.items.length && !c.pagos.length && (
                <button type="button" className="btn-secundario" disabled={ocupado} onClick={() => void liberar.ejecutar().then((r) => r && alVolver())}>
                  Liberar la mesa
                </button>
              )}
            </>
          )}
        </ConDatos>
      </div>
      {cuenta && !consulta.error && (
        <footer className="cuenta-pie">
          {cuenta.pagado > 0 && <div className="suave chico">Total: {gs(cuenta.total)} · Pagado: {gs(cuenta.pagado)}</div>}
          {seleccion && !puedeSeparar && <Aviso>La cuenta cambió. Cancelá la selección y revisá los consumos.</Aviso>}
          {quedanGratis && <Aviso>Marcá también los consumos sin importe.</Aviso>}
          <div className="cuenta-cifras" aria-live="polite">
            <span>{seleccion ? `Seleccionado (${seleccion.length})` : cuenta.pagado ? 'Falta' : 'Total'}</span><strong>{gs(total)}</strong>
          </div>
          {opera && !!cuenta.items.length && (
            <button type="button" className="btn-primario" disabled={ocupado || !total || !!quedanGratis || (!!seleccion && !puedeSeparar)}
              onClick={() => { setQuitando(null); setCobrando({ cuenta, seleccion }) }}>Cobrar</button>
          )}
        </footer>
      )}
      {opera && cobrando && (
        <Cobrar ruta={ruta} cuenta={cobrando.cuenta} seleccion={cobrando.seleccion}
          alCobrar={(venta, pendiente) => { setMarcados(null); alCobrar(venta, pendiente) }}
          cambio={cambioCuenta(cobrando.cuenta, cuenta)}
          alCerrar={() => { setCobrando(null); consulta.recargar() }} />
      )}
    </section>
  )
}

function PagosHechos({ ruta, pagos, opera }: { ruta: string; pagos: PagoMesa[]; opera: boolean }) {
  const [anulando, setAnulando] = useState<string | null>(null)
  const [motivo, setMotivo] = useState('')
  const anular = useAccion((registro: string) => post<CuentaMesa>(`${ruta}/pagos/${registro}/anular`, { motivo }), 'venta')
  return (
    <>
      <h3>Ya pagaron</h3>
      <ul className="lista-pagos">
        {pagos.map((x) => (
          <li key={x.registro}>
            <strong>{nombreComensal(x.comensal)}</strong>: {gs(x.total)} ({x.partes.filter((p) => p.importe > 0).map((p) => describirParte(p).toLowerCase()).join(' + ')})
            {x.vuelto !== null && x.vuelto > 0 && ` · vuelto ${gs(x.vuelto)}`}
            {opera && anulando !== x.registro && (
              <button type="button" className="btn-discreto rojo chico" onClick={() => { setAnulando(x.registro); setMotivo('') }}>Anular pago</button>
            )}
            {anulando === x.registro && (
              <div className="filtros anular">
                <span>¿Anular el pago de {nombreComensal(x.comensal)} por {gs(x.total)}? Devolvé la plata si ya la cobraste.</span>
                <label className="campo"><span>Motivo</span><input value={motivo} maxLength={300} autoFocus onChange={(e) => setMotivo(e.target.value)} /></label>
                <button type="button" className="btn-primario" disabled={anular.enviando || !motivo.trim()}
                  onClick={() => void anular.ejecutar(x.registro).then((r) => r && setAnulando(null))}>Sí, anular el pago</button>
                <button type="button" className="btn-secundario" onClick={() => setAnulando(null)}>No</button>
              </div>
            )}
          </li>
        ))}
      </ul>
      <Aviso>{anular.error}</Aviso>
    </>
  )
}

// ---------- Cobrar ----------

type Modo = 'junto' | 'cada_uno'

function Cobrar({ ruta, cuenta, seleccion, cambio, alCobrar, alCerrar }: {
  ruta: string; cuenta: CuentaMesa; seleccion: ItemMesa[] | null; cambio: boolean; alCobrar: AlCobrar; alCerrar: () => void
}) {
  const punto = useContext(PuntoDeMesas)
  const pagar = useAccion((p: PedidoPagoMesa) => post<ResultadoPagoMesa>(conPunto(`${ruta}/pagos`, punto), p), 'venta')
  const conDeudas = cuenta.porComensal.filter((x) => x.debe > 0)
  const [modo, setModo] = useState<Modo>('junto')
  const [quien, setQuien] = useState<string | null>(null)
  const [partes, setPartes] = useState<ParteForm[]>(() => [parteNueva()])
  const [porcentaje, setPorcentaje] = useState(0)
  const [personalizado, setPersonalizado] = useState(false)
  const [motivo, setMotivo] = useState('')
  const [cliente, setCliente] = useState(varios)
  const [estadoCliente, setEstadoCliente] = useState<EstadoCliente>('listo')
  const elegido = modo === 'junto' ? LA_MESA : quien
  const debe = seleccion ? totalConsumos(seleccion)
    : elegido === LA_MESA ? cuenta.falta : conDeudas.find((x) => x.comensal === elegido)?.debe ?? 0
  const factura = !!seleccion || debe === cuenta.falta
  const descuento = factura ? descuentoFrente(debe, porcentaje) : 0
  const total = debe - descuento
  const cobro = calcularCobroFrente(partes, total)
  const ocupado = pagar.enviando || estadoCliente === 'guardando'
  const puedeConfirmar = !cambio && !ocupado && elegido !== null && debe > 0 && cobro.valido
    && (!factura || estadoCliente === 'listo') && (!descuento || !!motivo.trim())
  const elegir = (nuevoModo: Modo, persona: string | null = null) => {
    if (nuevoModo === modo && persona === quien) return
    setModo(nuevoModo)
    setQuien(persona)
    setPorcentaje(0)
    setPersonalizado(false)
    setMotivo('')
    setPartes([parteNueva()])
    setEstadoCliente('listo')
    pagar.limpiarError()
  }
  const confirmar = async () => {
    if (!puedeConfirmar || elegido === null) return
    const r = await pagar.ejecutar({
      cuentaId: cuenta.id, pagos: cobro.pagos, recibido: cobro.recibido, vuelto: cobro.vuelto,
      ...(seleccion ? { itemIds: seleccion.map((i) => i.id) } : { comensal: elegido }),
      ...(descuento > 0 && { descuento, motivoDescuento: motivo.trim() }),
      ...(factura && { clienteNombre: cliente.nombre, clienteRuc: cliente.ruc, clienteDireccion: cliente.direccion }),
    })
    if (!r) return
    alCerrar()
    if (r.venta) alCobrar(r.venta, r.cuenta !== null)
  }
  return (
    <Modal ancho="grande" titulo={`Facturación · ${cuenta.mesaNombre}`} alCerrar={() => { if (!ocupado) alCerrar() }} mostrarCerrar={!ocupado}>
      <fieldset className="frente-cobro" disabled={ocupado}>
        <div className="frente-datos">
          {!seleccion && conDeudas.length > 0 && (
            <div className="segmentado chico" role="group" aria-label="Cómo pagan">
              <button type="button" aria-pressed={modo === 'junto'} className={modo === 'junto' ? 'activo' : ''}
                onClick={() => elegir('junto')}>Todo junto</button>
              <button type="button" aria-pressed={modo === 'cada_uno'} className={modo === 'cada_uno' ? 'activo' : ''}
                onClick={() => { if (modo !== 'cada_uno') elegir('cada_uno') }}>Cada uno lo suyo</button>
            </div>
          )}
          {modo === 'cada_uno' && (
            <>
              <div className="chips" role="group" aria-label="Quién paga">
                {conDeudas.map((x) => (
                  <button key={x.comensal} type="button" className={`chip${quien === x.comensal ? ' activo' : ''}`}
                    aria-pressed={quien === x.comensal} onClick={() => elegir('cada_uno', x.comensal)}>
                    {x.comensal}: {gs(x.debe)}
                  </button>
                ))}
              </div>
              {cuenta.sinAsignar > 0 && <p className="suave chico">Sin asignar: {gs(cuenta.sinAsignar)}. Cobrá el saldo con «Todo junto».</p>}
            </>
          )}
          {factura && punto && (
            <ClienteFrente key={elegido} punto={punto} cliente={cliente} estado={estadoCliente} setEstado={setEstadoCliente} elegir={setCliente} />
          )}
          {factura && (
            <DescuentoFrente porcentaje={porcentaje} personalizado={personalizado}
              cambiar={(valor, libre) => { setPorcentaje(valor); setPersonalizado(libre) }}
              pideMotivo={descuento > 0} motivo={motivo} cambiarMotivo={setMotivo} />
          )}
        </div>
        <div className="frente-pago">
          {seleccion && (
            <div className="consumos-factura">
              <strong>Detalle de la factura</strong>
              <ul className="renglones-mesa" aria-label="Consumos a facturar">
                {seleccion.map((i) => <li key={i.id} className="renglon-mesa"><Consumo item={i} /></li>)}
              </ul>
            </div>
          )}
          <div className="frente-par suave"><span>{seleccion ? 'Subtotal' : 'Total de la mesa'}</span><span>{gs(seleccion ? debe : cuenta.total)}</span></div>
          {cuenta.pagado > 0 && <div className="frente-par suave"><span>Ya pagado</span><span>−{gs(cuenta.pagado)}</span></div>}
          {factura && <div className="frente-par suave"><span>Descuento</span><span>{descuento > 0 && '−'}{gs(descuento)}</span></div>}
          {debe > 0 ? <PagoFacturacion enMesa total={total} cobro={cobro} partes={partes} cambiar={setPartes} />
            : <p className="suave">Elegí quién paga.</p>}
        </div>
        <Aviso>{cambio ? 'La cuenta cambió. Volvé a la mesa y revisá los consumos antes de cobrar.' : pagar.error}</Aviso>
        <div className="fila-acciones">
          <button type="button" className="btn-primario" disabled={!puedeConfirmar} onClick={() => void confirmar()}>Confirmar</button>
          <button type="button" className="btn-secundario" onClick={alCerrar}>Volver a la mesa</button>
        </div>
      </fieldset>
    </Modal>
  )
}

// ---------- Administrador: precios del kilo ----------

function AjustesComedor({ config }: { config: ConfigComedor }) {
  return (
    <details className="tarjeta ajustes-comedor">
      <summary>Precios del kilo</summary>
      <ul className="precios-kilo">
        {config.productos.map((p) => (
          <li key={p.id}>
            <span>{p.nombre}{p.activo ? '' : <span className="suave chico"> · desactivado</span>}</span>
            <strong>{p.precioKilo !== null ? gs(p.precioKilo) : 'sin cargar'}</strong>
          </li>
        ))}
      </ul>
      <p className="suave chico">Cada precio es el precio de venta del producto. El peso que escribe la caja es el final: la balanza ya descuenta el plato.</p>
      <Link className="btn-discreto" to="/admin/productos">Cambiar los precios en Productos</Link>
    </details>
  )
}

// ---------- Super-administrador: alta, nombre y baja de mesas ----------

/** En Configuración → Herramientas de Dev (solo el usuario Dev). */
export function GestionMesas() {
  const mesas = useConsulta<Mesa[]>('/mesas', { todas: true })
  const [nombre, setNombre] = useState('')
  const [editando, setEditando] = useState<string | null>(null)
  const [nuevoNombre, setNuevoNombre] = useState('')
  const [desactivando, setDesactivando] = useState<string | null>(null)
  const crear = useAccion(() => post<Mesa>('/mesas', { nombre }))
  const cambiar = useAccion((id: string, cambio: { nombre?: string; activa?: boolean }) => patch<Mesa>(`/mesas/${id}`, cambio))
  const lista = mesas.datos ?? []
  return (
    <div className="gestion-mesas">
      <h3>Mesas del comedor</h3>
      <form className="filtros" onSubmit={(e) => { e.preventDefault(); if (nombre.trim()) void crear.ejecutar().then((r) => r && setNombre('')) }}>
        <label className="campo">
          <span>Mesa nueva</span>
          <input value={nombre} maxLength={30} placeholder={`Mesa ${lista.length + 1}`} onChange={(e) => setNombre(e.target.value)} />
        </label>
        <button type="submit" className="btn-primario" disabled={crear.enviando || !nombre.trim()}>Agregar mesa</button>
      </form>
      <Aviso>{crear.error ?? cambiar.error}</Aviso>
      <ConDatos consulta={mesas}>
        {() => lista.length ? (
          <ul className="lista-mesas">
            {lista.map((m) => (
              <li key={m.id} className={m.activa ? '' : 'apagado'}>
                {editando === m.id ? (
                  <form className="filtros" onSubmit={(e) => { e.preventDefault(); void cambiar.ejecutar(m.id, { nombre: nuevoNombre }).then((r) => r && setEditando(null)) }}>
                    <label className="campo"><span>Nombre</span><input value={nuevoNombre} maxLength={30} autoFocus onChange={(e) => setNuevoNombre(e.target.value)} /></label>
                    <button type="submit" className="btn-primario" disabled={cambiar.enviando || !nuevoNombre.trim()}>Guardar</button>
                    <button type="button" className="btn-secundario" onClick={() => setEditando(null)}>Cancelar</button>
                  </form>
                ) : desactivando === m.id ? (
                  <div className="filtros anular">
                    <span>¿Desactivar «{m.nombre}»? Deja de aparecer en la caja del comedor.</span>
                    <button type="button" className="btn-primario" disabled={cambiar.enviando}
                      onClick={() => void cambiar.ejecutar(m.id, { activa: false }).then(() => setDesactivando(null))}>Sí, desactivar</button>
                    <button type="button" className="btn-secundario" onClick={() => setDesactivando(null)}>No</button>
                  </div>
                ) : (
                  <>
                    <span><strong>{m.nombre}</strong>{!m.activa && <span className="suave chico"> · desactivada</span>}{m.cuenta && <span className="suave chico"> · ocupada</span>}</span>
                    <span className="acciones-mesa">
                      <button type="button" className="btn-discreto" onClick={() => { setEditando(m.id); setNuevoNombre(m.nombre) }}>Renombrar</button>
                      <button type="button" className={`btn-discreto${m.activa ? ' rojo' : ''}`} disabled={cambiar.enviando}
                        onClick={() => (m.activa ? setDesactivando(m.id) : void cambiar.ejecutar(m.id, { activa: true }))}>{m.activa ? 'Desactivar' : 'Activar'}</button>
                    </span>
                  </>
                )}
              </li>
            ))}
          </ul>
        ) : <p className="suave">Todavía no hay mesas.</p>}
      </ConDatos>
      <p className="suave chico">Una mesa desactivada deja de aparecer en la caja del comedor; sus ventas viejas no cambian.</p>
    </div>
  )
}
