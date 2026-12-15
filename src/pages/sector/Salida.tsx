// D02, D04: sacar para la venta. Pasa unidades de un almacén (por defecto, el primero con algo) a un depósito de venta:
// «Venta frente» (de ahí descuentan las ventas de la caja) o «Venta comedor». Muestra lo que hay y no deja sacar de más. En Chipería se elige el lote (aparece
// primero el más viejo) y, si no alcanza, sigue con el siguiente en la misma operación (M1). Solo se ofrecen los depósitos
// de venta que reciben alguno de los productos del sector (I5).
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { post } from '../../cliente/api'
import { useCategorias, useDepositos } from '../../cliente/catalogo'
import { useAccion, useConsulta } from '../../cliente/consultas'
import { Aviso, ConDatos } from '../../components/Estado'
import { useSector, useSectorActivo } from '../../components/Layout'
import Numero from '../../components/Numero'
import { IconoVenta } from '../../components/Iconos'
import Volver from '../../components/Volver'
import { diaPY } from '../../shared/hora'
import { cifra } from '../../shared/dinero'
import { DEPOSITO, type Movimiento, type ParteLote, type PedidoSalida, type RespuestaSalida } from '../../shared/tipos'
import { TablaMovimientos } from './Historial'
import { useStock } from './Stock'
import '../../styles/stock.css'

/** «Salen 65 del lote CH-261117-1 y 35 del CH-261118-1» (M1). */
export function textoPartes(partes: ParteLote[], verbo = 'Salen') {
  const t = partes.map((p, i) => `${cifra(p.cantidad)} del ${i === 0 ? 'lote ' : ''}${p.lote ?? 'stock sin lote'}`)
  return `${verbo} ${t.length > 1 ? `${t.slice(0, -1).join(', ')} y ${t[t.length - 1]}` : t[0]}`
}

/**
 * De qué lotes sale `cantidad`: primero `primero` y después los demás, el más viejo primero (los lotes ya vienen en ese
 * orden). Lo mismo que hace el servidor con `seguir`. Vacío si no alcanza.
 */
export function planLotes(lotes: { lote: string; hay: number }[], primero: string, cantidad: number): ParteLote[] {
  const orden = [...lotes.filter((l) => l.lote === primero), ...lotes.filter((l) => l.lote !== primero)].filter((l) => l.hay > 0)
  const partes: ParteLote[] = []
  let falta = cantidad
  for (const l of orden) {
    if (falta <= 0) break
    const sale = Math.min(l.hay, falta)
    partes.push({ lote: l.lote, cantidad: sale })
    falta -= sale
  }
  return falta > 0 ? [] : partes
}

