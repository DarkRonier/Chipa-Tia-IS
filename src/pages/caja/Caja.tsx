// M11–M13: la caja del local. El cajero abre la caja con el fondo inicial, vende, imprime la factura preimpresa y cierra
// marcando la hora (Mati, 20/12: no ve cuánto dinero debería haber ni carga ingresos o retiros; arquear es de
// administración). En el frente no tiene pestañas: productos, venta en curso y facturas recientes en una pantalla. Solo el cajero vende (Mati, 2026-11-21): el administrador ve las ventas, las
// anula, opera la caja, configura la factura y ve el historial de cajas, pero no tiene la pestaña Vender. El cajero anula
// solo SU última venta durante 15 minutos (Mati, 10/12: `ventas.anular_propia`); cualquier otra se la pide al administrador.
// Hay varios puntos de venta (Mati, 2026-12-18): Frente, Comedor 1, Comedor 2… (los crea el usuario Dev). Cada uno es
// una caja con su apertura y su cierre. Los del comedor venden de Venta comedor al precio comedor y tienen además las
// mesas y el pesaje de los productos por kilo (./Mesas.tsx). Con varias cajas se elige arriba en cuál se está.
import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ErrorDeApi, post } from '../../cliente/api'
import { claveBorradorVenta, descuentoFrente, guardarBorradorVenta, leerBorradorVenta, type PlatoVenta } from '../../cliente/borrador-venta'
import { calcularCobroFrente } from '../../cliente/cobro-frente'
import Modal from '../../components/Modal'
import { CantidadFrente, CatalogoFrente, ClienteFrente, DescuentoFrente, PagosFrente, varios, type EstadoCliente } from './VentaFrente'
import { buscarEnCaja } from '../../cliente/productos'
import { usePuntos } from '../../cliente/catalogo'
import { nombreArchivoReporte } from '../../cliente/imprimir'
import { useAccion, useConsulta, useRefresco } from '../../cliente/consultas'
import { imprimir, nombreSeguro } from '../../cliente/imprimir'
import { usePuede, useUsuario } from '../../cliente/sesion'
import { RangoFechas } from '../../components/Fecha'
import { Aviso, ConDatos } from '../../components/Estado'
import { BotonPDF, EncabezadoImpresion } from '../../components/Impresion'
import { Icono } from '../../components/Iconos'
import Avisos from '../../components/Avisos'
import { gs, leerImporte, miles } from '../../shared/dinero'
import { diaLegible, diaPY, fechaHoraPY } from '../../shared/hora'
import { MINUTOS_ANULAR_PROPIA } from '../../shared/permisos'
import { montoPlato, textoPlato, type ConfigComedor, type Mesa, type ProductoKilo } from '../../shared/mesas'
import {
  NOMBRE_MEDIO_PAGO, tipoDePunto, type PuntoCaja,
  type Caja as TipoCaja, type CajaSinImportes, type MovimientoCaja, type PedidoVenta, type ProductoVenta, type Usuario, type Venta, type VentaItem,
} from '../../shared/tipos'
import { ConfigurarFactura, useFactura } from './Factura'
import RecientesFrente, { detalleCobro } from './RecientesFrente'
import TableroMesas, { PesarPlato, SEGUNDOS_REFRESCO_MESAS } from './Mesas'
import '../../styles/compras.css'
import '../../styles/caja.css'
import BotonIcono, { Acciones } from '../../components/BotonIcono'
import PartesPago, { faltaEnPartes, importesFinales, parteNueva, type ParteForm } from '../../components/PartesPago'

type Pestana = 'mesas' | 'vender' | 'ventas' | 'caja' | 'factura' | 'historial'

