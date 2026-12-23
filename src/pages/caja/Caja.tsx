// M11–M13: la caja del local. El cajero abre la caja con el fondo inicial, vende, imprime la factura preimpresa y cierra
// marcando la hora (Mati, 20/12: no ve cuánto dinero debería haber ni carga ingresos o retiros; arquear es de
// administración). Frente y Comedor comparten la pantalla de venta. El servidor indica qué venta puede anular
// el vendedor y hasta cuándo. Administración ve ventas e historial y configura la factura, pero no vende.
// Hay varios puntos de venta (Mati, 2026-12-18): Frente, Comedor 1, Comedor 2… (los crea el usuario Dev). Cada uno es
// una caja con su apertura y su cierre. Los del comedor venden de Venta comedor al precio comedor y tienen además las
// mesas (./Mesas.tsx). El peso se carga en el detalle de venta. Con varias cajas se elige arriba en cuál se está.
import { Fragment, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Navigate, useSearchParams } from 'react-router-dom'
import { ErrorDeApi, post } from '../../cliente/api'
import {
  claveBorradorVenta, descuentoFrente, guardarBorradorVenta, leerBorradorVenta, versionBorradorVenta, type BorradorVenta, type PlatoVenta,
} from '../../cliente/borrador-venta'
import { calcularCobroFrente } from '../../cliente/cobro-frente'
import Modal from '../../components/Modal'
import { CantidadFrente, CatalogoFrente, ClienteFrente, DescuentoFrente, PagoFacturacion, varios, type EstadoCliente } from './VentaFrente'
import { usePuntos } from '../../cliente/catalogo'
import { nombreArchivoReporte } from '../../cliente/imprimir'
import { mensajeDe, useAccion, useConsulta, useRefresco } from '../../cliente/consultas'
import { imprimir, nombreSeguro } from '../../cliente/imprimir'
import { usePuede, useUsuario } from '../../cliente/sesion'
import { RangoFechas } from '../../components/Fecha'
import { Aviso, Cargando, ConDatos } from '../../components/Estado'
import { BotonPDF, EncabezadoImpresion } from '../../components/Impresion'
import { Icono } from '../../components/Iconos'
import Avisos from '../../components/Avisos'
import { gs, leerImporte, miles } from '../../shared/dinero'
import { diaLegible, diaPY, fechaHoraPY } from '../../shared/hora'
import { MINUTOS_ANULAR_PROPIA } from '../../shared/permisos'
import { leerPeso, montoPlato, problemaPeso, textoPlato, type CuentaMesa, type Mesa } from '../../shared/mesas'
import {
  NOMBRE_MEDIO_PAGO, tipoDePunto, type PuntoCaja,
  type Caja as TipoCaja, type CajaSinImportes, type MovimientoCaja, type PedidoVenta, type ProductoVenta, type Usuario, type Venta, type VentaItem,
} from '../../shared/tipos'
import { ConfigurarFactura, useFactura } from './Factura'
import RecientesFrente, { detalleCobro } from './RecientesFrente'
import TableroMesas, { EnviarAMesa, SEGUNDOS_REFRESCO_MESAS, useEnviarPedido } from './Mesas'
import '../../styles/compras.css'
import '../../styles/caja.css'
import BotonIcono, { Acciones } from '../../components/BotonIcono'
import { parteNueva, type ParteForm } from '../../components/PartesPago'
import Clientes from './Clientes'

type Pestana = 'mesas' | 'vender' | 'ventas' | 'caja' | 'factura' | 'historial' | 'clientes'

export default function Caja({ enMesas = false }: { enMesas?: boolean }) {
  const puede = usePuede()
  const u = useUsuario()
  const [params, setParams] = useSearchParams()
  // El vendedor maneja las cajas que tiene permitidas (si son varias, elige); el administrador mira cualquiera.
  const todosLosPuntos = usePuntos()
  const soloVender = puede('ventas.registrar')
  const activos = todosLosPuntos.activos.filter((p) => !soloVender || u.puntos.includes(p.id))
  const disponibles = activos.length ? activos.map((p) => p.id) : soloVender ? u.puntos : ['frente']
  const puntos = enMesas ? disponibles.filter((id) => tipoDePunto(id) === 'comedor') : disponibles
  const eligePunto = puntos.length > 1
  const pedido = params.get('punto')
  const punto: PuntoCaja = pedido && puntos.includes(pedido) ? pedido : puntos[0] ?? 'frente'
  const tipo = tipoDePunto(punto)
  const caja = useConsulta<TipoCaja | CajaSinImportes | null>('/caja', { punto })
  const operaMesas = tipo === 'comedor' && puede('mesas.operar')
  const [cerrando, setCerrando] = useState(false)
  // La caja recién cerrada, para mostrar el resumen del cierre (I11) en vez de pasar directo a «Abrir caja».
  const [cerrada, setCerrada] = useState<TipoCaja | CajaSinImportes | null>(null)
  const pestanas: [Pestana, string][] = soloVender ? [enMesas ? ['mesas', 'Mesas'] : ['vender', 'Vender']] : [
    ...(tipo === 'comedor' && puede('reportes.detallados') ? [['mesas', 'Mesas'] as [Pestana, string]] : []),
    ['ventas', 'Ventas'],
    ...(puede('clientes.mayorista') ? [['clientes', 'Clientes'] as [Pestana, string]] : []),
    ['caja', 'Caja y cierre'],
    ...(puede('facturas.configurar') ? [['factura', 'Factura'] as [Pestana, string]] : []),
    ...(puede('reportes.detallados') ? [['historial', 'Cajas anteriores'] as [Pestana, string]] : []),
  ]
  const pedida = params.get('ver')
  const pestana: Pestana = pestanas.some(([p]) => p === pedida) ? (pedida as Pestana) : pestanas[0][0]
  const ir = (p: Pestana, pu: PuntoCaja = punto) => {
    setCerrada(null)
    setParams(pu && (pu !== puntos[0] || p === 'ventas') ? { ver: p, punto: pu } : { ver: p }, { replace: true })
  }
  // El administrador mira las mesas y los precios del kilo aunque la caja del comedor esté cerrada
  // (M10, ronda 2); la caja del comedor necesita la caja abierta para operarlas.
  const mesasSinCaja = pestana === 'mesas' && !puede('mesas.operar')
  // El administrador ve en «Ventas» todas las ventas de todas las cajas, con filtros (Mati, 2026-12-18); no depende de una caja.
  const todasLasVentas = pestana === 'ventas' && puede('reportes.detallados')
  const necesitaCaja = (pestana === 'mesas' && !mesasSinCaja) || pestana === 'vender' || (pestana === 'ventas' && !todasLasVentas) || pestana === 'caja'
  // Otro usuario puede abrir o cerrar la caja mientras Administración mira Ventas o Mesas.
  const supervisaCaja = pestana === 'caja' && puede('caja.arquear')
  const recargarCaja = caja.recargar
  const anterior = useRef({ punto, pestana })
  useEffect(() => {
    // Si cambió el punto la consulta ya se vuelve a pedir por su nueva URL.
    if ((mesasSinCaja || supervisaCaja) && anterior.current.pestana !== pestana && anterior.current.punto === punto) recargarCaja()
    anterior.current = { punto, pestana }
  }, [punto, pestana, mesasSinCaja, supervisaCaja, recargarCaja])
  useRefresco(recargarCaja, SEGUNDOS_REFRESCO_MESAS * 1000, mesasSinCaja || supervisaCaja)
  if (enMesas && !operaMesas) return <Navigate to="/caja" replace />
  if (!enMesas && operaMesas && pedida === 'mesas') return <Navigate to={`/mesas?punto=${encodeURIComponent(punto)}`} replace />
  return (
    <>
      <div className="titulo">
        <span className="icono-titulo"><Icono nombre={enMesas ? 'mesas' : 'caja'} /></span>
        <h1>{enMesas ? 'Mesas' : soloVender || eligePunto || tipo === 'frente' ? 'Caja' : `Caja ${todosLosPuntos.nombre(punto)}`}</h1>
        {!enMesas && soloVender && caja.datos && (
          <div className="titulo-accion">
            <button type="button" className="btn-secundario btn-accion" onClick={() => setCerrando(true)}>Cerrar caja</button>
          </div>
        )}
      </div>
      {/* Con la caja de otro día a la vista, el aviso de abajo (con el botón al cierre) reemplaza a este. */}
      {!enMesas && !(necesitaCaja && !eligePunto && caja.datos?.deOtroDia) && <Avisos tipos={['caja_sin_cerrar']} />}
      {eligePunto && pestana !== 'clientes' && pestana !== 'factura' && pestana !== 'historial' && !todasLasVentas && (
        <div className="segmentado" role="tablist" aria-label="Qué caja">
          {puntos.map((pu) => (
            <button key={pu} type="button" role="tab" aria-selected={punto === pu} className={punto === pu ? 'activo' : ''} onClick={() => ir(pestana, pu)}>
              {todosLosPuntos.nombre(pu)}
            </button>
          ))}
        </div>
      )}
      {pestanas.length > 1 && (
        <div className="segmentado" role="tablist">
          {pestanas.map(([p, t]) => (
            <button key={p} type="button" role="tab" aria-selected={pestana === p} className={pestana === p ? 'activo' : ''} onClick={() => ir(p)}>{t}</button>
          ))}
        </div>
      )}
      {necesitaCaja && (
        <ConDatos consulta={caja}>
          {(c) => !c ? (cerrada ? <ResumenCierre caja={cerrada} alAbrirOtra={() => setCerrada(null)} /> : <AbrirCaja punto={punto} />) : (
            <>
              {!enMesas && c.deOtroDia && (
                <CajaDeOtroDia caja={c} enElCierre={pestana === 'caja'} conMesas={pestana === 'mesas'} cuenta={conImportes(c)}
                  boton={soloVender ? 'Cerrar caja' : 'Ir a Caja y cierre'} alIrAlCierre={() => (soloVender ? setCerrando(true) : ir('caja'))} />
              )}
              {pestana === 'mesas' && <TableroMesas key={punto} soloCobrar={!!c.deOtroDia} punto={punto} />}
              {pestana === 'vender' && !c.deOtroDia && <Vender key={punto} operaMesas={operaMesas} punto={punto} alCajaDeOtroDia={recargarCaja} />}
              {pestana === 'ventas' && <VentasDeLaCaja cajaId={c.id} punto={punto} />}
              {pestana === 'caja' && (conImportes(c) ? <EstadoCaja key={c.id} caja={c} alCerrar={setCerrada} /> : (
                <div className="tarjeta">
                  <p>Abierta por {c.abiertaPorNombre} el {fechaHoraPY(c.abiertaEn)}.</p>
                  <button type="button" className="btn-primario" onClick={() => setCerrando(true)}>Cerrar caja</button>
                </div>
              ))}
              {!enMesas && cerrando && !conImportes(c) && <CerrarSinContar caja={c} alVolver={() => setCerrando(false)} alCerrar={(x) => { setCerrando(false); setCerrada(x) }} />}
            </>
          )}
        </ConDatos>
      )}
      {mesasSinCaja && (
        <>
          {caja.datos === null && (
            <p className="suave">
              La caja {todosLosPuntos.nombre(punto)} está cerrada: las mesas las cobra una caja del comedor abierta.{' '}
              <button type="button" className="btn-discreto" onClick={() => ir('caja')}>Abrir la caja {todosLosPuntos.nombre(punto)}</button>
            </p>
          )}
          <TableroMesas />
        </>
      )}
      {todasLasVentas && <TodasLasVentas alElegirCaja={(id) => ir('ventas', id)} />}
      {pestana === 'clientes' && <Clientes />}
      {pestana === 'factura' && <ConfigurarFactura />}
      {pestana === 'historial' && <Historial />}
    </>
  )
}

