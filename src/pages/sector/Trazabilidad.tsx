// E06: trazabilidad de los sectores con lotes (CH, CS, PN). Desde un lote de materia prima (del proveedor) hasta las
// sucursales donde terminó, desde un lote producido (de qué materia prima salió y adónde fue) y desde una sucursal de vuelta a la
// materia prima. Acepta ?mp=, ?lote= y ?sucursal= (con ?desde= y ?hasta=) para que otras pantallas enlacen acá.
import { cifra } from '../../shared/dinero'
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useConsulta } from '../../cliente/consultas'
import { filtrarLotes, opcionesMP, opcionesProduccion, sinFiltros, type FiltrosLote, type OpcionLote } from '../../cliente/filtrosTrazabilidad'
import { nombreArchivoTrazabilidad } from '../../cliente/imprimir'
import { useUsuario } from '../../cliente/sesion'
import { inicioDe, puede } from '../../shared/permisos'
import { RangoFechas } from '../../components/Fecha'
import { Aviso, ConDatos } from '../../components/Estado'
import { BotonPDF, EncabezadoImpresion } from '../../components/Impresion'
import { IconoTrazabilidad } from '../../components/Iconos'
import Volver from '../../components/Volver'
import { diaLegible, fechaHoraPY } from '../../shared/hora'
import {
  cantidadConUnidad, NOMBRE_TIPO_MOVIMIENTO,
  type LoteChipa, type LoteMP, type LoteParaTrazar, type Movimiento, type Sucursal,
  type TrazabilidadLote, type TrazabilidadMP, type TrazabilidadSucursal,
} from '../../shared/tipos'
import { cantidadMP, enlaceTrazaLote, enlaceTrazaMP, EstadoLoteMP, usoLoteMP } from './Lotes'
import '../../styles/lotes.css'

type Modo = 'mp' | 'lote' | 'sucursal'
const MODOS: { id: Modo; nombre: string }[] = [
  { id: 'mp', nombre: 'Materia prima' },
  { id: 'lote', nombre: 'Lote producido' },
  { id: 'sucursal', nombre: 'Sucursal' },
]

