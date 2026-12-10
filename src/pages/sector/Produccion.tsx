// C01–C03, E02–E04: el operador carga en un solo registro todo lo que produjo, con lo cocinado
// (o al horno) y lo guardado en frío (o al congelador). En Chipería elige los lotes de materia prima
// y el sistema le devuelve el código del lote de chipa. Lo cocinado (horno) va a un depósito de venta: «Venta frente» (por
// defecto, de ahí lo descuenta la caja) o «Venta comedor». Lo guardado va al almacén que se elija por producto.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { post } from '../../cliente/api'
import { useCategorias, useDepositos } from '../../cliente/catalogo'
import { useAccion, useConsulta } from '../../cliente/consultas'
import { Aviso, Cargando, ConDatos } from '../../components/Estado'
import { useSector, useSectorActivo } from '../../components/Layout'
import Numero from '../../components/Numero'
import { IconoProduccion } from '../../components/Iconos'
import Volver from '../../components/Volver'
import { cifra } from '../../shared/dinero'
import { diaPY, fechaHoraPY, turnoActual } from '../../shared/hora'
import { cantidadConUnidad, DEPOSITO, textoUsoMP, type LoteMP, type PedidoProduccion, type Produccion as Registro, type Producto, type StockFila, type Turno } from '../../shared/tipos'
import { leerCantidad } from './Lotes'
import '../../styles/produccion.css'
import BotonIcono from '../../components/BotonIcono'

type Cantidades = Record<string, { cocinado: number; guardado: number; depositoId: string }>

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

