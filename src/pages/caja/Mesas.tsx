// Caja del comedor: mesas y pesaje (acordado con Mati). Buffet por kilo, autoservicio, sin mozos ni comandas.
// - Tablero de mesas: libres u ocupadas, con su total y cuánto hace que se abrieron. Al tocar una mesa: pesar un plato
//   (el monto sale al instante), sumar productos por unidad, decir de quién es cada cosa, quitar un renglón (con
//   confirmación) y cobrar: todo junto o cada uno lo suyo, cada pago con su medio. Al completar el total queda UNA venta
//   y se ofrece imprimir UNA factura de la mesa con cada plato.
// - Se pesan tres cosas, cada una con su precio del kilo (Mati, 10/12): Buffet general, Buffet Asados y Ensaladas. El
//   cajero elige cuál (queda elegido el último usado) y escribe a mano lo que marca la balanza (no hay conexión), en
//   gramos (452) o en kilos (0,452). La balanza ya descuenta el plato (el cajero pone en tara el tipo de plato antes de
//   pesar), así que el sistema no resta nada: el peso escrito es el final.
// - El administrador mira el tablero (no vende) y ve los precios del kilo (se cambian en Productos); las mesas se crean
//   en Configuración, solo para el usuario Dev: `GestionMesas`.
// - Hay varias cajas del comedor (Comedor 1, Comedor 2…): cualquiera abierta carga y cobra cualquier mesa. El tablero
//   manda en cada carga y cobro la caja en la que se está (?punto=). Una mesa con pagos parciales se termina de cobrar en
//   la caja que los recibió (lo controla el servidor).
import { createContext, useContext, useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { patch, post } from '../../cliente/api'
import { useAccion, useConsulta, useRefresco } from '../../cliente/consultas'
import { usePuede, useUsuario } from '../../cliente/sesion'
import PartesPago, { faltaEnPartes, importesFinales, parteNueva, type ParteForm } from '../../components/PartesPago'
import Modal from '../../components/Modal'
import { Aviso, ConDatos } from '../../components/Estado'
import { gs, leerImporte, miles } from '../../shared/dinero'
import { fechaHoraPY } from '../../shared/hora'
import {
  leerPeso, montoPlato, problemaPeso, textoPlato,
  type ConfigComedor, type ProductoKilo, type CuentaMesa, type ItemMesa, type Mesa, type PagoMesa, type PedidoPagoMesa, type ResultadoPagoMesa,
} from '../../shared/mesas'
import { describirParte, type PedidoVenta, type ProductoVenta, type Venta } from '../../shared/tipos'
import { useFactura } from './Factura'
import '../../styles/caja.css'

/** La caja del comedor desde la que se opera el tablero (id del punto de venta), para las cargas y los cobros. */
const PuntoDeMesas = createContext<string | undefined>(undefined)
const conPunto = (ruta: string, punto: string | undefined) => (punto ? `${ruta}?punto=${encodeURIComponent(punto)}` : ruta)

/** Minutos desde `iso`, que se actualizan solos cada minuto. */
function useMinutos(iso: string | null): number | null {
  const [ahora, setAhora] = useState(() => Date.now())
  useEffect(() => {
    const t = setInterval(() => setAhora(Date.now()), 60_000)
    return () => clearInterval(t)
  }, [])
  return iso ? Math.max(0, Math.floor((ahora - Date.parse(iso)) / 60_000)) : null
}

const textoMinutos = (n: number) => (n < 1 ? 'recién' : n < 60 ? `hace ${n} min` : `hace ${Math.floor(n / 60)} h ${n % 60} min`)

// ---------- Pesar un plato ----------

/** El último producto por kilo que usó este usuario en este navegador: queda elegido para el plato siguiente. */
const claveUltimoKilo = (usuarioId: string) => `chipa-tia-kilo:${usuarioId}`
function leerUltimoKilo(usuarioId: string): string | null {
  try { return localStorage.getItem(claveUltimoKilo(usuarioId)) } catch { return null }
}
function guardarUltimoKilo(usuarioId: string, id: string) {
  try { localStorage.setItem(claveUltimoKilo(usuarioId), id) } catch { /* sin almacenamiento: dura lo que la pantalla */ }
}

/**
 * Elegir qué se pesa (Buffet general, Buffet Asados o Ensaladas: botones grandes) y escribir el peso, con el monto al
 * instante. El peso es el que marca la balanza, que ya descuenta el plato. `alAgregar` recibe el producto y los gramos.
 */
export function PesarPlato({ config, alAgregar, enviando, texto = 'Agregar plato' }: {
  config: ConfigComedor
  alAgregar: (producto: ProductoKilo, gramos: number) => Promise<boolean>
  enviando?: boolean
  texto?: string
}) {
  const { id: usuarioId } = useUsuario()
  const [peso, setPeso] = useState('')
  const campo = useRef<HTMLInputElement>(null)
  const tipos = config.productos.filter((p) => p.activo)
  const [elegidoId, setElegidoId] = useState(() => leerUltimoKilo(usuarioId))
  const conPrecio = tipos.filter((p) => p.precioKilo !== null)
  if (!conPrecio.length) {
    return (
      <Aviso>
        Falta el precio del kilo del buffet: pedile al administrador que lo cargue en Productos (Buffet general, Buffet Asados, Ensaladas).
      </Aviso>
    )
  }
  const elegido = conPrecio.find((p) => p.id === elegidoId) ?? conPrecio[0]
  const precio = elegido.precioKilo!
  const gramos = leerPeso(peso)
  const problema = problemaPeso(peso)
  const elegir = (p: ProductoKilo) => {
    setElegidoId(p.id)
    guardarUltimoKilo(usuarioId, p.id)
    campo.current?.focus()
  }
  const enviar = async (e: FormEvent) => {
    e.preventDefault()
    if (gramos === null || problema) return
    guardarUltimoKilo(usuarioId, elegido.id)
    if (await alAgregar(elegido, gramos)) {
      setPeso('')
      campo.current?.focus()
    }
  }
  return (
    <form className="pesar" onSubmit={(e) => void enviar(e)}>
      {tipos.length > 1 && (
        <div className="tipos-kilo" role="group" aria-label="Qué se pesa">
          {tipos.map((p) => (
            <button key={p.id} type="button" className={`tipo-kilo${p.id === elegido.id ? ' activo' : ''}`} aria-pressed={p.id === elegido.id}
              disabled={p.precioKilo === null} onClick={() => elegir(p)}>
              <strong>{p.nombre}</strong>
              <span className="chico">{p.precioKilo === null ? 'Sin precio' : `${gs(p.precioKilo)} el kilo`}</span>
            </button>
          ))}
        </div>
      )}
      <label className="campo">
        <span>Peso de {elegido.nombre}</span>
        <input ref={campo} inputMode="decimal" autoComplete="off" placeholder="Ej.: 452 o 0,452" value={peso} onChange={(e) => setPeso(e.target.value)} />
      </label>
      <div className="pesar-cuenta" aria-live="polite">
        {gramos !== null && gramos > 0 && !problema ? (
          <><span>{textoPlato(gramos, elegido.nombre)}</span> → <strong>{gs(montoPlato(gramos, precio))}</strong></>
        ) : <span className="suave chico">El kilo está a {gs(precio)}. Escribí lo que marca la balanza (con el plato en tara).</span>}
      </div>
      {problema && <p className="chico diferencia-negativa">{problema}</p>}
      <button type="submit" className="btn-primario" disabled={enviando || gramos === null || !!problema}>{texto}</button>
    </form>
  )
}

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
  const config = useConsulta<ConfigComedor>('/comedor/config')
  // El administrador solo mira: lo que carga la caja del comedor le aparece solo (ronda 3). La caja del comedor ya ve lo
  // suyo al momento, porque cada acción recarga las consultas.
  useRefresco(mesas.recargar, SEGUNDOS_REFRESCO_MESAS * 1000, !opera)
  const [elegida, setElegida] = useState<string | null>(null)
  const [cobrada, setCobrada] = useState<Venta | null>(null)
  const factura = useFactura()
  const lista = mesas.datos ?? []
  const mesa = lista.find((m) => m.id === elegida) ?? null
  return (
    <>
      {cobrada && (
        <div className="tarjeta mesa-cobrada">
          <Aviso tipo="ok">
            {cobrada.mesa ?? 'Mesa'} cobrada: venta N° {cobrada.numero} por {gs(cobrada.total)}.
            {cobrada.vuelto !== null && cobrada.vuelto > 0 && <> Vuelto: <strong>{gs(cobrada.vuelto)}</strong>.</>}
          </Aviso>
          <div className="fila-acciones">
            <button type="button" className="btn-primario" disabled={factura.enviando} onClick={() => void factura.imprimir(`/ventas/${cobrada.id}/factura`)}>
              {factura.ultima?.id === cobrada.id ? 'Imprimir de nuevo' : 'Imprimir factura de la mesa'}
            </button>
            <button type="button" className="btn-secundario" onClick={() => setCobrada(null)}>Listo, sin factura</button>
          </div>
          <Aviso>{factura.error}</Aviso>
        </div>
      )}
      {!opera && <p className="suave">Así están las mesas del comedor ahora (se actualiza solo cada {SEGUNDOS_REFRESCO_MESAS} segundos). Las cobran las cajas del comedor.</p>}
      <ConDatos consulta={mesas}>
        {() => !lista.length ? (
          <p className="suave">
            Todavía no hay mesas cargadas.{opera && ' Pedile al administrador que las cargue. Mientras tanto, cobrá en «Caja».'}
          </p>
        ) : (
          <div className={`tablero-mesas${mesa ? ' con-mesa' : ''}`}>
            <div className="mesas-grilla" role="group" aria-label="Mesas">
              {lista.map((m) => <TarjetaMesa key={m.id} mesa={m} elegida={m.id === elegida} alElegir={() => { setElegida(m.id); setCobrada(null) }} />)}
            </div>
            {mesa && config.datos && (
              <CuentaDeMesa key={mesa.id} mesa={mesa} config={config.datos} opera={opera} soloCobrar={soloCobrar}
                alVolver={() => setElegida(null)} alCobrar={(v) => { setCobrada(v); setElegida(null) }} />
            )}
          </div>
        )}
      </ConDatos>
      {puede('catalogos.editar') && config.datos && <AjustesComedor config={config.datos} />}
      {factura.vista}
    </>
  )
}