const enlaceSucursal = (id: string | null) => `/trazabilidad?sucursal=${encodeURIComponent(id ?? '')}`
const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`

/** H09: botón «Descargar PDF» y, solo en el papel, el encabezado con el título del resultado. */
function ParaImprimir({ titulo, que, detalle }: { titulo: string; que: string; detalle?: string }) {
  return (
    <>
      <EncabezadoImpresion titulo={titulo} detalle={detalle} />
      <div className="lot-pdf"><BotonPDF archivo={nombreArchivoTrazabilidad(que)} /></div>
    </>
  )
}

export default function Trazabilidad() {
  const usuario = useUsuario()
  return (
    <>
      <Volver titulo="Trazabilidad" a={inicioDe(usuario.rol)} icono={<IconoTrazabilidad />} />
      {puede(usuario, 'trazabilidad.ver') ? <PantallaTrazabilidad /> : <Aviso>No tenés permiso para ver la trazabilidad.</Aviso>}
    </>
  )
}

function PantallaTrazabilidad() {
  const [params, setParams] = useSearchParams()
  const mp = params.get('mp') ?? ''
  const lote = params.get('lote') ?? ''
  const sucursal = params.get('sucursal') ?? ''
  const pedido = params.get('modo')
  const modo: Modo = params.has('mp') ? 'mp'
    : params.has('lote') ? 'lote'
    : params.has('sucursal') ? 'sucursal'
    : MODOS.some((m) => m.id === pedido) ? (pedido as Modo) : 'mp'

  // Al seguir un enlace de la cadena (otro lote, otra sucursal), arrancar arriba.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [mp, lote, sucursal])

  const fijar = (valores: Record<string, string>) =>
    setParams(Object.fromEntries(Object.entries(valores).filter(([, v]) => v !== '')), { replace: true })

  return (
    <>
      <div className="segmentado lot-modos" role="group" aria-label="Buscar desde">
        {MODOS.map((m) => (
          <button key={m.id} type="button" className={modo === m.id ? 'activo' : ''} aria-pressed={modo === m.id}
            onClick={() => modo !== m.id && fijar({ modo: m.id })}>
            {m.nombre}
          </button>
        ))}
      </div>
      {modo === 'mp' && <DesdeMP id={mp} elegir={(id) => fijar(id ? { mp: id } : { modo: 'mp' })} />}
      {modo === 'lote' && <DesdeLote codigo={lote} buscar={(c) => fijar(c ? { lote: c } : { modo: 'lote' })} />}
      {modo === 'sucursal' && (
        <DesdeSucursal
          id={sucursal}
          desde={params.get('desde') ?? ''}
          hasta={params.get('hasta') ?? ''}
          elegir={(v) => fijar(v.sucursal ? { sucursal: v.sucursal, desde: v.desde, hasta: v.hasta } : { modo: 'sucursal' })}
        />
      )}
    </>
  )
}

// ---------- Piezas de la cadena ----------

function ListaEnvios({ envios, conSucursal = true }: { envios: Movimiento[]; conSucursal?: boolean }) {
  return (
    <ul className="lot-envios">
      {envios.map((m) => (
        <li key={m.id}>
          <span>
            {conSucursal && <><Link className="btn-discreto chico" to={enlaceSucursal(m.sucursalId)}>{m.sucursalNombre ?? 'Sucursal'}</Link><br /></>}
            <span className="suave chico">{fechaHoraPY(m.fecha)} · {m.productoNombre}</span>
          </span>
          <span className="cant">{-m.cantidad}</span>
        </li>
      ))}
    </ul>
  )
}

/** Total enviado a cada sucursal, la que más recibió primero. */
function porSucursal(envios: Movimiento[]) {
  const m = new Map<string, { id: string; nombre: string; total: number }>()
  for (const e of envios) {
    const id = e.sucursalId ?? ''
    const fila = m.get(id) ?? { id, nombre: e.sucursalNombre ?? 'Sucursal', total: 0 }
    fila.total += -e.cantidad
    m.set(id, fila)
  }
  return [...m.values()].sort((a, b) => b.total - a.total || a.nombre.localeCompare(b.nombre))
}

function Destinos({ envios }: { envios: Movimiento[] }) {
  return (
    <div className="lot-destinos">
      {porSucursal(envios).map((d) => (
        <Link key={d.id} className="chip" to={enlaceSucursal(d.id)}>{d.nombre}<strong>{cifra(d.total)}</strong></Link>
      ))}
    </div>
  )
}

function Cifras({ lote }: { lote: LoteChipa }) {
  return (
    <div className="lot-cifras">
      <span>A la venta <strong>{lote.horno}</strong></span>
      <span>Guardado <strong>{lote.congelador}</strong></span>
      <span>Queda <strong>{lote.stock}</strong></span>
    </div>
  )
}

const datosLote = (l: LoteChipa) => (l.produccionId ? `${diaLegible(l.dia)} · lote ${l.amasada} del día` : `desde ${diaLegible(l.dia)} · sin registro de producción`)

function MateriaPrimaDe({ lote }: { lote: Pick<LoteChipa, 'lotesMP'> }) {
  if (!lote.lotesMP.length) return <p className="suave chico">Sin materia prima registrada.</p>
  return (
    <ul className="lot-lista-mp">
      {lote.lotesMP.map((mp) => <li key={mp.id}>
          <Link className="btn-discreto chico" to={enlaceTrazaMP(mp.id)}>{mp.descripcion}</Link>
          <span className="cant">{mp.cantidad === null ? 'sin dato de cantidad' : cantidadConUnidad(mp.cantidad, mp.unidad)}</span>
        </li>)}
    </ul>
  )
}

type Campo = 'producto' | 'proveedor' | 'usuario' | 'sector'

function BusquedaLotes({ mp, filas, valor, elegir }: {
  mp: boolean; filas: OpcionLote[]; valor: string; elegir: (valor: string) => void
}) {
  const [f, setFiltros] = useState(sinFiltros)
  const lista = filtrarLotes(filas, f)
  const cambiar = (cambios: Partial<FiltrosLote>) => {
    setFiltros({ ...f, ...cambios })
    if (valor) elegir('')
  }
  const selector = (campo: Campo, titulo: string, nombre: 'primero' | 'segundo') => {
    // Mantener las opciones aun cuando la combinación no arroje resultados.
    const opciones = new Map(filas.map((l) => [l[campo], l[nombre]]))
    return (
      <label className="campo">
        <span>{titulo}</span>
        <select value={f[campo]} onChange={(e) => cambiar({ [campo]: e.target.value })}>
          <option value="">Todos</option>
          {[...opciones].sort((a, b) => a[1].localeCompare(b[1], 'es')).map(([id, texto]) => (
            <option key={id} value={id}>{texto}</option>
          ))}
        </select>
      </label>
    )
  }
  // También se puede consultar por código un lote del stock inicial, sin producción asociada.
  const directo = !mp && !f.desde && !f.hasta && !f.usuario && !f.sector
  const codigo = f.texto.trim()
  // Una misma factura puede dar el mismo código a varios insumos. No elegir el primero por accidente.
  const exacto = mp ? undefined : lista.find((l) => l.codigo.toUpperCase() === codigo.toUpperCase())
  const resultado = exacto?.valor ?? (lista.length === 1 ? lista[0].valor : directo && !lista.length ? codigo : '')
  const elegido = lista.find((l) => l.valor === valor)
  return (
    <div className="no-imprimir">
      <div className="lot-traza-filtros" role="group" aria-label={mp ? 'Filtros por fecha de ingreso, producto y proveedor' : 'Filtros por fecha de producción, usuario y sector'}>
        <RangoFechas desde={f.desde} hasta={f.hasta} setDesde={(desde) => cambiar({ desde })} setHasta={(hasta) => cambiar({ hasta })} />
        {mp ? selector('producto', 'Producto', 'primero') : selector('usuario', 'Usuario', 'primero')}
        {mp ? selector('proveedor', 'Proveedor', 'segundo') : selector('sector', 'Sector', 'segundo')}
      </div>
      <form className="lot-buscar" onSubmit={(e) => { e.preventDefault(); if (resultado) elegir(resultado) }}>
        <label className="campo">
          <span>{mp ? 'Buscar lote de materia prima' : 'Código del lote (CH, CS o PN)'}</span>
          <input type="search" value={f.texto} onChange={(e) => cambiar({ texto: e.target.value })}
            placeholder={mp ? 'Código, producto o proveedor' : 'Ej.: CH-261010-1'} autoComplete="off" spellCheck={false} />
        </label>
        {!mp && <button className="btn-primario" type="submit" disabled={!resultado}>Buscar</button>}
      </form>
      <div className="lot-traza-cuenta">
        <span className="suave chico" role="status">{lista.length ? plural(lista.length, 'lote', 'lotes') : 'No hay lotes con estos filtros.'}</span>
        <button type="button" className="btn-discreto chico" onClick={() => cambiar(sinFiltros)}>Limpiar filtros</button>
      </div>
      <label className="campo lot-resultado">
        <span>{mp ? 'Lote de materia prima' : 'Lote producido'}</span>
        <select value={valor} onChange={(e) => elegir(e.target.value)} disabled={!lista.length && !valor}>
          <option value="">{lista.length ? 'Elegí un lote' : 'Sin resultados'}</option>
          {valor && !elegido && <option value={valor}>Lote {valor}</option>}
          {lista.map((l) => (
            <option key={l.valor} value={l.valor}>
              {l.codigo} · {l.primero} · {l.segundo} · {diaLegible(l.dia)}{l.estado && ` (${l.estado})`}
            </option>
          ))}
        </select>
      </label>
      {!mp && lista.length > 0 && (
        <div className="chips lot-recientes" role="group" aria-label="Lotes recientes">
          {lista.slice(0, 8).map((l) => (
            <button key={l.valor} type="button" className={`chip${l.valor === valor ? ' activo' : ''}`} onClick={() => elegir(l.valor)}>{l.codigo}</button>
          ))}
        </div>
      )}
    </div>
  )
}

// ---------- Desde un lote de materia prima (hacia adelante) ----------

function DesdeMP({ id, elegir }: { id: string; elegir: (id: string) => void }) {
  const lotes = useConsulta<LoteMP[]>('/lotes-mp')
  const traza = useConsulta<TrazabilidadMP>(id ? `/trazabilidad/mp/${encodeURIComponent(id)}` : null)
  return (
    <>
      <ConDatos consulta={lotes}>{(lista) => <BusquedaLotes mp filas={opcionesMP(lista)} valor={id} elegir={elegir} />}</ConDatos>
      {id && <ConDatos consulta={traza}>{(t) => <CadenaMP t={t} />}</ConDatos>}
    </>
  )
}

function CadenaMP({ t }: { t: TrazabilidadMP }) {
  const l = t.loteMP
  return (
    <>
    <ParaImprimir titulo={`Trazabilidad del lote ${l.descripcion}`} que={`lote ${l.descripcion}`} detalle="Materia prima: dónde se usó y adónde llegó" />
    <div className="lot-cadena">
      <section className="tarjeta lot-paso principal" aria-label="Lote de materia prima">
        <p className="lot-titulo-seccion">Materia prima</p>
        <div className="lot-cabeza"><h3>{l.descripcion}</h3><EstadoLoteMP lote={l} /></div>
        <div className="lot-cifras">
          <span><strong>{cantidadMP(l)}</strong></span>
          <span>ingresó {diaLegible(l.fechaIngreso)}{l.compraId ? ' con una compra' : ''}</span>
        </div>
        <p className="suave chico">{usoLoteMP(l)}</p>
      </section>
      <div className="lot-flecha">Se usó en {plural(t.lotesChipa.length, 'lote producido', 'lotes producidos')}</div>
      {t.lotesChipa.length === 0 ? (
        <p className="lot-vacio">Este lote todavía no se usó en ninguna producción con lote.</p>
      ) : (
        <>
          <div className="lot-grupo">
            {t.lotesChipa.map((lc) => {
              const envios = t.envios.filter((m) => m.lote === lc.codigo)
              const uso = lc.lotesMP.find((mp) => mp.id === l.id)
              return (
                <section key={lc.id} className="tarjeta lot-paso" aria-label={`Lote ${lc.codigo}`}>
                  <div className="lot-cabeza">
                    <Link className="lot-codigo btn-discreto chico" to={enlaceTrazaLote(lc.codigo)}>Lote {lc.codigo}</Link>
                    <span className="suave chico">{datosLote(lc)}</span>
                  </div>
                  <p className="chico">
                    Usó <strong>{uso?.cantidad == null ? 'una cantidad sin registrar' : cantidadConUnidad(uso.cantidad, uso.unidad)}</strong> de este lote
                  </p>
                  <Cifras lote={lc} />
                  {envios.length ? <ListaEnvios envios={envios} /> : <p className="suave chico">Sin envíos a sucursales todavía.</p>}
                </section>
              )
            })}
          </div>
          <div className="lot-flecha">
            {t.envios.length ? `Llegó a ${plural(porSucursal(t.envios).length, 'sucursal', 'sucursales')}` : 'Todavía no llegó a ninguna sucursal'}
          </div>
          {t.envios.length > 0 && <Destinos envios={t.envios} />}
        </>
      )}
    </div>
    </>
  )
}

// ---------- Desde un lote producido ----------

function DesdeLote({ codigo, buscar }: { codigo: string; buscar: (c: string) => void }) {
  const lotes = useConsulta<LoteParaTrazar[]>('/trazabilidad/lotes')
  const traza = useConsulta<TrazabilidadLote>(codigo ? `/trazabilidad/lote/${encodeURIComponent(codigo)}` : null)
  return (
    <>
      <ConDatos consulta={lotes}>{(lista) => (
        <BusquedaLotes mp={false} filas={opcionesProduccion(lista)} valor={codigo} elegir={buscar} />
      )}</ConDatos>
      {codigo && <ConDatos consulta={traza}>{(t) => <CadenaLote t={t} />}</ConDatos>}
    </>
  )
}

function CadenaLote({ t }: { t: TrazabilidadLote }) {
  const { lote, produccion } = t
  return (
    <>
    <ParaImprimir titulo={`Trazabilidad del lote ${lote.codigo}`} que={`lote ${lote.codigo}`} detalle="Lote producido: de qué materia prima salió y adónde fue" />
    <div className="lot-cadena">
      <section className="tarjeta lot-paso" aria-label="Materia prima usada">
        <p className="lot-titulo-seccion">Materia prima usada</p>
        <MateriaPrimaDe lote={lote} />
      </section>
      <div className="lot-flecha">Con eso se hizo</div>
      <section className="tarjeta lot-paso principal" aria-label={`Lote ${lote.codigo}`}>
        <div className="lot-cabeza">
          <h3 className="lot-codigo">Lote {lote.codigo}</h3>
          <span className="suave chico">{datosLote(lote)}</span>
        </div>
        {produccion && (
          <>
            <p className="suave chico">
              Registrado el {fechaHoraPY(produccion.fecha)} por {produccion.usuarioNombre} · turno {produccion.turno === 'dia' ? 'día' : 'noche'}
              {produccion.corregidoEn && ` · corregido por ${produccion.corregidoPorNombre ?? 'el administrador'} el ${fechaHoraPY(produccion.corregidoEn)}`}
            </p>
            <table className="tabla">
              <thead><tr><th>Producto</th><th className="num">A la venta</th><th className="num">Guardado</th></tr></thead>
              <tbody>
                {produccion.items.map((i) => (
                  <tr key={i.productoId}><td>{i.productoNombre}</td><td className="num">{cifra(i.cocinado)}</td><td className="num">{cifra(i.guardado)}</td></tr>
                ))}
              </tbody>
            </table>
          </>
        )}
        <Cifras lote={lote} />
      </section>
      <div className="lot-flecha">
        {t.envios.length ? `Se envió a ${plural(porSucursal(t.envios).length, 'sucursal', 'sucursales')}` : 'Todavía no se envió a ninguna sucursal'}
      </div>
      {t.envios.length > 0 && (
        <section className="tarjeta lot-paso" aria-label="Envíos a sucursales">
          <Destinos envios={t.envios} />
          <ListaEnvios envios={t.envios} />
        </section>
      )}
      {t.otrosMovimientos.length > 0 && (
        <>
          <h2>Otros movimientos del lote</h2>
          <section className="tarjeta" aria-label="Otros movimientos del lote">
            <ul className="lot-envios">
              {t.otrosMovimientos.map((m) => (
                <li key={m.id}>
                  <span>
                    {NOMBRE_TIPO_MOVIMIENTO[m.tipo]}{m.motivo ? `: ${m.motivo}` : ''}<br />
                    <span className="suave chico">{fechaHoraPY(m.fecha)} · {m.productoNombre} · {m.usuarioNombre}</span>
                  </span>
                  <span className="cant">{m.cantidad > 0 ? `+${cifra(m.cantidad)}` : cifra(m.cantidad)}</span>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </div>
    </>
  )
}

// ---------- Desde una sucursal (hacia atrás) ----------

function DesdeSucursal({ id, desde, hasta, elegir }: {
  id: string; desde: string; hasta: string
  elegir: (v: { sucursal: string; desde: string; hasta: string }) => void
}) {
  const sucursales = useConsulta<Sucursal[]>('/sucursales', { todos: true })
  const traza = useConsulta<TrazabilidadSucursal>(id ? `/trazabilidad/sucursal/${encodeURIComponent(id)}` : null, { desde, hasta })
  const lista = sucursales.datos ?? []
  return (
    <>
      <label className="campo">
        <span>Sucursal</span>
        <select value={id} onChange={(e) => elegir({ sucursal: e.target.value, desde, hasta })} disabled={!sucursales.datos && !sucursales.error}>
          <option value="">{sucursales.datos ? 'Elegí una sucursal…' : 'Cargando…'}</option>
          {id && sucursales.datos && !lista.some((s) => s.id === id) && <option value={id}>{id}</option>}
          {lista.map((s) => <option key={s.id} value={s.id}>{s.nombre}{s.activo ? '' : ' (desactivada)'}</option>)}
        </select>
      </label>
      <Aviso>{sucursales.error}</Aviso>
      <div className="lot-fechas">
        <RangoFechas desde={desde} hasta={hasta} deshabilitado={!id}
          setDesde={(desde) => elegir({ sucursal: id, desde, hasta })}
          setHasta={(hasta) => elegir({ sucursal: id, desde, hasta })} />
      </div>
      {id && (
        <ConDatos consulta={traza}>{(t) => <CadenaSucursal t={t} desde={desde} hasta={hasta} />}</ConDatos>
      )}
    </>
  )
}

function CadenaSucursal({ t, desde, hasta }: { t: TrazabilidadSucursal; desde: string; hasta: string }) {
  const conFechas = !!(desde || hasta)
  const periodo = !conFechas ? 'Todos los envíos'
    : `Envíos ${desde ? `desde el ${diaLegible(desde)}` : ''}${desde && hasta ? ' ' : ''}${hasta ? `hasta el ${diaLegible(hasta)}` : ''}`
  const total = t.envios.reduce((s, m) => s - m.cantidad, 0)
  // Envíos agrupados por lote, el lote del envío más nuevo primero.
  const grupos = new Map<string, Movimiento[]>()
  for (const m of t.envios) {
    const k = m.lote ?? ''
    grupos.set(k, [...(grupos.get(k) ?? []), m])
  }
  return (
    <>
    <ParaImprimir titulo={`Trazabilidad de la sucursal ${t.sucursal.nombre}`} que={`sucursal ${t.sucursal.nombre}`} detalle={`${periodo}: de qué lotes vino`} />
    <div className="lot-cadena">
      <section className="tarjeta lot-paso principal" aria-label="Sucursal">
        <p className="lot-titulo-seccion">Sucursal</p>
        <div className="lot-cabeza">
          <h3>{t.sucursal.nombre}</h3>
          {!t.sucursal.activo && <span className="lot-estado bloqueado">Desactivada</span>}
        </div>
        <div className="lot-cifras">
          <span>Recibió <strong>{cifra(total)}</strong> unidades</span>
          <span><strong>{t.envios.length}</strong> {t.envios.length === 1 ? 'envío' : 'envíos'}</span>
          <span>de <strong>{grupos.size}</strong> {grupos.size === 1 ? 'lote' : 'lotes'}</span>
        </div>
      </section>
      {t.envios.length === 0 ? (
        <p className="lot-vacio">No hay envíos con lote a esta sucursal{conFechas ? ' en estas fechas' : ''}.</p>
      ) : (
        <>
          <div className="lot-flecha arriba">Vino de estos lotes</div>
          <div className="lot-grupo">
            {[...grupos].map(([codigo, envios]) => {
              const lc = t.lotesChipa.find((l) => l.codigo === codigo)
              const recibido = envios.reduce((s, m) => s - m.cantidad, 0)
              return (
                <section key={codigo} className="tarjeta lot-paso" aria-label={`Lote ${codigo}`}>
                  <div className="lot-cabeza">
                    {codigo ? <Link className="lot-codigo btn-discreto chico" to={enlaceTrazaLote(codigo)}>Lote {codigo}</Link> : <span className="lot-codigo">Sin lote</span>}
                    <span>recibió <strong>{recibido}</strong></span>
                  </div>
                  {lc && <span className="suave chico">{datosLote(lc)}</span>}
                  <ListaEnvios envios={envios} conSucursal={false} />
                  <p className="lot-titulo-seccion">Materia prima</p>
                  <MateriaPrimaDe lote={lc ?? { lotesMP: [] }} />
                </section>
              )
            })}
          </div>
          <div className="lot-flecha arriba">{plural(t.lotesMP.length, 'lote de materia prima', 'lotes de materia prima')} en total</div>
          {t.lotesMP.length > 0 && (
            <section className="tarjeta" aria-label="Lotes de materia prima">
              <ul className="lot-lista-mp">
                {t.lotesMP.map((l) => (
                  <li key={l.id}><Link className="btn-discreto chico" to={enlaceTrazaMP(l.id)}>{l.descripcion}</Link><EstadoLoteMP lote={l} /></li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
    </>
  )
}
