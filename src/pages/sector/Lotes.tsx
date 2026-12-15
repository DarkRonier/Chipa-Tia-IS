// E01, E05, E07: ingreso de materia prima, estado de cada lote (con bloqueo del administrador)
// y lotes de chipa con lo que fue al horno, al congelador y lo que queda. Solo Chipería y el administrador.
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { patch, post } from '../../cliente/api'
import { useAccion, useConsulta } from '../../cliente/consultas'
import { usePuede, useUsuario } from '../../cliente/sesion'
import { inicioDe } from '../../shared/permisos'
import { Aviso, ConDatos } from '../../components/Estado'
import { IconoLotes } from '../../components/Iconos'
import Volver from '../../components/Volver'
import type { Alerta } from '../../shared/alertas'
import { diaLegible, diaPY, sumarDias } from '../../shared/hora'
import { cantidadConUnidad, DIAS_AVISO_VENCIMIENTO, textoUsoMP, type LoteChipa, type LoteMP, type Producto } from '../../shared/tipos'
import '../../styles/lotes.css'
import BotonIcono from '../../components/BotonIcono'

/** Insumos de la planilla de chipas, si todavía no hay productos de materia prima cargados; el campo es libre. */
const INSUMOS = ['Queso', 'Almidón', 'Harina', 'Leche', 'Huevo', 'Grasa']
const UNIDADES = ['kg', 'g', 'l', 'unidades', 'bolsas']
const POR_PAGINA = 20

const formatoNumero = new Intl.NumberFormat('es-PY', { maximumFractionDigits: 2 })
export const cantidadMP = (l: Pick<LoteMP, 'cantidad' | 'unidad'>) => `${formatoNumero.format(l.cantidad)} ${l.unidad}`

/**
 * Lo escrito en un campo de cantidad ("25", "12,5", "1.250,5"): null si está vacío, NaN si no es un número.
 * Con coma, los puntos son separadores de miles.
 */
export function leerCantidad(escrito: string): number | null {
  const t = escrito.trim()
  if (t === '') return null
  return Number(t.includes(',') ? t.replace(/\./g, '').replace(',', '.') : t)
}

/** Días de `desde` a `hasta` (AAAA-MM-DD). */
const diasEntre = (desde: string, hasta: string) => Math.round((Date.parse(`${hasta}T12:00:00Z`) - Date.parse(`${desde}T12:00:00Z`)) / 86_400_000)

export const vencido = (l: LoteMP, hoy = diaPY()) => l.vencimiento < hoy

/** Vence dentro del plazo de aviso (E10), todavía sin vencer y con saldo para usar. */
export const porVencer = (l: LoteMP, hoy = diaPY()) =>
  !l.bloqueado && !l.agotado && l.vencimiento >= hoy && diasEntre(hoy, l.vencimiento) <= DIAS_AVISO_VENCIMIENTO

/** Chips de estado: Disponible (con «Por vencer» si vence pronto), o Vencido, Bloqueado y Agotado (puede tener varios). */
export function EstadoLoteMP({ lote }: { lote: LoteMP }) {
  const hoy = diaPY()
  if (lote.disponible) {
    return (
      <span className="lot-estados">
        <span className="lot-estado disponible">Disponible</span>
        {porVencer(lote, hoy) && <span className="lot-estado porvencer">Por vencer</span>}
      </span>
    )
  }
  return (
    <span className="lot-estados">
      {vencido(lote, hoy) && <span className="lot-estado vencido">Vencido</span>}
      {lote.bloqueado && <span className="lot-estado bloqueado">Bloqueado</span>}
      {lote.agotado && <span className="lot-estado agotado">Agotado</span>}
    </span>
  )
}

/** "Usado 7,5 de 20 kg · quedan 12,5 kg". */
export const usoLoteMP = (l: LoteMP) =>
  `Usado ${formatoNumero.format(l.consumido)} de ${cantidadMP(l)}${l.agotado ? '' : ` · quedan ${cantidadConUnidad(l.saldo, l.unidad)}`}`

export const enlaceTrazaMP = (id: string) => `/trazabilidad?mp=${encodeURIComponent(id)}`
export const enlaceTrazaLote = (codigo: string) => `/trazabilidad?lote=${encodeURIComponent(codigo)}`