function TarjetaMesa({ mesa, elegida, alElegir }: { mesa: Mesa; elegida: boolean; alElegir: () => void }) {
  const minutos = useMinutos(mesa.cuenta?.abiertaEn ?? null)
  const c = mesa.cuenta
  return (
    <button type="button" className={`mesa${c ? ' ocupada' : ' libre'}${elegida ? ' elegida' : ''}`} aria-pressed={elegida} onClick={alElegir}>
      <strong className="mesa-nombre">{mesa.nombre}</strong>
      {c ? (
        <>
          <span className="mesa-total">{gs(c.total)}</span>
          <span className="suave chico">{c.renglones} {c.renglones === 1 ? 'renglón' : 'renglones'} · {textoMinutos(minutos ?? 0)}</span>
          {c.pagado > 0 && <span className="etq-compra parcial">Pagó {gs(c.pagado)}</span>}
        </>
      ) : <span className="suave">Libre</span>}
    </button>
  )
}

/** Caja envía el pedido sin cobrarlo. La cuenta que se confirma debe seguir siendo la que se eligió. */
export function EnviarAMesa({ punto, items, cantidad, subtotal, descuento, conCliente, alCerrar, alEnviar }: {
  punto: string
  items: PedidoVenta['items']
  cantidad: number
  subtotal: number
  descuento: number
  conCliente: boolean
  alCerrar: () => void
  alEnviar: (nombre: string) => void
}) {
  const mesas = useConsulta<Mesa[]>('/mesas')
  const [destino, setDestino] = useState<Mesa | null>(null)
  const enviar = useAccion((mesa: Mesa) => post<CuentaMesa>(conPunto(`/mesas/${mesa.id}/items`, punto), {
    items, subtotal, cuentaId: mesa.cuenta?.id ?? null,
  }))
  const confirmar = async () => {
    if (!destino || enviar.enviando) return
    const cuenta = await enviar.ejecutar(destino)
    if (cuenta) alEnviar(cuenta.mesaNombre)
    else {
      setDestino(null)
      mesas.recargar()
    }
  }
  return (
    <Modal titulo="Enviar a Mesa" ancho="grande" mostrarCerrar={!enviar.enviando} alCerrar={() => { if (!enviar.enviando) alCerrar() }}>
      <fieldset className="enviar-mesa" disabled={enviar.enviando}>
        <div className="frente-par">
          <span>{cantidad} {cantidad === 1 ? 'producto' : 'productos'} · Sin cobrar</span>
          <strong>{gs(subtotal)}</strong>
        </div>
        {descuento > 0 && <p>Las mesas no admiten descuentos. Se enviará el pedido por {gs(subtotal)}, sin el descuento de {gs(descuento)}.</p>}
        {conCliente && <p>Los datos de facturación se eligen al cobrar la mesa.</p>}
        <ConDatos consulta={mesas}>{(lista) => lista.length ? (
          <div className="mesas-grilla" role="group" aria-label="Elegí una mesa">
            {lista.map((m) => <TarjetaMesa key={m.id} mesa={m} elegida={destino?.id === m.id}
              alElegir={() => { enviar.limpiarError(); setDestino(m) }} />)}
          </div>
        ) : <p>No hay mesas activas.</p>}</ConDatos>
        <Aviso>{enviar.error}</Aviso>
        <div className="botones-par">
          <button type="button" className="btn-secundario" onClick={alCerrar}>Cancelar</button>
          <button type="button" className="btn-primario" disabled={!destino} onClick={() => void confirmar()}>
            {enviar.enviando ? 'Enviando…' : destino ? `Enviar a ${destino.nombre}` : 'Enviar'}
          </button>
        </div>
      </fieldset>
    </Modal>
  )
}
// ---------- Cuenta de una mesa ----------

