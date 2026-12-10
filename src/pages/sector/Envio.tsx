// D03, D04, E05: un envío a una sucursal con varios productos (y en Chipería, el lote de cada uno; si el lote no
// alcanza, sigue con el siguiente, el más viejo primero: M1).
// Sale de un almacén (por defecto, el primero con algo). Las sucursales no tienen stock en el sistema: solo queda
// registrado lo que se les envió. Se confirma una sola vez y se registra todo junto: si una línea no alcanza, no se
// registra nada.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { post } from '../../cliente/api'
import { useDepositos } from '../../cliente/catalogo'
import { useAccion, useConsulta } from '../../cliente/consultas'
import { Aviso, ConDatos } from '../../components/Estado'
import { useSector, useSectorActivo } from '../../components/Layout'
import Numero from '../../components/Numero'
import { IconoEnvio } from '../../components/Iconos'
import Volver from '../../components/Volver'
import { fechaHoraPY } from '../../shared/hora'
import { cifra } from '../../shared/dinero'
import { DEPOSITO, type Deposito, type ParteLote, type PedidoEnvio, type RespuestaEnvio, type StockFila, type Sucursal } from '../../shared/tipos'
import { planLotes, textoPartes } from './Salida'
import { useStock } from './Stock'
import '../../styles/stock.css'
import BotonIcono from '../../components/BotonIcono'
import { useFactura } from '../caja/Factura'

interface Linea { clave: number; productoId: string; lote: string; cantidad: number }


let siguiente = 0
const lineaVacia = (): Linea => ({ clave: ++siguiente, productoId: '', lote: '', cantidad: 0 })

export default function Envio() {
  // Al cambiar de sector (administrador) el formulario empieza de cero.
  const sector = useSector()
  return <Formulario key={sector} />
}