export default function Lotes() {
  const usuario = useUsuario()
  const puede = usePuede()
  return (
    <>
      <Volver titulo="Materia prima y lotes" a={inicioDe(usuario.rol)} icono={<IconoLotes />} />
      {puede('lotes.ver')
        ? <PantallaLotes cargar={puede('lotes.cargar')} bloquear={puede('lotes.bloquear')} />
        : <Aviso>Los lotes y la trazabilidad son solo de Chipería.</Aviso>}
    </>
  )
}

function PantallaLotes({ cargar, bloquear }: { cargar: boolean; bloquear: boolean }) {
  const lotesMP = useConsulta<LoteMP[]>('/lotes-mp')
  return (
    <>
      <AlertasLotes />
      {cargar && (
        <>
          <h2>Ingresar materia prima</h2>
          <p className="suave chico">Lo que se carga en Compras ya entra acá solo. Este formulario es para lo que llegó sin compra.</p>
          <FormLoteMP existentes={lotesMP.datos ?? []} />
        </>
      )}
      <h2>Lotes de materia prima</h2>
      <ConDatos consulta={lotesMP}>{(lotes) => <ListaLotesMP lotes={lotes} esAdmin={bloquear} />}</ConDatos>
      <h2>Lotes de chipa</h2>
      <ListaLotesChipa />
    </>
  )
}

// ---------- Alertas de vencimiento (E10) ----------

function AlertasLotes() {
  const alertas = useConsulta<Alerta[]>('/lotes/alertas')
  // Si no se pueden traer, no estorban: el listado de abajo ya marca cada lote.
  if (!alertas.datos?.length) return null
  return (
    <section className="lot-alertas" aria-label="Avisos de vencimiento">
      <ul>
        {alertas.datos.map((a) => (
          <li key={a.texto} className={a.tipo === 'lote_vencido' ? 'vencido' : 'por-vencer'}>
            <strong>{a.tipo === 'lote_vencido' ? 'Vencido' : 'Por vencer'}</strong> {a.texto}
          </li>
        ))}
      </ul>
    </section>
  )
}

// ---------- Ingreso (E01) ----------