// `detalleCobro` (cómo se cobró una venta) vive en ./RecientesFrente, que también lo usa.

/** «2 Gaseosa» o, un plato pesado, «0,452 kg Buffet Asados (Ana)». */
const textoItem = (i: VentaItem) => (i.pesoGramos ? textoPlato(i.pesoGramos, i.nombre, i.comensal) : `${i.cantidad} ${i.nombre}`)

function CampoImporte({ etiqueta, valor, onChange, autoFocus }: { etiqueta: string; valor: number; onChange: (n: number) => void; autoFocus?: boolean }) {
  return (
    <label className="campo">
      <span>{etiqueta}</span>
      <input inputMode="numeric" value={valor ? miles(valor) : ''} placeholder="0" autoFocus={autoFocus} onChange={(e) => onChange(leerImporte(e.target.value))} />
    </label>
  )
}

/**
 * La caja quedó abierta desde otro día (evaluación ronda 4, hallazgo 1): hasta cerrarla no se vende ni se carga a las
 * mesas (el servidor responde 409 con el mismo texto); las mesas que quedaron abiertas se cobran o liberan igual.
 */
function CajaDeOtroDia({ caja, enElCierre, conMesas, cuenta, boton, alIrAlCierre }: {
  caja: CajaSinImportes; enElCierre: boolean; conMesas: boolean
  /** Quien cierra contando el efectivo (administración); el vendedor solo marca la hora. */
  cuenta: boolean
  boton: string
  alIrAlCierre: () => void
}) {
  return (
    <div className="tarjeta caja-otro-dia" role="alert">
      <p>
        <strong>Esta caja se abrió el {diaLegible(caja.dia).slice(0, 5)}.</strong>{' '}
        {enElCierre ? `${cuenta ? 'Contá el efectivo y cerrala' : 'Cerrala'} acá abajo; después abrí una nueva para vender hoy.` : 'Cerrala y abrí una nueva para vender hoy.'}
        {conMesas && ' Las mesas que quedaron abiertas se pueden cobrar o liberar antes de cerrar; no se les puede cargar nada nuevo.'}
      </p>
      {!enElCierre && <button type="button" className="btn-primario" onClick={alIrAlCierre}>{boton}</button>}
    </div>
  )
}

/** La caja con sus importes: la que recibe administración (`caja.arquear`). El vendedor recibe `CajaSinImportes`. */
const conImportes = (c: TipoCaja | CajaSinImportes): c is TipoCaja => 'totales' in c

/**
 * Cierre del vendedor (Mati, 20/12): queda la hora y quién cerró. No cuenta el efectivo ni ve cuánto debería haber:
 * eso lo controla administración.
 */
function CerrarSinContar({ caja, alCerrar, alVolver }: { caja: CajaSinImportes; alCerrar: (c: CajaSinImportes) => void; alVolver: () => void }) {
  const cerrar = useAccion(() => post<CajaSinImportes>(deCaja('/caja/cerrar', caja.punto), {}), 'caja')
  return (
    <Modal titulo="¿Cerrar caja?" alCerrar={() => { if (!cerrar.enviando) alVolver() }} mostrarCerrar={!cerrar.enviando}>
      <div className="cierre-vendedor">
        <div className="cierre-punto">
          <Icono nombre="caja" tamano={44} />
          <div>
            <strong>{caja.puntoNombre}</strong>
            <div className="suave chico">Apertura: {fechaHoraPY(caja.abiertaEn)}</div>
          </div>
        </div>
        <p>Se guardará la hora de cierre. Para volver a vender, abrí la caja de nuevo.</p>
        <Aviso>{cerrar.error}</Aviso>
        <div className="botones-par">
          <button type="button" className="btn-secundario" disabled={cerrar.enviando} onClick={alVolver}>Cancelar</button>
          <button type="button" className="btn-primario" disabled={cerrar.enviando} onClick={() => void cerrar.ejecutar().then((r) => r && alCerrar(r))}>
            {cerrar.enviando ? 'Cerrando…' : 'Cerrar caja'}
          </button>
        </div>
      </div>
    </Modal>
  )
}

/** Las rutas de la caja llevan cuál es (la API la ignora para el cajero y Caja Comedor, que tienen la suya). */
const deCaja = (ruta: string, punto: PuntoCaja) => `${ruta}?punto=${encodeURIComponent(punto)}`