const LA_MESA = ''
const nombreComensal = (c: string) => c || 'La mesa'

/** «0,452 kg Buffet Asados (Ana)» o «2 × Gaseosa (Ana)». */
function descripcion(i: ItemMesa) {
  const persona = i.comensal ? ` (${i.comensal})` : ''
  return i.pesoGramos !== null ? textoPlato(i.pesoGramos, i.nombre, i.comensal) : `${i.cantidad} × ${i.nombre}${persona}`
}

function CuentaDeMesa({ mesa, config, opera, soloCobrar, alVolver, alCobrar }: {
  mesa: Mesa; config: ConfigComedor; opera: boolean; soloCobrar: boolean; alVolver: () => void; alCobrar: (v: Venta) => void
}) {
  const consulta = useConsulta<CuentaMesa | null>(`/mesas/${mesa.id}/cuenta`)
  const punto = useContext(PuntoDeMesas)
  const productos = useConsulta<ProductoVenta[]>(opera ? '/ventas/productos' : null, { punto: punto ?? 'comedor' })
  const [para, setPara] = useState(LA_MESA)
  const [extras, setExtras] = useState<string[]>([])
  const [nombreNuevo, setNombreNuevo] = useState<string | null>(null)
  const [quitando, setQuitando] = useState<string | null>(null)
  const ruta = `/mesas/${mesa.id}`
  const cargar = useAccion((cuerpo: object) => post<CuentaMesa>(conPunto(`${ruta}/items`, punto), cuerpo))
  const pasar = useAccion((item: string, comensal: string) => patch<CuentaMesa>(`${ruta}/items/${item}`, { comensal }))
  const quitar = useAccion((item: string) => post<CuentaMesa>(`${ruta}/items/${item}/quitar`))
  const liberar = useAccion(() => post<Mesa>(`${ruta}/liberar`))
  const cuenta = consulta.datos ?? null
  const comensales = [...new Set([...(cuenta?.comensales ?? []), ...extras])]
  const minutos = useMinutos(cuenta?.abiertaEn ?? null)
  const unidades = (productos.datos ?? []).filter((p) => !p.porKilo)

  const agregarPersona = () => {
    const nombre = (nombreNuevo ?? '').trim().replace(/\s+/g, ' ') || `Persona ${comensales.length + 1}`
    if (!comensales.includes(nombre)) setExtras([...extras, nombre])
    setPara(nombre)
    setNombreNuevo(null)
  }

  return (
    <section className="tarjeta cuenta-mesa" aria-label={`Cuenta de la ${mesa.nombre}`}>
      <div className="cuenta-cabeza">
        <button type="button" className="btn-discreto volver-mesas" onClick={alVolver}>← Todas las mesas</button>
        <h2>{mesa.nombre}</h2>
        {cuenta
          ? <span className="suave chico">Abierta a las {fechaHoraPY(cuenta.abiertaEn).slice(11)} ({textoMinutos(minutos ?? 0)}) por {cuenta.abiertaPorNombre}</span>
          : <span className="suave chico">Libre</span>}
      </div>
      {cuenta && (
        <div className="cifras cuenta-cifras">
          <div className="cifra"><span className="suave chico">Total</span><strong>{gs(cuenta.total)}</strong></div>
          {cuenta.pagado > 0 && <div className="cifra"><span className="suave chico">Ya pagaron</span><strong>{gs(cuenta.pagado)}</strong></div>}
          {cuenta.pagado > 0 && <div className="cifra"><span className="suave chico">Falta</span><strong>{gs(cuenta.falta)}</strong></div>}
        </div>
      )}

      {opera && !soloCobrar && (
        <>
          <div className="campo">
            <span>¿De quién es lo que cargás?</span>
            <div className="chips" role="group" aria-label="De quién es">
              {[LA_MESA, ...comensales].map((c) => (
                <button key={c || 'mesa'} type="button" className={`chip${para === c ? ' activo' : ''}`} aria-pressed={para === c} onClick={() => setPara(c)}>
                  {nombreComensal(c)}
                </button>
              ))}
              {nombreNuevo === null
                ? <button type="button" className="chip" onClick={() => setNombreNuevo('')}>+ Otra persona</button>
                : (
                  <form className="persona-nueva" onSubmit={(e) => { e.preventDefault(); agregarPersona() }}>
                    <input autoFocus maxLength={30} placeholder={`Persona ${comensales.length + 1}`} value={nombreNuevo} aria-label="Nombre de la persona (opcional)"
                      onChange={(e) => setNombreNuevo(e.target.value)} />
                    <button type="submit" className="btn-discreto">Agregar</button>
                  </form>
                )}
            </div>
          </div>
          <PesarPlato config={config} enviando={cargar.enviando}
            texto={para ? `Agregar plato de ${para}` : 'Agregar plato'}
            alAgregar={async (p, gramos) => !!(await cargar.ejecutar({ productoId: p.id, pesoGramos: gramos, comensal: para }))} />
          {unidades.length > 0 && (
            <details className="por-unidad">
              <summary>Bebidas, postres y otros por unidad</summary>
              <div className="grilla-venta">
                {unidades.map((p) => (
                  <button key={p.id} type="button" className="producto-venta" disabled={cargar.enviando}
                    onClick={() => void cargar.ejecutar({ productoId: p.id, cantidad: 1, comensal: para })}>
                    <strong>{p.nombre}</strong>
                    <span>{gs(p.precio)}</span>
                    {!p.sinStock && <span className={p.stock <= 0 ? 'chico stk-negativo' : 'suave chico'}>{p.stock <= 0 ? 'Sin stock cargado' : `Quedan ${miles(p.stock)}`}</span>}
                  </button>
                ))}
              </div>
            </details>
          )}
        </>
      )}
      {opera && <Aviso>{cargar.error ?? pasar.error ?? quitar.error ?? liberar.error}</Aviso>}

      <ConDatos consulta={consulta}>
        {(c) => !c ? (
          <p className="suave">{opera && !soloCobrar ? 'Mesa libre. Pesá el primer plato para abrirla.' : 'Mesa libre.'}</p>
        ) : (
          <>
            {c.items.length ? (
              <ul className="renglones-mesa">
                {c.items.map((i) => (
                  <li key={i.id} className={quitando === i.id ? 'quitando' : ''}>
                    <div className="renglon-mesa">
                      <span>
                        {descripcion(i)}
                        <span className="suave chico detalle">
                          {i.pesoGramos !== null ? `${gs(i.precioUnitario)} el kilo` : `${gs(i.precioUnitario)} c/u`}
                          {!opera && !i.comensal && ' · La mesa'}
                        </span>
                      </span>
                      <strong>{miles(i.subtotal)}</strong>
                    </div>
                    {opera && quitando !== i.id && (
                      <div className="renglon-mesa-acciones">
                        <label className="campo-chico">
                          <span className="solo-lector">De quién es</span>
                          <select value={i.comensal} disabled={pasar.enviando} onChange={(e) => void pasar.ejecutar(i.id, e.target.value)}>
                            {[...new Set([LA_MESA, ...comensales, i.comensal])].map((x) => <option key={x || 'mesa'} value={x}>{nombreComensal(x)}</option>)}
                          </select>
                        </label>
                        <button type="button" className="btn-discreto rojo" onClick={() => setQuitando(i.id)}>Quitar</button>
                      </div>
                    )}
                    {quitando === i.id && (
                      <div className="confirmar-quitar">
                        <span>¿Quitar {descripcion(i)} ({gs(i.subtotal)})?</span>
                        <button type="button" className="btn-primario" disabled={quitar.enviando} onClick={() => void quitar.ejecutar(i.id).then(() => setQuitando(null))}>Sí, quitar</button>
                        <button type="button" className="btn-secundario" onClick={() => setQuitando(null)}>No</button>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            ) : <p className="suave">No queda nada cargado en la mesa.</p>}
            {c.pagos.length > 0 && <PagosHechos ruta={ruta} pagos={c.pagos} opera={opera} />}
            {opera && c.items.length > 0 && <Cobrar ruta={ruta} cuenta={c} alCobrar={alCobrar} />}
            {opera && !c.items.length && !c.pagos.length && (
              <button type="button" className="btn-secundario" disabled={liberar.enviando} onClick={() => void liberar.ejecutar().then((r) => r && alVolver())}>
                Liberar la mesa
              </button>
            )}
          </>
        )}
      </ConDatos>
    </section>
  )
}

function PagosHechos({ ruta, pagos, opera }: { ruta: string; pagos: PagoMesa[]; opera: boolean }) {
  const [anulando, setAnulando] = useState<string | null>(null)
  const [motivo, setMotivo] = useState('')
  const anular = useAccion((registro: string) => post<CuentaMesa>(`${ruta}/pagos/${registro}/anular`, { motivo }))
  return (
    <>
      <h3>Ya pagaron</h3>
      <ul className="lista-pagos">
        {pagos.map((x) => (
          <li key={x.registro}>
            <strong>{nombreComensal(x.comensal)}</strong>: {gs(x.total)} ({x.partes.map((p) => describirParte(p).toLowerCase()).join(' + ')})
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

function Cobrar({ ruta, cuenta, alCobrar }: { ruta: string; cuenta: CuentaMesa; alCobrar: (v: Venta) => void }) {
  const conDeudas = cuenta.porComensal.filter((x) => x.debe > 0)
  const [modo, setModo] = useState<Modo>(conDeudas.length > 1 || cuenta.pagado > 0 ? 'cada_uno' : 'junto')
  const [quien, setQuien] = useState<string | null>(null)
  const elegido = modo === 'junto' ? LA_MESA : quien
  const debe = elegido === null ? 0 : elegido === LA_MESA ? cuenta.falta : conDeudas.find((x) => x.comensal === elegido)?.debe ?? 0
  return (
    <div className="cobrar-mesa">
      <h3>Cobrar</h3>
      <div className="segmentado" role="tablist" aria-label="Cómo pagan">
        <button type="button" role="tab" aria-selected={modo === 'junto'} className={modo === 'junto' ? 'activo' : ''} onClick={() => setModo('junto')}>Todo junto</button>
        <button type="button" role="tab" aria-selected={modo === 'cada_uno'} className={modo === 'cada_uno' ? 'activo' : ''} onClick={() => setModo('cada_uno')}>Cada uno lo suyo</button>
      </div>
      {modo === 'cada_uno' && (
        <>
          {conDeudas.length ? (
            <div className="chips" role="group" aria-label="Quién paga">
              {conDeudas.map((x) => (
                <button key={x.comensal} type="button" className={`chip${quien === x.comensal ? ' activo' : ''}`} aria-pressed={quien === x.comensal} onClick={() => setQuien(x.comensal)}>
                  {x.comensal}: {gs(x.debe)}
                </button>
              ))}
            </div>
          ) : <p className="suave">Nadie tiene cosas a su nombre: cargá cada plato «de» alguien, o cobrá todo junto.</p>}
          {cuenta.sinAsignar > 0 && (
            <p className="suave chico">Hay {gs(cuenta.sinAsignar)} de «la mesa» (sin asignar): pasalos a alguien, o cobralos al final con «Todo junto».</p>
          )}
        </>
      )}
      {elegido !== null && debe > 0 && (
        <FormCobro key={`${modo}-${elegido}-${debe}`} ruta={ruta} comensal={elegido} debe={debe} completa={debe === cuenta.falta} alCobrar={(r) => {
          setQuien(null)
          if (r.venta) alCobrar(r.venta)
        }} />
      )}
    </div>
  )
}

function FormCobro({ ruta, comensal, debe, completa, alCobrar }: {
  ruta: string; comensal: string; debe: number; completa: boolean; alCobrar: (r: ResultadoPagoMesa) => void
}) {
  const [partes, setPartes] = useState<ParteForm[]>(() => [parteNueva()])
  const [recibido, setRecibido] = useState(0)
  const [conCliente, setConCliente] = useState(false)
  const [cliente, setCliente] = useState({ nombre: '', ruc: '', direccion: '' })
  const punto = useContext(PuntoDeMesas)
  const pagar = useAccion((p: PedidoPagoMesa) => post<ResultadoPagoMesa>(conPunto(`${ruta}/pagos`, punto), p))
  const finales = importesFinales(partes, debe, 'venta')
  const efectivo = finales.filter((x) => x.medio === 'efectivo').reduce((s, x) => s + x.importe, 0)
  const problema = faltaEnPartes(partes, debe, 'venta')
  const vuelto = efectivo > 0 && recibido >= efectivo ? recibido - efectivo : null
  const cobrar = async () => {
    const r = await pagar.ejecutar({
      comensal,
      ...(partes.length > 1 ? { pagos: finales } : { medio: finales[0].medio, pagos: finales }),
      recibido: efectivo > 0 && recibido ? recibido : null,
      ...(completa && conCliente ? { clienteNombre: cliente.nombre, clienteRuc: cliente.ruc, clienteDireccion: cliente.direccion } : {}),
    })
    if (r) alCobrar(r)
  }
  return (
    <div className="tarjeta form-cobro">
      <p><strong>{comensal ? `${comensal} paga lo suyo` : 'Paga toda la mesa'}: {gs(debe)}</strong>{completa && comensal && <span className="suave chico"> (con esto se completa la mesa)</span>}</p>
      <PartesPago partes={partes} onChange={setPartes} objetivo={debe} modo="venta" />
      {efectivo > 0 && (
        <label className="campo">
          <span>{efectivo === debe ? 'Entregó (para el vuelto)' : `Entregó en efectivo (de ${gs(efectivo)})`}</span>
          <input inputMode="numeric" value={recibido ? miles(recibido) : ''} placeholder="0" onChange={(e) => setRecibido(leerImporte(e.target.value))} />
        </label>
      )}
      {vuelto !== null && vuelto > 0 && <p className="vuelto">Vuelto: <strong>{gs(vuelto)}</strong></p>}
      {completa && (
        <>
          <label className="check">
            <input type="checkbox" checked={conCliente} onChange={(e) => setConCliente(e.target.checked)} />
            <span>Datos del cliente para la factura de la mesa</span>
          </label>
          {conCliente && (
            <div className="filtros">
              <label className="campo"><span>Nombre o razón social</span><input value={cliente.nombre} maxLength={120} onChange={(e) => setCliente({ ...cliente, nombre: e.target.value })} /></label>
              <label className="campo"><span>RUC o CI</span><input value={cliente.ruc} maxLength={30} onChange={(e) => setCliente({ ...cliente, ruc: e.target.value })} /></label>
              <label className="campo"><span>Dirección <span className="opcional">(opcional)</span></span><input value={cliente.direccion} maxLength={120} onChange={(e) => setCliente({ ...cliente, direccion: e.target.value })} /></label>
            </div>
          )}
        </>
      )}
      {problema && <p className="chico diferencia-negativa">{problema}</p>}
      <Aviso>{pagar.error}</Aviso>
      <button type="button" className="btn-primario" disabled={pagar.enviando || problema !== null} onClick={() => void cobrar()}>
        {pagar.enviando ? 'Cobrando…' : `Cobrar ${gs(debe)}${comensal ? ` a ${comensal}` : ''}`}
      </button>
    </div>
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