function FormLoteMP({ existentes }: { existentes: LoteMP[] }) {
  const hoy = diaPY()
  const vacio = { insumo: '', proveedor: '', numeroLote: '', cantidad: '', vencimiento: '' }
  const [f, setF] = useState({ ...vacio, fechaIngreso: hoy, unidad: 'kg' })
  const [aviso, setAviso] = useState<string | null>(null)
  const [errorLocal, setErrorLocal] = useState<string | null>(null)
  const guardar = useAccion((cuerpo: Record<string, unknown>) => post<LoteMP>('/lotes-mp', cuerpo))
  const cambiar = (c: Partial<typeof f>) => {
    setF((x) => ({ ...x, ...c }))
    setAviso(null)
    setErrorLocal(null)
    guardar.limpiarError()
  }

  // Sugerencias: los productos de materia prima (su lote suma al stock de materia prima, el mismo número que Depósitos
  // y Reportes); si no hay, los insumos de la planilla. Proveedores del insumo elegido primero.
  const productos = useConsulta<Producto[]>('/productos', { sector: 'chiperia' })
  const materiasPrimas = (productos.datos ?? []).filter((p) => p.activo && p.tipo === 'materia_prima')
  const deProducto = (nombre: string) => materiasPrimas.find((p) => p.nombre.trim().toLowerCase() === nombre.trim().toLowerCase())
  const elegido = deProducto(f.insumo)
  const insumos = materiasPrimas.length
    ? materiasPrimas.map((p) => p.nombre)
    : [...new Set([...INSUMOS, ...existentes.map((l) => l.insumo)])].slice(0, 8)
  const proveedores = [...new Set([
    ...existentes.filter((l) => l.insumo.toLowerCase() === f.insumo.trim().toLowerCase()).map((l) => l.proveedor),
    ...existentes.map((l) => l.proveedor),
  ])]

  const enviar = async (e: FormEvent) => {
    e.preventDefault()
    const cantidad = leerCantidad(f.cantidad)
    if (cantidad !== null && !Number.isFinite(cantidad)) return setErrorLocal('La cantidad tiene que ser un número, por ejemplo 25 o 12,5.')
    const lote = await guardar.ejecutar({
      insumo: f.insumo,
      proveedor: f.proveedor,
      numeroLote: f.numeroLote,
      fechaIngreso: f.fechaIngreso,
      cantidad,
      unidad: f.unidad,
      vencimiento: f.vencimiento,
    })
    if (lote) {
      setF((x) => ({ ...x, ...vacio }))
      setAviso(`Listo: ${lote.descripcion} (${cantidadMP(lote)}) agregado.`)
    }
  }

  const minimoVence = f.fechaIngreso > hoy ? f.fechaIngreso : hoy
  return (
    <form className="tarjeta lot-form" onSubmit={(e) => void enviar(e)} noValidate>
      <div className="campo lot-ancho">
        <label htmlFor="lot-insumo" className="lot-etiqueta">Insumo</label>
        <div className="chips" role="group" aria-label="Insumos frecuentes">
          {insumos.map((i) => (
            <button type="button" key={i} className={`chip${f.insumo.trim().toLowerCase() === i.toLowerCase() ? ' activo' : ''}`}
              aria-pressed={f.insumo.trim().toLowerCase() === i.toLowerCase()}
              onClick={() => { const p = deProducto(i); cambiar(p ? { insumo: i, unidad: p.unidad } : { insumo: i }) }}>
              {i}
            </button>
          ))}
        </div>
        <input id="lot-insumo" value={f.insumo} onChange={(e) => cambiar({ insumo: e.target.value })} placeholder="Elegí arriba o escribí otro" maxLength={60} />
        {materiasPrimas.length > 0 && f.insumo.trim() !== '' && (
          <span className="suave chico">
            {elegido
              ? 'Suma al stock de materia prima (se ve en Depósitos y Reportes).'
              : 'Este insumo no está en Productos: el lote sirve para la trazabilidad, pero no suma al stock de materia prima.'}
          </span>
        )}
      </div>
      <label className="campo">
        <span>Proveedor</span>
        <input value={f.proveedor} onChange={(e) => cambiar({ proveedor: e.target.value })} placeholder="Ej.: Lácteos Tatiana" list="lot-proveedores" maxLength={100} autoComplete="off" />
        <datalist id="lot-proveedores">{proveedores.map((p) => <option key={p} value={p} />)}</datalist>
      </label>
      <label className="campo">
        <span>N° de lote <span className="lot-opcional">(si el envase lo trae)</span></span>
        <input value={f.numeroLote} onChange={(e) => cambiar({ numeroLote: e.target.value })} placeholder="Opcional" maxLength={60} autoComplete="off" />
      </label>
      <label className="campo">
        <span>Fecha de ingreso</span>
        <input type="date" value={f.fechaIngreso} max={hoy} onChange={(e) => cambiar({ fechaIngreso: e.target.value })} />
      </label>
      <div className="campo">
        <label htmlFor="lot-cantidad" className="lot-etiqueta">Cantidad</label>
        <div className="lot-cantidad">
          <input id="lot-cantidad" type="text" inputMode="decimal" value={f.cantidad} placeholder="0"
            onChange={(e) => cambiar({ cantidad: e.target.value })} autoComplete="off" />
          <select aria-label="Unidad" value={f.unidad} onChange={(e) => cambiar({ unidad: e.target.value })}>
            {UNIDADES.map((u) => <option key={u}>{u}</option>)}
          </select>
        </div>
      </div>
      <label className="campo">
        <span>Vencimiento</span>
        <input type="date" value={f.vencimiento} min={minimoVence} onChange={(e) => cambiar({ vencimiento: e.target.value })} />
      </label>
      <div className="lot-ancho">
        <Aviso>{errorLocal ?? guardar.error}</Aviso>
        <Aviso tipo="ok">{aviso}</Aviso>
        <button className="btn-primario" type="submit" disabled={guardar.enviando}>
          {guardar.enviando ? 'Guardando…' : 'Agregar lote'}
        </button>
      </div>
    </form>
  )
}

// ---------- Lotes de materia prima (E07) ----------

type Filtro = 'todos' | 'disponibles' | 'porVencer' | 'vencidos' | 'bloqueados' | 'agotados'

