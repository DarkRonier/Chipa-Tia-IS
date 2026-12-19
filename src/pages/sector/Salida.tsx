// Una salida reúne productos de un mismo almacén para un mismo punto de venta.
import { useState } from 'react'
import { post } from '../../cliente/api'
import { useCategorias, useDepositos } from '../../cliente/catalogo'
import { useAccion, useConsulta, useRefresco } from '../../cliente/consultas'
import { Aviso, ConDatos } from '../../components/Estado'
import { useSector, useSectorActivo } from '../../components/Layout'
import BotonIcono from '../../components/BotonIcono'
import { IconoVenta } from '../../components/Iconos'
import Volver from '../../components/Volver'
import { diaPY, fechaHoraPY } from '../../shared/hora'
import { cifra } from '../../shared/dinero'
import { cantidadConUnidad, type Movimiento, type ParteLote, type Producto, type StockFila } from '../../shared/tipos'
import SelectorProductos from './SelectorProductos'
import { useStock } from './Stock'
import '../../styles/produccion.css'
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

type Saldo = { porDeposito: Record<string, number> }
const en = (f: Saldo, id: string) => f.porDeposito[id] ?? 0

export function disponibleEn(f: (Saldo & { lotes: Saldo[] }) | undefined, origen: string, porLote: boolean) {
  if (!f || !origen) return 0
  const saldo = en(f, origen)
  const lotes = porLote ? f.lotes.reduce((s, l) => s + Math.max(0, en(l, origen)), 0) : saldo
  return Math.max(0, Math.floor(Math.min(saldo, lotes)))
}

export function limitarCantidad(n: number, max: number) {
  return Math.max(0, Math.min(Math.floor(n), max))
}

interface Linea { productoId: string; lote: string | null; cantidad: number }

export default function Salida() {
  const sector = useSector()
  return <Formulario key={sector} />
}

