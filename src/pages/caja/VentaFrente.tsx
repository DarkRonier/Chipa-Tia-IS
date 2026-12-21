import { memo, useEffect, useMemo, useRef, useState } from 'react'
import { post } from '../../cliente/api'
import { limitarPorcentaje, type BorradorVenta } from '../../cliente/borrador-venta'
import { useCategorias } from '../../cliente/catalogo'
import { mensajeDe } from '../../cliente/consultas'
import { Aviso, ConDatos } from '../../components/Estado'
import BotonIcono from '../../components/BotonIcono'
import { Icono } from '../../components/Iconos'
import { parteNueva, type ParteForm } from '../../components/PartesPago'
import type { calcularCobroFrente } from '../../cliente/cobro-frente'
import { gs, leerImporte, miles } from '../../shared/dinero'
import { MEDIOS_PAGO, NOMBRE_MEDIO_PAGO, type MedioPago, type ProductoVenta, type PuntoCaja } from '../../shared/tipos'
import SelectorProductos from '../sector/SelectorProductos'
import '../../styles/produccion.css'

export const CatalogoFrente = memo(function CatalogoFrente({ productos, carrito, agregar }: {
  productos: ProductoVenta[]
  carrito: Map<string, number>
  agregar: (producto: ProductoVenta) => void
}) {
  const categorias = useCategorias()
  const [mostrarSinStock, setMostrarSinStock] = useState(false)
  // La caja admite vender algo que ya se entregó pero aún no se cargó en stock.
  const { visibles, conProductos, hayOcultos } = useMemo(() => {
    const disponibles = productos.filter((p) => p.porKilo || p.sinStock || p.stock > 0)
    const lista = mostrarSinStock ? productos : disponibles
    const activas = categorias.lista.filter((c) => c.activo)
    const ids = new Set(activas.map((c) => c.id))
    const visibles = lista.map((p) => p.categoriaId && !ids.has(p.categoriaId) ? { ...p, categoriaId: null } : p)
    const usadas = new Set(visibles.map((p) => p.categoriaId))
    const conProductos = activas.filter((c) => usadas.has(c.id) || (c.sistema && usadas.has(null)))
    return { visibles, conProductos, hayOcultos: disponibles.length < productos.length }
  }, [productos, categorias.lista, mostrarSinStock])
  const quedan = (p: ProductoVenta) => p.stock - (carrito.get(p.id) ?? 0)
  return (
    <section className="prod-selector frente-selector" aria-label="Productos">
      <ConDatos consulta={categorias}>{() => (
        !visibles.length ? <p className="prod-tabla-nota">No hay productos con stock en esta caja.</p> : (
          <SelectorProductos conPortadas categorias={conProductos} productos={visibles} elegir={agregar} buscarGlobal
            marca={(id) => carrito.has(id) ? `× ${carrito.get(id)}` : null}
            detalle={(p) => p.porKilo ? 'Por kilo' : p.sinStock ? '' : quedan(p) > 0 ? `Quedan ${miles(quedan(p))}` : 'Sin stock cargado'} />
        )
      )}</ConDatos>
      {hayOcultos && (
        <label className="check frente-stock">
          <input type="checkbox" checked={mostrarSinStock} onChange={(e) => setMostrarSinStock(e.target.checked)} />
          Mostrar también productos sin stock cargado
        </label>
      )}
    </section>
  )
})

export function CantidadFrente({ id, nombre, cantidad, cambiar }: {
  id: string
  nombre: string
  cantidad: number
  cambiar: (cantidad: number) => void
}) {
  // Al borrar para reescribir, la línea conserva su valor hasta recibir otra cantidad válida.
  const [vacio, setVacio] = useState(false)
  return (
    <input id={id} className="frente-cantidad" aria-label={`Cantidad de ${nombre}`} inputMode="numeric" pattern="[0-9]*"
      value={vacio ? '' : cantidad} onFocus={(e) => e.currentTarget.select()}
      onChange={(e) => {
        const texto = e.target.value
        if (!/^\d*$/.test(texto)) return
        const n = Number(texto)
        setVacio(!n)
        if (n) cambiar(Math.min(n, 100_000))
      }}
      onBlur={() => setVacio(false)}
      onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur() }} />
  )
}

type Cliente = BorradorVenta['cliente']
export const varios: Cliente = { nombre: 'Varios', ruc: '1', direccion: '' }
export type EstadoCliente = 'listo' | 'buscando' | 'nuevo' | 'guardando'