function ListaLotesMP({ lotes, esAdmin }: { lotes: LoteMP[]; esAdmin: boolean }) {
  const hoy = diaPY()
  const [filtro, setFiltro] = useState<Filtro>('todos')
  const [cuantos, setCuantos] = useState(POR_PAGINA)
  const [confirmando, setConfirmando] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const cambiar = useAccion((id: string, bloqueado: boolean) => patch<LoteMP>(`/lotes-mp/${encodeURIComponent(id)}`, { bloqueado }))

  if (!lotes.length) return <p className="lot-vacio">Todavía no hay lotes de materia prima.</p>

  const grupos: Record<Filtro, LoteMP[]> = {
    todos: lotes,
    disponibles: lotes.filter((l) => l.disponible),
    porVencer: lotes.filter((l) => porVencer(l, hoy)),
    vencidos: lotes.filter((l) => vencido(l, hoy)),
    bloqueados: lotes.filter((l) => l.bloqueado),
    agotados: lotes.filter((l) => l.agotado),
  }
  const nombres: Record<Filtro, string> = {
    todos: 'Todos', disponibles: 'Disponibles', porVencer: 'Por vencer', vencidos: 'Vencidos', bloqueados: 'Bloqueados', agotados: 'Agotados',
  }
  const visibles = grupos[filtro]

  const confirmar = async (l: LoteMP) => {
    const r = await cambiar.ejecutar(l.id, !l.bloqueado)
    if (r) {
      setConfirmando(null)
      setAviso(r.bloqueado
        ? `${r.descripcion} quedó bloqueado: ya no aparece para elegir al registrar chipas.`
        : `${r.descripcion} quedó desbloqueado: vuelve a aparecer para elegir.`)
    }
  }

  return (
    <>
      <div className="lot-filtros" role="group" aria-label="Filtrar lotes por estado">
        {(Object.keys(grupos) as Filtro[]).map((k) => (
          <button key={k} type="button" className={`chip${filtro === k ? ' activo' : ''}`} aria-pressed={filtro === k}
            onClick={() => { setFiltro(k); setCuantos(POR_PAGINA) }}>
            {nombres[k]} ({grupos[k].length})
          </button>
        ))}
      </div>
      <Aviso tipo="ok">{aviso}</Aviso>
      {visibles.length === 0 ? (
        <p className="lot-vacio">No hay lotes {nombres[filtro].toLowerCase()}.</p>
      ) : (
        <table className="tabla lot-tabla">
          <thead><tr><th>Lote</th><th className="lot-col-vence">Vence</th><th className="lot-col-estado">Estado</th></tr></thead>
          <tbody>
            {visibles.slice(0, cuantos).map((l) => {
              const faltan = diasEntre(hoy, l.vencimiento)
              const abierto = confirmando === l.id
              const pronto = l.disponible && faltan <= DIAS_AVISO_VENCIMIENTO
                ? (faltan === 0 ? 'vence hoy' : faltan === 1 ? 'vence mañana' : `faltan ${faltan} días`)
                : null
              return [
                <tr key={l.id} className={abierto ? 'lot-con-confirmacion' : ''}>
                  <td className={l.disponible ? '' : 'apagado'}>
                    <strong>{l.insumo}</strong> · {l.proveedor}
                    <div className="lot-sub">
                      {l.numeroLote ? `lote ${l.numeroLote} · ` : ''}{cantidadMP(l)} · ingresó {diaLegible(l.fechaIngreso)}{l.compraId ? ' con una compra' : ''}
                    </div>
                    <div className="lot-sub lot-uso">{usoLoteMP(l)}</div>
                    {/* En el celular no hay columna «Vence»: va acá, debajo de los datos del lote. */}
                    <div className="lot-vence-cel">
                      Vence {diaLegible(l.vencimiento)}{pronto && <span className="lot-pronto"> · {pronto}</span>}
                    </div>
                    <Link className="btn-discreto chico" to={enlaceTrazaMP(l.id)}>Ver trazabilidad</Link>
                  </td>
                  <td className={`lot-col-vence${l.disponible ? '' : ' apagado'}`}>
                    {diaLegible(l.vencimiento)}
                    {pronto && <div className="lot-sub lot-pronto">{faltan > 1 ? `en ${faltan} días` : pronto}</div>}
                  </td>
                  <td>
                    <EstadoLoteMP lote={l} />
                    {esAdmin && !vencido(l, hoy) && !abierto && (
                      <div>
                        <BotonIcono
                          icono={l.bloqueado ? 'candadoAbierto' : 'candado'} texto={l.bloqueado ? `Desbloquear ${l.insumo} ${l.numeroLote}` : `Bloquear ${l.insumo} ${l.numeroLote}`} palabra={l.bloqueado ? 'Desbloquear' : 'Bloquear'}
                          tono={l.bloqueado ? 'positivo' : 'peligro'}
                          onClick={() => { setConfirmando(l.id); setAviso(null); cambiar.limpiarError() }}
                        />
                      </div>
                    )}
                  </td>
                </tr>,
                abierto && (
                  <tr key={`${l.id}-confirmar`} className="lot-confirmar">
                    <td colSpan={3}>
                      <p>
                        {l.bloqueado
                          ? <>¿Desbloquear <strong>{l.descripcion}</strong>? Vuelve a aparecer para elegir al registrar chipas.</>
                          : <>¿Bloquear <strong>{l.descripcion}</strong>? Ya no se va a poder elegir para producir.</>}
                      </p>
                      <Aviso>{cambiar.error}</Aviso>
                      <div className="fila-acciones">
                        <button type="button" className="btn-primario" disabled={cambiar.enviando} onClick={() => void confirmar(l)}>
                          {cambiar.enviando ? 'Guardando…' : l.bloqueado ? 'Sí, desbloquear' : 'Sí, bloquear'}
                        </button>
                        <BotonIcono icono="cancelar" texto="Cancelar" palabra="Cancelar" disabled={cambiar.enviando} onClick={() => setConfirmando(null)} />
                      </div>
                    </td>
                  </tr>
                ),
              ]
            })}
          </tbody>
        </table>
      )}
      {visibles.length > cuantos && (
        <button type="button" className="btn-secundario lot-mas" onClick={() => setCuantos((c) => c + POR_PAGINA)}>
          Mostrar más ({visibles.length - cuantos} restantes)
        </button>
      )}
    </>
  )
}

