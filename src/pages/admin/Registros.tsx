// C03–C04: administración y supervisión ven todos los sectores o uno. Solo administración corrige cargas ajenas.
// La misma pantalla, en /sector/registros, es «Mis cargas» de cada sector: ve lo suyo y corrige solo lo que cargó él
// mismo, el mismo día y dentro del plazo de `puedeCorregirPropia` en src/shared/permisos.ts.
import { cifra } from '../../shared/dinero'
import { useEffect, useState } from 'react'
import { patch } from '../../cliente/api'
import { useCategorias, useDepositos, useSectores } from '../../cliente/catalogo'
import { useAccion, useConsulta, useRefresco } from '../../cliente/consultas'
import { usePuede, useUsuario } from '../../cliente/sesion'
import { MINUTOS_CORRECCION_PROPIA, puedeCorregirPropia, veTodosLosSectores } from '../../shared/permisos'
import { Aviso, ConDatos } from '../../components/Estado'
import { SelectorSector, useSectorActivo } from '../../components/Layout'
import { diaPY, fechaHoraPY, inicioDeMes, sumarDias } from '../../shared/hora'
import { cantidadConUnidad, textoNoRecibeEnCorreccion, textoUsoMP, type PaginaProducciones, type Produccion, type Producto, type Turno } from '../../shared/tipos'
import Paginacion from '../../components/Paginacion'
import '../../styles/produccion.css'
import BotonIcono from '../../components/BotonIcono'
import { Flecha } from '../../components/Volver'
import { RangoFechas } from '../../components/Fecha'

const NOMBRE_TURNO: Record<Turno, string> = { dia: 'turno día', noche: 'turno noche' }

const columnas = (conLotes: boolean) => (conLotes ? ['Horno', 'Congelador'] : ['Cocinado', 'Guardado'])

type Rango = 'hoy' | 'semana' | 'mes'

function rango(r: Rango, hoy: string): [string, string] {
  if (r === 'hoy') return [hoy, hoy]
  if (r === 'semana') return [sumarDias(hoy, -6), hoy]
  return [inicioDeMes(hoy), hoy]
}

