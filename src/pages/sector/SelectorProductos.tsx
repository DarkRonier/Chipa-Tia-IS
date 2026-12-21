import { memo, useMemo, useState, type ReactNode } from 'react'
import type { Categoria, Producto } from '../../shared/tipos'
import BotonIcono from '../../components/BotonIcono'
import ImagenProducto, { PortadaCategoria } from '../../components/ImagenProducto'
import { Icono } from '../../components/Iconos'
import { indexarCaja } from '../../cliente/productos'
import { normalizar } from '../../components/Buscador'

export type ProductoSelector = Pick<Producto, 'id' | 'nombre' | 'imagen' | 'codigo' | 'categoriaId'>

/** Mismo selector en producción, salidas y caja del frente. Solo ENTRA permite elegir lotes de insumos. */
export default function SelectorProductos<T extends ProductoSelector>({ categorias, productos, elegir, marca, detalle, bloqueado, lotes, buscarGlobal, conPortadas }: {
  categorias: Categoria[]
  conPortadas?: boolean
  productos: T[]
  elegir: (p: T) => void
  marca: (id: string) => string | null
  detalle?: (p: T) => string
  /** Caja: permite escanear también antes de entrar en una categoría. */
  buscarGlobal?: boolean
  bloqueado?: (p: T) => boolean
  lotes?: { categoria: string; cantidad: number; mostrar: (buscar: string) => ReactNode }
}) {
  const [categoria, setCategoria] = useState<string | null>(null)
  const [buscar, setBuscar] = useState('')
  const otros = categorias.find((c) => c.sistema)?.id
  const grupos = useMemo(() => {
    const porCategoria = new Map<string | undefined, T[]>()
    for (const p of productos) {
      const id = p.categoriaId ?? otros
      const grupo = porCategoria.get(id)
      if (grupo) grupo.push(p)
      else porCategoria.set(id, [p])
    }
    return porCategoria
  }, [productos, otros])
  const nombre = categorias.find((c) => c.id === categoria)?.nombre
  const enInicio = !categoria || (buscarGlobal && !nombre)
  const todos = categoria && !enInicio ? grupos.get(categoria) ?? [] : productos
  const filtrar = useMemo(() => {
    if (buscarGlobal) return indexarCaja(todos)
    const indice = todos.map((p) => ({ nombre: normalizar(p.nombre), codigo: normalizar(p.codigo) }))
    return (valor: string) => {
      const texto = normalizar(valor)
      return texto ? todos.filter((_, i) => indice[i].nombre.includes(texto) || indice[i].codigo.includes(texto)) : todos
    }
  }, [todos, buscarGlobal])
  const visibles = useMemo(() => filtrar(buscar), [filtrar, buscar])
  const lupa = (
    <label className="prod-selector-busqueda">
      <Icono nombre="buscar" />
      <input type="search" placeholder={buscarGlobal ? 'Nombre o código…' : 'Buscar por nombre'}
        aria-label={!enInicio && nombre ? `Buscar en ${nombre}` : 'Buscar por nombre o código'} value={buscar} onChange={(e) => setBuscar(e.target.value)}
        onKeyDown={(e) => { if (buscarGlobal && e.key === 'Enter') { e.preventDefault(); e.currentTarget.select() } }} />
    </label>
  )
  if (enInicio && !(buscarGlobal && buscar.trim())) return (
    <>
      <h2 className="prod-selector-titulo">Elegí una categoría</h2>
      {buscarGlobal && lupa}
      <div className="prod-selector-cuerpo">
        <div className="prod-cuadros">
          {categorias.filter((c) => c.activo).map((c) => {
            const esLote = lotes?.categoria === c.id
            const n = esLote ? lotes.cantidad : (grupos.get(c.id)?.length ?? 0)
            return (
              <button key={c.id} type="button" className="prod-cuadro prod-categoria" onClick={() => { setCategoria(c.id); setBuscar('') }}>
                {conPortadas && <span className="prod-portada" aria-hidden="true"><PortadaCategoria tarjeta categoria={c} /></span>}
                <strong>{c.nombre}</strong>
                <span className="suave chico">{n} {esLote ? 'lote' : 'producto'}{n !== 1 && 's'}</span>
              </button>
            )
          })}
        </div>
      </div>
    </>
  )
  return (
    <>
      <div className="prod-selector-titulo">
        <BotonIcono icono="volver" texto="Volver a las categorías" palabra="Categorías" onClick={() => { setCategoria(null); setBuscar('') }} />
        <h2>{nombre ?? 'Productos'}</h2>
      </div>
      {lupa}
      <div className="prod-selector-cuerpo">
        {lotes && lotes.categoria === categoria ? lotes.mostrar(buscar) : !todos.length ? (
          <p className="suave">Esta categoría no tiene productos para este sector.</p>
        ) : !visibles.length ? <p className="suave">Ningún producto coincide con “{buscar.trim()}”.</p> : (
          <div className="prod-cuadros">
            {visibles.map((p) => (
              <TarjetaProducto key={p.id} producto={p} elegir={elegir} marca={marca(p.id)} detalle={detalle?.(p)} bloqueado={bloqueado?.(p)} />
            ))}
          </div>
        )}
      </div>
    </>
  )
}

function Tarjeta<T extends ProductoSelector>({ producto: p, elegir, marca, detalle, bloqueado }: {
  producto: T; elegir: (p: T) => void; marca: string | null; detalle?: string; bloqueado?: boolean
}) {
  return (
    <button type="button" className={marca ? 'prod-cuadro marcado' : 'prod-cuadro'} disabled={bloqueado} onClick={() => elegir(p)}>
      <ImagenProducto tarjeta id={p.id} nombre={p.nombre} imagen={p.imagen} />
      <span className="prod-cuadro-nombre">{p.nombre}</span>
      {detalle !== undefined && <span className="chico">{detalle}</span>}
      {marca && <span className="prod-cuadro-marca">✓ {marca}</span>}
    </button>
  )
}

const TarjetaProducto = memo(Tarjeta) as typeof Tarjeta