const listaY = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}` : xs[0] ?? '')

export default function Salida() {
  // Al cambiar de sector (administrador) el formulario empieza de cero.
  const sector = useSector()
  return <Formulario key={sector} />
}

function Formulario() {
  const { id: sector, conLotes } = useSectorActivo()
  const stock = useStock(sector)
  const hoy = diaPY()
  const deHoy = useConsulta<Movimiento[]>('/movimientos', { sector, desde: hoy, hasta: hoy, tipo: 'salida_venta' })
  const depositos = useDepositos()
  const categorias = useCategorias()
  const [elegido, setElegido] = useState('')
  const [hacia, setHacia] = useState<string>(DEPOSITO.venta)
  const [productoId, setProductoId] = useState('')
  const [lote, setLote] = useState('')
  const [cantidad, setCantidad] = useState(0)
  const [aviso, setAviso] = useState<string | null>(null)
  const [listo, setListo] = useState<string | null>(null)
  const registrar = useAccion((p: PedidoSalida) => post<RespuestaSalida>('/salidas', p))

  const filas = stock.datos ?? []
  const fila = filas.find((f) => f.productoId === productoId)
  // Se saca de un depósito frío (la materia prima no es un depósito: no se vende desde acá).
  const origenes = depositos.almacenes
  const desde = (origenes.find((d) => d.id === elegido) ?? origenes.find((d) => filas.some((f) => (f.porDeposito[d.id] ?? 0) > 0)) ?? origenes[0])?.id ?? ''
  const hay = (f: { porDeposito: Record<string, number> }) => f.porDeposito[desde] ?? 0
  // Cada depósito de venta recibe solo los productos de sus categorías (sin categoría cuenta como «Otros»).
  const otros = categorias.lista.find((c) => c.sistema)?.id
  const admite = (d: { categorias: string[] } | undefined, f: { categoriaId: string | null }) => !d || d.categorias.includes(f.categoriaId ?? otros ?? '')
  // I5: solo los depósitos de venta que reciben alguno de los productos del sector (a Chipería no le sirve el comedor).
  const ventas = depositos.venta.filter((d) => !filas.length || filas.some((f) => admite(d, f)))
  const ventaElegida = ventas.find((d) => d.id === hacia) ?? ventas[0]
  const ventaId = ventaElegida?.id ?? hacia
  const recibe = (f: { categoriaId: string | null }) => admite(ventaElegida, f)
  const nombresCategorias = (ventaElegida?.categorias ?? []).map((id) => categorias.nombre(id)).filter(Boolean)
  // Se listan los productos con stock en el depósito elegido (y el elegido, aunque se haya quedado en 0).
  const conStock = filas.filter((f) => recibe(f) && (hay(f) > 0 || f.productoId === productoId))
  const lotes = (fila?.lotes ?? []).filter((l) => hay(l) > 0)
  const enLote = !fila ? 0 : conLotes ? hay(lotes.find((l) => l.lote === lote) ?? { porDeposito: {} }) : hay(fila)
  // M1: en Chipería, si el lote no alcanza, sigue con los siguientes: se puede sacar todo lo del depósito.
  const disponible = !fila ? 0 : conLotes ? lotes.reduce((s, l) => s + hay(l), 0) : hay(fila)
  const plan = conLotes && lote && cantidad > 0 ? planLotes(lotes.map((l) => ({ lote: l.lote, hay: hay(l) })), lote, cantidad) : []
  const enOtros = origenes.filter((d) => d.id !== desde && filas.some((f) => recibe(f) && (f.porDeposito[d.id] ?? 0) > 0))
  // Productos del sector con stock en el depósito que no van a la venta elegida (para explicar por qué no aparecen).
  const noVan = filas.filter((f) => !recibe(f) && hay(f) > 0)
  const nombreVenta = depositos.nombre(ventaId)

  const limpiarMensajes = () => {
    setAviso(null)
    setListo(null)
    registrar.limpiarError()
  }

  const elegirProducto = (id: string) => {
    limpiarMensajes()
    setProductoId(id)
    // Sugiere el lote más viejo: es el que conviene sacar primero.
    setLote(filas.find((f) => f.productoId === id)?.lotes.find((l) => hay(l) > 0)?.lote ?? '')
  }

  const elegirOrigen = (id: string) => {
    limpiarMensajes()
    setElegido(id)
    setProductoId('')
    setLote('')
  }

  const guardar = async () => {
    limpiarMensajes()
    if (!fila) return setAviso('Elegí el producto.')
    if (conLotes && !lote) return setAviso('Elegí de qué lote sale.')
    if (cantidad <= 0) return setAviso('Cargá la cantidad que sale.')
    if (cantidad > disponible) {
      return setAviso(disponible === 0 ? 'No queda stock de eso.' : `Solo hay ${cifra(disponible)} en «${depositos.nombre(desde)}»${conLotes ? ' sumando todos los lotes' : ''}.`)
    }
    const r = await registrar.ejecutar({ sector, productoId, lote: conLotes ? lote : null, cantidad, desde, hacia: ventaId, ...(conLotes ? { seguir: true } : {}) })
    if (r) {
      const quedan = disponible - cantidad
      const deLotes = r.partes.length > 1 ? ` (${textoPartes(r.partes, 'salieron').replace(/^salieron /, '')})` : r.lote ? ` (lote ${r.lote})` : ''
      setListo(`Listo: pasaron ${cifra(cantidad)} de ${r.productoNombre}${deLotes} a «${nombreVenta}». Quedan ${cifra(quedan)} en «${depositos.nombre(desde)}».`)
      setCantidad(0)
      if (quedan === 0) {
        setProductoId('')
        setLote('')
      } else if (conLotes && cantidad >= enLote) {
        // El lote elegido se terminó: queda elegido el más viejo que todavía tiene algo.
        const sale = (id: string) => r.partes.find((p) => p.lote === id)?.cantidad ?? 0
        setLote(lotes.find((l) => hay(l) - sale(l.lote) > 0)?.lote ?? '')
      }
    }
  }

  const error = aviso ?? registrar.error

  return (
    <>
      <Volver titulo="Sacar para la venta" icono={<IconoVenta />} />
      <p className="suave chico">
        Pasa lo que sacás a un depósito de venta. Las ventas de la caja del frente descuentan de «{depositos.nombre(DEPOSITO.venta)}»
        {depositos.venta.some((d) => d.id === DEPOSITO.comedor) && <> y las de la caja del comedor, de «{depositos.nombre(DEPOSITO.comedor)}»</>}.
      </p>
      <ConDatos consulta={stock}>
        {() => (
          <div className="tarjeta">
            {ventas.length > 1 && (
              <div className="segmentado" role="group" aria-label="Va a">
                {ventas.map((d) => (
                  <button key={d.id} type="button" className={ventaId === d.id ? 'activo' : ''} aria-pressed={ventaId === d.id} onClick={() => { limpiarMensajes(); setHacia(d.id); setProductoId(''); setLote('') }}>
                    A {d.nombre}
                  </button>
                ))}
              </div>
            )}
            {origenes.length > 1 && (
              <label className="campo">
                <span>Sale de</span>
                <select value={desde} onChange={(e) => elegirOrigen(e.target.value)}>
                  {origenes.map((d) => <option key={d.id} value={d.id}>{d.nombre}</option>)}
                </select>
              </label>
            )}
            {conStock.length === 0 && !listo ? (
              <p className="suave">
                {noVan.length > 0
                  ? <>En «{depositos.nombre(desde)}» no hay nada que vaya a «{nombreVenta}»{nombresCategorias.length > 0 && <> (recibe solo {listaY(nombresCategorias)})</>}.</>
                  : <>No hay nada en «{depositos.nombre(desde)}».</>}
                {enOtros.length > 0 && <> Hay en {enOtros.map((d) => `«${d.nombre}»`).join(' y ')}: elegilo arriba.</>}
                {' '}Mirá lo que hay en <Link className="btn-discreto chico" to="/depositos">Depósitos</Link>.
              </p>
            ) : (<>
            <label className="campo">
              <span>Producto</span>
              <select value={productoId} onChange={(e) => elegirProducto(e.target.value)}>
                <option value="">Elegí un producto</option>
                {conStock.map((f) => <option key={f.productoId} value={f.productoId}>{f.productoNombre} ({cifra(hay(f))})</option>)}
              </select>
            </label>
            {conLotes && fila && (
              <label className="campo">
                <span>Lote</span>
                <select value={lote} onChange={(e) => { limpiarMensajes(); setLote(e.target.value) }}>
                  <option value="">Elegí un lote</option>
                  {lotes.map((l, i) => (
                    <option key={l.lote} value={l.lote}>{l.lote} ({cifra(hay(l))}){i === 0 && lotes.length > 1 ? ' · el más viejo' : ''}</option>
                  ))}
                </select>
              </label>
            )}
            <Numero
              etiqueta={fila && (!conLotes || lote)
                ? conLotes && lotes.length > 1 ? `Cantidad (hay ${cifra(enLote)} en ese lote, ${cifra(disponible)} en total)` : `Cantidad (hay ${cifra(disponible)})`
                : 'Cantidad'}
              valor={cantidad}
              onChange={(n) => { limpiarMensajes(); setCantidad(n) }}
            />
            {fila && cantidad > disponible && !error && (
              <p className="error">Es más de lo que hay ({cifra(disponible)}{conLotes ? ' sumando todos los lotes' : ''}).</p>
            )}
            {plan.length > 1 && cantidad <= disponible && (
              <p className="aviso-lotes" role="status">{textoPartes(plan)}: el lote elegido no alcanza y sigue con el siguiente.</p>
            )}
            <Aviso>{error}</Aviso>
            <Aviso tipo="ok">{listo}</Aviso>
            <button className="btn-primario" onClick={() => void guardar()} disabled={registrar.enviando}>
              {registrar.enviando ? 'Registrando…' : `Pasar a ${nombreVenta}`}
            </button>
            </>)}
          </div>
        )}
      </ConDatos>
      {!!deHoy.datos?.length && (
        <>
          <h2>Salidas de hoy</h2>
          <TablaMovimientos movimientos={deHoy.datos} />
        </>
      )}
    </>
  )
}