export function ClienteFrente({ punto, cliente, elegir, estado, setEstado }: {
  punto: PuntoCaja
  cliente: Cliente
  elegir: (cliente: Cliente, conCliente: boolean) => void
  estado: EstadoCliente
  setEstado: (estado: EstadoCliente) => void
}) {
  const nombre = useRef<HTMLInputElement>(null)
  const [buscar, setBuscar] = useState('')
  const [alta, setAlta] = useState({ nombre: '', ruc: '' })
  const editando = estado === 'nuevo' || estado === 'guardando'
  const datos = editando ? alta : cliente
  useEffect(() => { if (editando) nombre.current?.focus() }, [editando])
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
    setEstado(valor.trim() ? 'buscando' : 'listo')
  }
  const seleccionar = (c: Cliente) => {
    cambiar('')
    elegir(c, c !== varios)
  }
  const iniciar = () => {
    cambiar('')
    setAlta({ nombre: '', ruc: '' })
    setError('')
    setEstado('nuevo')
  }
  const guardar = async () => {
    setEstado('guardando')
    setError('')
    try {
      const c = await post<Cliente>(`/ventas/clientes/nuevo?punto=${encodeURIComponent(punto)}`, alta)
      seleccionar(c)
    } catch (e) {
      setError(mensajeDe(e))
      setEstado('nuevo')
    }
  }
  return (
    <div className="frente-cliente">
      <div className="frente-par">
        <strong>Cliente</strong>
        {!editando && cliente.ruc !== '1' && <button type="button" className="btn-discreto" onClick={() => seleccionar(varios)}>Usar Varios</button>}
        {editando ? <button type="button" className="btn-discreto" onClick={() => { setError(''); setEstado('listo') }}>Cancelar</button>
          : <button type="button" className="btn-discreto" onClick={iniciar}>Nuevo cliente</button>}
      </div>
      <div className="frente-buscar">
        <input type="search" aria-label="Buscar cliente por RUC o nombre" placeholder="Buscar por RUC o nombre" autoComplete="off"
          disabled={editando} value={buscar} maxLength={150} onChange={(e) => cambiar(e.target.value)} />
        {texto && <div className="frente-resultados" aria-live="polite">
          {texto.length < 2 ? 'Mínimo 2 caracteres' : error ? <Aviso>{error}</Aviso> : !resultados ? 'Buscando…'
            : !resultados.length ? 'Sin coincidencias' : resultados.map((c, i) => (
              <button type="button" key={i} className="frente-par" onClick={() => seleccionar(c)}>
                <strong>{c.nombre}</strong><span>{c.ruc || c.direccion}</span>
              </button>
            ))}
        </div>}
      </div>
      <div className="frente-identidad">
        <label className="campo"><span>Nombre</span>
          <input ref={nombre} value={datos.nombre} maxLength={120} disabled={!editando} autoComplete="off"
            onChange={(e) => { setError(''); setAlta({ ...alta, nombre: e.target.value }) }} />
        </label>
        <label className="campo"><span>RUC / CI</span>
          <input value={datos.ruc} maxLength={30} disabled={!editando} autoComplete="off"
            onChange={(e) => { setError(''); setAlta({ ...alta, ruc: e.target.value }) }} />
        </label>
      </div>
      {editando && <div className="frente-alta">
        <Aviso>{error}</Aviso>
        <button type="button" className="btn-primario" disabled={!alta.nombre.trim() || !alta.ruc.trim()} onClick={guardar}>Guardar</button>
      </div>}
    </div>
  )
}

const mediosFrente = MEDIOS_PAGO.filter((m) => m !== 'cheque')