// ---------- Lotes de chipa (E03–E05) ----------

function ListaLotesChipa() {
  const hoy = diaPY()
  const [desde, setDesde] = useState(sumarDias(hoy, -30))
  const [hasta, setHasta] = useState(hoy)
  const [cuantos, setCuantos] = useState(POR_PAGINA)
  const lotes = useConsulta<LoteChipa[]>('/lotes-chipa', { desde, hasta })
  return (
    <>
      <div className="lot-fechas">
        <label className="campo">
          <span>Desde</span>
          <input type="date" value={desde} max={hasta || undefined} onChange={(e) => { setDesde(e.target.value); setCuantos(POR_PAGINA) }} />
        </label>
        <label className="campo">
          <span>Hasta</span>
          <input type="date" value={hasta} min={desde || undefined} onChange={(e) => { setHasta(e.target.value); setCuantos(POR_PAGINA) }} />
        </label>
      </div>
      <ConDatos consulta={lotes}>
        {(lista) => lista.length === 0 ? (
          <p className="lot-vacio">No hay lotes de chipa en estas fechas.</p>
        ) : (
          <>
            <table className="tabla lot-tabla">
              <thead><tr><th>Lote</th><th className="num">Horno</th><th className="num">Congelador</th><th className="num">Queda</th></tr></thead>
              <tbody>
                {lista.slice(0, cuantos).flatMap((l) => [
                  <tr key={l.id} className={`lot-fila-lote${l.stock === 0 ? ' apagado' : ''}`}>
                    <td>
                      <Link className="lot-codigo btn-discreto chico" to={enlaceTrazaLote(l.codigo)}>{l.codigo}</Link>
                      <div className="lot-sub">{diaLegible(l.dia)} · amasada {l.amasada}</div>
                    </td>
                    <td className="num">{l.horno}</td>
                    <td className="num">{l.congelador}</td>
                    <td className="num"><strong>{l.stock}</strong></td>
                  </tr>,
                  <tr key={`${l.id}-mp`} className={`lot-fila-mp${l.stock === 0 ? ' apagado' : ''}`}>
                    <td colSpan={4}>
                      {l.lotesMP.length > 0 ? (
                        <ul className="lot-mp-usados" aria-label={`Materia prima del lote ${l.codigo}`}>
                          {l.lotesMP.map((mp) => <li key={mp.id}>{textoUsoMP(mp)}</li>)}
                        </ul>
                      ) : <span className="lot-sub">Sin materia prima registrada</span>}
                    </td>
                  </tr>,
                ])}
              </tbody>
            </table>
            {lista.length > cuantos && (
              <button type="button" className="btn-secundario lot-mas" onClick={() => setCuantos((c) => c + POR_PAGINA)}>
                Mostrar más ({lista.length - cuantos} restantes)
              </button>
            )}
          </>
        )}
      </ConDatos>
    </>
  )
}