export default function Caja() {
  const puede = usePuede()
  const u = useUsuario()
  const usuarioId = u.id
  const [params, setParams] = useSearchParams()
  // El vendedor maneja las cajas que tiene permitidas (si son varias, elige); el administrador mira cualquiera.
  const todosLosPuntos = usePuntos()
  const activos = todosLosPuntos.activos.filter((p) => u.rol !== 'vendedor' || u.puntos.includes(p.id))
  const puntos: PuntoCaja[] = activos.length ? activos.map((p) => p.id) : u.rol === 'vendedor' ? u.puntos : ['frente']
  const eligePunto = puntos.length > 1
  const pedido = params.get('punto')
  const punto: PuntoCaja = pedido && puntos.includes(pedido) ? pedido : puntos[0] ?? 'frente'
  const tipo = tipoDePunto(punto)
  const caja = useConsulta<TipoCaja | CajaSinImportes | null>('/caja', { punto })
  // Vendedor del frente (Mati, 20/12): sin pestañas. Vende, ve las últimas ventas y cierra desde la misma pantalla.
  const soloVender = tipo === 'frente' && puede('ventas.registrar')
  const [cerrando, setCerrando] = useState(false)
  // La caja recién cerrada, para mostrar el resumen del cierre (I11) en vez de pasar directo a «Abrir caja».
  const [cerrada, setCerrada] = useState<TipoCaja | CajaSinImportes | null>(null)
  const pestanas: [Pestana, string][] = soloVender ? [['vender', 'Vender']] : [
    ...(tipo === 'comedor' && (puede('mesas.operar') || puede('reportes.detallados')) ? [['mesas', 'Mesas'] as [Pestana, string]] : []),
    ...(puede('ventas.registrar') ? [['vender', tipo === 'comedor' ? 'Venta rápida' : 'Vender'] as [Pestana, string]] : []),
    ['ventas', 'Ventas'],
    ['caja', 'Caja y cierre'],
    ...(puede('facturas.configurar') ? [['factura', 'Factura'] as [Pestana, string]] : []),
    ...(puede('reportes.detallados') ? [['historial', 'Cajas anteriores'] as [Pestana, string]] : []),
  ]
  const pedida = params.get('ver')
  // Si quedó una venta sin cobrar (sesión vencida o recarga), se abre directo la pestaña de vender para verla (ronda 5).
  const conBorrador = useMemo(() => leerBorradorVenta(claveBorradorVenta(usuarioId, punto)) !== null, [usuarioId, punto])
  const inicial: Pestana = conBorrador && pestanas.some(([p]) => p === 'vender') ? 'vender' : pestanas[0][0]
  const pestana: Pestana = pestanas.some(([p]) => p === pedida) ? (pedida as Pestana) : inicial
  const ir = (p: Pestana, pu: PuntoCaja = punto) => {
    setCerrada(null)
    setParams(pu !== puntos[0] ? { ver: p, punto: pu } : { ver: p }, { replace: true })
  }
  // El administrador mira las mesas y los precios del kilo aunque la caja del comedor esté cerrada
  // (M10, ronda 2); la caja del comedor necesita la caja abierta para operarlas.
  const mesasSinCaja = pestana === 'mesas' && !puede('mesas.operar')
  // El administrador ve en «Ventas» todas las ventas de todas las cajas, con filtros (Mati, 2026-12-18); no depende de una caja.
  const todasLasVentas = pestana === 'ventas' && puede('reportes.detallados')
  const necesitaCaja = (pestana === 'mesas' && !mesasSinCaja) || pestana === 'vender' || (pestana === 'ventas' && !todasLasVentas) || pestana === 'caja'
  // La caja del comedor la abre otro usuario: el aviso «está cerrada» se vuelve a pedir al entrar a Mesas, cada 15 s y al
  // volver a la pestaña del navegador (ronda 3). El tablero hace lo mismo con las mesas (TableroMesas).
  const recargarCaja = caja.recargar
  const primera = useRef(true)
  useEffect(() => {
    if (primera.current) {
      primera.current = false
      return
    }
    if (mesasSinCaja) recargarCaja()
  }, [mesasSinCaja, recargarCaja])
  useRefresco(recargarCaja, SEGUNDOS_REFRESCO_MESAS * 1000, mesasSinCaja)
  return (
    <>
      <div className="titulo">
        <span className="icono-titulo"><Icono nombre="caja" /></span><h1>{eligePunto || tipo === 'frente' ? 'Caja' : `Caja ${todosLosPuntos.nombre(punto)}`}</h1>
        {soloVender && caja.datos && (
          <div className="titulo-accion"><button type="button" className="btn-secundario btn-accion" onClick={() => setCerrando(true)}>Cerrar caja</button></div>
        )}
      </div>
      {/* Con la caja de otro día a la vista, el aviso de abajo (con el botón al cierre) reemplaza a este. */}
      {!(necesitaCaja && !eligePunto && caja.datos?.deOtroDia) && <Avisos tipos={['caja_sin_cerrar']} />}
      {eligePunto && pestana !== 'factura' && pestana !== 'historial' && !todasLasVentas && (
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
              {c.deOtroDia && (
                <CajaDeOtroDia caja={c} enElCierre={pestana === 'caja'} conMesas={pestana === 'mesas'} cuenta={conImportes(c)}
                  boton={soloVender ? 'Cerrar caja' : 'Ir a Caja y cierre'} alIrAlCierre={() => (soloVender ? setCerrando(true) : ir('caja'))} />
              )}
              {pestana === 'mesas' && <TableroMesas soloCobrar={!!c.deOtroDia} punto={punto} />}
              {pestana === 'vender' && !c.deOtroDia && <Vender key={punto} punto={punto} alCajaDeOtroDia={recargarCaja} />}
              {pestana === 'ventas' && <VentasDeLaCaja cajaId={c.id} punto={punto} />}
              {pestana === 'caja' && (conImportes(c) ? <EstadoCaja caja={c} alCerrar={setCerrada} /> : (
                <div className="tarjeta">
                  <p>Abierta por {c.abiertaPorNombre} el {fechaHoraPY(c.abiertaEn)}.</p>
                  <button type="button" className="btn-primario" onClick={() => setCerrando(true)}>Cerrar caja</button>
                </div>
              ))}
              {cerrando && !conImportes(c) && <CerrarSinContar caja={c} alVolver={() => setCerrando(false)} alCerrar={(x) => { setCerrando(false); setCerrada(x) }} />}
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
      {todasLasVentas && <TodasLasVentas />}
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
  const cerrar = useAccion(() => post<CajaSinImportes>(deCaja('/caja/cerrar', caja.punto), {}))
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
  const comedor = tipoDePunto(punto) === 'comedor'
  const [fondo, setFondo] = useState(0)
  const abrir = useAccion(() => post<TipoCaja | CajaSinImportes>(deCaja('/caja/abrir', punto), { fondoInicial: fondo }))
  return (
    <div className="tarjeta abrir-caja">
      <p>
        La caja {puntos.nombre(punto)} está cerrada. Para empezar a vender, abrila con el efectivo que hay para dar cambio.
        {comedor && ' Lo que se vende acá sale del depósito Venta comedor, al precio comedor.'}
      </p>
      <CampoImporte etiqueta="Fondo inicial en efectivo (Gs.)" valor={fondo} onChange={setFondo} autoFocus />
      <Aviso>{abrir.error}</Aviso>
      <button type="button" className="btn-primario" disabled={abrir.enviando} onClick={() => void abrir.ejecutar()}>Abrir caja</button>
    </div>
  )
}

// ---------- Vender (M11) ----------

let siguientePlato = 1

function Vender({ punto, alCajaDeOtroDia }: { punto: PuntoCaja; alCajaDeOtroDia: () => void }) {
  const puede = usePuede()
  const { id: usuarioId } = useUsuario()
  const claveBorrador = claveBorradorVenta(usuarioId, punto)
  const [borrador] = useState(() => {
    const b = leerBorradorVenta(claveBorrador)
    if (b) siguientePlato = Math.max(siguientePlato, ...b.platos.map((x) => x.clave + 1))
    return b
  })
  const [recuperada, setRecuperada] = useState(borrador !== null)
  const productos = useConsulta<ProductoVenta[]>('/ventas/productos', { punto })
  const config = useConsulta<ConfigComedor>(tipoDePunto(punto) === 'comedor' ? '/comedor/config' : null)
  const [buscar, setBuscar] = useState('')
  const [carrito, setCarrito] = useState<Map<string, number>>(() => new Map(borrador?.carrito ?? []))
  const [platos, setPlatos] = useState<PlatoVenta[]>(borrador?.platos ?? [])
  const frente = tipoDePunto(punto) === 'frente'
  const [revision, setRevision] = useState(0)
  const [facturando, setFacturando] = useState(false)
  const [estadoCliente, setEstadoCliente] = useState<EstadoCliente>('listo')
  const [porcentaje, setPorcentaje] = useState(borrador?.porcentaje ?? 0)
  const [personalizado, setPersonalizado] = useState(borrador?.personalizado ?? ![0, 10, 20].includes(porcentaje))
  const [descuentoFijo, setDescuentoFijo] = useState(borrador?.descuento ?? 0)
  const [motivoDescuento, setMotivoDescuento] = useState(borrador?.motivoDescuento ?? '')
  const [partes, setPartes] = useState<ParteForm[]>(() => [parteNueva()])
  const [recibido, setRecibido] = useState(0)
  const [cliente, setCliente] = useState(frente && !borrador?.conCliente ? varios : borrador?.cliente ?? { nombre: '', ruc: '', direccion: '' })
  const [conCliente, setConCliente] = useState(borrador?.conCliente ?? false)
  const [hecha, setHecha] = useState<Venta | null>(null)
  const vender = useAccion((p: PedidoVenta) => post<Venta>(deCaja('/ventas', punto), p).catch((e: unknown) => {
    // La caja quedó de ayer mientras la pantalla estaba abierta: se recarga y aparece el aviso con el botón al cierre.
    if (e instanceof ErrorDeApi && e.codigo === 'caja_de_otro_dia') alCajaDeOtroDia()
    throw e
  }))
  // Cada cambio de la venta en curso queda en el borrador; vacía (cobrada o descartada), se borra.
  useEffect(() => {
    const hay = carrito.size > 0 || platos.length > 0
    guardarBorradorVenta(claveBorrador, hay ? {
      carrito: [...carrito.entries()], platos, descuento: frente ? 0 : descuentoFijo,
      porcentaje: frente ? porcentaje : undefined, personalizado: frente && personalizado, motivoDescuento, cliente, conCliente,
    } : null)
  }, [claveBorrador, carrito, platos, frente, descuentoFijo, porcentaje, personalizado, motivoDescuento, cliente, conCliente])
  const factura = useFactura()
  const detalle = useRef<HTMLDivElement>(null)

  const todos = productos.datos ?? []
  const lista = todos.filter((p) => !p.porKilo)
  const conKilo = tipoDePunto(punto) === 'comedor' && todos.some((p) => p.porKilo)
  const porId = useMemo(() => new Map(lista.map((p) => [p.id, p])), [lista])
  const filtrados = buscarEnCaja(lista, buscar)
  const lineas = [...carrito.entries()].map(([id, n]) => ({ p: porId.get(id)!, n })).filter((l) => l.p)
  const subtotal = lineas.reduce((s, l) => s + l.n * l.p.precio, 0) + platos.reduce((s, x) => s + x.monto, 0)
  const cantidad = lineas.reduce((s, l) => s + l.n, 0) + platos.length
  const descuento = frente ? descuentoFrente(subtotal, porcentaje) : descuentoFijo
  const descuentoDeMas = descuento > subtotal
  const total = Math.max(0, subtotal - descuento)
  // Frente: los importes son los que entrega el cliente. Comedor: el primero completa el saldo.
  const cobroFrente = frente ? calcularCobroFrente(partes, total) : null
  const finales = cobroFrente?.pagos ?? importesFinales(partes, total, 'venta')
  const efectivo = finales.filter((x) => x.medio === 'efectivo').reduce((s, x) => s + x.importe, 0)
  // El descuento (o una venta de Gs. 0) pide motivo; un descuento mayor que el total no se puede (I12).
  const pideMotivo = cantidad > 0 && (descuento > 0 || total === 0)
  const permiteMotivo = pideMotivo || (frente && personalizado)
  const ocupado = vender.enviando || estadoCliente === 'guardando'
  const problema = !cantidad ? null
    : frente && conCliente && !cliente.nombre.trim() ? 'Cliente sin nombre.'
    : descuentoDeMas ? 'El descuento no puede ser mayor que el total.'
      : !frente && pideMotivo && !motivoDescuento.trim() ? (total === 0 ? 'Una venta de Gs. 0 necesita un motivo.' : 'Escribí el motivo del descuento.')
        : !frente && total > 0 ? faltaEnPartes(partes, total, 'venta') : null
  const vuelto = total > 0 && efectivo > 0 && recibido >= efectivo && recibido > 0 ? recibido - efectivo : null

  const puedeConfirmar = cantidad > 0 && !ocupado && estadoCliente === 'listo' && !problema && (cobroFrente?.valido ?? true) && (!pideMotivo || !!motivoDescuento.trim())
  const abrirCobro = () => { vender.limpiarError(); setEstadoCliente('listo'); setFacturando(true) }
  const sumar = (id: string, d: number) => {
    if (frente && d < 0 && cantidad === 1) { limpiar(); return }
    setHecha(null)
    setCarrito((c) => {
      const m = new Map(c)
      const n = (m.get(id) ?? 0) + d
      if (n <= 0) m.delete(id)
      else m.set(id, frente ? Math.min(n, 100_000) : n)
      return m
    })
  }
  const agregarPlato = async (p: ProductoKilo, gramos: number) => {
    if (p.precioKilo === null) return false
    setHecha(null)
    setPlatos((x) => [...x, { clave: siguientePlato++, productoId: p.id, nombre: p.nombre, gramos, monto: montoPlato(gramos, p.precioKilo!) }])
    return true
  }
  const limpiar = () => {
    setRecuperada(false)
    setRevision((r) => r + 1)
    setCarrito(new Map())
    setPlatos([])
    setFacturando(false)
    setPorcentaje(0)
    setPersonalizado(false)
    setDescuentoFijo(0)
    setMotivoDescuento('')
    setRecibido(0)
    setCliente(frente ? varios : { nombre: '', ruc: '', direccion: '' })
    setConCliente(false)
    setPartes([parteNueva()])
  }
  const cobrar = async () => {
    if (!puedeConfirmar) return
    const v = await vender.ejecutar({
      items: [
        ...lineas.map((l) => ({ productoId: l.p.id, cantidad: l.n })),
        ...platos.map((x) => ({ productoId: x.productoId, pesoGramos: x.gramos })),
      ],
      descuento,
      motivoDescuento: permiteMotivo ? motivoDescuento.trim() || undefined : undefined,
      medio: finales.length === 1 ? finales[0].medio : undefined,
      pagos: total > 0 ? finales : undefined,
      recibido: cobroFrente ? cobroFrente.recibido : total > 0 && efectivo > 0 && recibido ? recibido : null,
      clienteNombre: cliente.nombre,
      clienteRuc: cliente.ruc,
      clienteDireccion: cliente.direccion,
    })
    if (v) {
      setHecha(v)
      // Comedor: si cargó los datos del cliente es porque quiere la factura y va directo a imprimirla. Frente (Mati,
      // 20/12): la impresión no es obligatoria; la venta aparece en «Facturas recientes» y se imprime desde ahí.
      const conFactura = conCliente && !frente
      limpiar()
      if (conFactura) void factura.imprimir(`/ventas/${v.id}/factura`)
    }
  }

  const camposCliente = (
    <div className="filtros">
      <label className="campo"><span>Nombre o razón social</span><input value={cliente.nombre} maxLength={120} onChange={(e) => setCliente({ ...cliente, nombre: e.target.value })} /></label>
      <label className="campo"><span>RUC o CI</span><input value={cliente.ruc} maxLength={30} onChange={(e) => setCliente({ ...cliente, ruc: e.target.value })} /></label>
      <label className="campo"><span>Dirección <span className="opcional">(opcional)</span></span><input value={cliente.direccion} maxLength={120} onChange={(e) => setCliente({ ...cliente, direccion: e.target.value })} /></label>
    </div>
  )
  const motivo = frente ? (
    <label className="campo">
      <span>Motivo</span>
      <input disabled={!permiteMotivo} required={pideMotivo} value={permiteMotivo ? motivoDescuento : ''} maxLength={200}
        onChange={(e) => setMotivoDescuento(e.target.value)} />
    </label>
  ) : pideMotivo && (
    <label className="campo">
      <span>{total === 0 ? 'Motivo (venta sin cobro)' : 'Motivo del descuento'}</span>
      <input value={motivoDescuento} maxLength={200} placeholder={total === 0 ? 'Cortesía de la casa' : 'Cliente de siempre'} onChange={(e) => setMotivoDescuento(e.target.value)} />
    </label>
  )
  const pago = (
    <>
      <PartesPago partes={partes} onChange={setPartes} objetivo={total} modo="venta" />
      {efectivo > 0 && (
        <div className="filtros pago-datos">
          <CampoImporte etiqueta={efectivo === total ? 'Entregó (para el vuelto)' : `Entregó en efectivo (de ${gs(efectivo)})`} valor={recibido} onChange={setRecibido} />
        </div>
      )}
    </>
  )
  const confirmar = (
    <>
      {!frente && vuelto !== null && <p className="vuelto">Vuelto: <strong>{gs(vuelto)}</strong></p>}
      {problema && <p className="chico diferencia-negativa">{problema}</p>}
      <Aviso>{vender.error}</Aviso>
      <div className="fila-acciones">
        <button type="button" className="btn-primario" disabled={!puedeConfirmar} onClick={() => void cobrar()}>
          {frente ? 'Confirmar' : vender.enviando ? 'Cobrando…' : `Cobrar ${gs(total)}${conCliente ? ' e imprimir factura' : ''}`}
        </button>
        {frente ? <button type="button" className="btn-secundario" disabled={vender.enviando} onClick={() => setFacturando(false)}>Volver a la venta</button>
          : cantidad > 0 && <button type="button" className="btn-secundario" onClick={limpiar}>Vaciar la venta</button>}
      </div>
    </>
  )

  if (productos.datos && !todos.length) {
    return <Aviso>Todavía no hay productos con precio de venta. El administrador los carga en Productos.</Aviso>
  }

  return (
    <>
      {!frente && recuperada && cantidad > 0 && (
        <div className="tarjeta recuperada">
          <Aviso tipo="ok">
            Recuperamos la venta que quedó sin cobrar ({cantidad} {cantidad === 1 ? 'producto' : 'productos'} · {gs(total)}). Todavía no se cobró: revisala y cobrala, o descartala.
          </Aviso>
          <button type="button" className="btn-secundario" onClick={limpiar}>Descartar esa venta</button>
        </div>
      )}
      {hecha && !frente && (
        <div className="tarjeta">
          <Aviso tipo="ok">
            Venta N° {hecha.numero} por {gs(hecha.total)} ({detalleCobro(hecha).toLowerCase()}).
            {hecha.vuelto !== null && hecha.vuelto > 0 && <> Vuelto: <strong>{gs(hecha.vuelto)}</strong>.</>}
          </Aviso>
          <div className="fila-acciones">
            <button type="button" className="btn-primario" disabled={factura.enviando} onClick={() => void factura.imprimir(`/ventas/${hecha.id}/factura`)}>
              {factura.ultima?.id === hecha.id ? 'Imprimir de nuevo' : 'Imprimir factura'}
            </button>
            <button type="button" className="btn-secundario" onClick={() => setHecha(null)}>Seguir sin factura</button>
          </div>
          {!puede('ventas.anular') && (
            <p className="suave chico">
              {puede('ventas.anular_propia')
                ? `¿Te equivocaste en esta venta? Podés anularla en la pestaña «Ventas» durante ${MINUTOS_ANULAR_PROPIA} minutos.`
                : '¿Te equivocaste en esta venta? Pedile al administrador que la anule.'}
            </p>
          )}
          <Aviso>{factura.error}</Aviso>
        </div>
      )}
      <div className={`pos${frente ? ' pos-frente' : ''}${cantidad ? ' con-barra' : ''}`}>
      <div className="pos-productos">
      {conKilo && config.datos && (
        <div className="tarjeta buffet-kilo">
          <h2>Pesar un plato</h2>
          <PesarPlato config={config.datos} alAgregar={agregarPlato} />
          <p className="suave chico">Para cobrar a una mesa (cada uno lo suyo o todo junto), usá la pestaña «Mesas».</p>
        </div>
      )}
      {frente ? (
        <ConDatos consulta={productos}>{() => (
          <CatalogoFrente key={revision} productos={lista} carrito={carrito} agregar={(id) => sumar(id, 1)} />
        )}</ConDatos>
      ) : (
        <>
          <input className="buscar" type="search" placeholder="Buscar por nombre o escanear código…" aria-label="Buscar por nombre o código"
            value={buscar} onChange={(e) => setBuscar(e.target.value)} onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                e.currentTarget.select()
              }
            }} />
          <ConDatos consulta={productos}>
            {() => (
              <div className="grilla-venta">
                {buscar.trim() && !filtrados.length && <p role="status">No se pudo identificar el producto. Verificá el código o buscá por nombre.</p>}
                {filtrados.map((p) => {
                  // Lo que queda en el depósito de esta caja (Venta frente o Venta comedor) con lo que ya está en el carrito. Sin stock igual se vende (el cliente ya lo
                  // tiene en la mano): solo se avisa, para que alguien lo cargue.
                  const quedan = p.stock - (carrito.get(p.id) ?? 0)
                  return (
                    <button key={p.id} type="button" className={`producto-venta${quedan <= 0 && !p.sinStock ? ' sin-stock' : ''}`} onClick={() => sumar(p.id, 1)}>
                      <strong>{p.nombre}</strong>
                      <span>{gs(p.precio)}</span>
                      {/* Los «sin stock» solo registran lo vendido: no hay cantidad que mostrar. */}
                      {!p.sinStock && <span className={quedan <= 0 ? 'chico stk-negativo' : 'suave chico'}>{quedan <= 0 ? 'Sin stock cargado' : `Quedan ${miles(quedan)}`}</span>}
                      {carrito.get(p.id) ? <span className="etq-compra pagada">× {carrito.get(p.id)}</span> : null}
                    </button>
                  )
                })}
              </div>
            )}
          </ConDatos>
        </>
      )}
      </div>

      <div className="tarjeta pos-carrito" ref={detalle} id="detalle-venta">
        {frente ? (
          <header className="frente-par">
            <h2>Detalle de venta</h2>
            {cantidad > 0 && <BotonIcono icono="basurero" texto="Vaciar la venta" palabra="Vaciar" onClick={limpiar} />}
          </header>
        ) : <h2>Venta</h2>}
        {frente && <div className="linea-carrito frente-columnas suave chico"><span>Artículo</span><span>Cantidad</span><span>Importe (Gs.)</span></div>}
        {cantidad ? (
          <div className="carrito">
            {lineas.map(({ p, n }) => (
              <div key={p.id} className="linea-carrito">
                <span>{p.nombre}<br /><span className="suave chico">{gs(p.precio)} c/u</span></span>
                <span className="cantidad-carrito">
                  <button type="button" aria-label={`Uno menos de ${p.nombre}`} onClick={() => sumar(p.id, -1)}>−</button>
                  {frente ? <CantidadFrente nombre={p.nombre} cantidad={n} cambiar={(valor) => sumar(p.id, valor - n)} /> : <span>{n}</span>}
                  <button type="button" aria-label={`Uno más de ${p.nombre}`} onClick={() => sumar(p.id, 1)}>+</button>
                </span>
                <strong>{miles(n * p.precio)}</strong>
              </div>
            ))}
            {platos.map((x) => (
              <div key={x.clave} className="linea-carrito">
                <span>{textoPlato(x.gramos, x.nombre)}<br /><span className="suave chico">plato pesado</span></span>
                <button type="button" className="btn-discreto rojo chico" onClick={() => setPlatos((l) => l.filter((y) => y.clave !== x.clave))}>Quitar</button>
                <strong>{miles(x.monto)}</strong>
              </div>
            ))}
          </div>
        ) : <p className="suave">{frente ? 'Elegí una categoría y tocá un producto para agregarlo.' : 'Tocá los productos para agregarlos.'}</p>}
        {frente ? (
          <div className="frente-pie">
            {descuento > 0 && <div className="frente-par suave"><span>Descuento ({porcentaje} %)</span><span>−{gs(descuento)}</span></div>}
            <div className="total-compra" aria-live="polite"><span>Total</span><strong>{gs(total)}</strong></div>
            <button type="button" className="btn-primario" disabled={!cantidad} onClick={abrirCobro}>Cobrar</button>
          </div>
        ) : (
          <>
            <div className="filtros">
              <CampoImporte etiqueta="Descuento (Gs.)" valor={descuento} onChange={setDescuentoFijo} />
              {motivo}
            </div>
            {pago}
            <label className="check">
              <input type="checkbox" checked={conCliente} onChange={(e) => setConCliente(e.target.checked)} />
              <span>Datos del cliente para la factura</span>
            </label>
            {conCliente && camposCliente}
            <div className="total-compra"><span>Total{descuento > 0 && <span className="suave chico"> (sin descuento {gs(subtotal)})</span>}</span><strong>{gs(total)}</strong></div>
            {confirmar}
          </>
        )}
      </div>
      {frente && (
        <RecientesFrente punto={punto} imprimir={(ruta) => void factura.imprimir(ruta)} ocupado={factura.enviando} error={factura.error}
          recuperada={recuperada && cantidad > 0 ? {
            cantidad, total, descartar: limpiar, revisarDescuento: !!borrador?.descuento && borrador.porcentaje === undefined,
          } : null} />
      )}
      </div>
      {cobroFrente && facturando && (
        <Modal ancho="grande" titulo="Facturación" alCerrar={() => { if (!ocupado) setFacturando(false) }} mostrarCerrar={!ocupado}>
          <fieldset className="frente-cobro" disabled={ocupado}>
            <div className="frente-datos">
              <ClienteFrente punto={punto} cliente={cliente} estado={estadoCliente} setEstado={setEstadoCliente}
                elegir={(c, con) => { setCliente(c); setConCliente(con) }} />
              <strong>Descuento</strong>
              <DescuentoFrente porcentaje={porcentaje} personalizado={personalizado}
                cambiar={(valor, libre) => { setPorcentaje(valor); setPersonalizado(libre) }} />
              {motivo}
            </div>
            <div className="frente-pago">
              <div className="frente-par suave"><span>Subtotal</span><span>{gs(subtotal)}</span></div>
              <div className="frente-par suave"><span>Descuento</span><span>{descuento > 0 && '−'}{gs(descuento)}</span></div>
              <div className="total-compra" aria-live="polite"><span>Total a cobrar</span><strong>{gs(total)}</strong></div>
              {total > 0 && <PagosFrente partes={partes} cambiar={setPartes} />}
              <div className="frente-resumen" aria-live="polite">
                <div className="frente-par frente-abonado"><span>Total abonado</span><strong>{gs(cobroFrente.abonado)}</strong></div>
                <div className="frente-par vuelto"><span>Vuelto</span><strong>{gs(cobroFrente.vuelto)}</strong></div>
                {cobroFrente.exceso && <Aviso>El pago sin efectivo supera el total.</Aviso>}
              </div>
            </div>
            {confirmar}
          </fieldset>
        </Modal>
      )}
      {/* Celular: en el frente se abre el mismo cobro que desde el detalle. */}
      {cantidad > 0 && (
        <div className="barra-cobrar no-imprimir">
          <button type="button" className="btn-primario" onClick={frente ? abrirCobro : () => detalle.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
            {cantidad} {cantidad === 1 ? 'producto' : 'productos'} · {gs(total)} — Cobrar
          </button>
        </div>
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
  const anular = useAccion((id: string) => post<Venta>(`/ventas/${id}/anular`, { motivo }))
  // Las cajas anulan su última venta durante 15 minutos: el reloj de la pantalla avanza cada 15 s para que el botón y
  // el «quedan N min» se actualicen solos (el servidor vuelve a controlar al anular).
  const anulaTodas = puede('ventas.anular')
  const [ahora, setAhora] = useState(() => Date.now())
  useEffect(() => {
    if (anulaTodas) return
    const t = setInterval(() => setAhora(Date.now()), 15_000)
    return () => clearInterval(t)
  }, [anulaTodas])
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
function TodasLasVentas() {
  const hoy = diaPY()
  const [desde, setDesde] = useState(hoy)
  const [hasta, setHasta] = useState(hoy)
  const [usuario, setUsuario] = useState('')
  const [cajaDe, setCajaDe] = useState('')
  const usuarios = useConsulta<Usuario[]>('/usuarios')
  const puntos = usePuntos()
  const ventas = useConsulta<Venta[]>('/ventas', { desde, hasta, usuario: usuario || undefined, cajaDe: cajaDe || undefined })
  const factura = useFactura()
  const [anulando, setAnulando] = useState<string | null>(null)
  const [motivo, setMotivo] = useState('')
  const anular = useAccion((id: string) => post<Venta>(`/ventas/${id}/anular`, { motivo }))
  const vendedores = (usuarios.datos ?? []).filter((x) => x.rol === 'vendedor')
  const lista = ventas.datos ?? []
  const validas = lista.filter((v) => !v.anulada)
  const total = validas.reduce((n, v) => n + v.total, 0)
  const anuladas = lista.length - validas.length
  const nombreUsuario = vendedores.find((x) => x.id === usuario)?.nombre
  const periodo = desde === hasta ? diaLegible(desde) : `${diaLegible(desde)} al ${diaLegible(hasta)}`
  const detalle = [periodo, cajaDe && `Caja ${puntos.nombre(cajaDe)}`, nombreUsuario].filter(Boolean).join(' · ')
  const archivo = nombreArchivoReporte(desde, hasta, ['Ventas', cajaDe && puntos.nombre(cajaDe), nombreUsuario].filter(Boolean).join(' '))
  const rangoMal = desde > hasta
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
          <select value={cajaDe} onChange={(e) => setCajaDe(e.target.value)}>
            <option value="">Todas</option>
            {puntos.lista.map((x) => <option key={x.id} value={x.id}>{x.nombre}</option>)}
          </select>
        </label>
        <BotonPDF archivo={archivo} />
      </div>
      {rangoMal && <Aviso>La fecha desde no puede ser posterior a la fecha hasta.</Aviso>}
      <Aviso>{factura.error ?? anular.error}</Aviso>
      <ConDatos consulta={ventas}>
        {() => (
          <>
            <div className="cifras">
              <div className="cifra"><span className="suave chico">Ventas</span><strong>{validas.length}</strong></div>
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
                        <td data-etiqueta="Caja">{v.puntoNombre}</td>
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
                              <BotonIcono icono="anular" texto={`Anular la venta N° ${v.numero}`} palabra="Anular" tono="peligro" presionado={anulando === v.id}
                                onClick={() => { setAnulando(anulando === v.id ? null : v.id); setMotivo('') }} />
                            </Acciones>
                          )}
                        </td>
                      </tr>
                      {anulando === v.id && (
                        <tr className="fila-detalle no-imprimir">
                          <td colSpan={8}>
                            <div className="filtros anular">
                              <span>¿Anular la venta N° {v.numero} por {gs(v.total)}? Lo vendido vuelve al stock.</span>
                              <label className="campo"><span>Motivo</span><input value={motivo} maxLength={300} autoFocus onChange={(e) => setMotivo(e.target.value)} /></label>
                              <button type="button" className="btn-primario" disabled={anular.enviando || !motivo.trim()}
                                onClick={() => void anular.ejecutar(v.id).then((r) => { if (r) { setAnulando(null); ventas.recargar() } })}>Sí, anular</button>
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
      </ConDatos>
      {factura.vista}
    </>
  )
}

// ---------- Caja: movimientos, arqueo y cierre (M13) ----------

export function TablaTotales({ caja }: { caja: TipoCaja }) {
  return (
    <div className="marco-desliza">
      <table className="tabla tabla-caja">
        <thead><tr><th>Medio</th><th>Ventas</th><th>Ingresos</th><th>Retiros</th><th>Esperado</th></tr></thead>
        <tbody>
          {caja.totales.map((t) => (
            <tr key={t.medio}>
              <td>{NOMBRE_MEDIO_PAGO[t.medio]}{t.medio === 'efectivo' && <span className="suave chico"> (con fondo {miles(caja.fondoInicial)})</span>}</td>
              <td>{miles(t.ventas)}</td><td>{miles(t.ingresos)}</td><td>{miles(t.retiros)}</td><td><strong>{miles(t.esperado)}</strong></td>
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
  const anularMov = useAccion((id: string) => post<TipoCaja>(`/caja/movimientos/${id}/anular`, { motivo: motivoMov }))
  const arqueo = useAccion((cierre: boolean) => post<TipoCaja>(deCaja(cierre ? '/caja/cerrar' : '/caja/arqueos', caja.punto), { contado, nota }))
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
          <div className="cifra"><span className="suave chico">Contado</span><strong>{gs(caja.contadoEfectivo ?? 0)}</strong></div>
          <div className="cifra"><span className="suave chico">Diferencia</span><strong className={claseDiferencia(caja.diferencia ?? 0)}>{textoDiferencia(caja.diferencia ?? 0)}</strong></div>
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