function AbrirCaja({ punto }: { punto: PuntoCaja }) {
  const puntos = usePuntos()
  const puede = usePuede()
  const vende = puede('ventas.registrar')
  const comedor = tipoDePunto(punto) === 'comedor'
  const [fondo, setFondo] = useState(0)
  const abrir = useAccion(() => post<TipoCaja | CajaSinImportes>(deCaja('/caja/abrir', punto), { fondoInicial: fondo }), 'caja')
  return (
    <div className="tarjeta abrir-caja">
      <p>
        La caja {puntos.nombre(punto)} está cerrada. {vende ? 'Para empezar a vender, abrila con el efectivo que hay para dar cambio.' : 'Para habilitarla al vendedor, indicá el fondo para dar cambio.'}
        {vende && comedor && ' Lo que se vende acá sale del depósito Venta comedor, al precio comedor.'}
      </p>
      <CampoImporte etiqueta="Fondo inicial en efectivo (Gs.)" valor={fondo} onChange={setFondo} autoFocus />
      <Aviso>{abrir.error}</Aviso>
      <button type="button" className="btn-primario" disabled={abrir.enviando} onClick={() => void abrir.ejecutar()}>{vende ? 'Abrir caja' : `Abrir ${puntos.nombre(punto)}`}</button>
    </div>
  )
}

// ---------- Vender (M11) ----------

type UnidadVenta = { clave: number; productoId: string; n: number }

type DatosVenta = { punto: PuntoCaja; operaMesas: boolean; alCajaDeOtroDia: () => void }
type DestinoMesa = { id: string; nombre: string; cuentaId: string | null }

// El envío sobrevive a la pantalla. Una edición nueva puede enviarse mientras se espera la anterior.
const enviosEnCurso = new Map<string, Set<string>>()
const pedidosVisibles = new Map<string, (version: string, origen: DestinoMesa | null, nombre?: string) => void>()

function Vender(props: DatosVenta) {
  const { id: usuarioId } = useUsuario()
  const [params, setParams] = useSearchParams()
  const [enviadaA, setEnviadaA] = useState('')
  const ocultarAviso = useCallback(() => setEnviadaA(''), [])
  const id = props.operaMesas && params.get('punto') === props.punto ? params.get('mesa') : null
  const mesas = useConsulta<Mesa[]>(id ? '/mesas' : null)
  // La mesa solo define el destino. El detalle pertenece al vendedor y al punto de venta.
  const claveBorrador = claveBorradorVenta(usuarioId, props.punto)
  if (id && mesas.error) return <Aviso>{mesas.error}</Aviso>
  if (id && !mesas.datos) return <Cargando />
  const mesa = mesas.datos?.find((m) => m.id === id)
  if (id && (!mesa || !params.has('cuenta'))) return <Aviso>Destino no disponible. Volvé a elegir la mesa en Mesas.</Aviso>
  const destino = mesa ? { id: mesa.id, nombre: mesa.nombre, cuentaId: params.get('cuenta') || null } : null

  const cancelarDestino = () => setParams({ punto: props.punto }, { replace: true })
  return <PedidoEnCaja key={claveBorrador} {...props} destino={destino} claveBorrador={claveBorrador}
    cancelarDestino={cancelarDestino} ocultarAviso={ocultarAviso} enviadaA={destino ? '' : enviadaA} alEnviar={(nombre) => {
      setEnviadaA(nombre)
      if (destino) cancelarDestino()
    }} />
}

// Solo cotizamos la venta directa en Facturación. La mesa conserva sus importes originales.
function useCotizacion(punto: PuntoCaja, cliente: BorradorVenta['cliente'], items: PedidoVenta['items'], activa: boolean) {
  const pedido = useMemo(() => activa ? { items, clienteNombre: cliente.nombre, clienteRuc: cliente.ruc } : null,
    [activa, items, cliente.nombre, cliente.ruc])
  const [resultado, setResultado] = useState<{ pedido: typeof pedido; subtotal?: number; error?: string } | null>(null)
  useEffect(() => {
    if (!pedido) return
    let vigente = true
    post<{ subtotal: number }>(deCaja('/ventas/cotizar', punto), pedido)
      .then(({ subtotal }) => { if (vigente) setResultado({ pedido, subtotal }) })
      .catch((e: unknown) => { if (vigente) setResultado({ pedido, error: mensajeDe(e) }) })
    return () => { vigente = false }
  }, [punto, pedido])
  if (!pedido) return null
  return resultado?.pedido === pedido ? resultado : { subtotal: undefined, error: 'Calculando el importe…' }
}

