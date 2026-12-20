import { useState, type ReactNode } from 'react'
import type { Categoria, Producto } from '../../shared/tipos'
import BotonIcono from '../../components/BotonIcono'
import ImagenProducto from '../../components/ImagenProducto'
import { Icono } from '../../components/Iconos'
import { normalizar } from '../../components/Buscador'

export type ProductoSelector = Pick<Producto, 'id' | 'nombre' | 'imagen' | 'codigo' | 'categoriaId'>

/** Mismo selector en producción y salidas. Solo ENTRA permite elegir lotes de insumos. */
export default function SelectorProductos<T extends ProductoSelector>({ categorias, productos, elegir, marca, detalle, bloqueado, lotes }: {
  categorias: Categoria[]
  productos: T[]
  elegir: (p: T) => void
  marca: (id: string) => string | null
  detalle?: (p: T) => string
  bloqueado?: (p: T) => boolean
  lotes?: { categoria: string; cantidad: number; mostrar: (buscar: string) => ReactNode }
}) {
  const [categoria, setCategoria] = useState<string | null>(null)
  const [buscar, setBuscar] = useState('')
  const otros = categorias.find((c) => c.sistema)?.id
  const enCategoria = (id: string) => productos.filter((p) => (p.categoriaId ?? otros) === id)
  if (!categoria) return (
    <>
      <h2 className="prod-selector-titulo">Elegí una categoría</h2>
      <div className="prod-selector-cuerpo">
        <div className="prod-cuadros">
          {categorias.filter((c) => c.activo).map((c) => {
            const esLote = lotes?.categoria === c.id
            const n = esLote ? lotes.cantidad : enCategoria(c.id).length
            return (
              <button key={c.id} type="button" className="prod-cuadro prod-categoria" onClick={() => { setCategoria(c.id); setBuscar('') }}>
                <strong>{c.nombre}</strong>
                <span className="suave chico">{n} {esLote ? 'lote' : 'producto'}{n !== 1 && 's'}</span>
              </button>
            )
          })}
        </div>
      </div>
    </>
  )
  const nombre = categorias.find((c) => c.id === categoria)?.nombre
  const todos = enCategoria(categoria)
  const texto = normalizar(buscar)
  const visibles = todos.filter((p) => normalizar(p.nombre).includes(texto) || normalizar(p.codigo).includes(texto))
  return (
    <>
      <div className="prod-selector-titulo">
        <BotonIcono icono="volver" texto="Volver a las categorías" palabra="Categorías" onClick={() => setCategoria(null)} />
        <h2>{nombre}</h2>
      </div>
      <label className="prod-lupa">
        <Icono nombre="buscar" />
        <input type="search" placeholder="Buscar por nombre" aria-label={`Buscar en ${nombre}`} value={buscar} onChange={(e) => setBuscar(e.target.value)} />
      </label>
      <div className="prod-selector-cuerpo">
        {lotes?.categoria === categoria ? lotes.mostrar(buscar) : !todos.length ? (
          <p className="suave">Esta categoría no tiene productos para este sector.</p>
        ) : !visibles.length ? <p className="suave">Ningún producto coincide con “{buscar.trim()}”.</p> : (
          <div className="prod-cuadros">
            {visibles.map((p) => {
              const m = marca(p.id)
              return (
                <button key={p.id} type="button" className={m ? 'prod-cuadro marcado' : 'prod-cuadro'} disabled={bloqueado?.(p)} onClick={() => elegir(p)}>
                  <ImagenProducto id={p.id} nombre={p.nombre} imagen={p.imagen} />
                  <span className="prod-cuadro-nombre">{p.nombre}</span>
                  {detalle && <span className="chico">{detalle(p)}</span>}
                  {m && <span className="prod-cuadro-marca">✓ {m}</span>}
                </button>
              )
            })}
          </div>
        )}
      </div>
    </>
  )
}
