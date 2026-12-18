// C01–C03, E02–E04: el operador carga en un solo registro lo que usó (ENTRA: materia prima, o en los sectores con lotes sus lotes) y
// lo que salió (SALE: cada producto con su destino, un depósito de venta o uno frío). En los sectores con lotes (CH, CS, PN) el sistema le devuelve
// el código del lote de chipa. Pantalla en tres columnas pensada para tablet (Mati, 2026-12-18).
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { post } from '../../cliente/api'
import { useCategorias, useDepositos } from '../../cliente/catalogo'
import { useAccion, useConsulta } from '../../cliente/consultas'
import { Aviso, Cargando, ConDatos } from '../../components/Estado'
import { useSector, useSectorActivo } from '../../components/Layout'
import ImagenProducto, { SinFoto } from '../../components/ImagenProducto'
import Modal from '../../components/Modal'
import { Icono } from '../../components/Iconos'
import { IconoProduccion } from '../../components/Iconos'
import Volver from '../../components/Volver'
import { cifra } from '../../shared/dinero'
import { diaPY, fechaHoraPY, turnoActual } from '../../shared/hora'
import { cantidadConUnidad, CATEGORIA_MATERIA_PRIMA, DEPOSITO, textoUsoMP, type LoteMP, type PedidoProduccion, type Produccion as Registro, type Producto, type StockFila, type Turno } from '../../shared/tipos'
import { leerCantidad } from './Lotes'
import '../../styles/produccion.css'
import BotonIcono from '../../components/BotonIcono'

/** Etiquetas de las dos cantidades: Chipería habla de horno y congelador (E04). */
const etiquetas = (conLotes: boolean) =>
  conLotes
    ? { cocinado: 'Horno (venta)', guardado: 'Congelador', cocinadoCorto: 'al horno', guardadoCorto: 'al congelador' }
    : { cocinado: 'Cocinado', guardado: 'Guardado en frío', cocinadoCorto: 'cocinado', guardadoCorto: 'guardado' }

const NOMBRE_TURNO: Record<Turno, string> = { dia: 'Turno día', noche: 'Turno noche' }

export default function Produccion() {
  // Al cambiar de sector (administrador) el formulario empieza de cero.
  const sector = useSector()
  return <Formulario key={sector} />
}

/** Una fila de «Entra»: una materia prima (o, en Chipería, un lote de materia prima) y cuánto se usó, tal cual se escribió. */
interface FilaEntra { id: string; cantidad: string }
/** Una fila de «Sale»: un producto elaborado, cuánto y adónde va (un depósito de venta o uno frío). */
interface FilaSale { clave: number; productoId: string; cantidad: string; destino: string }
type Tabla = 'entra' | 'sale'