function PedidoEnCaja({ punto, operaMesas, alCajaDeOtroDia, claveBorrador, destino, cancelarDestino, enviadaA, alEnviar, ocultarAviso }: DatosVenta & {
  claveBorrador: string; destino: DestinoMesa | null; cancelarDestino: () => void
  enviadaA: string; alEnviar: (nombre: string) => void; ocultarAviso: () => void
}) {
  const [inicial] = useState(() => versionBorradorVenta(claveBorrador))
  const [borrador] = useState(() => leerBorradorVenta(claveBorrador, inicial))
  const version = useRef(inicial)
  const [envioPendiente, setEnvioPendiente] = useState(() => !!inicial && !!enviosEnCurso.get(claveBorrador)?.has(inicial))
  const [recuperada, setRecuperada] = useState(borrador !== null)
  const productos = useConsulta<ProductoVenta[]>('/ventas/productos', { punto })
  const enfocar = useRef<string | null>(null)
  const [carrito, setCarrito] = useState<UnidadVenta[]>(() =>
    (borrador?.carrito ?? []).map(([productoId, n], clave) => ({ clave, productoId, n })))
  const [platos, setPlatos] = useState<PlatoVenta[]>(borrador?.platos ?? [])
  const siguiente = useRef(Math.max(carrito.length, ...platos.map((p) => p.clave + 1)))
  // Solo el catálogo suma las unidades del mismo producto para mostrar la cantidad y el stock restante.
  const porProducto = useMemo(() => {
    const totales = new Map<string, number>()
    for (const { productoId, n } of carrito) totales.set(productoId, (totales.get(productoId) ?? 0) + n)
    return totales
  }, [carrito])
  // Solo al tocar una tarjeta: no robar el foco al recuperar un borrador o mientras se edita.
  useLayoutEffect(() => {
    if (!enfocar.current) return
    const campo = document.getElementById(enfocar.current)
    enfocar.current = null
    campo?.focus({ preventScroll: true })
    campo?.scrollIntoView({ block: 'nearest' })
  }, [carrito, platos])
  const [revision, setRevision] = useState(0)
  const [facturando, setFacturando] = useState(false)
  const [eligiendoMesa, setEligiendoMesa] = useState(false)
  const [estadoCliente, setEstadoCliente] = useState<EstadoCliente>('listo')
  const [porcentaje, setPorcentaje] = useState(borrador?.porcentaje ?? 0)
  const [personalizado, setPersonalizado] = useState(borrador?.personalizado ?? ![0, 10, 20].includes(porcentaje))
  const [motivoDescuento, setMotivoDescuento] = useState(borrador?.motivoDescuento ?? '')
  const [partes, setPartes] = useState<ParteForm[]>(() => [parteNueva()])
  const [cliente, setCliente] = useState(borrador?.conCliente ? borrador.cliente : varios)
  const [conCliente, setConCliente] = useState(borrador?.conCliente ?? false)
  const vender = useAccion((p: PedidoVenta) => post<Venta>(deCaja('/ventas', punto), p).catch((e: unknown) => {
    // La caja quedó de ayer mientras la pantalla estaba abierta: se recarga y aparece el aviso con el botón al cierre.
    if (e instanceof ErrorDeApi && e.codigo === 'caja_de_otro_dia') alCajaDeOtroDia()
    throw e
  }), 'venta')
  // Recuperar el detalle al navegar no es una edición: conserva la versión que se envió.
  const detalle = useMemo<BorradorVenta | null>(() => carrito.length || platos.length ? {
    carrito: carrito.map(({ productoId, n }) => [productoId, n]), platos, descuento: 0, porcentaje, personalizado, motivoDescuento, cliente, conCliente,
  } : null, [carrito, platos, porcentaje, personalizado, motivoDescuento, cliente, conCliente])
  const anterior = useRef(detalle)
  useLayoutEffect(() => {
    if (anterior.current === detalle) return
    anterior.current = detalle
    setEnvioPendiente(false)
    if (detalle || version.current) version.current = guardarBorradorVenta(claveBorrador, detalle, operaMesas)
  }, [claveBorrador, detalle, operaMesas])
  const factura = useFactura()

  const todos = productos.datos ?? []
  const porId = useMemo(() => new Map(todos.map((p) => [p.id, p])), [todos])
  const { lineas, pesados, subtotal, cantidad, completo } = useMemo(() => {
    const lineas = carrito.map(({ clave, productoId, n }) => ({ clave, p: porId.get(productoId)!, n })).filter((l) => l.p && !l.p.porKilo)
    const pesados = platos.map((x) => {
      const p = porId.get(x.productoId)
      const precio = p?.porKilo ? p.precio : null
      const error = precio === null && productos.datos ? 'Producto no disponible.' : problemaPeso(x.peso)
      const gramos = error ? null : leerPeso(x.peso)
      const monto = gramos !== null && precio !== null ? montoPlato(gramos, precio) : null
      return { ...x, precio, error, gramos, monto }
    })
    const subtotal = lineas.reduce((s, l) => s + l.n * l.p.precio, 0) + pesados.reduce((s, x) => s + (x.monto ?? 0), 0)
    const cantidad = lineas.reduce((s, l) => s + l.n, 0) + platos.length
    const completo = cantidad > 0 && pesados.every((x) => x.monto !== null)
    return { lineas, pesados, subtotal, cantidad, completo }
  }, [carrito, platos, porId, productos.datos])
  const items = useMemo<PedidoVenta['items']>(() => [
    ...lineas.map((l) => ({ productoId: l.p.id, cantidad: l.n })),
    ...pesados.map((x) => ({ productoId: x.productoId, pesoGramos: x.gramos ?? undefined })),
  ], [lineas, pesados])
  const cotizacion = useCotizacion(punto, cliente, items, facturando && conCliente && !destino)
  const base = cotizacion?.subtotal ?? subtotal
  // En la mesa se envía el subtotal; al quitar el destino se recupera el descuento de Caja.
  const descuento = destino ? 0 : descuentoFrente(base, porcentaje)
  const total = base - descuento
  const cobroFrente = calcularCobroFrente(partes, total)
  const finales = cobroFrente.pagos
  // El descuento (o una venta de Gs. 0) pide motivo; un descuento mayor que el total no se puede (I12).
  const pideMotivo = cantidad > 0 && (descuento > 0 || total === 0)
  const permiteMotivo = pideMotivo || personalizado
  const ocupado = vender.enviando || estadoCliente === 'guardando'
  const problema = conCliente && !cliente.nombre.trim() ? 'Cliente sin nombre.' : null

  const disponible = completo && !envioPendiente
  const puedeConfirmar = disponible && !ocupado && estadoCliente === 'listo' && !cotizacion?.error && !problema && cobroFrente.valido && (!pideMotivo || !!motivoDescuento.trim())
  const abrirCobro = () => { vender.limpiarError(); setEstadoCliente('listo'); setFacturando(true) }
  const cambiarCantidad = (clave: number, n: number) => {
    if (n <= 0 && cantidad === 1) limpiar()
    else if (n <= 0) setCarrito((c) => c.filter((x) => x.clave !== clave))
    else setCarrito((c) => c.map((x) => x.clave === clave ? { ...x, n: Math.min(n, 100_000) } : x))
  }
  const agregar = useCallback((p: ProductoVenta) => {
    ocultarAviso()
    const clave = siguiente.current++
    if (p.porKilo) {
      enfocar.current = `peso-${clave}`
      setPlatos((l) => [...l, { clave, productoId: p.id, nombre: p.nombre, peso: '' }])
    } else {
      if (operaMesas) enfocar.current = `cantidad-${clave}`
      setCarrito((c) => [...c, { clave, productoId: p.id, n: 1 }])
    }
  }, [operaMesas, ocultarAviso])
  const limpiar = () => {
    setRecuperada(false)
    setRevision((r) => r + 1)
    setCarrito([])
    setPlatos([])
    setFacturando(false)
    setPorcentaje(0)
    setPersonalizado(false)
    setMotivoDescuento('')
    setCliente(varios)
    setConCliente(false)
    setPartes([parteNueva()])
  }

  const enviar = useEnviarPedido(punto, items, subtotal)
  useLayoutEffect(() => {
    if (!operaMesas) return
    pedidosVisibles.set(claveBorrador, (enviada, origen, nombre) => {
      if (version.current !== enviada) return
      setEnvioPendiente(false)
      if (nombre === undefined) return
      version.current = null // No borrar de nuevo al vaciar la pantalla: puede haber otra versión guardada.
      limpiar()
      setEligiendoMesa(false)
      if (!destino || (destino.id === origen?.id && destino.cuentaId === origen.cuentaId)) alEnviar(nombre)
    })
    return () => { pedidosVisibles.delete(claveBorrador) }
  })
  const enviarVersion = async (ejecutar: () => Promise<CuentaMesa | undefined>) => {
    const enviada = version.current
    const versiones = enviosEnCurso.get(claveBorrador) ?? new Set<string>()
    if (!disponible || !enviada || versiones.has(enviada)) return false
    versiones.add(enviada)
    enviosEnCurso.set(claveBorrador, versiones)
    setEnvioPendiente(true)
    let cuenta: CuentaMesa | undefined
    try {
      cuenta = await ejecutar()
      if (!cuenta) return false
      if (versionBorradorVenta(claveBorrador) === enviada) guardarBorradorVenta(claveBorrador, null)
      return true
    } finally {
      versiones.delete(enviada)
      if (!versiones.size) enviosEnCurso.delete(claveBorrador)
      pedidosVisibles.get(claveBorrador)?.(enviada, destino, cuenta?.mesaNombre)
    }
  }
  const acciones = (movil: boolean) => {
    if (destino) return (
      <div className="acciones-destino">
        <button type="button" className="btn-primario enviar-destino" disabled={!disponible || enviar.enviando}
          onClick={() => void enviarVersion(() => enviar.ejecutar(destino.id, destino.cuentaId))}>
          {enviar.enviando ? 'Enviando…' : `Enviar a ${destino.nombre}`}
        </button>
        <BotonIcono icono="cancelar" texto={`Cancelar envío a ${destino.nombre}`} disabled={enviar.enviando}
          onClick={() => { enviar.limpiarError(); cancelarDestino() }} />
      </div>
    )
    const botonCobrar = <button type="button" className="btn-primario" disabled={!disponible} onClick={abrirCobro}>
      {movil ? (operaMesas ? `Cobrar · ${gs(total)}` : `${cantidad} ${cantidad === 1 ? 'producto' : 'productos'} · ${gs(total)} — Cobrar`) : 'Cobrar'}
    </button>
    return operaMesas ? (
      <div className="acciones-comedor">
        <button type="button" className="btn-secundario" disabled={!disponible} onClick={() => setEligiendoMesa(true)}>Enviar a Mesa</button>
        {botonCobrar}
      </div>
    ) : botonCobrar
  }
  const cobrar = async () => {
    if (!puedeConfirmar) return
    const v = await vender.ejecutar({
      items,
      subtotalEsperado: base,
      descuento,
      motivoDescuento: permiteMotivo ? motivoDescuento.trim() || undefined : undefined,
      medio: finales.length === 1 ? finales[0].medio : undefined,
      pagos: total > 0 ? finales : undefined,
      recibido: cobroFrente.recibido, vuelto: cobroFrente.vuelto,
      clienteNombre: cliente.nombre,
      clienteRuc: cliente.ruc,
      clienteDireccion: cliente.direccion,
    })
    if (v) limpiar()
  }

  const confirmar = (
    <>
      {problema && <p className="chico diferencia-negativa">{problema}</p>}
      <Aviso>{vender.error}</Aviso>
      <div className="fila-acciones">
        <button type="button" className="btn-primario" disabled={!puedeConfirmar} onClick={() => void cobrar()}>
          Confirmar
        </button>
        <button type="button" className="btn-secundario" disabled={vender.enviando} onClick={() => setFacturando(false)}>Volver a la venta</button>
      </div>
    </>
  )

  if (productos.datos && !todos.length) {
    return <Aviso>Todavía no hay productos con precio de venta. El administrador los carga en Productos.</Aviso>
  }

  return (
    <>
      <div inert={enviar.enviando} className={`pos pos-frente${cantidad || destino ? ' con-barra' : ''}`}>
        <div className="pos-productos">
          <ConDatos consulta={productos}>{(lista) => (
            <CatalogoFrente key={revision} productos={lista} carrito={porProducto} agregar={agregar} />
          )}</ConDatos>
        </div>
        <div className="tarjeta pos-carrito" id="detalle-venta">
          <header className="frente-par">
            <h2>Detalle de venta{destino && ` · ${destino.nombre}`}</h2>
            {cantidad > 0 && <BotonIcono icono="basurero" texto="Vaciar la venta" palabra="Vaciar" onClick={limpiar} />}
          </header>
          <div className="linea-carrito frente-columnas suave chico"><span>Artículo</span><span>Cantidad</span><span>Importe (Gs.)</span></div>
          {cantidad ? (
            <div className="carrito">
              {lineas.map(({ clave, p, n }) => (
                <div key={`unidad-${clave}`} className="linea-carrito">
                  <span>{p.nombre}<br /><span className="suave chico">{gs(p.precio)} c/u</span></span>
                  <span className="cantidad-carrito">
                    <button type="button" aria-label={`Uno menos de ${p.nombre}`} onClick={() => cambiarCantidad(clave, n - 1)}>−</button>
                    <CantidadFrente id={`cantidad-${clave}`} nombre={p.nombre} cantidad={n} cambiar={(valor) => cambiarCantidad(clave, valor)} />
                    <button type="button" aria-label={`Uno más de ${p.nombre}`} onClick={() => cambiarCantidad(clave, n + 1)}>+</button>
                  </span>
                  <strong>{miles(n * p.precio)}</strong>
                </div>
              ))}
              {pesados.map((x) => (
                <div key={x.clave} className="linea-carrito">
                  <span>{x.nombre}<br />
                    {x.precio !== null && <span className="suave chico">{gs(x.precio)} / kg</span>}
                    {x.error && <span id={`error-peso-${x.clave}`} className="error-peso chico" role="alert">{x.error}</span>}
                  </span>
                  <span className="peso-carrito">
                    <label>
                      <input id={`peso-${x.clave}`} inputMode="decimal" autoComplete="off" placeholder="Peso"
                        aria-label={`Peso de ${x.nombre} en gramos o kilos`} value={x.peso}
                        aria-invalid={!!x.error} aria-describedby={x.error ? `error-peso-${x.clave}` : undefined}
                        onFocus={(e) => e.currentTarget.select()}
                        onChange={(e) => {
                          const peso = e.currentTarget.value
                          setPlatos((l) => l.map((y) => y.clave === x.clave ? { ...y, peso } : y))
                        }}
                        onKeyDown={(e) => { if (e.key === 'Enter' && x.monto !== null) e.currentTarget.blur() }} />
                      <span aria-hidden="true">{/[.,]/.test(x.peso) ? 'kg' : 'g'}</span>
                    </label>
                    <BotonIcono icono="cancelar" tono="peligro" texto={`Quitar ${x.nombre}`}
                      onClick={() => cantidad === 1 ? limpiar() : setPlatos((l) => l.filter((y) => y.clave !== x.clave))} />
                  </span>
                  <strong>{x.monto === null ? '—' : miles(x.monto)}</strong>
                </div>
              ))}
            </div>
          ) : <p className="suave">Elegí una categoría y tocá un producto para agregarlo.</p>}
          <div className="frente-pie">
            {destino && porcentaje > 0 && <span className="suave chico">El descuento de Caja no se aplica a la mesa.</span>}
            {destino && conCliente && <span className="suave chico">Los datos de facturación se eligen al cobrar la mesa.</span>}
            {descuento > 0 && <div className="frente-par suave"><span>Descuento ({porcentaje} %)</span><span>−{gs(descuento)}</span></div>}
            <div className="total-compra" aria-live="polite"><span>Total</span><strong>{gs(total)}</strong></div>
            {enviar.error && <Aviso>{enviar.error}</Aviso>}
            {enviar.error && <button type="button" className="btn-discreto" disabled={!disponible} onClick={() => setEligiendoMesa(true)}>Volver a elegir mesa</button>}
            {acciones(false)}
          </div>
        </div>
        <RecientesFrente punto={punto} enviadaA={enviadaA} imprimir={factura.imprimir} ocupado={factura.enviando} error={factura.error}
          recuperada={recuperada && cantidad > 0 ? {
            cantidad, total, descartar: operaMesas ? undefined : limpiar, revisarDescuento: !!borrador?.descuento && borrador.porcentaje === undefined,
          } : null} />
      </div>
      {operaMesas && eligiendoMesa && (
        <EnviarAMesa punto={punto} items={items} cantidad={cantidad} subtotal={subtotal} descuento={descuento} conCliente={conCliente}
          alCerrar={() => setEligiendoMesa(false)}
          enviarVersion={enviarVersion} />
      )}
      {facturando && (
        <Modal ancho="grande" titulo="Facturación" alCerrar={() => { if (!ocupado) setFacturando(false) }} mostrarCerrar={!ocupado}>
          <fieldset className="frente-cobro" disabled={ocupado}>
            <div className="frente-datos">
              <ClienteFrente punto={punto} cliente={cliente} estado={estadoCliente} setEstado={setEstadoCliente}
                elegir={(c, con) => { setCliente(c); setConCliente(con) }} />
              <DescuentoFrente porcentaje={porcentaje} personalizado={personalizado}
                cambiar={(valor, libre) => { setPorcentaje(valor); setPersonalizado(libre) }}
                pideMotivo={pideMotivo} motivo={motivoDescuento} cambiarMotivo={setMotivoDescuento} />
            </div>
            <div className="frente-pago">
              {cotizacion?.error ? <Aviso>{cotizacion.error}</Aviso> : <>
                <div className="frente-par suave"><span>Subtotal</span><span>{gs(base)}</span></div>
                <div className="frente-par suave"><span>Descuento</span><span>{descuento > 0 && '−'}{gs(descuento)}</span></div>
                <PagoFacturacion total={total} cobro={cobroFrente} partes={partes} cambiar={setPartes} />
              </>}
            </div>
            {confirmar}
          </fieldset>
        </Modal>
      )}
      {/* En celular el destino queda a la vista incluso antes de elegir el primer producto. */}
      {(cantidad > 0 || destino) && (
        <div className="barra-cobrar no-imprimir">{acciones(true)}</div>
      )}
      {factura.vista}
    </>
  )
}