function Formulario() {
  const { id: sector, conLotes } = useSectorActivo()
  const stock = useStock(sector)
  useRefresco(stock.recargar, 30000)
  const productos = useConsulta<Producto[]>('/productos', { sector })
  const hoy = diaPY()
  const deHoy = useConsulta<Movimiento[]>('/movimientos', { sector, desde: hoy, hasta: hoy, tipo: 'salida_venta' })
  const depositos = useDepositos()
  const categorias = useCategorias()
  const [desde, setDesde] = useState('')
  const [hacia, setHacia] = useState('')
  const [lineas, setLineas] = useState<Linea[]>([])
  const [listo, setListo] = useState('')
  const [aviso, setAviso] = useState('')
  const saldos = new Map((stock.datos ?? []).map((f) => [f.productoId, f]))
  const otros = categorias.lista.find((c) => c.sistema)?.id ?? ''
  const catalogo = (productos.datos ?? []).filter((p) => !p.sinStock)
  const ventas = depositos.venta.filter((d) => catalogo.some((p) => d.categorias.includes(p.categoriaId ?? otros)))
  const destino = ventas.find((d) => d.id === hacia) ?? (hacia ? undefined : ventas[0])
  const lista = catalogo.filter((p) => destino?.categorias.includes(p.categoriaId ?? otros))
  const porLote = (p: Producto) => conLotes && p.tipo === 'elaborado'
  const hay = (p: Producto) => disponibleEn(saldos.get(p.id), desde, porLote(p))
  const lotesDe = (f?: StockFila) => (f?.lotes ?? []).map((l) => ({ lote: l.lote, hay: en(l, desde) })).filter((l) => l.hay > 0)
  const elegidos = new Set(lineas.map((l) => l.productoId))
  const filas = lineas.map((l) => {
    const p = lista.find((p) => p.id === l.productoId)
    const f = saldos.get(l.productoId)
    const max = p ? hay(p) : 0
    const lotes = p && porLote(p) ? lotesDe(f) : []
    const lote = lotes.find((x) => x.lote === l.lote)?.lote ?? lotes[0]?.lote ?? null
    return { ...l, p, max, lotes, lote }
  })
  const registrar = useAccion(() => post<{ productos: number }>('/salidas', {
    sector, desde, hacia: destino?.id,
    items: filas.map(({ productoId, cantidad, lote }) => ({ productoId, cantidad, lote, seguir: !!lote })),
  }))
  const limpiar = () => { setListo(''); setAviso(''); registrar.limpiarError() }
  const cambiar = (id: string, cambios: Partial<Linea>) => {
    limpiar()
    setLineas((ls) => ls.map((l) => l.productoId === id ? { ...l, ...cambios } : l))
  }
  const agregar = (p: Producto) => {
    if (!hay(p) || elegidos.has(p.id) || registrar.enviando) return
    limpiar()
    setHacia(destino!.id)
    setLineas((ls) => [...ls, { productoId: p.id, cantidad: 1, lote: null }])
  }
  const puedeGuardar = destino && depositos.almacenes.some((d) => d.id === desde) && filas.length > 0 &&
    !stock.error && filas.every((f) => f.cantidad > 0 && f.cantidad <= f.max) && !registrar.enviando
  const guardar = async () => {
    if (!puedeGuardar || !destino) return
    limpiar()
    const r = await registrar.ejecutar()
    if (!r) { stock.recargar(); return }
    setListo(`Se registró la salida de ${depositos.nombre(desde)} a ${destino.nombre}.`)
    setLineas([])
  }

  return (
    <>
      <Volver titulo="Sacar para la venta" icono={<IconoVenta />} />
      <div className="prod-tablero salida-tablero">
        <section className="prod-tabla prod-entra salida-hoy">
          <h2 className="prod-tabla-cabeza">Salidas de hoy</h2>
          <div className="prod-tabla-cuerpo">
            <ConDatos consulta={deHoy}>{(movimientos) => {
              const salidas = movimientos.filter((m) => m.cantidad < 0)
              if (!salidas.length) return <p className="suave">Todavía no hay salidas hoy.</p>
              return <ul className="prod-filas">{salidas.map((m) => (
                <li key={m.id} className="salida-mov">
                  <strong>{m.productoNombre}</strong><b>{cifra(-m.cantidad)}</b>
                  <span className="suave chico">{fechaHoraPY(m.fecha).split(' ')[1]} · {m.motivo}{m.lote && ` · ${m.lote}`}</span>
                </li>
              ))}</ul>
            }}</ConDatos>
          </div>
        </section>
        <section className="prod-selector" aria-label="Productos">
          <label className="campo salida-origen">
            <span>Sale de</span>
            <select value={desde} disabled={!!lineas.length || registrar.enviando} onChange={(e) => { limpiar(); setDesde(e.target.value) }}>
              <option value="">Elegí un depósito</option>
              {depositos.almacenes.map((d) => <option key={d.id} value={d.id}>{d.nombre}</option>)}
            </select>
          </label>
          <Aviso>{depositos.error ?? productos.error ?? categorias.error ?? stock.error}</Aviso>
          {!desde ? <p className="prod-tabla-nota suave">Elegí de dónde salen los productos para ver el stock.</p> : (
            <ConDatos consulta={stock}>{() => (
              <SelectorProductos categorias={categorias.lista} productos={lista} elegir={agregar}
                marca={(id) => elegidos.has(id) ? 'En la salida' : null}
                bloqueado={(p) => hay(p) === 0 || elegidos.has(p.id) || registrar.enviando}
                detalle={(p) => hay(p) ? cantidadConUnidad(hay(p), p.unidad) : 'Sin stock'} />
            )}</ConDatos>
          )}
        </section>
        <section className="prod-tabla prod-sale" aria-label="Productos que salen">
          <h2 className="prod-tabla-cabeza">Productos que salen <span>{filas.length}</span></h2>
          <label className="campo salida-origen">
            <span>Va a</span>
            <select value={destino?.id ?? ''} disabled={!!lineas.length || registrar.enviando || ventas.length < 2}
              onChange={(e) => { limpiar(); setHacia(e.target.value) }}>
              {ventas.map((d) => <option key={d.id} value={d.id}>{d.nombre}</option>)}
            </select>
          </label>
          <div className="prod-tabla-cuerpo">
            {!filas.length && <p className="suave">Elegí los productos en el selector. Acá podés ajustar las cantidades.</p>}
            <ul className="prod-filas">
              {filas.map(({ productoId, cantidad, p, max, lotes, lote }) => {
                const nombre = p?.nombre ?? saldos.get(productoId)?.productoNombre ?? productoId
                const plan = lote ? planLotes(lotes, lote, cantidad) : []
                return (
                  <li key={productoId} className="salida-linea">
                    <div><strong>{nombre}</strong><div className="suave chico">Disponible: {cantidadConUnidad(max, p?.unidad ?? '')}</div></div>
                    <input type="number" inputMode="numeric" aria-label={`Cantidad de ${nombre}`} min={1} max={max} step={1}
                      disabled={registrar.enviando || !max} value={cantidad || ''} placeholder="0" onChange={(e) => {
                        const n = Number(e.target.value)
                        cambiar(productoId, { cantidad: limitarCantidad(n, max) })
                        if (n > max) setAviso(`De ${nombre} solo hay ${max} en ${depositos.nombre(desde)}.`)
                      }} />
                    <BotonIcono icono="cancelar" tono="peligro" texto={`Quitar ${nombre}`} disabled={registrar.enviando}
                      onClick={() => { limpiar(); setLineas((ls) => ls.filter((l) => l.productoId !== productoId)) }} />
                    {cantidad > max && <span className="error chico">Cambió el stock. Ajustá la cantidad o quitá el producto.</span>}
                    {lote && <label className="campo"><span>Lote de salida</span>
                      <select value={lote} disabled={registrar.enviando} onChange={(e) => cambiar(productoId, { lote: e.target.value })}>
                        {lotes.map((l) => <option key={l.lote} value={l.lote}>{l.lote} ({cifra(l.hay)})</option>)}
                      </select>
                    </label>}
                    {plan.length > 1 && <span className="aviso-lotes chico">{textoPartes(plan)}</span>}
                  </li>
                )
              })}
            </ul>
          </div>
          <div className="prod-selector-pie">
            {!!filas.length && <button type="button" className="btn-discreto chico" disabled={registrar.enviando}
              onClick={() => { limpiar(); setLineas([]) }}>Vaciar selección</button>}
            <Aviso>{aviso || registrar.error}</Aviso>
            <Aviso tipo="ok">{listo}</Aviso>
            <button type="button" className="btn-primario prod-guardar" disabled={!puedeGuardar} onClick={() => void guardar()}>
              {registrar.enviando ? 'Registrando…' : `Pasar a ${destino?.nombre ?? 'venta'}`}
            </button>
          </div>
        </section>
      </div>
    </>
  )
}
