import { useEffect, useState } from 'react'
import { post } from '../../cliente/api'
import { limitarPorcentaje, type BorradorVenta } from '../../cliente/borrador-venta'
import { useCategorias } from '../../cliente/catalogo'
import { mensajeDe } from '../../cliente/consultas'
import { buscarEnCaja } from '../../cliente/productos'
import { Aviso, ConDatos } from '../../components/Estado'
import { miles } from '../../shared/dinero'
import type { ProductoVenta, PuntoCaja } from '../../shared/tipos'
import SelectorProductos from '../sector/SelectorProductos'
import '../../styles/produccion.css'

export function CatalogoFrente({ productos, carrito, agregar }: {
  productos: ProductoVenta[]
  carrito: Map<string, number>
  agregar: (id: string) => void
}) {
  const categorias = useCategorias()
  const [mostrarSinStock, setMostrarSinStock] = useState(false)
  // La caja admite vender algo que ya se entregó pero aún no se cargó en stock.
  const disponibles = productos.filter((p) => p.sinStock || p.stock > 0)
  const lista = mostrarSinStock ? productos : disponibles
  const activas = categorias.lista.filter((c) => c.activo)
  const ids = new Set(activas.map((c) => c.id))
  const visibles = lista.map((p) => p.categoriaId && !ids.has(p.categoriaId) ? { ...p, categoriaId: null } : p)
  const usadas = new Set(visibles.map((p) => p.categoriaId))
  const quedan = (p: ProductoVenta) => p.stock - (carrito.get(p.id) ?? 0)
  return (
    <section className="prod-selector frente-selector" aria-label="Productos">
      <ConDatos consulta={categorias}>{() => (
        !visibles.length ? <p className="prod-tabla-nota">No hay productos con stock en esta caja.</p> : (
          <SelectorProductos categorias={activas.filter((c) => usadas.has(c.id) || (c.sistema && usadas.has(null)))}
            productos={visibles} elegir={(p) => agregar(p.id)} buscarGlobal={buscarEnCaja}
            marca={(id) => carrito.has(id) ? `× ${carrito.get(id)}` : null}
            detalle={(p) => p.sinStock ? '' : quedan(p) > 0 ? `Quedan ${miles(quedan(p))}` : 'Sin stock cargado'} />
        )
      )}</ConDatos>
      {disponibles.length < productos.length && (
        <label className="check frente-stock">
          <input type="checkbox" checked={mostrarSinStock} onChange={(e) => setMostrarSinStock(e.target.checked)} />
          Mostrar también productos sin stock cargado
        </label>
      )}
    </section>
  )
}

type Cliente = BorradorVenta['cliente']
export const varios: Cliente = { nombre: 'Varios', ruc: '', direccion: '' }
const nuevo = { nombre: '', ruc: '', direccion: '' }

export function ClienteFrente({ punto, cliente, conCliente, elegir, buscar, setBuscar }: {
  buscar: string
  setBuscar: (texto: string) => void
  punto: PuntoCaja
  cliente: Cliente
  conCliente: boolean
  elegir: (cliente: Cliente, conCliente: boolean) => void
}) {
  const [resultados, setResultados] = useState<Cliente[] | null>(null)
  const [error, setError] = useState('')
  const texto = buscar.trim()
  useEffect(() => {
    if (texto.length < 2) return
    let vigente = true
    const demora = setTimeout(() => {
      post<Cliente[]>(`/ventas/clientes?punto=${encodeURIComponent(punto)}`, { buscar: texto })
        .then((lista) => { if (vigente) setResultados(lista) })
        .catch((e: unknown) => { if (vigente) setError(mensajeDe(e)) })
    }, 200)
    return () => { vigente = false; clearTimeout(demora) }
  }, [texto, punto])
  const cambiar = (valor: string) => {
    if (texto !== valor.trim()) { setResultados(null); setError('') }
    setBuscar(valor)
  }
  const seleccionar = (c: Cliente, identificado = true) => { cambiar(''); elegir(c, identificado) }
  return (
    <div className="frente-cliente">
      <div className="frente-par">
        <strong>Cliente: {conCliente ? cliente.nombre || 'Nuevo' : varios.nombre}</strong>
        {conCliente ? <button type="button" className="btn-discreto" onClick={() => seleccionar(varios, false)}>Usar Varios</button>
          : <button type="button" className="btn-discreto" onClick={() => seleccionar(nuevo)}>Nuevo cliente</button>}
      </div>
      <input type="search" aria-label="Buscar cliente por RUC o nombre" placeholder="Buscar por RUC o nombre…" autoComplete="off"
        value={buscar} maxLength={150} onChange={(e) => cambiar(e.target.value)} />
      {texto && <div className="frente-resultados" aria-live="polite">
        {texto.length < 2 ? 'Escribí al menos dos caracteres.' : error ? <Aviso>{error}</Aviso> : !resultados ? 'Buscando…'
          : !resultados.length ? 'No hay coincidencias en las ventas de esta caja.' : resultados.map((c, i) => (
            <button type="button" key={i} className="frente-par" onClick={() => seleccionar(c)}>
              <strong>{c.nombre}</strong><span>{c.ruc || c.direccion}</span>
            </button>
          ))}
      </div>}
    </div>
  )
}

export function DescuentoFrente({ porcentaje, cambiar }: { porcentaje: number; cambiar: (valor: number) => void }) {
  const [personalizado, setPersonalizado] = useState(![0, 10, 20].includes(porcentaje))
  const opciones = [0, 10, 20, null]
  return (
    <div className="frente-descuento" role="group" aria-label="Descuento">
      <strong>Descuento</strong>
      <div className="chips">
        {opciones.map((n) => {
          const activo = personalizado ? n === null : n === porcentaje
          return <button key={n ?? 'otro'} type="button" aria-pressed={activo} className={activo ? 'chip activo' : 'chip'}
            onClick={() => { if (activo) return; setPersonalizado(n === null); cambiar(n ?? 0) }}>
            {n === null ? 'Personalizado' : n === 0 ? 'Sin descuento' : `${n} %`}
          </button>
        })}
      </div>
      {personalizado && <label className="campo">
        <span>Descuento personalizado (%)</span>
        <input type="number" inputMode="decimal" min={0} max={100} step="any" autoFocus defaultValue={porcentaje || ''} placeholder="0"
          onChange={(e) => {
            const n = e.currentTarget.valueAsNumber
            const valor = limitarPorcentaje(n)
            if (e.currentTarget.value && valor !== n) e.currentTarget.value = String(valor)
            cambiar(valor)
          }} onBlur={(e) => { e.currentTarget.value = String(porcentaje) }} />
      </label>}
    </div>
  )
}