function PagosFrente({ partes, cambiar, enMesa }: {
  partes: ParteForm[]; cambiar: (partes: ParteForm[]) => void; enMesa: boolean
}) {
  const medios = enMesa ? MEDIOS_PAGO : mediosFrente
  // El diálogo elige el foco al abrirse con showModal(), después de montar los campos.
  const efectivo = partes.findIndex((p) => p.medio === 'efectivo')
  const editar = (i: number, cambio: Partial<ParteForm>) => cambiar(partes.map((p, j) => i === j ? { ...p, ...cambio } : p))
  const agregar = () => {
    const medio = medios.find((m) => !partes.some((p) => p.medio === m)) ?? 'tarjeta'
    cambiar([...partes, parteNueva(medio)])
  }
  return (
    <div className={`frente-medios${partes.length > 1 ? ' varios' : ''}`}>
      <div className="frente-medio suave chico" aria-hidden="true"><span>Medio de pago</span><span>Monto</span></div>
      {partes.map((p, i) => (
        <div className="frente-medio" key={p.clave}>
          <select aria-label={`Medio de pago ${i + 1}`} value={p.medio} onChange={(e) => editar(i, { medio: e.target.value as MedioPago, banco: '', chequeNumero: '' })}>
            {medios.map((m) => <option key={m} value={m}>{NOMBRE_MEDIO_PAGO[m]}</option>)}
          </select>
          <input aria-label={`Monto ${i + 1}`} inputMode="numeric" autoComplete="off" placeholder="0"
            ref={(campo) => { if (campo) campo.autofocus = i === efectivo }}
            value={p.importe ? miles(p.importe) : ''} onFocus={(e) => e.currentTarget.select()}
            onChange={(e) => editar(i, { importe: leerImporte(e.target.value) })} />
          {partes.length > 1 && <BotonIcono icono="cancelar" texto={`Quitar medio de pago ${i + 1}`}
            onClick={() => cambiar(partes.filter((x) => x.clave !== p.clave))} />}
          {enMesa && (p.medio === 'cheque' || p.medio === 'transferencia') && (
            <div className="frente-banco">
              <label className="campo"><span>Banco{p.medio === 'transferencia' && ' (opcional)'}</span>
                <input required={p.medio === 'cheque'} value={p.banco} maxLength={60} onChange={(e) => editar(i, { banco: e.target.value })} />
              </label>
              {p.medio === 'cheque' && <label className="campo"><span>N° de cheque</span>
                <input value={p.chequeNumero} maxLength={30} onChange={(e) => editar(i, { chequeNumero: e.target.value })} />
              </label>}
            </div>
          )}
        </div>
      ))}
      <button type="button" className="btn-discreto" disabled={partes.length >= 10} onClick={agregar}>
        <Icono nombre="mas" /> Agregar medio de pago
      </button>
    </div>
  )
}

/** La venta directa y el cobro de una mesa usan los mismos importes y cálculo de vuelto. */
export function PagoFacturacion({ total, cobro, partes, cambiar, enMesa = false }: {
  total: number; cobro: ReturnType<typeof calcularCobroFrente>; partes: ParteForm[]; cambiar: (partes: ParteForm[]) => void; enMesa?: boolean
}) {
  return (
    <>
      <div className="total-compra" aria-live="polite"><span>Total a cobrar</span><strong>{gs(total)}</strong></div>
      {total > 0 && <PagosFrente partes={partes} cambiar={cambiar} enMesa={enMesa} />}
      <div className="frente-resumen" aria-live="polite">
        <div className="frente-par frente-abonado"><span>Total abonado</span><strong>{gs(cobro.abonado)}</strong></div>
        <div className="frente-par vuelto"><span>Vuelto</span><strong>{gs(cobro.vuelto)}</strong></div>
      </div>
    </>
  )
}

export function DescuentoFrente({ porcentaje, personalizado, cambiar, pideMotivo, motivo, cambiarMotivo }: {
  pideMotivo: boolean
  motivo: string
  cambiarMotivo: (valor: string) => void
  porcentaje: number
  personalizado: boolean
  cambiar: (valor: number, personalizado: boolean) => void
}) {
  const [vacio, setVacio] = useState(false)
  const campo = useRef<HTMLInputElement>(null)
  useEffect(() => { if (personalizado) campo.current?.select() }, [personalizado])
  const opciones = [0, 10, 20, null]
  const permiteMotivo = pideMotivo || personalizado
  return (
    <>
      <strong>Descuento</strong>
      <div className="frente-descuento" role="group" aria-label="Descuento">
        <div className="chips">
          {opciones.map((n) => {
            const activo = personalizado ? n === null : n === porcentaje
            return <button key={n ?? 'otro'} type="button" aria-pressed={activo} className={activo ? 'chip activo' : 'chip'}
              onClick={() => {
                if (activo) return
                setVacio(false)
                cambiar(n ?? 0, n === null)
              }}>
              {n === null ? 'Personalizado' : n === 0 ? 'Sin descuento' : `${n} %`}
            </button>
          })}
        </div>
        <label className="campo frente-porcentaje">
          <span>Porcentaje</span>
          <input ref={campo} type="number" inputMode="decimal" min={0} max={100} step="any" disabled={!personalizado}
            value={vacio ? '' : porcentaje} onFocus={(e) => e.currentTarget.select()}
            onChange={(e) => {
              setVacio(!e.target.value)
              cambiar(limitarPorcentaje(e.target.valueAsNumber), true)
            }} onBlur={() => setVacio(false)} />
          <span aria-hidden="true" className="frente-signo">%</span>
        </label>
      </div>
      <label className="campo">
        <span>Motivo</span>
        <input disabled={!permiteMotivo} required={pideMotivo} value={permiteMotivo ? motivo : ''} maxLength={200}
          onChange={(e) => cambiarMotivo(e.target.value)} />
      </label>
    </>
  )
}