/** «Podés anularla 12 min más» (redondea para arriba: con 30 segundos queda «1 min más»). */
export function textoTiempoAnular(hasta: string, ahora = Date.now()) {
  const min = Math.max(1, Math.ceil((Date.parse(hasta) - ahora) / 60_000))
  return `Podés anularla ${min} min más`
}

function VentasDeLaCaja({ cajaId, punto }: { cajaId: string; punto: PuntoCaja }) {
  const puede = usePuede()
  const ventas = useConsulta<Venta[]>('/ventas', { caja: cajaId, punto })
  const factura = useFactura()
  const [anulando, setAnulando] = useState<string | null>(null)
  const [motivo, setMotivo] = useState('')
  const anular = useAccion((id: string) => post<Venta>(`/ventas/${id}/anular`, { motivo }), 'venta')
  // El reloj de la pantalla avanza cada 15 s para que el botón y
  // el «quedan N min» se actualicen solos (el servidor vuelve a controlar al anular).
  const anulaTodas = puede('ventas.anular')
  const [, actualizar] = useState(0)
  const ahora = Date.now()
  const conPlazo = !anulaTodas && ventas.datos?.some((v) => v.anulableHasta && Date.parse(v.anulableHasta) > ahora)
  useRefresco(() => actualizar((n) => n + 1), 15_000, !!conPlazo)
  const anulable = (v: Venta) => anulaTodas || (!!v.anulableHasta && Date.parse(v.anulableHasta) > ahora)
  return (
    <>
      {!anulaTodas && (
        <p className="suave chico">
          {puede('ventas.anular_propia')
            ? `Podés anular tu última venta durante ${MINUTOS_ANULAR_PROPIA} minutos. Las demás las anula el administrador: pedíselo.`
            : 'Si te equivocaste en una venta, pedile al administrador que la anule.'}
        </p>
      )}
      <Aviso>{factura.error ?? anular.error}</Aviso>
      <ConDatos consulta={ventas}>
        {(lista) => lista.length ? (
          <table className="tabla tabla-tarjetas">
            <thead>
              <tr>
                <th>Venta</th><th>Hora</th><th>Detalle</th><th>Medio</th><th className="num">Total</th>
                <th className="acciones"><span className="solo-lector">Acciones</span></th>
              </tr>
            </thead>
            <tbody>
              {lista.map((v) => (
                <Fragment key={v.id}>
                  <tr className={`${v.anulada ? 'apagado' : ''}${anulando === v.id ? ' con-detalle' : ''}`}>
                    <td data-etiqueta="Venta">
                      <strong>N° {v.numero}</strong>{v.anulada && <span className="etq-compra anulada">Anulada</span>}
                      {v.mesa && <div className="suave chico">{v.mesa}</div>}
                      {v.clienteNombre && <div className="suave chico">{v.clienteNombre}</div>}
                    </td>
                    <td data-etiqueta="Hora">{fechaHoraPY(v.fecha).slice(11)}</td>
                    <td data-etiqueta="Detalle" className="texto-largo">
                      {v.items.map(textoItem).join(', ')}
                      {(v.descuento > 0 || v.factura) && (
                        <div className="suave chico">
                          {[
                            v.descuento > 0 && `descuento ${gs(v.descuento)}${v.motivoDescuento ? ` (${v.motivoDescuento})` : ''}`,
                            v.factura && `facturada${v.factura.anulada ? ' (anulada)' : ''}`,
                          ].filter(Boolean).join(' · ')}
                        </div>
                      )}
                    </td>
                    <td data-etiqueta="Medio">{v.total === 0 ? 'Sin cobro' : detalleCobro(v)}</td>
                    <td data-etiqueta="Total" className="num"><strong>{gs(v.total)}</strong></td>
                    <td className="acciones">
                      {!v.anulada && (
                        <Acciones>
                          <BotonIcono icono="imprimir" texto={v.factura ? 'Reimprimir factura' : 'Imprimir factura'} disabled={factura.enviando} onClick={() => void factura.imprimir(`/ventas/${v.id}/factura`)} />
                          {anulable(v) && (
                            <BotonIcono icono="anular" texto={`Anular la venta N° ${v.numero}`} palabra="Anular" tono="peligro" presionado={anulando === v.id}
                              onClick={() => { setAnulando(anulando === v.id ? null : v.id); setMotivo('') }} />
                          )}
                        </Acciones>
                      )}
                      {!v.anulada && !anulaTodas && puede('ventas.anular_propia') && (
                        <div className="suave chico tiempo-anular">
                          {anulable(v) ? textoTiempoAnular(v.anulableHasta!, ahora) : 'La anula el administrador'}
                        </div>
                      )}
                    </td>
                  </tr>
                  {anulando === v.id && (
                    <tr className="fila-detalle">
                      <td colSpan={6}>
                        <div className="filtros anular">
                          <span>¿Anular la venta N° {v.numero} por {gs(v.total)}? Lo vendido vuelve al stock.</span>
                          <label className="campo"><span>Motivo</span><input value={motivo} maxLength={300} autoFocus onChange={(e) => setMotivo(e.target.value)} /></label>
                          <button type="button" className="btn-primario" disabled={anular.enviando || !motivo.trim() || !anulable(v)} onClick={() => void anular.ejecutar(v.id).then((r) => r && setAnulando(null))}>Sí, anular</button>
                          <button type="button" className="btn-secundario" onClick={() => setAnulando(null)}>No</button>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        ) : <p className="suave">Todavía no hay ventas en esta caja.</p>}
      </ConDatos>
      {factura.vista}
    </>
  )
}

// ---------- Todas las ventas (administrador) ----------

/**
 * Todas las ventas de todas las cajas (Mati, 2026-12-18): el administrador las filtra por vendedor, por caja y por rango
 * de días (por defecto, hoy) y las descarga en PDF tal como están filtradas. Desde acá también reimprime la factura y
 * anula una venta (con motivo).
 */
function TodasLasVentas({ alElegirCaja }: { alElegirCaja: (id: PuntoCaja) => void }) {
  const hoy = diaPY()
  const [desde, setDesde] = useState(hoy)
  const [hasta, setHasta] = useState(hoy)
  const [usuario, setUsuario] = useState('')
  const [params] = useSearchParams()
  const cajaDe = params.get('punto') ?? ''
  const usuarios = useConsulta<Usuario[]>('/usuarios')
  const puntos = usePuntos()
  const rangoMal = desde > hasta
  const ventas = useConsulta<Venta[]>(rangoMal ? null : '/ventas', { desde, hasta, usuario: usuario || undefined, cajaDe: cajaDe || undefined })
  useRefresco(ventas.recargar, 60_000, !rangoMal && hasta >= hoy)
  const factura = useFactura()
  const [anulando, setAnulando] = useState<string | null>(null)
  const [motivo, setMotivo] = useState('')
  const anular = useAccion((id: string) => post<Venta>(`/ventas/${id}/anular`, { motivo }), 'venta')
  const vendedores = (usuarios.datos ?? []).filter((x) => x.rol === 'vendedor')
  const lista = ventas.datos ?? []
  const validas = lista.filter((v) => !v.anulada)
  const sinCobro = validas.filter((v) => v.total === 0).length
  const total = validas.reduce((n, v) => n + v.total, 0)
  const anuladas = lista.length - validas.length
  const nombreUsuario = vendedores.find((x) => x.id === usuario)?.nombre
  const periodo = desde === hasta ? diaLegible(desde) : `${diaLegible(desde)} al ${diaLegible(hasta)}`
  const detalle = [periodo, cajaDe && `Caja ${puntos.nombre(cajaDe)}`, nombreUsuario].filter(Boolean).join(' · ')
  const archivo = nombreArchivoReporte(desde, hasta, ['Ventas', cajaDe && puntos.nombre(cajaDe), nombreUsuario].filter(Boolean).join(' '))

  return (
    <>
      <EncabezadoImpresion titulo="Ventas" detalle={detalle} />
      <div className="tarjeta filtros no-imprimir">
        <RangoFechas desde={desde} hasta={hasta} setDesde={setDesde} setHasta={setHasta} obligatorio />
        <label className="campo">
          <span>Vendedor</span>
          <select value={usuario} onChange={(e) => setUsuario(e.target.value)}>
            <option value="">Todos</option>
            {vendedores.map((x) => <option key={x.id} value={x.id}>{x.nombre} ({x.usuario})</option>)}
          </select>
        </label>
        <label className="campo">
          <span>Caja</span>
          <select value={cajaDe} onChange={(e) => alElegirCaja(e.target.value)}>
            <option value="">Todas</option>
            {puntos.lista.map((x) => <option key={x.id} value={x.id}>{x.nombre}</option>)}
          </select>
        </label>
        <button type="button" className="btn-secundario btn-accion" disabled={rangoMal} onClick={ventas.recargar}>Actualizar</button>
        {ventas.actualizadoEn && !ventas.error && <span className="suave chico">Actualizado a las {fechaHoraPY(ventas.actualizadoEn).slice(11)}</span>}
        {!rangoMal && <BotonPDF archivo={archivo} />}
      </div>
      {rangoMal && <Aviso>La fecha desde no puede ser posterior a la fecha hasta.</Aviso>}
      <Aviso>{factura.error ?? anular.error}</Aviso>
      {!rangoMal && <ConDatos consulta={ventas}>
        {() => (
          <>
            <div className="cifras">
              <div className="cifra"><span className="suave chico">Ventas cobradas</span><strong>{validas.length - sinCobro}</strong></div>
              {sinCobro > 0 && <div className="cifra"><span className="suave chico">Sin cobro</span><strong>{sinCobro}</strong></div>}
              <div className="cifra"><span className="suave chico">Total vendido</span><strong>{gs(total)}</strong></div>
              {anuladas > 0 && <div className="cifra"><span className="suave chico">Anuladas (no suman)</span><strong>{anuladas}</strong></div>}
            </div>
            {lista.length ? (
              <table className="tabla tabla-tarjetas">
                <thead>
                  <tr>
                    <th>Venta</th><th>Fecha</th><th>Caja</th><th>Vendedor</th><th>Detalle</th><th>Medio</th><th className="num">Total</th>
                    <th className="acciones no-imprimir"><span className="solo-lector">Acciones</span></th>
                  </tr>
                </thead>
                <tbody>
                  {lista.map((v) => (
                    <Fragment key={v.id}>
                      <tr className={v.anulada ? 'apagado' : ''}>
                        <td data-etiqueta="Venta">
                          <strong>N° {v.numero}</strong>{v.anulada && <span className="etq-compra anulada">Anulada</span>}
                          {v.mesa && <div className="suave chico">{v.mesa}</div>}
                          {v.clienteNombre && <div className="suave chico">{v.clienteNombre}</div>}
                        </td>
                        <td data-etiqueta="Fecha">{fechaHoraPY(v.fecha).slice(0, 16)}</td>
                        <td data-etiqueta="Caja">{v.puntoNombre}{v.cajaCerrada && <div className="suave chico">Caja cerrada</div>}</td>
                        <td data-etiqueta="Vendedor">{v.usuarioNombre}</td>
                        <td data-etiqueta="Detalle" className="texto-largo">
                          {v.items.map(textoItem).join(', ')}
                          {v.anulada && v.motivoAnulacion && <div className="suave chico">Anulada: {v.motivoAnulacion}</div>}
                        </td>
                        <td data-etiqueta="Medio">{v.total === 0 ? 'Sin cobro' : detalleCobro(v)}</td>
                        <td data-etiqueta="Total" className="num"><strong>{gs(v.total)}</strong></td>
                        <td className="acciones no-imprimir">
                          {!v.anulada && (
                            <Acciones>
                              <BotonIcono icono="imprimir" texto={v.factura ? 'Reimprimir factura' : 'Imprimir factura'} disabled={factura.enviando} onClick={() => void factura.imprimir(`/ventas/${v.id}/factura`)} />
                              {!v.cajaCerrada && (
                                <BotonIcono icono="anular" texto={`Anular la venta N° ${v.numero}`} palabra="Anular" tono="peligro" presionado={anulando === v.id}
                                  onClick={() => { setAnulando(anulando === v.id ? null : v.id); setMotivo('') }} />
                              )}
                            </Acciones>
                          )}
                        </td>
                      </tr>
                      {!v.cajaCerrada && !v.anulada && anulando === v.id && (
                        <tr className="fila-detalle no-imprimir">
                          <td colSpan={8}>
                            <div className="filtros anular">
                              <span>¿Anular la venta N° {v.numero} por {gs(v.total)}? Lo vendido vuelve al stock.</span>
                              <label className="campo"><span>Motivo</span><input value={motivo} maxLength={300} autoFocus onChange={(e) => setMotivo(e.target.value)} /></label>
                              <button type="button" className="btn-primario" disabled={anular.enviando || !motivo.trim()}
                                onClick={() => void anular.ejecutar(v.id).then((r) => { if (r) setAnulando(null) })}>Sí, anular</button>
                              <button type="button" className="btn-secundario" onClick={() => setAnulando(null)}>No</button>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  ))}
                </tbody>
              </table>
            ) : <p className="suave">No hay ventas con esos filtros.</p>}
          </>
        )}
      </ConDatos>}
      {factura.vista}
    </>
  )
}

// ---------- Caja: movimientos, arqueo y cierre (M13) ----------

export function TablaTotales({ caja }: { caja: TipoCaja }) {
  const historicos = caja.totales.some((t) => t.ingresos || t.retiros)
  return (
    <div className="marco-desliza">
      <table className="tabla tabla-caja">
        <thead><tr><th>Medio</th><th>Ventas</th>{historicos && <><th>Ingresos</th><th>Retiros</th></>}<th>Esperado (Gs.)</th></tr></thead>
        <tbody>
          {caja.totales.map((t) => (
            <tr key={t.medio}>
              <td>{NOMBRE_MEDIO_PAGO[t.medio]}{t.medio === 'efectivo' && <span className="suave chico"> (con fondo {miles(caja.fondoInicial)})</span>}</td>
              <td>{miles(t.ventas)}</td>{historicos && <><td>{miles(t.ingresos)}</td><td>{miles(t.retiros)}</td></>}<td><strong>{miles(t.esperado)}</strong></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const claseDiferencia = (n: number) => (n > 0 ? 'diferencia-positiva' : n < 0 ? 'diferencia-negativa' : '')
export const textoDiferencia = (n: number) => (n === 0 ? 'Sin diferencia' : n > 0 ? `Sobran ${gs(n)}` : `Faltan ${gs(-n)}`)

/** «2 ventas por Gs. 24.000» (y, si hubo, «· 1 sin cobro»). */
const textoVentas = (c: TipoCaja) =>
  `${c.cantidadVentas} ${c.cantidadVentas === 1 ? 'venta' : 'ventas'} por ${gs(c.totalVentas)}${c.ventasSinCobro ? ` · ${c.ventasSinCobro} sin cobro (Gs. 0)` : ''}`

function EstadoCaja({ caja, alCerrar }: { caja: TipoCaja; alCerrar: (c: TipoCaja) => void }) {
  // El contado arranca vacío (null): un arqueo sin importe no se guarda (I10); 0 escrito a propósito sí.
  const [contado, setContado] = useState<number | null>(null)
  const [nota, setNota] = useState('')
  const [cerrando, setCerrando] = useState(false)
  const [anulandoMov, setAnulandoMov] = useState<MovimientoCaja | null>(null)
  const [motivoMov, setMotivoMov] = useState('')
  const mesas = useConsulta<Mesa[]>(caja.tipo === 'comedor' ? '/mesas' : null)
  const anularMov = useAccion((id: string) => post<TipoCaja>(`/caja/movimientos/${id}/anular`, { motivo: motivoMov }), 'caja')
  const arqueo = useAccion((cierre: boolean) => post<TipoCaja>(deCaja(cierre ? '/caja/cerrar' : '/caja/arqueos', caja.punto), { contado, nota }), 'caja')
  const diferencia = (contado ?? 0) - caja.esperadoEfectivo
  const abiertas = (mesas.datos ?? []).filter((m) => m.cuenta)
  const pagadoEnMesas = abiertas.reduce((s, m) => s + (m.cuenta?.pagado ?? 0), 0)
  const cerrar = async () => {
    const r = await arqueo.ejecutar(true)
    if (r) alCerrar(r)
  }
  return (
    <>
      <p className="suave">Abierta por {caja.abiertaPorNombre} el {fechaHoraPY(caja.abiertaEn)} · {textoVentas(caja)}</p>
      <TablaTotales caja={caja} />
      <div className="cifras">
        <div className="cifra"><span className="suave chico">Efectivo que debería haber</span><strong>{gs(caja.esperadoEfectivo)}</strong></div>
      </div>
      {abiertas.length > 0 && (
        <p className="aviso-mesas">
          {abiertas.length === 1 ? `La ${abiertas[0].nombre} está abierta` : `Hay ${abiertas.length} mesas abiertas (${abiertas.map((m) => m.nombre).join(', ')})`}.
          {pagadoEnMesas > 0 && ` Ya pagaron ${gs(pagadoEnMesas)} que todavía no están en el esperado (entran al completar la mesa).`}
          {' '}Si hay otra caja del comedor abierta, al cerrar esta pasan a esa; si no, cobralas o liberalas antes de cerrar. Una mesa con pagos cobrados en esta caja se termina de cobrar acá.
        </p>
      )}

      {/* Mati (20/12): en la caja no se cargan ingresos ni retiros; los pagos van desde y hacia administración. */}

      <h2>Arqueo y cierre</h2>
      <div className="tarjeta">
        <label className="campo">
          <span>Efectivo contado (Gs.)</span>
          <input inputMode="numeric" value={contado === null ? '' : miles(contado)} placeholder="Cuánto hay en el cajón"
            onChange={(e) => setContado(e.target.value.trim() === '' ? null : leerImporte(e.target.value))} />
        </label>
        {contado !== null && <p className={claseDiferencia(diferencia)}>{textoDiferencia(diferencia)} (esperado {gs(caja.esperadoEfectivo)})</p>}
        <label className="campo"><span>Nota (opcional)</span><input value={nota} maxLength={300} onChange={(e) => setNota(e.target.value)} /></label>
        {contado === null && <p className="suave chico">Cargá cuánto efectivo contaste para guardar el arqueo o cerrar.</p>}
        <Aviso>{arqueo.error}</Aviso>
        {cerrando && contado !== null ? (
          <>
            <p><strong>¿Cerrar la caja con {gs(contado)} contados?</strong> {textoDiferencia(diferencia)}. Después no se puede vender en esta caja.</p>
            <div className="fila-acciones">
              <button type="button" className="btn-primario" disabled={arqueo.enviando} onClick={() => void cerrar()}>Sí, cerrar la caja</button>
              <button type="button" className="btn-secundario" onClick={() => setCerrando(false)}>Volver sin cerrar</button>
            </div>
          </>
        ) : (
          <div className="fila-acciones">
            <button type="button" className="btn-secundario" disabled={arqueo.enviando || contado === null}
              onClick={() => void arqueo.ejecutar(false).then((r) => { if (r) { setNota(''); setContado(null) } })}>Guardar arqueo</button>
            <button type="button" className="btn-primario" disabled={contado === null || abiertas.length > 0} onClick={() => setCerrando(true)}>Cerrar caja</button>
          </div>
        )}
      </div>

      {(caja.movimientos?.length ?? 0) > 0 && (
        <>
          <h2>Movimientos</h2>
          <Aviso>{anularMov.error}</Aviso>
          <table className="tabla tabla-tarjetas">
            <thead>
              <tr>
                <th>Concepto</th><th>Hora</th><th>Tipo</th><th>Quién</th><th className="num">Importe</th>
                <th className="acciones"><span className="solo-lector">Acciones</span></th>
              </tr>
            </thead>
            <tbody>
              {caja.movimientos!.map((m) => (
                <Fragment key={m.id}>
                  <tr className={`${m.anulado ? 'apagado' : ''}${anulandoMov?.id === m.id ? ' con-detalle' : ''}`}>
                    <td data-etiqueta="Concepto">
                      {m.concepto}{m.anulado && <span className="suave chico"> · anulado{m.motivoAnulacion ? `: ${m.motivoAnulacion}` : ''}</span>}
                    </td>
                    <td data-etiqueta="Hora">{fechaHoraPY(m.fecha).slice(11)}</td>
                    <td data-etiqueta="Tipo">{m.tipo === 'ingreso' ? 'Ingreso' : 'Retiro'} {NOMBRE_MEDIO_PAGO[m.medio].toLowerCase()}</td>
                    <td data-etiqueta="Quién">{m.usuarioNombre}</td>
                    <td data-etiqueta="Importe" className={`num ${m.tipo === 'ingreso' ? 'positivo' : 'negativo'}`}><strong>{m.tipo === 'ingreso' ? '+' : '−'}{miles(m.importe)}</strong></td>
                    <td className="acciones">
                      {!m.anulado && m.origen === 'manual' && anulandoMov?.id !== m.id && (
                        <button type="button" className="btn-discreto rojo chico" onClick={() => { setAnulandoMov(m); setMotivoMov('') }}>Anular</button>
                      )}
                    </td>
                  </tr>
                  {anulandoMov?.id === m.id && (
                    <tr className="fila-detalle">
                      <td colSpan={6}>
                        <div className="filtros anular">
                          <span>¿Anular el {m.tipo} de {gs(m.importe)} «{m.concepto}»?</span>
                          <label className="campo"><span>Motivo</span><input value={motivoMov} maxLength={300} autoFocus onChange={(e) => setMotivoMov(e.target.value)} /></label>
                          <button type="button" className="btn-primario" disabled={anularMov.enviando || !motivoMov.trim()}
                            onClick={() => void anularMov.ejecutar(m.id).then((r) => r && setAnulandoMov(null))}>Sí, anular</button>
                          <button type="button" className="btn-secundario" onClick={() => setAnulandoMov(null)}>No</button>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </>
      )}
      {(caja.arqueos?.length ?? 0) > 0 && (
        <>
          <h2>Arqueos</h2>
          <ul className="lista-pagos">
            {caja.arqueos!.map((a) => (
              <li key={a.id}>{fechaHoraPY(a.fecha).slice(11)} · contado {gs(a.contado)} · esperado {gs(a.esperado)} · <span className={claseDiferencia(a.diferencia)}>{textoDiferencia(a.diferencia)}</span> · {a.usuarioNombre}{a.nota && ` · ${a.nota}`}</li>
            ))}
          </ul>
        </>
      )}
    </>
  )
}

/** Lo que queda en pantalla al cerrar la caja (I11): el comprobante de lo que entregó el cajero, para imprimir. */
function ResumenCierre({ caja, alAbrirOtra }: { caja: TipoCaja | CajaSinImportes; alAbrirOtra: () => void }) {
  const hora = caja.cerradaEn ? fechaHoraPY(caja.cerradaEn).slice(11) : ''
  const titulo = `Cierre de la caja ${caja.puntoNombre}`
  // El vendedor cerró marcando la hora: no hay importes que mostrar ni comprobante que imprimir.
  if (!conImportes(caja)) {
    return (
      <div className="tarjeta">
        <Aviso tipo="ok">Caja cerrada a las {hora}.</Aviso>
        <button type="button" className="btn-primario" onClick={alAbrirOtra}>Abrir caja</button>
      </div>
    )
  }
  return (
    <div className="resumen-cierre">
      <EncabezadoImpresion titulo={titulo} detalle={`${diaLegible(caja.dia)} · abrió ${caja.abiertaPorNombre} · cerró ${caja.cerradaPorNombre ?? ''}`} />
      <div className="tarjeta">
        <Aviso tipo="ok">Caja cerrada a las {hora}.</Aviso>
        <div className="cifras">
          <div className="cifra"><span className="suave chico">Ventas</span><strong>{gs(caja.totalVentas)} ({caja.cantidadVentas})</strong></div>
          <div className="cifra"><span className="suave chico">Efectivo esperado</span><strong>{gs(caja.esperadoEfectivo)}</strong></div>
          <div className="cifra"><span className="suave chico">Contado</span><strong>{caja.contadoEfectivo === null ? 'Sin arqueo' : gs(caja.contadoEfectivo)}</strong></div>
          {caja.diferencia !== null && <div className="cifra"><span className="suave chico">Diferencia</span><strong className={claseDiferencia(caja.diferencia)}>{textoDiferencia(caja.diferencia)}</strong></div>}
        </div>
        {!!caja.ventasSinCobro && <p className="suave chico">Además, {caja.ventasSinCobro} {caja.ventasSinCobro === 1 ? 'venta' : 'ventas'} sin cobro (Gs. 0, con motivo).</p>}
        <TablaTotales caja={caja} />
        {caja.notaCierre && <p>Nota: {caja.notaCierre}</p>}
        <p className="solo-impresion">Firma de quien entrega: ______________________ Firma de quien recibe: ______________________</p>
        <div className="fila-acciones no-imprimir">
          <button type="button" className="btn-primario" onClick={() => imprimir(nombreSeguro(`${titulo} ${caja.dia}`))}>Imprimir cierre</button>
          <button type="button" className="btn-secundario" onClick={alAbrirOtra}>Abrir una caja nueva</button>
        </div>
      </div>
    </div>
  )
}

// ---------- Cajas anteriores (administrador) ----------

function Historial() {
  const cajas = useConsulta<TipoCaja[]>('/cajas')
  const [abierta, setAbierta] = useState<string | null>(null)
  return (
    <ConDatos consulta={cajas}>
      {(lista) => lista.length ? (
        <div className="lista">
          {lista.map((c) => (
            <div key={c.id} className="item">
              <button type="button" className="compra-cabeza" onClick={() => setAbierta(abierta === c.id ? null : c.id)}>
                <span><strong>{diaLegible(c.dia)}</strong> · {c.puntoNombre} · {c.abiertaPorNombre}{c.cerradaPorNombre && ` / cerró ${c.cerradaPorNombre}`}</span>
                <span className="compra-cifras">
                  <strong>{gs(c.totalVentas)}</strong>
                  <span className={`etq-compra ${c.abierta ? 'abierta' : 'cerrada'}`}>{c.abierta ? 'Abierta' : 'Cerrada'}</span>
                </span>
                <span className="suave chico">
                  {c.cantidadVentas} {c.cantidadVentas === 1 ? 'venta' : 'ventas'} · fondo {gs(c.fondoInicial)}
                  {c.diferencia !== null ? <> · <span className={claseDiferencia(c.diferencia)}>{textoDiferencia(c.diferencia)}</span></> : !c.abierta && ' · cerrada sin arqueo'}
                </span>
              </button>
              {abierta === c.id && <TablaTotales caja={c} />}
            </div>
          ))}
        </div>
      ) : <p className="suave">Todavía no hay cajas.</p>}
    </ConDatos>
  )
}