export default function Registros() {
  const sector = useSectorActivo()
  const global = veTodosLosSectores(useUsuario())
  const [verTodos, setVerTodos] = useState(true)
  const todos = global && verTodos
  const filtro = todos ? undefined : sector.id
  const [hoy, setHoy] = useState(() => diaPY())
  useRefresco(() => setHoy(diaPY()), 1000)
  const [desde, setDesde] = useState(() => rango('semana', hoy)[0])
  const [hasta, setHasta] = useState(hoy)
  const rangoMal = !!desde && !!hasta && desde > hasta
  const sectores = useSectores()
  const productos = useConsulta<Producto[]>('/productos', { sector: filtro })
  const depositos = useDepositos()
  const categorias = useCategorias()
  // Ronda 3: lo que se agrega al horno en una corrección tiene que entrar en el depósito de venta de la carga, que no se
  // cambia. Si no entra, la fila lo dice antes de guardar, con lo que sí se puede hacer (el servidor dice lo mismo).
  const otros = categorias.lista.find((c) => c.sistema)?.id ?? ''
  const noRecibe: NoRecibe = (ventaId, producto, conLotes) => {
    const venta = depositos.venta.find((d) => d.id === ventaId)
    if (!venta || !categorias.datos || producto.sinStock || venta.categorias.includes(producto.categoriaId ?? otros)) return null
    const cat = producto.categoriaId ?? otros
    const otra = depositos.venta.find((d) => d.id !== venta.id && d.categorias.includes(cat))
    return textoNoRecibeEnCorreccion(venta.nombre, categorias.nombre(cat) || 'Otros', 1, otra?.nombre ?? null, conLotes)
  }

  const elegido = (['hoy', 'semana', 'mes'] as Rango[]).find((r) => {
    const [d, h] = rango(r, hoy)
    return d === desde && h === hasta
  })

  return (
    <>
      <h1>Registros de producción{!todos && sector.nombre && <span className="suave"> · {sector.nombre}</span>}</h1>
      <SelectorSector todos={{ activo: todos, cambiar: setVerTodos }} />
      <div className="tarjeta">
        <div className="segmentado chico" role="group" aria-label="Período">
          {([['hoy', 'Hoy'], ['semana', 'Últimos 7 días'], ['mes', 'Este mes']] as [Rango, string][]).map(([r, t]) => (
            <button
              key={r}
              type="button"
              className={elegido === r ? 'activo' : ''}
              aria-pressed={elegido === r}
              onClick={() => {
                const [d, h] = rango(r, hoy)
                setDesde(d)
                setHasta(h)
              }}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="prod-fechas">
          <RangoFechas desde={desde} hasta={hasta} setDesde={setDesde} setHasta={setHasta} hoy={hoy} />
        </div>
      </div>
      {rangoMal ? (
        <Aviso>La fecha desde no puede ser posterior a la fecha hasta.</Aviso>
      ) : (
        <Lista key={`${filtro}:${desde}:${hasta}`} sector={filtro} desde={desde} hasta={hasta}>
          {(p) => {
            const origen = sectores.lista.find((s) => s.id === p.sector)
            return <Tarjeta key={p.id} p={p} nombreSector={todos ? sectores.nombre(p.sector) : ''}
              productos={productos.datos ?? []} conLotes={origen?.conLotes ?? !!p.lote}
              noRecibe={noRecibe} nombreDeposito={depositos.nombre} />
          }}
        </Lista>
      )}
    </>
  )
}

/** Texto de por qué el depósito de venta no recibe ese producto en una corrección, o null si lo recibe. */
type NoRecibe = (ventaId: string, producto: Producto, conLotes: boolean) => string | null

function Lista({ sector, desde, hasta, children }: {
  sector?: string; desde: string; hasta: string; children: (p: Produccion) => React.ReactNode
}) {
  const [pagina, setPagina] = useState(1)
  const consulta = useConsulta<PaginaProducciones>('/producciones', { sector, desde, hasta, pagina })
  return (
    <ConDatos consulta={consulta}>
      {({ registros, total, paginas }) => total === 0 ? <p className="suave">No hay registros en esas fechas.</p> : (
        <>
          <p className="suave chico">{cifra(total)} {total === 1 ? 'registro' : 'registros'}</p>
          <Paginacion actual={pagina} paginas={paginas} ir={setPagina} />
          {registros.map(children)}
          <Paginacion actual={pagina} paginas={paginas} ir={setPagina} />
        </>
      )}
    </ConDatos>
  )
}

interface Fila {
  productoId: string
  productoNombre: string
  cocinado: string
  guardado: string
}

/** "" = 0; si no es un entero ≥ 0 devuelve null. */
function leer(v: string): number | null {
  const t = v.trim()
  if (t === '') return 0
  const n = Number(t)
  return Number.isInteger(n) && n >= 0 ? n : null
}

const conSigno = (n: number) => (n > 0 ? `+${n}` : `−${-n}`)

function Tarjeta({ p, nombreSector, productos, conLotes, noRecibe, nombreDeposito }: {
  nombreSector: string
  p: Produccion; productos: Producto[]; conLotes: boolean; noRecibe: NoRecibe; nombreDeposito: (id: string) => string
}) {
  const [abierta, setAbierta] = useState(false)
  const [filas, setFilas] = useState<Fila[] | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const [hecho, setHecho] = useState(false)
  const corregir = useAccion((items: { productoId: string; cocinado: number; guardado: number }[]) =>
    patch<Produccion>(`/producciones/${p.id}`, { items }), 'inventario')
  const [colCocinado, colGuardado] = columnas(conLotes)
  const puede = usePuede()
  const usuario = useUsuario()
  const propia = puede('produccion.corregir_propia')
  const libre = puede('produccion.corregir')
  const puedeCorregir = libre || (propia && puedeCorregirPropia(p, usuario.id))
  // Una sola alarma al vencer el plazo. El cambio de día lo controla la pantalla de registros.
  const [, actualizar] = useState(0)
  useEffect(() => {
    if (libre || !puedeCorregir) return
    const vence = Date.parse(p.fecha) + MINUTOS_CORRECCION_PROPIA * 60_000 + 1
    const alarma = setTimeout(() => actualizar((n) => n + 1), Math.max(0, vence - Date.now()))
    return () => clearTimeout(alarma)
  }, [libre, puedeCorregir, p.fecha])
  const editando = filas !== null && puedeCorregir
  const resumen = (
    <button type="button" className="carga-resumen" aria-expanded={abierta} onClick={() => setAbierta(!abierta)}>
      <time dateTime={p.fecha}>{fechaHoraPY(p.fecha)}</time>
      <strong>{p.lote?.codigo ?? 'Sin lote'}{nombreSector && <small>{nombreSector}</small>}</strong>
      <span className="carga-autor">{p.usuarioNombre}<small>{NOMBRE_TURNO[p.turno]}</small></span>
      <span className={puedeCorregir ? 'carga-estado editable' : 'carga-estado'}>{puedeCorregir ? 'Editable' : 'No editable'}</span>
      <Flecha derecha />
    </button>
  )
  if (!abierta) return <div className="tarjeta carga">{resumen}</div>

  const empezar = () => {
    setHecho(false)
    setAviso(null)
    corregir.limpiarError()
    setFilas(p.items.map((i) => ({ productoId: i.productoId, productoNombre: i.productoNombre, cocinado: String(i.cocinado), guardado: String(i.guardado) })))
  }
  const cambiar = (idx: number, campo: 'cocinado' | 'guardado', v: string) => {
    setAviso(null)
    setFilas((fs) => fs && fs.map((f, j) => (j === idx ? { ...f, [campo]: v } : f)))
  }

  // Lo que cambió respecto del registro y su efecto en el stock: lo cocinado en su depósito de venta, lo guardado en su almacén.
  const cambios = (filas ?? []).flatMap((f) => {
    const cocinado = leer(f.cocinado)
    const guardado = leer(f.guardado)
    if (cocinado === null || guardado === null) return []
    const antes = p.items.find((i) => i.productoId === f.productoId)
    const igual = antes ? antes.cocinado === cocinado && antes.guardado === guardado : cocinado + guardado === 0
    return igual ? [] : [{ productoId: f.productoId, productoNombre: f.productoNombre, cocinado, guardado, difCocinado: cocinado - (antes?.cocinado ?? 0), diferencia: guardado - (antes?.guardado ?? 0) }]
  })
  const invalidas = (filas ?? []).filter((f) => leer(f.cocinado) === null || leer(f.guardado) === null)
  /** Lo que pasa al horno (antes no tenía cocinado) y el depósito de venta de la carga no recibe: el texto, por producto. */
  const problemaFila = (f: Fila): string | null => {
    const cocinado = leer(f.cocinado)
    if (!cocinado || p.items.find((i) => i.productoId === f.productoId)?.cocinado) return null
    const x = productos.find((pr) => pr.id === f.productoId)
    return x ? noRecibe(p.depositoVentaId, x, conLotes) : null
  }
  const conProblema = (filas ?? []).map((f) => [f, problemaFila(f)] as const).filter((x): x is readonly [Fila, string] => x[1] !== null)
  const efecto = cambios.filter((c) => (c.diferencia !== 0 || c.difCocinado !== 0) && !conProblema.some(([f]) => f.productoId === c.productoId))
  // Solo lo que el sector elabora (I4, ronda 2): la materia prima y lo comprado no se producen.
  const paraAgregar = productos.filter((x) => x.activo && x.tipo === 'elaborado' && x.sector === p.sector && !(filas ?? []).some((f) => f.productoId === x.id))

  const guardar = async () => {
    setAviso(null)
    if (invalidas.length) return setAviso(`Revisá ${invalidas[0].productoNombre}: las cantidades son números enteros, sin negativos.`)
    if (!cambios.length) return setAviso('No cambiaste ninguna cantidad.')
    if (conProblema.length) return setAviso(`${conProblema[0][0].productoNombre}: ${conProblema[0][1]}`)
    const r = await corregir.ejecutar(cambios.map(({ productoId, cocinado, guardado }) => ({ productoId, cocinado, guardado })))
    if (r) {
      setFilas(null)
      setHecho(true)
    }
  }

  const items = editando ? filas : p.items
  const total = (campo: 'cocinado' | 'guardado') => p.items.reduce((s, i) => s + i[campo], 0)

  const detalle = (
    <div className="carga-detalle">
      {!editando && puedeCorregir && (
        <div className="fila-acciones prod-cabeza">
          <BotonIcono icono="editar" texto="Corregir esta carga" palabra="Corregir" onClick={empezar} />
        </div>
      )}
      {!editando && propia && !puedeCorregir && p.usuarioId === usuario.id && (
        <span className="suave chico">Ya pasó el plazo para corregirla ({MINUTOS_CORRECCION_PROPIA} minutos, el mismo día). Si hay un error, avisale al administrador.</span>
      )}
      {p.lote && p.lote.lotesMP.length > 0 && (
        <span className="suave chico">Materia prima: {p.lote.lotesMP.map(textoUsoMP).join(' · ')}</span>
      )}
      {!p.lote && p.materiaPrima.length > 0 && (
        <span className="suave chico">Materia prima: {p.materiaPrima.map((m) => `${m.productoNombre} (${cantidadConUnidad(m.cantidad, m.unidad)})`).join(' · ')}</span>
      )}
      {p.corregidoEn && (
        <span className="prod-corregido">Corregido por {p.corregidoPorNombre} el {fechaHoraPY(p.corregidoEn)}</span>
      )}
      {hecho && <Aviso tipo="ok">Corrección guardada.</Aviso>}
      <table className="tabla">
        <thead><tr><th>Producto</th><th className="num">{colCocinado}</th><th className="num">{colGuardado}</th></tr></thead>
        <tbody>
          {editando
            ? filas.map((f, idx) => {
                const problema = problemaFila(f)
                return [
                <tr key={f.productoId} className={problema ? 'prod-fila-no-va' : undefined}>
                  <td>{f.productoNombre}</td>
                  {(['cocinado', 'guardado'] as const).map((campo) => (
                    <td className="num" key={campo}>
                      <input
                        type="number"
                        inputMode="numeric"
                        min={0}
                        step={1}
                        aria-label={`${f.productoNombre}: ${campo === 'cocinado' ? colCocinado : colGuardado}`}
                        className={leer(f[campo]) === null ? 'rojo' : undefined}
                        value={f[campo]}
                        onChange={(e) => cambiar(idx, campo, e.target.value)}
                      />
                    </td>
                  ))}
                </tr>,
                problema && (
                  <tr key={`${f.productoId}-no-va`} className="prod-no-va-fila">
                    <td colSpan={3}><span className="error chico" role="alert">{problema}</span></td>
                  </tr>
                ),
              ]
              })
            : (items as Produccion['items']).map((i) => (
                <tr key={i.productoId}>
                  <td>{i.productoNombre}</td>
                  <td className="num">{cifra(i.cocinado)}</td>
                  <td className="num">{cifra(i.guardado)}</td>
                </tr>
              ))}
          {!editando && p.items.length > 1 && (
            <tr className="prod-total"><td>Total</td><td className="num">{total('cocinado')}</td><td className="num">{total('guardado')}</td></tr>
          )}
        </tbody>
      </table>
      {editando && (
        <>
          {paraAgregar.length > 0 && (
            <label className="campo">
              <span>¿Faltó un producto?</span>
              <select
                value=""
                onChange={(e) => {
                  const x = productos.find((pr) => pr.id === e.target.value)
                  if (x) setFilas((fs) => fs && [...fs, { productoId: x.id, productoNombre: x.nombre, cocinado: '0', guardado: '0' }])
                }}
              >
                <option value="">Agregar un producto…</option>
                {paraAgregar.map((x) => <option key={x.id} value={x.id}>{x.nombre}</option>)}
              </select>
            </label>
          )}
          {efecto.length > 0 && (
            <div className="prod-efecto">
              El stock se ajusta{p.lote ? <> en el lote <span className="prod-codigo">{p.lote.codigo}</span></> : null}:
              <ul>{efecto.map((c) => (
                <li key={c.productoId}>
                  {c.productoNombre}:{' '}
                  {[c.difCocinado !== 0 && `${conSigno(c.difCocinado)} en ${nombreDeposito(p.depositoVentaId)}`, c.diferencia !== 0 && `${conSigno(c.diferencia)} en lo guardado`].filter(Boolean).join(' · ')}
                </li>
              ))}</ul>
            </div>
          )}
          <Aviso>{aviso ?? corregir.error}</Aviso>
          <div className="fila-acciones prod-cabeza">
            <button className="btn-primario" onClick={() => void guardar()} disabled={corregir.enviando || (!cambios.length && !invalidas.length)}>
              {corregir.enviando ? 'Guardando…' : 'Guardar corrección'}
            </button>
            <BotonIcono icono="cancelar" texto="Cancelar" palabra="Cancelar" onClick={() => setFilas(null)} disabled={corregir.enviando} />
          </div>
        </>
      )}
    </div>
  )

  return (
    <div className={editando ? 'tarjeta carga prod-editando' : 'tarjeta carga'}>
      {resumen}
      {detalle}
    </div>
  )
}