function Formulario() {
  const { id: sector, conLotes } = useSectorActivo()
  const hoy = diaPY()
  const productos = useConsulta<Producto[]>('/productos', { sector })
  const lotes = useConsulta<LoteMP[]>(conLotes ? '/lotes-mp' : null, { disponibles: true })
  // Los sectores sin lotes anotan la materia prima que usaron (opcional): sale del depósito Materia prima.
  const stock = useConsulta<StockFila[]>(conLotes ? null : '/stock', { sector })
  const deHoy = useConsulta<Registro[]>('/producciones', { sector, desde: hoy, hasta: hoy })
  const depositos = useDepositos()
  // Adónde puede ir lo guardado: los almacenes (menos Materia prima). Lo cocinado va a un depósito de venta.
  const destinos = depositos.almacenes.filter((d) => d.id !== DEPOSITO.materiaPrima)
  const porDefecto = destinos.find((d) => d.id === DEPOSITO.frio)?.id ?? destinos[0]?.id ?? DEPOSITO.frio
  const categorias = useCategorias()
  // I4: cada depósito de venta recibe solo sus categorías. Se ofrecen los que reciben algo de lo que produce el sector
  // (a Chipería no le sirve Venta comedor) y, si no se elige, el que recibe más de sus productos.
  const [ventaPedida, setVentaId] = useState<string>('')

  const [turno, setTurno] = useState<Turno>(() => turnoActual())
  const [cant, setCant] = useState<Cantidades>({})
  const [lotesMP, setLotesMP] = useState<string[]>([])
  /** Lo escrito en la cantidad usada de cada lote de materia prima (E03), tal cual lo tipeó el operador. */
  const [usado, setUsado] = useState<Record<string, string>>({})
  /** Materia prima usada en los sectores sin lotes, tal cual la escribió el operador. */
  const [usadoMP, setUsadoMP] = useState<Record<string, string>>({})
  const [buscar, setBuscar] = useState('')
  const [listo, setListo] = useState<Registro | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const guardarProduccion = useAccion((p: PedidoProduccion) => post<Registro>('/producciones', p))

  const et = etiquetas(conLotes)
  const activos = (productos.datos ?? []).filter((p) => p.activo && p.tipo === 'elaborado')
  const otros = categorias.lista.find((c) => c.sistema)?.id ?? ''
  const recibe = (d: { categorias: string[] } | undefined, p: Producto) => p.sinStock || !d || d.categorias.includes(p.categoriaId ?? otros)
  const cuantos = (d: { categorias: string[] }) => activos.filter((p) => !p.sinStock && recibe(d, p)).length
  const ventasUtiles = depositos.venta.filter((d) => !activos.length || !categorias.datos || cuantos(d) > 0)
  const ventas = ventasUtiles.length ? ventasUtiles : depositos.venta
  const ventaId = ventas.find((d) => d.id === ventaPedida)?.id
    ?? [...ventas].sort((a, b) => cuantos(b) - cuantos(a))[0]?.id ?? DEPOSITO.venta
  const ventaElegida = depositos.venta.find((d) => d.id === ventaId)
  /** «Venta comedor no recibe Chipas y bocaditos. Elegí Venta frente.» si algo de lo del horno no va ahí; si no, null. */
  const problemaVenta = (lista: { productoId: string; cocinado: number }[]): string | null => {
    const fuera = lista.map((i) => activos.find((p) => p.id === i.productoId)).filter((p): p is Producto => !!p && !recibe(ventaElegida, p))
      .filter((p) => (lista.find((i) => i.productoId === p.id)?.cocinado ?? 0) > 0)
    if (!fuera.length || !ventaElegida) return null
    const cats = [...new Set(fuera.map((p) => categorias.nombre(p.categoriaId ?? otros) || 'Otros'))]
    const otro = depositos.venta.find((d) => d.id !== ventaElegida.id && fuera.every((p) => recibe(d, p)))
    const texto = cats.length > 1 ? `${cats.slice(0, -1).join(', ')} ni ${cats[cats.length - 1]}` : cats[0]
    return `${ventaElegida.nombre} no recibe ${texto}. ${otro ? `Elegí ${otro.nombre}.` : 'Pedile al administrador que sume la categoría a un depósito de venta.'}`
  }
  const materiasPrimas = conLotes ? [] : (productos.datos ?? []).filter((p) => p.activo && p.tipo === 'materia_prima')
  const hayMP = (id: string) => stock.datos?.find((f) => f.productoId === id)?.porDeposito[DEPOSITO.materiaPrima] ?? 0
  const mpUsadas = materiasPrimas
    .map((p) => ({ p, n: leerCantidad(usadoMP[p.id] ?? '') }))
    .filter((x): x is { p: Producto; n: number } => x.n !== null)
  const disponibles = (lotes.datos ?? []).filter((l) => l.disponible)
  const elegidos = lotesMP.filter((id) => disponibles.some((l) => l.id === id))
  const lotesElegidos = elegidos.map((id) => disponibles.find((l) => l.id === id)!)
  const cantidadUsada = (l: LoteMP) => leerCantidad(usado[l.id] ?? '')
  /** Qué está mal con la cantidad de un lote elegido, o null si está bien. */
  const problemaCantidad = (l: LoteMP): string | null => {
    const n = cantidadUsada(l)
    if (n === null) return `Cargá cuánto usaste de ${l.descripcion}.`
    if (!Number.isFinite(n)) return 'La cantidad tiene que ser un número, por ejemplo 5 o 12,5.'
    if (n <= 0) return 'La cantidad tiene que ser mayor que cero.'
    if (n > l.saldo) return `Solo quedan ${cantidadConUnidad(l.saldo, l.unidad)} de ${l.descripcion}.`
    return null
  }
  const amasadas = (deHoy.datos ?? []).map((p) => p.lote?.amasada ?? 0)
  const proximaAmasada = deHoy.datos ? Math.max(0, ...amasadas) + 1 : null

  const valor = (id: string) => cant[id] ?? { cocinado: 0, guardado: 0, depositoId: porDefecto }
  const conValor = (id: string) => valor(id).cocinado + valor(id).guardado > 0
  const setValor = (id: string, campo: 'cocinado' | 'guardado', n: number) => {
    setAviso(null)
    setCant((c) => ({ ...c, [id]: { ...valor(id), ...c[id], [campo]: n } }))
  }
  const setDeposito = (id: string, depositoId: string) => {
    setAviso(null)
    setCant((c) => ({ ...c, [id]: { ...valor(id), ...c[id], depositoId } }))
  }
  const items = activos.filter((p) => conValor(p.id)).map((p) => ({ productoId: p.id, ...valor(p.id) }))
  const texto = buscar.trim().toLowerCase()
  const visibles = activos.filter((p) => !texto || p.nombre.toLowerCase().includes(texto) || conValor(p.id))

  const guardar = async () => {
    setAviso(null)
    setListo(null)
    guardarProduccion.limpiarError()
    if (!items.length) return setAviso('Cargá al menos una cantidad.')
    const malVenta = problemaVenta(items)
    if (malVenta) return setAviso(malVenta)
    if (conLotes && !elegidos.length) return setAviso('Elegí los lotes de materia prima usados.')
    const mala = conLotes ? lotesElegidos.find((l) => problemaCantidad(l)) : undefined
    if (mala) return setAviso(problemaCantidad(mala))
    const malaMP = mpUsadas.find((x) => !Number.isFinite(x.n) || x.n < 0)
    if (malaMP) return setAviso(`Revisá cuánto usaste de ${malaMP.p.nombre}: tiene que ser un número, por ejemplo 5 o 12,5.`)
    const lotesUsados = lotesElegidos.map((l) => ({ id: l.id, cantidad: cantidadUsada(l)! }))
    const materiaPrima = mpUsadas.filter((x) => x.n > 0).map((x) => ({ productoId: x.p.id, cantidad: x.n }))
    const r = await guardarProduccion.ejecutar({
      sector, turno, items, depositoVentaId: ventaId, ...(conLotes ? { lotesMP: lotesUsados } : materiaPrima.length ? { materiaPrima } : {}),
    })
    if (r) {
      setListo(r)
      setCant({})
      setLotesMP([])
      setUsado({})
      setUsadoMP({})
      stock.recargar()
      setBuscar('')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else if (conLotes) {
      // Si un lote se bloqueó o venció mientras tanto, la lista se actualiza y deja de mostrarlo.
      lotes.recargar()
    }
  }

  const error = aviso ?? guardarProduccion.error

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
              <span className="suave chico">amasada N° {listo.lote.amasada} de hoy</span>
            </div>
          )}
          <ul>
            {listo.items.map((i) => (
              <li key={i.productoId}>
                {i.productoNombre}: {cifra(i.cocinado)} {et.cocinadoCorto}, {cifra(i.guardado)} {et.guardadoCorto}
                {i.guardado > 0 && <> (a {depositos.nombre(i.depositoId)})</>}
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

      <div className="tarjeta prod-turno">
        <div className="segmentado" role="group" aria-label="Turno">
          {(['dia', 'noche'] as Turno[]).map((t) => (
            <button key={t} type="button" className={turno === t ? 'activo' : ''} aria-pressed={turno === t} onClick={() => setTurno(t)}>
              {NOMBRE_TURNO[t]}
            </button>
          ))}
        </div>
        {conLotes && (
          <div className="campo prod-lotes-mp">
            <span>
              Lotes de materia prima usados
              {proximaAmasada !== null && <> · amasada N° {proximaAmasada} de hoy</>}
            </span>
            <ConDatos consulta={lotes}>
              {() =>
                disponibles.length === 0 ? (
                  <p className="suave">
                    No hay lotes de materia prima disponibles. <Link className="btn-discreto chico" to="/sector/lotes">Cargalos en Materia prima y lotes</Link>.
                  </p>
                ) : (
                  <>
                  <div className="chips">
                    {disponibles.map((l) => {
                      const activo = lotesMP.includes(l.id)
                      return (
                        <button
                          key={l.id}
                          type="button"
                          className={activo ? 'chip activo' : 'chip'}
                          aria-pressed={activo}
                          onClick={() => {
                            setAviso(null)
                            setLotesMP((s) => (s.includes(l.id) ? s.filter((x) => x !== l.id) : [...s, l.id]))
                            setUsado((u) => (l.id in u ? Object.fromEntries(Object.entries(u).filter(([k]) => k !== l.id)) : u))
                          }}
                        >
                          {l.descripcion}
                        </button>
                      )
                    })}
                  </div>
                  {lotesElegidos.length > 0 && (
                    <div className="prod-consumos">
                      <span className="suave chico">Cuánto usaste de cada uno</span>
                      {lotesElegidos.map((l) => {
                        const n = cantidadUsada(l)
                        const pasa = n !== null && Number.isFinite(n) && n > l.saldo
                        return (
                          <div className="prod-consumo" key={l.id}>
                            <label htmlFor={`consumo-${l.id}`}>{l.descripcion}</label>
                            <div className="prod-consumo-campo">
                              <input
                                id={`consumo-${l.id}`}
                                type="text"
                                inputMode="decimal"
                                autoComplete="off"
                                placeholder="0"
                                value={usado[l.id] ?? ''}
                                aria-invalid={pasa}
                                onChange={(e) => {
                                  setAviso(null)
                                  setUsado((u) => ({ ...u, [l.id]: e.target.value }))
                                }}
                              />
                              <span>{l.unidad}</span>
                            </div>
                            <span className={pasa ? 'error chico' : 'suave chico'}>
                              {pasa ? `Pasa del saldo: quedan ${cantidadConUnidad(l.saldo, l.unidad)}` : `quedan ${cantidadConUnidad(l.saldo, l.unidad)}`}
                            </span>
                          </div>
                        )
                      })}
                    </div>
                  )}
                  </>
                )
              }
            </ConDatos>
          </div>
        )}
        {materiasPrimas.length > 0 && (
          <details className="campo prod-lotes-mp" open={mpUsadas.length > 0 || undefined}>
            <summary>Materia prima usada <span className="opcional">opcional</span></summary>
            <p className="suave chico">Lo que anotes se descuenta del stock de materia prima (lo comprado).</p>
            <div className="prod-consumos">
              {materiasPrimas.map((p) => (
                <div className="prod-consumo" key={p.id}>
                  <label htmlFor={`mp-${p.id}`}>{p.nombre}</label>
                  <div className="prod-consumo-campo">
                    <input
                      id={`mp-${p.id}`} type="text" inputMode="decimal" autoComplete="off" placeholder="0" value={usadoMP[p.id] ?? ''}
                      onChange={(e) => {
                        setAviso(null)
                        setUsadoMP((u) => ({ ...u, [p.id]: e.target.value }))
                      }}
                    />
                    <span>{p.unidad}</span>
                  </div>
                  <span className="suave chico">{stock.datos ? `hay ${cantidadConUnidad(hayMP(p.id), p.unidad)}` : ''}</span>
                </div>
              ))}
            </div>
          </details>
        )}
      </div>

      <p className="suave">
        Lo que dejes vacío no se registra.
        {!!deHoy.datos?.length && (
          <>
            {' '}
            <BotonIcono
              icono="abajo" className="en-texto" texto={`Ver ${deHoy.datos.length === 1 ? 'la carga' : `las ${deHoy.datos.length} cargas`} de hoy`}
              palabra={deHoy.datos.length === 1 ? 'Ver la carga de hoy' : 'Ver cargas de hoy'}
              onClick={() => document.getElementById('registros-hoy')?.scrollIntoView({ behavior: 'smooth' })}
            />
          </>
        )}
      </p>
      <ConDatos consulta={productos}>
        {() =>
          activos.length === 0 ? (
            <p className="suave">Este sector no tiene productos cargados.</p>
          ) : (
            <>
              {activos.length > 10 && (
                <input
                  className="buscar"
                  type="search"
                  placeholder="Buscar producto"
                  aria-label="Buscar producto"
                  value={buscar}
                  onChange={(e) => setBuscar(e.target.value)}
                />
              )}
              {ventas.length > 1 && (
                <div className="campo">
                  <span>{conLotes ? 'Lo del horno va a' : 'Lo cocinado va a'}</span>
                  <div className="segmentado" role="group" aria-label="Depósito de venta de lo cocinado">
                    {ventas.map((d) => (
                      <button key={d.id} type="button" className={ventaId === d.id ? 'activo' : ''} aria-pressed={ventaId === d.id} onClick={() => { setAviso(null); setVentaId(d.id) }}>
                        {d.nombre}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <p className="suave chico">
                {conLotes ? 'Lo que va al horno' : 'Lo cocinado'} pasa a «{depositos.nombre(ventaId)}»{ventaId === DEPOSITO.venta ? ', de donde lo descuenta la caja' : ''}.
                {' '}{conLotes ? 'Lo del congelador' : 'Lo guardado'} va a «{depositos.nombre(porDefecto)}»{destinos.length > 1 ? ' o al depósito frío que elijas' : ''}.
              </p>
              <div className="lista-productos">
                {visibles.map((p) => (
                  <div key={p.id} className={conValor(p.id) ? 'fila-producto con-valor' : 'fila-producto'}>
                    <span className="nombre">{p.nombre}</span>
                    <Numero etiqueta={et.cocinado} valor={valor(p.id).cocinado} onChange={(n) => setValor(p.id, 'cocinado', n)} />
                    {valor(p.id).cocinado > 0 && !recibe(ventaElegida, p) && (
                      <span className="error chico prod-no-va">{problemaVenta([{ productoId: p.id, cocinado: 1 }])}</span>
                    )}
                    <Numero etiqueta={et.guardado} valor={valor(p.id).guardado} onChange={(n) => setValor(p.id, 'guardado', n)} />
                    {valor(p.id).guardado > 0 && destinos.length > 1 && (destinos.length <= 3 ? (
                      <div className="segmentado chico finalidad" role="group" aria-label={`Depósito de lo guardado de ${p.nombre}`}>
                        {destinos.map((d) => (
                          <button key={d.id} type="button" className={valor(p.id).depositoId === d.id ? 'activo' : ''} aria-pressed={valor(p.id).depositoId === d.id} onClick={() => setDeposito(p.id, d.id)}>
                            {d.nombre}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <label className="campo finalidad">
                        <span>Guardar en</span>
                        <select value={valor(p.id).depositoId} onChange={(e) => setDeposito(p.id, e.target.value)}>
                          {destinos.map((d) => <option key={d.id} value={d.id}>{d.nombre}</option>)}
                        </select>
                      </label>
                    ))}
                  </div>
                ))}
                {visibles.length === 0 && <p className="suave prod-sin-resultados">Ningún producto coincide con “{buscar.trim()}”.</p>}
              </div>
            </>
          )
        }
      </ConDatos>

      <h2 id="registros-hoy">Registros de hoy</h2>
      <RegistrosDeHoy consulta={deHoy} conLotes={conLotes} nombreDeposito={depositos.nombre} />

      <div className="accion-fija">
        <Aviso>{error}</Aviso>
        <button className="btn-primario" onClick={() => void guardar()} disabled={guardarProduccion.enviando}>
          {guardarProduccion.enviando
            ? 'Guardando…'
            : items.length
              ? `Guardar producción (${items.length} ${items.length === 1 ? 'producto' : 'productos'})`
              : 'Guardar producción'}
        </button>
      </div>
    </>
  )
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
                {i.productoNombre}: {cifra(i.cocinado)} {et.cocinadoCorto} · {cifra(i.guardado)} {et.guardadoCorto}
                {i.guardado > 0 && <span className="suave chico"> · {nombreDeposito(i.depositoId)}</span>}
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