// Producción en dos tablas (Mati, 2026-12-18): a la izquierda lo que ENTRA (lo usado), en el medio el selector de
// productos por categoría y a la derecha lo que SALE (el resultado), cada fila con su destino. Se toca una de las dos
// tablas para elegir dónde se agrega lo que se toca en el medio; lo que no corresponde se bloquea con un aviso.
function Formulario() {
  const { id: sector, conLotes, nombre: nombreSector, prefijoLote } = useSectorActivo()
  const hoy = diaPY()
  // Lo que el sector elabora y compra, más toda la materia prima (para «Entra»).
  const productos = useConsulta<Producto[]>('/productos', { sector, materiaPrima: 'todas' })
  const lotes = useConsulta<LoteMP[]>(conLotes ? '/lotes-mp' : null, { disponibles: true })
  const stock = useConsulta<StockFila[]>(conLotes ? null : '/stock', { sector })
  const deHoy = useConsulta<Registro[]>('/producciones', { sector, desde: hoy, hasta: hoy })
  const depositos = useDepositos()
  const categorias = useCategorias()
  // Adónde puede ir lo que sale: un depósito de venta o uno frío (no Materia prima).
  const frios = depositos.almacenes.filter((d) => d.id !== DEPOSITO.materiaPrima)
  const friosPorDefecto = frios.find((d) => d.id === DEPOSITO.frio)?.id ?? frios[0]?.id ?? DEPOSITO.frio
  const esVenta = (id: string) => depositos.venta.some((d) => d.id === id)

  const [turno, setTurno] = useState<Turno>(() => turnoActual())
  const [tabla, setTabla] = useState<Tabla>('entra')
  const [categoria, setCategoria] = useState<string | null>(null)
  const [buscar, setBuscar] = useState('')
  const [entra, setEntra] = useState<FilaEntra[]>([])
  const [sale, setSale] = useState<FilaSale[]>([])
  const [confirmando, setConfirmando] = useState(false)
  const [listo, setListo] = useState<Registro | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const avisar = useAvisoFlotante()
  const guardarProduccion = useAccion((p: PedidoProduccion) => post<Registro>('/producciones', p))

  const lista = (productos.datos ?? []).filter((p) => p.activo)
  const porId = new Map(lista.map((p) => [p.id, p]))
  const otros = categorias.lista.find((c) => c.sistema)?.id ?? ''
  const categoriaDe = (p: Producto) => p.categoriaId ?? otros
  const disponibles = (lotes.datos ?? []).filter((l) => l.disponible)
  const loteDe = (id: string) => disponibles.find((l) => l.id === id)
  /** Lo que hay en el stock de materia prima, o null si no se sabe (materia prima que el sector no compra). */
  const hayMP = (id: string): number | null => {
    const f = stock.datos?.find((x) => x.productoId === id)
    return f ? f.porDeposito[DEPOSITO.materiaPrima] ?? 0 : null
  }
  const amasadas = (deHoy.datos ?? []).map((p) => p.lote?.amasada ?? 0)
  const proximaAmasada = deHoy.datos ? Math.max(0, ...amasadas) + 1 : null
  const proximoLote = proximaAmasada !== null && prefijoLote ? `${prefijoLote}-${hoy.slice(2).replaceAll('-', '')}-${proximaAmasada}` : null
  const recibe = (depositoId: string, p: Producto) => p.sinStock || !!depositos.venta.find((d) => d.id === depositoId)?.categorias.includes(categoriaDe(p))
  /** Si el destino de venta no recibe la categoría del producto, el texto que lo dice; si no, null. */
  const problemaDestino = (f: FilaSale): string | null => {
    const p = porId.get(f.productoId)
    if (!p || !esVenta(f.destino) || recibe(f.destino, p)) return null
    const otro = depositos.venta.find((d) => d.id !== f.destino && recibe(d.id, p))
    return `${depositos.nombre(f.destino)} no recibe ${categorias.nombre(categoriaDe(p)) || 'Otros'}.${otro ? ` Elegí ${otro.nombre}.` : ''}`
  }

  // ---- Tocar en el medio ----
  const agregarProducto = (p: Producto) => {
    setAviso(null)
    if (tabla === 'entra') {
      if (p.tipo !== 'materia_prima') return avisar(`«${p.nombre}» no es materia prima: no va en ENTRA. Para el resultado, tocá la tabla SALE.`)
      if (conLotes) return avisar(`En ${nombreSector || 'este sector'} lo usado se elige por lote: entrá a «Materia prima» y tocá el lote de ${p.nombre}.`)
      if (entra.some((f) => f.id === p.id)) return avisar(`«${p.nombre}» ya está en ENTRA.`)
      setEntra((x) => [...x, { id: p.id, cantidad: '' }])
      return
    }
    if (p.tipo !== 'elaborado') {
      return avisar(`«${p.nombre}» ${p.tipo === 'materia_prima' ? 'es materia prima' : 'es de venta directa'}: no se produce, no va en SALE.${p.tipo === 'materia_prima' ? ' Para anotarla como usada, tocá la tabla ENTRA.' : ''}`)
    }
    const suyas = sale.filter((f) => f.productoId === p.id)
    const ventaLibre = !suyas.some((f) => esVenta(f.destino))
    const frioLibre = !p.sinStock && !suyas.some((f) => !esVenta(f.destino))
    if (!ventaLibre && !frioLibre) return avisar(`«${p.nombre}» ya está en SALE${p.sinStock ? '' : ' para la venta y para guardar'}.`)
    const venta = depositos.venta.find((d) => recibe(d.id, p))?.id ?? depositos.venta[0]?.id ?? DEPOSITO.venta
    setSale((x) => [...x, { clave: Date.now() + Math.random(), productoId: p.id, cantidad: '', destino: ventaLibre ? venta : friosPorDefecto }])
  }
  const agregarLote = (l: LoteMP) => {
    setAviso(null)
    if (tabla === 'sale') return avisar('Un lote de materia prima va en ENTRA (lo usado). Tocá la tabla ENTRA.')
    if (entra.some((f) => f.id === l.id)) return avisar(`El lote ${l.descripcion} ya está en ENTRA.`)
    setEntra((x) => [...x, { id: l.id, cantidad: '' }])
  }
  const cambiarDestino = (f: FilaSale, destino: string) => {
    const p = porId.get(f.productoId)
    const mismo = sale.some((o) => o.clave !== f.clave && o.productoId === f.productoId && esVenta(o.destino) === esVenta(destino))
    if (mismo) {
      return avisar(esVenta(destino)
        ? `«${p?.nombre}» ya tiene una fila que va a la venta. Sumá la cantidad en esa fila.`
        : `«${p?.nombre}» ya tiene una fila que va a un depósito frío. Sumá la cantidad en esa fila.`)
    }
    setAviso(null)
    setSale((x) => x.map((o) => (o.clave === f.clave ? { ...o, destino } : o)))
  }

  // ---- Lo que se manda ----
  const cantidadEntra = (f: FilaEntra) => leerCantidad(f.cantidad)
  const problemaEntra = (f: FilaEntra): string | null => {
    const n = cantidadEntra(f)
    const nombre = conLotes ? loteDe(f.id)?.descripcion ?? 'ese lote' : porId.get(f.id)?.nombre ?? 'esa materia prima'
    if (n === null) return `Cargá cuánto usaste de ${nombre}.`
    if (!Number.isFinite(n)) return 'La cantidad tiene que ser un número, por ejemplo 5 o 12,5.'
    if (n <= 0) return `La cantidad usada de ${nombre} tiene que ser mayor que cero.`
    const l = conLotes ? loteDe(f.id) : undefined
    if (l && n > l.saldo) return `Solo quedan ${cantidadConUnidad(l.saldo, l.unidad)} de ${l.descripcion}.`
    return null
  }
  const cantidadSale = (f: FilaSale) => {
    const n = Number(f.cantidad.trim() || '0')
    return Number.isInteger(n) && n >= 0 ? n : NaN
  }
  const conCantidad = sale.filter((f) => cantidadSale(f) > 0)
  const items = [...new Set(conCantidad.map((f) => f.productoId))].map((productoId) => {
    const filas = conCantidad.filter((f) => f.productoId === productoId)
    const v = filas.find((f) => esVenta(f.destino))
    const g = filas.find((f) => !esVenta(f.destino))
    return {
      productoId,
      cocinado: v ? cantidadSale(v) : 0,
      guardado: g ? cantidadSale(g) : 0,
      ...(v ? { depositoVentaId: v.destino } : {}),
      ...(g ? { depositoId: g.destino } : {}),
    }
  })

  /** Revisa todo antes de mostrar la confirmación; devuelve el problema o null. */
  const revisar = (): string | null => {
    if (!entra.length) return conLotes ? 'Cargá lo usado: tocá ENTRA y elegí los lotes de materia prima.' : 'Cargá lo usado: tocá ENTRA y elegí al menos una materia prima.'
    for (const f of entra) {
      const mal = problemaEntra(f)
      if (mal) return mal
    }
    const malSale = sale.find((f) => !Number.isFinite(cantidadSale(f)))
    if (malSale) return `La cantidad de ${porId.get(malSale.productoId)?.nombre} tiene que ser un número entero.`
    if (!items.length) return 'Cargá el resultado: tocá SALE, elegí los productos y escribí cuánto salió.'
    const malDestino = conCantidad.map(problemaDestino).find(Boolean)
    return malDestino ?? null
  }
  const pedirConfirmacion = () => {
    guardarProduccion.limpiarError()
    setListo(null)
    const mal = revisar()
    setAviso(mal)
    if (!mal) setConfirmando(true)
  }
  const guardar = async () => {
    const usados = entra.map((f) => ({ id: f.id, cantidad: cantidadEntra(f)! }))
    const r = await guardarProduccion.ejecutar({
      sector, turno, items,
      ...(conLotes ? { lotesMP: usados } : { materiaPrima: usados.map((u) => ({ productoId: u.id, cantidad: u.cantidad })) }),
    })
    if (r) {
      setConfirmando(false)
      setListo(r)
      setEntra([])
      setSale([])
      setCategoria(null)
      setBuscar('')
      setTabla('entra')
      stock.recargar()
      deHoy.recargar()
      if (conLotes) lotes.recargar()
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else if (conLotes) {
      lotes.recargar()
    }
  }

  // ---- El medio: categorías y, adentro, sus productos con lupa ----
  const enCategoria = (id: string) => lista.filter((p) => categoriaDe(p) === id)
  const esMP = (id: string) => id === CATEGORIA_MATERIA_PRIMA
  const cuantos = (id: string) => (conLotes && esMP(id) ? disponibles.length : enCategoria(id).length)
  const cats = categorias.lista.filter((c) => c.activo)
  const texto = buscar.trim().toLowerCase()
  const marca = (id: string): string | null =>
    entra.some((f) => f.id === id) ? 'en ENTRA' : sale.some((f) => f.productoId === id) ? 'en SALE' : null

  const nombreFilaEntra = (f: FilaEntra) => (conLotes ? loteDe(f.id)?.descripcion : porId.get(f.id)?.nombre) ?? '—'
  const unidadFilaEntra = (f: FilaEntra) => (conLotes ? loteDe(f.id)?.unidad : porId.get(f.id)?.unidad) ?? ''
  const destinoTexto = (id: string) => depositos.nombre(id)

  return (
    <>
      <Volver titulo="Registrar producción" icono={<IconoProduccion />} />
      {listo && (
        <div className="ok prod-confirmacion" role="status">
          <div>
            <strong>Producción guardada.</strong> {fechaHoraPY(listo.fecha)} · {listo.usuarioNombre} · {NOMBRE_TURNO[listo.turno].toLowerCase()}
          </div>
          {listo.lote && (
            <div className="prod-lote">
              <span>Lote</span>
              <strong>{listo.lote.codigo}</strong>
              <span className="suave chico">lote N° {listo.lote.amasada} de hoy</span>
            </div>
          )}
          <ul>
            {listo.items.map((i) => (
              <li key={i.productoId}>
                {i.productoNombre}:
                {i.cocinado > 0 && <> {cifra(i.cocinado)} a {depositos.nombre(i.depositoVentaId)}</>}
                {i.cocinado > 0 && i.guardado > 0 && ','}
                {i.guardado > 0 && <> {cifra(i.guardado)} a {depositos.nombre(i.depositoId)}</>}
              </li>
            ))}
          </ul>
          {!!listo.lote?.lotesMP.length && (
            <span className="chico">Materia prima: {listo.lote.lotesMP.map(textoUsoMP).join(' · ')}</span>
          )}
          {!listo.lote && listo.materiaPrima.length > 0 && (
            <span className="chico">
              Materia prima usada: {listo.materiaPrima.map((m) => `${m.productoNombre} (${cantidadConUnidad(m.cantidad, m.unidad)})`).join(' · ')}
            </span>
          )}
        </div>
      )}

      <div className="prod-barra">
        <div className="segmentado" role="group" aria-label="Turno">
          {(['dia', 'noche'] as Turno[]).map((t) => (
            <button key={t} type="button" className={turno === t ? 'activo' : ''} aria-pressed={turno === t} onClick={() => setTurno(t)}>
              {NOMBRE_TURNO[t]}
            </button>
          ))}
        </div>
        {!!deHoy.datos?.length && (
          <BotonIcono
            icono="abajo" className="en-texto" texto={`Ver ${deHoy.datos.length === 1 ? 'la carga' : `las ${deHoy.datos.length} cargas`} de hoy`}
            palabra={deHoy.datos.length === 1 ? 'Ver la carga de hoy' : 'Ver cargas de hoy'}
            onClick={() => document.getElementById('registros-hoy')?.scrollIntoView({ behavior: 'smooth' })}
          />
        )}
      </div>

      <div className="prod-tablero">
        {/* ENTRA: lo usado */}
        <section
          className={tabla === 'entra' ? 'prod-tabla prod-entra activa' : 'prod-tabla prod-entra'}
          aria-label="Entra: lo usado" onClick={() => setTabla('entra')}
        >
          <button type="button" className="prod-tabla-cabeza" aria-pressed={tabla === 'entra'} onClick={() => setTabla('entra')}>
            <strong>ENTRA · Lo usado</strong>
            <span>{tabla === 'entra' ? '● agregando acá' : 'tocá para agregar acá'}</span>
          </button>
          {conLotes && proximoLote && <p className="suave chico prod-tabla-nota">Va a quedar como lote {proximoLote} · elegí los lotes de materia prima</p>}
          <div className="prod-tabla-cuerpo">
            {entra.length === 0 ? (
              <p className="suave prod-vacia">
                {conLotes ? 'Tocá «Materia prima» en el medio y elegí los lotes usados.' : 'Tocá una categoría en el medio y elegí la materia prima usada.'}
              </p>
            ) : (
              <ul className="prod-filas">
                {entra.map((f) => {
                  const l = conLotes ? loteDe(f.id) : undefined
                  const mal = f.cantidad.trim() !== '' ? problemaEntra(f) : null
                  return (
                    <li key={f.id} className="prod-fila">
                      <div className="prod-fila-nombre">
                        <strong>{nombreFilaEntra(f)}</strong>
                        <span className={mal ? 'error chico' : 'suave chico'}>
                          {mal ?? (l ? `quedan ${cantidadConUnidad(l.saldo, l.unidad)}` : hayMP(f.id) !== null ? `hay ${cantidadConUnidad(hayMP(f.id)!, unidadFilaEntra(f))}` : '')}
                        </span>
                      </div>
                      <label className="prod-cantidad">
                        <span className="solo-lector">Cuánto usaste de {nombreFilaEntra(f)}</span>
                        <input
                          type="text" inputMode="decimal" autoComplete="off" placeholder="0" value={f.cantidad} aria-invalid={!!mal}
                          onChange={(e) => { setAviso(null); setEntra((x) => x.map((o) => (o.id === f.id ? { ...o, cantidad: e.target.value } : o))) }}
                        />
                        <span>{unidadFilaEntra(f)}</span>
                      </label>
                      <BotonIcono icono="cancelar" texto={`Sacar ${nombreFilaEntra(f)}`} tono="peligro" onClick={() => setEntra((x) => x.filter((o) => o.id !== f.id))} />
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
          <p className="suave chico prod-tabla-pie">
            {entra.length ? `${entra.length} ${entra.length === 1 ? 'fila' : 'filas'} · ` : ''}se descuenta del stock de materia prima
          </p>
        </section>

        {/* El selector: categorías y sus productos */}
        <section className="prod-selector" aria-label="Productos">
          {categoria === null ? (
            <>
              <h2 className="prod-selector-titulo">Elegí una categoría</h2>
              <div className="prod-selector-cuerpo">
                <ConDatos consulta={categorias}>
                  {() => (
                    <div className="prod-cuadros">
                      {cats.map((c) => (
                        <button key={c.id} type="button" className="prod-cuadro prod-categoria" onClick={() => { setCategoria(c.id); setBuscar('') }}>
                          <strong>{c.nombre}</strong>
                          <span className="suave chico">{productos.datos ? `${cuantos(c.id)} ${conLotes && esMP(c.id) ? (cuantos(c.id) === 1 ? 'lote' : 'lotes') : cuantos(c.id) === 1 ? 'producto' : 'productos'}` : ''}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </ConDatos>
              </div>
            </>
          ) : (
            <>
              <div className="prod-selector-titulo">
                <BotonIcono icono="volver" texto="Volver a las categorías" palabra="Categorías" onClick={() => setCategoria(null)} />
                <h2>{categorias.nombre(categoria)}</h2>
              </div>
              <label className="prod-lupa">
                <Icono nombre="buscar" />
                <input type="search" placeholder="Buscar por nombre" aria-label={`Buscar en ${categorias.nombre(categoria)}`} value={buscar} onChange={(e) => setBuscar(e.target.value)} />
              </label>
              <div className="prod-selector-cuerpo">
                {conLotes && esMP(categoria) ? (
                  <ConDatos consulta={lotes}>
                    {() => {
                      const visibles = disponibles.filter((l) => !texto || l.descripcion.toLowerCase().includes(texto))
                      if (!disponibles.length) {
                        return <p className="suave">No hay lotes de materia prima disponibles. <Link className="btn-discreto chico" to="/sector/lotes">Cargalos en Materia prima y lotes</Link>.</p>
                      }
                      if (!visibles.length) return <p className="suave">Ningún lote coincide con “{buscar.trim()}”.</p>
                      return (
                        <div className="prod-cuadros">
                          {visibles.map((l) => {
                            const p = l.productoId ? porId.get(l.productoId) : undefined
                            const m = marca(l.id)
                            return (
                              <button key={l.id} type="button" className={m ? 'prod-cuadro marcado' : 'prod-cuadro'} onClick={() => agregarLote(l)}>
                                {p ? <ImagenProducto id={p.id} nombre={p.nombre} imagen={p.imagen} /> : <SinFoto nombre={l.insumo} />}
                                <span className="prod-cuadro-nombre">{l.descripcion}</span>
                                <span className={m ? 'prod-cuadro-marca' : 'suave chico'}>{m ? `✓ ${m}` : `quedan ${cantidadConUnidad(l.saldo, l.unidad)}`}</span>
                              </button>
                            )
                          })}
                        </div>
                      )
                    }}
                  </ConDatos>
                ) : (
                  <ConDatos consulta={productos}>
                    {() => {
                      const todos = enCategoria(categoria)
                      const visibles = todos.filter((p) => !texto || p.nombre.toLowerCase().includes(texto) || p.codigo.toLowerCase().includes(texto))
                      if (!todos.length) return <p className="suave">Esta categoría no tiene productos para este sector.</p>
                      if (!visibles.length) return <p className="suave">Ningún producto coincide con “{buscar.trim()}”.</p>
                      return (
                        <div className="prod-cuadros">
                          {visibles.map((p) => {
                            const m = marca(p.id)
                            return (
                              <button key={p.id} type="button" className={m ? 'prod-cuadro marcado' : 'prod-cuadro'} onClick={() => agregarProducto(p)}>
                                <ImagenProducto id={p.id} nombre={p.nombre} imagen={p.imagen} />
                                <span className="prod-cuadro-nombre">{p.nombre}</span>
                                {m && <span className="prod-cuadro-marca">✓ {m}</span>}
                              </button>
                            )
                          })}
                        </div>
                      )
                    }}
                  </ConDatos>
                )}
              </div>
            </>
          )}
          <div className="prod-selector-pie">
            <p className="suave chico">Lo que toques se agrega en <strong>{tabla === 'entra' ? 'ENTRA' : 'SALE'}</strong> (la tabla marcada).</p>
            <Aviso>{aviso}</Aviso>
            <button type="button" className="btn-primario prod-guardar" onClick={pedirConfirmacion} disabled={guardarProduccion.enviando}>
              Guardar producción
            </button>
          </div>
        </section>

        {/* SALE: el resultado */}
        <section
          className={tabla === 'sale' ? 'prod-tabla prod-sale activa' : 'prod-tabla prod-sale'}
          aria-label="Sale: el resultado" onClick={() => setTabla('sale')}
        >
          <button type="button" className="prod-tabla-cabeza" aria-pressed={tabla === 'sale'} onClick={() => setTabla('sale')}>
            <strong>SALE · Resultado</strong>
            <span>{tabla === 'sale' ? '● agregando acá' : 'tocá para agregar acá'}</span>
          </button>
          <div className="prod-tabla-cuerpo">
            {sale.length === 0 ? (
              <p className="suave prod-vacia">Tocá esta tabla, después una categoría en el medio, y elegí lo que salió.</p>
            ) : (
              <ul className="prod-filas">
                {sale.map((f) => {
                  const p = porId.get(f.productoId)
                  const mal = problemaDestino(f) ?? (Number.isFinite(cantidadSale(f)) ? null : 'Tiene que ser un número entero.')
                  return (
                    <li key={f.clave} className="prod-fila prod-fila-sale">
                      <div className="prod-fila-nombre">
                        <strong>{p?.nombre ?? '—'}</strong>
                        {mal && <span className="error chico">{mal}</span>}
                      </div>
                      <label className="prod-cantidad">
                        <span className="solo-lector">Cuánto salió de {p?.nombre}</span>
                        <input
                          type="text" inputMode="numeric" autoComplete="off" placeholder="0" value={f.cantidad}
                          onChange={(e) => { setAviso(null); setSale((x) => x.map((o) => (o.clave === f.clave ? { ...o, cantidad: e.target.value.replace(/\D/g, '') } : o))) }}
                        />
                      </label>
                      <label className="prod-destino">
                        <span className="solo-lector">Destino de {p?.nombre}</span>
                        <select value={f.destino} onChange={(e) => cambiarDestino(f, e.target.value)} aria-invalid={!!problemaDestino(f)}>
                          <optgroup label="Venta">
                            {depositos.venta.map((d) => <option key={d.id} value={d.id}>{d.nombre}</option>)}
                          </optgroup>
                          {!p?.sinStock && (
                            <optgroup label={conLotes ? 'Congelador / depósito frío' : 'Depósito frío'}>
                              {frios.map((d) => <option key={d.id} value={d.id}>{d.nombre}</option>)}
                            </optgroup>
                          )}
                        </select>
                      </label>
                      <BotonIcono icono="cancelar" texto={`Sacar ${p?.nombre}`} tono="peligro" onClick={() => setSale((x) => x.filter((o) => o.clave !== f.clave))} />
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
          <p className="prod-tabla-pie prod-total">{textoTotal(conCantidad.map((f) => ({ n: cantidadSale(f), destino: destinoTexto(f.destino) })))}</p>
        </section>
      </div>

      {confirmando && (
        <Modal titulo="¿Guardar esta producción?" alCerrar={() => { if (!guardarProduccion.enviando) setConfirmando(false) }}>
          <div className="prod-resumen">
            <p>{NOMBRE_TURNO[turno]}{conLotes && proximoLote ? ` · lote ${proximoLote}` : ''}</p>
            <h3 className="prod-resumen-entra">Entra (se descuenta)</h3>
            <ul>{entra.map((f) => <li key={f.id}>{nombreFilaEntra(f)}: {cantidadConUnidad(cantidadEntra(f)!, unidadFilaEntra(f))}</li>)}</ul>
            <h3 className="prod-resumen-sale">Sale (se suma)</h3>
            <ul>
              {[...new Set(conCantidad.map((f) => f.destino))].map((d) => (
                <li key={d}>
                  <strong>{destinoTexto(d)}:</strong>{' '}
                  {conCantidad.filter((f) => f.destino === d).map((f) => `${porId.get(f.productoId)?.nombre} ${cifra(cantidadSale(f))}`).join(' · ')}
                </li>
              ))}
            </ul>
          </div>
          <Aviso>{guardarProduccion.error}</Aviso>
          <div className="prod-confirmar-botones">
            <button type="button" className="btn-secundario" onClick={() => setConfirmando(false)} disabled={guardarProduccion.enviando}>Volver</button>
            <button type="button" className="btn-primario" onClick={() => void guardar()} disabled={guardarProduccion.enviando}>
              {guardarProduccion.enviando ? 'Guardando…' : 'Sí, guardar'}
            </button>
          </div>
        </Modal>
      )}

      <h2 id="registros-hoy">Registros de hoy</h2>
      <RegistrosDeHoy consulta={deHoy} conLotes={conLotes} nombreDeposito={depositos.nombre} />
      {avisar.elemento}
    </>
  )
}

/** «Total: 340 · Venta frente 210 · Cámara 1 130». */
function textoTotal(filas: { n: number; destino: string }[]): string {
  if (!filas.length) return 'Todavía no hay resultado.'
  const por = new Map<string, number>()
  for (const f of filas) por.set(f.destino, (por.get(f.destino) ?? 0) + f.n)
  return `Total: ${cifra(filas.reduce((s, f) => s + f.n, 0))} · ${[...por].map(([d, n]) => `${d} ${cifra(n)}`).join(' · ')}`
}

/** Aviso que aparece abajo unos segundos cuando algo no se puede agregar (Mati: «se bloquea y salta un mensaje»). */
function useAvisoFlotante() {
  const [texto, setTexto] = useState<string | null>(null)
  const reloj = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(reloj.current), [])
  const avisar = (t: string) => {
    setTexto(t)
    window.clearTimeout(reloj.current)
    reloj.current = window.setTimeout(() => setTexto(null), 4500)
  }
  avisar.elemento = texto ? <div className="prod-aviso-flotante" role="alert" onClick={() => setTexto(null)}>{texto}</div> : null
  return avisar
}

function RegistrosDeHoy({ consulta, conLotes, nombreDeposito }: {
  consulta: { datos: Registro[] | undefined; error: string | null; cargando: boolean }
  conLotes: boolean
  nombreDeposito: (id: string) => string
}) {
  const et = etiquetas(conLotes)
  if (consulta.error) return <Aviso>{consulta.error}</Aviso>
  if (!consulta.datos) return <Cargando />
  if (!consulta.datos.length) return <p className="suave">Todavía no hay cargas hoy.</p>
  return (
    <div className="prod-dia">
      {consulta.datos.map((p) => (
        <div className="prod-registro" key={p.id}>
          <div className="cabeza">
            <strong>{fechaHoraPY(p.fecha).split(' ')[1]}</strong>
            <span className="suave chico">{NOMBRE_TURNO[p.turno]} · {p.usuarioNombre}</span>
            {p.lote && <span className="chip">{p.lote.codigo}</span>}
          </div>
          <ul>
            {p.items.map((i) => (
              <li key={i.productoId}>
                {i.productoNombre}: {cifra(i.cocinado)} {et.cocinadoCorto}
                {i.cocinado > 0 && <span className="suave chico"> ({nombreDeposito(i.depositoVentaId)})</span>}
                {' · '}{cifra(i.guardado)} {et.guardadoCorto}
                {i.guardado > 0 && <span className="suave chico"> ({nombreDeposito(i.depositoId)})</span>}
              </li>
            ))}
          </ul>
          {p.corregidoEn && (
            <span className="prod-corregido">Corregido por {p.corregidoPorNombre} el {fechaHoraPY(p.corregidoEn)}</span>
          )}
        </div>
      ))}
    </div>
  )
}