function Formulario() {
  const { id: sector, conLotes } = useSectorActivo()
  const stock = useStock(sector)
  const depositos = useDepositos()
  const sucursales = useConsulta<Sucursal[]>('/sucursales')
  const [sucursalId, setSucursalId] = useState('')
  const [lineas, setLineas] = useState<Linea[]>(() => [lineaVacia()])
  const [aviso, setAviso] = useState<string | null>(null)
  const [confirmando, setConfirmando] = useState(false)
  const [listo, setListo] = useState<RespuestaEnvio | null>(null)
  // Cada envío a sucursal lleva su factura (Mati, 2026-11-24), del talonario elegido para los envíos.
  const factura = useFactura()
  const registrar = useAccion((p: PedidoEnvio) => post<RespuestaEnvio>('/envios', p))
  const [elegido, setElegido] = useState('')

  const filas = stock.datos ?? []
  const conAlgo = (d: Deposito) => filas.some((f) => (f.porDeposito[d.id] ?? 0) > 0)
  // Los envíos salen de un almacén; Materia prima no se manda a las sucursales.
  const origenes = depositos.almacenes.filter((d) => d.id !== DEPOSITO.materiaPrima)
  const origen = origenes.find((d) => d.id === elegido) ?? origenes.find(conAlgo) ?? origenes[0]
  /** Lo que hay en el almacén elegido, de donde sale el envío. */
  const paraEnviar = (f: { porDeposito: Record<string, number> }) => (origen ? f.porDeposito[origen.id] ?? 0 : 0)
  const filaDe = (id: string): StockFila | undefined => filas.find((f) => f.productoId === id)
  const activas = (sucursales.datos ?? []).filter((s) => s.activo)
  const sucursal = activas.find((s) => s.id === sucursalId)

  /** Lo que hay del producto (o del lote, en Chipería). */
  const hay = (l: Linea) => {
    const f = filaDe(l.productoId)
    if (!f) return 0
    if (!conLotes) return paraEnviar(f)
    const x = f.lotes.find((y) => y.lote === l.lote)
    return x ? paraEnviar(x) : 0
  }
  const listaParaHay = (l: Linea) => !!l.productoId && (!conLotes || !!l.lote)
  /**
   * M1: en Chipería, las líneas que piden más de lo que tiene su lote siguen con los siguientes (el más viejo primero),
   * con lo que dejan las otras líneas. Igual que el servidor: primero se apartan las líneas que entran en su lote.
   * Por línea: de qué lotes sale (vacío si no alcanza); null si entra en su lote.
   */
  const planes = new Map<number, ParteLote[] | null>()
  if (conLotes) {
    const tomado = new Map<string, number>()
    const sumar = (clave: string, n: number) => tomado.set(clave, (tomado.get(clave) ?? 0) + n)
    const siguen = lineas.filter((l) => listaParaHay(l) && l.cantidad > hay(l))
    for (const l of lineas) if (listaParaHay(l) && l.cantidad > 0 && l.cantidad <= hay(l)) sumar(`${l.productoId}|${l.lote}`, l.cantidad)
    for (const l of siguen) {
      const lotes = (filaDe(l.productoId)?.lotes ?? []).map((x) => ({ lote: x.lote, hay: paraEnviar(x) - (tomado.get(`${l.productoId}|${x.lote}`) ?? 0) }))
      const plan = planLotes(lotes, l.lote, l.cantidad)
      for (const p of plan) sumar(`${l.productoId}|${p.lote}`, p.cantidad)
      planes.set(l.clave, plan)
    }
  }
  /** La línea pide más de lo que se puede mandar (en Chipería, ni siguiendo con los otros lotes). */
  const noAlcanza = (l: Linea) => listaParaHay(l) && l.cantidad > hay(l) && !(planes.get(l.clave)?.length)
  const conCantidad = lineas.filter((l) => l.productoId && l.cantidad > 0)
  const unidades = conCantidad.reduce((s, l) => s + l.cantidad, 0)

  const limpiarMensajes = () => {
    setAviso(null)
    setListo(null)
    setConfirmando(false)
    registrar.limpiarError()
  }

  const cambiar = (clave: number, cambio: Partial<Linea>) => {
    limpiarMensajes()
    setLineas((ls) => ls.map((l) => (l.clave === clave ? { ...l, ...cambio } : l)))
  }

  /** Lotes del producto que todavía no están en otra línea. */
  const lotesLibres = (l: Linea) =>
    (filaDe(l.productoId)?.lotes ?? []).filter((x) => paraEnviar(x) > 0).filter((x) => x.lote === l.lote || !lineas.some((o) => o.clave !== l.clave && o.productoId === l.productoId && o.lote === x.lote))

  const elegirProducto = (l: Linea, productoId: string) => {
    const libres = lotesLibres({ ...l, productoId, lote: '' })
    cambiar(l.clave, { productoId, lote: conLotes ? (libres[0]?.lote ?? '') : '' })
  }

  /** Productos para elegir en una línea: con stock y que no estén ya en otra (en Chipería, con algún lote libre). */
  const opciones = (l: Linea) =>
    filas.filter((f) => {
      if (f.productoId === l.productoId) return true
      if (paraEnviar(f) <= 0) return false
      if (!conLotes) return !lineas.some((o) => o.clave !== l.clave && o.productoId === f.productoId)
      return f.lotes.some((x) => paraEnviar(x) > 0 && !lineas.some((o) => o.clave !== l.clave && o.productoId === f.productoId && o.lote === x.lote))
    })

  const revisar = () => {
    limpiarMensajes()
    if (!sucursal) return setAviso('Elegí la sucursal.')
    if (conCantidad.length === 0) return setAviso('Cargá al menos un producto con su cantidad.')
    for (const l of conCantidad) {
      const nombre = filaDe(l.productoId)?.productoNombre ?? 'un producto'
      if (conLotes && !l.lote) return setAviso(`Elegí el lote de ${nombre}.`)
      if (noAlcanza(l)) return setAviso(`No alcanza ${nombre}: hay ${cifra(hay(l))}${conLotes ? ' en ese lote y no queda más en los otros' : ''}.`)
    }
    setConfirmando(true)
  }

  const enviar = async () => {
    const r = await registrar.ejecutar({
      sector,
      sucursalId,
      desde: origen?.id,
      items: conCantidad.map((l) => ({
        productoId: l.productoId, lote: conLotes ? l.lote : null, cantidad: l.cantidad, ...(planes.get(l.clave)?.length ? { seguir: true } : {}),
      })),
    })
    setConfirmando(false)
    if (r) {
      setListo(r)
      setLineas([lineaVacia()])
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const error = aviso ?? registrar.error
  const hayParaEnviar = filas.some((f) => paraEnviar(f) > 0)
  // Otros almacenes donde sí hay algo, para avisar que se puede elegir otro.
  const enOtros = origenes.filter((d) => d.id !== origen?.id && conAlgo(d))
  const elegirOrigen = (id: string) => {
    limpiarMensajes()
    setElegido(id)
    setLineas([lineaVacia()])
  }
  const selectorOrigen = origenes.length > 1 && (
    <label className="campo">
      <span>Sale de</span>
      <select value={origen?.id ?? ''} onChange={(e) => elegirOrigen(e.target.value)}>
        {origenes.map((d) => <option key={d.id} value={d.id}>{d.nombre}</option>)}
      </select>
    </label>
  )

  return (
    <>
      <Volver titulo="Envío a sucursal" icono={<IconoEnvio />} />
      {listo && (
        <div className="ok stk-listo" role="status">
          <strong>Envío a {listo.movimientos[0]?.sucursalNombre} registrado.</strong>
          <span>{fechaHoraPY(listo.movimientos[0]?.fecha ?? new Date().toISOString())} · {listo.movimientos[0]?.usuarioNombre}</span>
          <ul>
            {listo.movimientos.map((m) => (
              <li key={m.id}>{cifra(-m.cantidad)} × {m.productoNombre}{m.lote ? ` · lote ${m.lote}` : ''}</li>
            ))}
          </ul>
          <div className="fila-acciones">
            <button type="button" className="btn-primario" disabled={factura.enviando} onClick={() => void factura.imprimir(`/envios/${listo.envioId}/factura`)}>
              {factura.ultima?.id === listo.envioId ? 'Imprimir la factura de nuevo' : 'Imprimir factura del envío'}
            </button>
          </div>
          <Aviso>{factura.error}</Aviso>
        </div>
      )}
      {factura.vista}
      <ConDatos consulta={stock}>
        {() => !hayParaEnviar ? (
          <div className="tarjeta">
            {selectorOrigen}
            <p className="suave">
              No hay nada para enviar en «{origen?.nombre ?? 'los almacenes'}».
              {enOtros.length > 0 && <> Hay en {enOtros.map((d) => `«${d.nombre}»`).join(' y ')}: elegilo arriba.</>}
              {' '}Mirá lo que hay en <Link className="btn-discreto chico" to="/depositos">Depósitos</Link>.
            </p>
          </div>
        ) : (
          <>
            <div className="tarjeta">
              {selectorOrigen}
              <label className="campo">
                <span>Sucursal</span>
                <select value={sucursalId} onChange={(e) => { limpiarMensajes(); setSucursalId(e.target.value) }}>
                  <option value="">{sucursales.datos ? 'Elegí la sucursal' : 'Cargando…'}</option>
                  {activas.map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}
                </select>
              </label>
              {sucursales.error && <Aviso>{sucursales.error}</Aviso>}
              {sucursales.datos && activas.length === 0 && (
                <p className="suave chico">No hay sucursales cargadas.</p>
              )}
            </div>
            {lineas.map((l, i) => {
              const f = filaDe(l.productoId)
              const pasa = noAlcanza(l)
              const plan = planes.get(l.clave)
              return (
                <div className={`tarjeta stk-linea${pasa ? ' stk-linea-mal' : ''}`} key={l.clave}>
                  <div className="stk-linea-cabeza">
                    <strong>Producto {i + 1}</strong>
                    {lineas.length > 1 && (
                      <BotonIcono
                        icono="basurero" texto={`Quitar el producto ${i + 1}`} palabra="Quitar" tono="peligro"
                        onClick={() => { limpiarMensajes(); setLineas((ls) => ls.filter((x) => x.clave !== l.clave)) }}
                      />
                    )}
                  </div>
                  <label className="campo">
                    <span>Producto</span>
                    <select value={l.productoId} onChange={(e) => elegirProducto(l, e.target.value)}>
                      <option value="">Elegí un producto</option>
                      {opciones(l).map((o) => <option key={o.productoId} value={o.productoId}>{o.productoNombre} ({cifra(paraEnviar(o))})</option>)}
                    </select>
                  </label>
                  {conLotes && f && (
                    <label className="campo">
                      <span>Lote</span>
                      <select value={l.lote} onChange={(e) => cambiar(l.clave, { lote: e.target.value })}>
                        <option value="">Elegí un lote</option>
                        {lotesLibres(l).map((x) => <option key={x.lote} value={x.lote}>{x.lote} ({cifra(paraEnviar(x))})</option>)}
                      </select>
                    </label>
                  )}
                  <Numero
                    etiqueta={listaParaHay(l) ? `Cantidad (hay ${cifra(hay(l))}${conLotes ? ' en ese lote' : ''})` : 'Cantidad'}
                    valor={l.cantidad}
                    onChange={(n) => cambiar(l.clave, { cantidad: n })}
                  />
                  {pasa && <p className="error">No alcanza: hay {cifra(hay(l))}{conLotes ? ' en ese lote y no queda más en los otros' : ''}.</p>}
                  {!!plan?.length && <p className="aviso-lotes" role="status">{textoPartes(plan)}: el lote elegido no alcanza y sigue con el siguiente.</p>}
                </div>
              )
            })}
            <button className="btn-secundario" onClick={() => { limpiarMensajes(); setLineas((ls) => [...ls, lineaVacia()]) }}>
              + Agregar otro producto
            </button>
          </>
        )}
      </ConDatos>
      {hayParaEnviar && (
        <div className="accion-fija">
          <div className="stk-barra">
            <Aviso>{error}</Aviso>
            {confirmando && sucursal ? (
              <div className="stk-confirmar" role="group" aria-label="Confirmar envío">
                <p>
                  ¿Registrar el envío de <strong>{cifra(unidades)}</strong> {unidades === 1 ? 'unidad' : 'unidades'}
                  {conCantidad.length > 1 && ` (${conCantidad.length} productos)`} a <strong>{sucursal.nombre}</strong>?
                </p>
                <div className="stk-botones">
                  <button className="btn-secundario" onClick={() => setConfirmando(false)} disabled={registrar.enviando}>Volver</button>
                  <button className="btn-primario" onClick={() => void enviar()} disabled={registrar.enviando}>
                    {registrar.enviando ? 'Registrando…' : 'Sí, registrar envío'}
                  </button>
                </div>
              </div>
            ) : (
              <button className="btn-primario" onClick={revisar}>
                {unidades > 0 ? `Registrar envío (${cifra(unidades)})` : 'Registrar envío'}
              </button>
            )}
          </div>
        </div>
      )}
    </>
  )
}
