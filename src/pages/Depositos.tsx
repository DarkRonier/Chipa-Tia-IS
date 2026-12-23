// Depósitos (Mati, 2026-11-21, tercera vuelta). Arriba, los TIPOS de depósito; abajo, la lista de depósitos de ese
// tipo, y al tocar uno, lo que tiene:
//   - Venta directa: Venta frente y Venta comedor. Cada caja descuenta de su depósito; cada uno recibe solo los
//     productos de sus categorías (el administrador las elige). Muestra cuánto hay y cuánto se vendió hoy.
//   - Almacenes: habitaciones y cámaras de frío. Si hay una máquina vinculada,
//     muestra su última temperatura y avisa si está fuera de rango.
//   - Sucursal: no tiene stock; se muestra solo lo que se le envió desde la matriz.
// El usuario Dev administra almacenes y sucursales.
import { useMemo, useRef, useState, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api, patch, post } from '../cliente/api'
import { useCategorias, useDepositos, useSectores } from '../cliente/catalogo'
import { useAccion, useConsulta } from '../cliente/consultas'
import { useDiaPY } from '../cliente/useDiaPY'
import { useEsDev, usePuede, useUsuario } from '../cliente/sesion'
import { RangoFechas } from '../components/Fecha'
import Buscador, { normalizar } from '../components/Buscador'
import { filasGenerales, listadoPDF } from '../cliente/stockGeneral'
import { imprimir, nombreSeguro } from '../cliente/imprimir'
import { EncabezadoImpresion } from '../components/Impresion'
import { flushSync } from 'react-dom'
import { Aviso, ConDatos } from '../components/Estado'
import Modal from '../components/Modal'
import Paginacion from '../components/Paginacion'
import { Icono } from '../components/Iconos'
import { paginar } from '../cliente/productos'
import Numero from '../components/Numero'
import { Flecha } from '../components/Volver'
import { cifra } from '../shared/dinero'
import { diaLegible, fechaHoraPY } from '../shared/hora'
import { limiteEnvios, semanaEnvios, veTodosLosSectores } from '../shared/permisos'
import { useMiSector } from '../components/Layout'
import {
  DEPOSITO, NOMBRE_ESTADO, NOMBRE_TIPO_DEPOSITO, NOMBRE_TIPO_MOVIMIENTO, TIPOS_MAQUINA_DEPOSITO_FRIO, type Categoria, type Deposito, type EnvioResumen, type Maquina,
  type BloqueAjuste, type Movimiento, type PedidoAjuste, type PedidoTransferencia, type StockFila, type Sucursal, type TipoAjuste, type TipoDeposito,
  type VendidoFila,
} from '../shared/tipos'
import { conSigno } from './sector/Historial'
import '../styles/catalogos.css'
import '../styles/stock.css'

type Tipo = TipoDeposito | 'sucursal'
/** Pestañas de arriba: «Todo el stock» (una tabla con todos los depósitos, la que se abre primero) y los tipos. */
type Pestana = Tipo | 'todo'
const PESTANAS: Pestana[] = ['todo', 'venta', 'almacen', 'sucursal']
const PLURAL: Record<Pestana, string> = { todo: 'Todo el stock', venta: 'Venta directa', almacen: 'Almacenes', sucursal: 'Sucursales' }
const EXPLICACION: Record<Pestana, string> = {
  todo: 'Consultá el total por producto o elegí un depósito para ver solo su cantidad.',
  venta: 'Lo que está listo para vender. Cada caja descuenta de su depósito, y cada uno recibe solo los productos de sus categorías.',
  almacen: 'D1 a D4 son habitaciones de almacenamiento. C1 y C2 son cámaras de frío.',
  sucursal: 'Las sucursales no llevan stock en el sistema: solo se registra lo que se les envía desde la matriz.',
}
/** Una medición de más de 12 horas ya no dice cómo está la máquina ahora. */
const MEDICION_VIEJA_MS = 12 * 60 * 60 * 1000

/** «12 kg», «3 unidades», «1 docena». */
export function conUnidad(n: number, unidad: string) {
  const u = (unidad || 'unidades').trim()
  if (Math.abs(n) !== 1) return `${cifra(n)} ${u}`
  const singular: Record<string, string> = { unidades: 'unidad', docenas: 'docena', litros: 'litro', paquetes: 'paquete', porciones: 'porción' }
  return `${cifra(n)} ${singular[u] ?? u}`
}

const grados = (t: number) => `${t.toLocaleString('es-PY', { maximumFractionDigits: 1 })} °C`

/** «entre 1 y 5 °C», «−18 °C o menos», «63 °C o más». */
export function rangoTexto(min: number | null, max: number | null) {
  if (min !== null && max !== null) return `entre ${min.toLocaleString('es-PY')} y ${grados(max)}`
  if (max !== null) return `${grados(max)} o menos`
  if (min !== null) return `${grados(min)} o más`
  return ''
}

/** «hace 5 min», «hace 3 h», «hace 2 días». */
export function hace(iso: string, ahora = Date.now()) {
  const min = Math.max(0, Math.round((ahora - Date.parse(iso)) / 60000))
  if (min < 1) return 'recién'
  if (min < 60) return `hace ${min} min`
  const h = Math.round(min / 60)
  if (h < 24) return `hace ${h} h`
  const d = Math.round(h / 24)
  return d === 1 ? 'hace 1 día' : `hace ${d} días`
}

/** Cómo está la máquina de un depósito frío: sin máquina, sin medir, bien, vieja (hace mucho) o mal (fuera de rango o rota). */
export function estadoFrio(d: Deposito, ahora = Date.now()): 'sin_maquina' | 'sin_medir' | 'bien' | 'vieja' | 'mal' {
  if (!d.maquina) return 'sin_maquina'
  const u = d.maquina.ultima
  if (!u) return 'sin_medir'
  if (u.fueraDeRango || u.estado !== 'funciona') return 'mal'
  if (ahora - Date.parse(u.fecha) > MEDICION_VIEJA_MS) return 'vieja'
  return 'bien'
}

/** Si un depósito de venta recibe el producto (por su categoría; sin categoría cuenta como «Otros»). Los fríos reciben todo. */
function admite(d: Deposito, categoriaId: string | null, otros: string | undefined) {
  return d.tipo !== 'venta' || d.categorias.includes(categoriaId ?? otros ?? '')
}

export default function Depositos() {
  const [params, setParams] = useSearchParams()
  const depositos = useDepositos()
  const hoy = useDiaPY()
  const sucursales = useConsulta<Sucursal[]>('/sucursales')
  const stock = useConsulta<StockFila[]>('/stock', { todos: 1 })
  const esDev = useEsDev()
  const [creando, setCreando] = useState(false)
  const tipo = (PESTANAS as string[]).includes(params.get('tipo') ?? '') ? params.get('tipo') as Pestana : 'todo'
  const ver = tipo === 'todo' ? null : params.get('ver')
  const ir = (t: Pestana, id?: string) => setParams(t === 'todo' ? {} : id ? { tipo: t, ver: id } : { tipo: t })

  const cuantos = (t: Pestana) => t === 'todo'
    ? (stock.datos ?? []).filter((f) => f.total !== 0).length
    : t === 'sucursal' ? (sucursales.datos?.length ?? 0) : depositos.lista.filter((d) => d.tipo === t).length
  const alertas = depositos.lista.filter((d) => d.tipo === 'almacen' && estadoFrio(d) === 'mal').length

  return (
    <>
      <h1 className="no-imprimir">Depósitos</h1>
      <div className="segmentado stk-tipos-deposito" role="tablist" aria-label="Tipo de depósito">
        {PESTANAS.map((t) => (
          <button key={t} type="button" role="tab" className={tipo === t ? 'activo' : ''} aria-selected={tipo === t} onClick={() => ir(t)}>
            {PLURAL[t]} <span className="stk-cuenta" title={t === 'todo' ? 'Productos con stock' : undefined}>{cuantos(t)}</span>
            {t === 'almacen' && alertas > 0 && <span className="stk-alerta-punto" title="Hay una temperatura fuera de rango" aria-label="con alerta de temperatura" />}
          </button>
        ))}
      </div>
      <ConDatos consulta={depositos}>
        {(lista) => {
          if (ver && tipo === 'sucursal') {
            const s = sucursales.datos?.find((x) => x.id === ver)
            return (
              <>
                <VolverALista tipo={tipo} alVolver={() => ir(tipo)} />
                {s ? <SucursalElegida key={`${s.id}-${hoy}`} hoy={hoy} sucursal={s} alBorrar={() => ir(tipo)} /> : sucursales.datos && <p className="suave">Esa sucursal ya no existe.</p>}
              </>
            )
          }
          if (tipo === 'todo') {
            return (
              <>
                <p className="suave chico stk-explica">{EXPLICACION.todo}</p>
                <ConDatos consulta={stock}>
                  {(filas) => <TodoElStock depositos={lista} filas={filas} alElegir={(d) => ir(d.tipo, d.id)} />}
                </ConDatos>
              </>
            )
          }
          const elegido = ver ? lista.find((d) => d.id === ver) : undefined
          if (ver) {
            return (
              <>
                <VolverALista tipo={tipo} alVolver={() => ir(tipo)} />
                {elegido ? <DepositoElegido key={elegido.id} deposito={elegido} stock={stock} alBorrar={() => ir(tipo)} /> : <p className="suave">Ese depósito ya no existe.</p>}
              </>
            )
          }
          return (
            <>
              <p className="suave chico stk-explica">{EXPLICACION[tipo]}</p>
              {tipo === 'sucursal' ? (
                <ListaSucursales hoy={hoy} sucursales={sucursales.datos ?? []} alElegir={(id) => ir('sucursal', id)} alCrear={esDev ? () => setCreando(true) : null} />
              ) : (
                <ListaDepositos
                  depositos={lista.filter((d) => d.tipo === tipo)} stock={stock.datos ?? []}
                  alElegir={(id) => ir(tipo, id)} alCrear={esDev && tipo === 'almacen' ? () => setCreando(true) : null}
                />
              )}
              {creando && tipo === 'almacen' && <NuevoFrio alCerrar={() => setCreando(false)} alCrear={(d) => { setCreando(false); ir('almacen', d.id) }} />}
              {creando && tipo === 'sucursal' && <NuevaSucursal alCerrar={() => setCreando(false)} alCrear={(s) => { setCreando(false); ir('sucursal', s.id) }} />}
            </>
          )
        }}
      </ConDatos>
    </>
  )
}

function VolverALista({ tipo, alVolver }: { tipo: Tipo; alVolver: () => void }) {
  return (
    <button type="button" className="btn-discreto stk-volver" onClick={alVolver}>
      <Flecha /> {tipo === 'venta' ? 'Depósitos de venta directa' : PLURAL[tipo]}
    </button>
  )
}

/** Una cantidad por producto: total o saldo del depósito elegido. */
export function TodoElStock({ depositos, filas, alElegir }: { depositos: Deposito[]; filas: StockFila[]; alElegir: (d: Deposito) => void }) {
  const categorias = useCategorias()
  const [categoria, setCategoria] = useState('')
  const [buscar, setBuscar] = useState('')
  const [depositoId, setDepositoId] = useState('')
  const [ocultarCeros, setOcultarCeros] = useState(true)
  const elegido = depositos.find((d) => d.id === depositoId)
  const grupos = useMemo(
    () => filasGenerales(filas, depositoId, { categoria, buscar, ocultarCeros }, categorias.lista.map((c) => c.id)),
    [filas, depositoId, categoria, buscar, ocultarCeros, categorias.lista],
  )
  const usadas = categorias.lista.filter((c) => filas.some((f) => f.categoriaId === c.id))
  const filtrando = !!(categoria || buscar.trim() || depositoId)

  return (
    <>
      <div className="stk-general-filtros">
        <label className="campo">
          <span>Buscar</span>
          <input type="search" value={buscar} onChange={(e) => setBuscar(e.target.value)} placeholder="Nombre, subcategoría o código" />
        </label>
        <label className="campo">
          <span>Categoría</span>
          <select value={categoria} onChange={(e) => setCategoria(e.target.value)}>
            <option value="">Todas</option>
            {usadas.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          </select>
        </label>
        <label className="campo">
          <span>Depósito</span>
          <select value={depositoId} onChange={(e) => setDepositoId(e.target.value)}>
            <option value="">Todos</option>
            {(['almacen', 'venta'] as const).map((tipo) => (
              <optgroup key={tipo} label={PLURAL[tipo]}>
                {depositos.filter((d) => d.tipo === tipo).map((d) => <option key={d.id} value={d.id}>{d.nombre}</option>)}
              </optgroup>
            ))}
          </select>
        </label>
      </div>
      <div className="stk-general-pie">
        <label className="check stk-filtro">
          <input type="checkbox" checked={ocultarCeros} onChange={(e) => setOcultarCeros(e.target.checked)} />
          Ocultar los productos en 0
        </label>
        {filtrando && (
          <button type="button" className="btn-discreto chico" onClick={() => { setCategoria(''); setBuscar(''); setDepositoId('') }}>Limpiar filtros</button>
        )}
      </div>
      {grupos.length === 0 ? (
        <p className="suave">{filtrando ? 'Ningún producto coincide con el filtro.' : 'No hay stock en ningún depósito.'}</p>
      ) : (
          <table className="tabla stk-general">
            <thead>
              <tr>
                <th scope="col" className="stk-general-prod">Producto</th>
                <th scope="col" className="num">
                  {elegido ? (
                    <button type="button" className="stk-general-dep" onClick={() => alElegir(elegido)} title={`Ver «${elegido.nombre}»`}>
                      {elegido.nombre}
                      {estadoFrio(elegido) === 'mal' && <span className="stk-alerta-punto" aria-label="con alerta de temperatura" />}
                    </button>
                  ) : 'Total'}
                </th>
                <th scope="col" className="stk-unidad">Unidad</th>
              </tr>
            </thead>
            <tbody>
              {grupos.map((g) => [
                <tr key={`g-${g.categoria}`} className="stk-grupo">
                  <th colSpan={3} scope="colgroup">{categorias.nombre(g.categoria) || 'Otros'}</th>
                </tr>,
                ...g.filas.map(({ fila: f, total }) => (
                  <tr key={f.productoId} className={total < 0 ? 'fila-roja' : undefined}>
                    <td className="stk-general-prod">
                      {f.productoNombre}
                      {!f.activo && <span className="stk-desactivado">desactivado</span>}
                      {f.subcategoria && <div className="suave chico">{f.subcategoria}</div>}
                    </td>
                    <td className="num stk-total">{cifra(total)}</td>
                    <td className="stk-unidad">{f.unidad || 'unidades'}</td>
                  </tr>
                )),
              ])}
            </tbody>
          </table>
      )}
    </>
  )
}

/** Tarjetas de los depósitos de un tipo: nombre, cuántos productos tiene y, en los fríos, la temperatura. */
function ListaDepositos({ depositos, stock, alElegir, alCrear }: {
  depositos: Deposito[]; stock: StockFila[]; alElegir: (id: string) => void; alCrear: (() => void) | null
}) {
  const categorias = useCategorias()
  return (
    <ul className="stk-lista" aria-label="Depósitos">
      {depositos.map((d) => {
        const conStock = stock.filter((f) => (f.porDeposito[d.id] ?? 0) > 0).length
        return (
          <li key={d.id}>
            <button type="button" className="tarjeta stk-item" onClick={() => alElegir(d.id)}>
              <span className="stk-item-cabeza">
                <strong>{d.nombre}</strong>
                <Flecha derecha />
              </span>
              {d.codigo && d.codigo !== d.nombre && <span className="suave chico">Código: {d.codigo}</span>}
              {d.descripcion && <span className="suave chico">{d.descripcion}</span>}
              <span className="chico">{conStock === 0 ? 'Vacío' : conStock === 1 ? '1 producto con stock' : `${conStock} productos con stock`}</span>
              {d.tipo === 'venta' && (
                <span className="suave chico">Recibe: {d.categorias.map((c) => categorias.nombre(c)).filter(Boolean).join(', ') || 'ninguna categoría'}</span>
              )}
              {d.tipo === 'almacen' && <ChipTemperatura deposito={d} />}
            </button>
          </li>
        )
      })}
      {alCrear && (
        <li>
          <button type="button" className="tarjeta stk-item stk-item-nuevo" onClick={alCrear}>+ Nuevo depósito</button>
        </li>
      )}
    </ul>
  )
}

/** En la tarjeta de un depósito frío: «Freezer 1 · −20 °C · hace 2 h», en rojo si está mal. */
function ChipTemperatura({ deposito }: { deposito: Deposito }) {
  const m = deposito.maquina
  const estado = estadoFrio(deposito)
  if (!m) return <span className="suave chico">Sin máquina vinculada</span>
  const u = m.ultima
  return (
    <span className={`stk-temp-chip stk-temp-${estado}`}>
      {m.nombre}
      {u ? <> · {u.temperatura !== null ? grados(u.temperatura) : NOMBRE_ESTADO[u.estado].toLowerCase()} · {hace(u.fecha)}</> : ' · sin medir'}
      {estado === 'mal' && ' · revisar'}
    </span>
  )
}

function ListaSucursales({ hoy, sucursales, alElegir, alCrear }: { hoy: string; sucursales: Sucursal[]; alElegir: (id: string) => void; alCrear: (() => void) | null }) {
  const envios = useConsulta<EnvioResumen[]>('/envios', semanaEnvios(hoy))
  return (
    <ul className="stk-lista" aria-label="Sucursales">
      {sucursales.map((s) => {
        const de = (envios.datos ?? []).filter((e) => e.sucursalId === s.id)
        const total = de.reduce((n, e) => n + e.cantidad, 0)
        return (
          <li key={s.id}>
            <button type="button" className="tarjeta stk-item" onClick={() => alElegir(s.id)}>
              <span className="stk-item-cabeza"><strong>{s.nombre}</strong><Flecha derecha /></span>
              <span className="chico">{envios.datos ? (total ? `Últimos 7 días: ${cifra(total)} enviados (${de.length === 1 ? '1 producto' : `${de.length} productos`})` : 'Sin envíos en los últimos 7 días') : ' '}</span>
            </button>
          </li>
        )
      })}
      {!sucursales.length && <li className="suave">No hay sucursales cargadas.</li>}
      {alCrear && (
        <li><button type="button" className="tarjeta stk-item stk-item-nuevo" onClick={alCrear}>+ Nueva sucursal</button></li>
      )}
    </ul>
  )
}

function DepositoElegido({ deposito, stock, alBorrar }: {
  deposito: Deposito; stock: ReturnType<typeof useConsulta<StockFila[]>>; alBorrar: () => void
}) {
  const u = useUsuario()
  const puede = usePuede()
  const esDev = useEsDev()
  const categorias = useCategorias()
  const depositos = useDepositos()
  const esVenta = deposito.tipo === 'venta'
  const vendido = useConsulta<VendidoFila[]>(esVenta ? '/stock/vendido' : null)
  const [editando, setEditando] = useState(false)
  const [borrando, setBorrando] = useState(false)
  // Ajuste y transferencia se hacen en una ventana (Mati, 2026-11-30): lo primero que se ve es la tabla.
  const [ventana, setVentana] = useState<'ajuste' | 'transferir' | null>(null)
  const [ok, setOk] = useState<string | null>(null)
  const miSector = useMiSector()
  // Un sector transfiere lo que elabora y lo comprado de sus categorías habilitadas (la API dice cuáles son).
  const delSector = useConsulta<StockFila[]>(miSector && puede('stock.mover') ? '/stock' : null, { sector: miSector ?? undefined })
  const idsDelSector = new Set((delSector.datos ?? []).map((f) => f.productoId))
  // PDF del listado (Mati, 2026-11-24): solo supervisor y administrador. La hora de la descarga va arriba a la izquierda.
  const puedePDF = veTodosLosSectores(u)
  const [descargado, setDescargado] = useState<string | null>(null)
  const descargarPDF = () => {
    const ahora = new Date().toISOString()
    flushSync(() => setDescargado(ahora))
    imprimir(nombreSeguro(`Stock ${deposito.nombre} Chipa Tía ${fechaHoraPY(ahora).replace(/\//g, '-').replace(':', 'h')}`))
  }
  const abrir = (v: 'ajuste' | 'transferir') => { setOk(null); setVentana(v) }
  const listo = (mensaje: string) => { setVentana(null); setOk(mensaje) }

  return (
    <>
      <div className="stk-cabeza no-imprimir">
        <div>
          <h2>{deposito.nombre} <span className="etiqueta stk-tipo-etiqueta">{NOMBRE_TIPO_DEPOSITO[deposito.tipo]}</span></h2>
          {(deposito.codigo || deposito.descripcion || esVenta) && (
            <p className="suave chico">
              {[deposito.codigo && `Código: ${deposito.codigo}`, deposito.descripcion].filter(Boolean).join(' · ')}
              {esVenta && ' Se registra cuánto hay y cuánto se vende.'}
            </p>
          )}
          {esVenta && (
            <p className="chico stk-recibe">
              Recibe: {deposito.categorias.map((c) => categorias.nombre(c)).filter(Boolean).join(', ') || 'ninguna categoría todavía'}
            </p>
          )}
        </div>
        <div className="stk-cabeza-acciones">
          {puede('catalogos.editar') && <button type="button" className="btn-discreto" onClick={() => setEditando(true)}>Editar</button>}
          {esDev && deposito.tipo === 'almacen' && !deposito.sistema && (
            <button type="button" className="btn-discreto rojo" onClick={() => setBorrando(true)}>Borrar depósito</button>
          )}
        </div>
      </div>
      {deposito.tipo === 'almacen' && deposito.maquina && <div className="no-imprimir"><PanelTemperatura deposito={deposito} /></div>}
      <ConDatos consulta={stock}>
        {(filas) => {
          const hay = (f: StockFila) => f.porDeposito[deposito.id] ?? 0
          const paraTransferir = filas.filter((f) => !miSector || idsDelSector.has(f.productoId))
          const puedeTransferir = puede('stock.mover') && !esVenta &&
            depositos.almacenes.some((d) => d.id !== deposito.id) && paraTransferir.some((f) => hay(f) > 0)
          const acciones = (
            <>
              {puedePDF && (
                <button type="button" className="btn-discreto stk-accion" onClick={descargarPDF} title="La lista completa, sin los filtros de la pantalla">
                  <Icono nombre="descargar" /> Descargar PDF
                </button>
              )}
              {puedeTransferir && <button type="button" className="btn-secundario stk-accion" onClick={() => abrir('transferir')}>Transferir</button>}
              {/* El supervisor solo registra mermas y vencimientos (Mati, 10/12): para él el botón dice eso. */}
              {puede('stock.merma') && (
                <button type="button" className="btn-primario stk-accion" onClick={() => abrir('ajuste')}>
                  {puede('stock.ajustar') ? 'Hacer ajuste' : 'Registrar merma'}
                </button>
              )}
            </>
          )
          return (
            <>
              {puedePDF && <ListadoImpresion deposito={deposito} filas={filas} descargado={descargado} />}
              <div className="no-imprimir">
                {ok && <Aviso tipo="ok">{ok}</Aviso>}
                <TablaDeposito key={deposito.id} deposito={deposito} filas={filas} vendido={vendido.datos ?? []} acciones={acciones} />
                {esVenta && (
                  <p className="suave chico stk-ayuda">
                    Lo que está en «{deposito.nombre}» ya está a la venta: de acá solo se vende o, si se perdió o venció, se registra como merma.
                  </p>
                )}
                {puede('stock.merma') && <UltimosAjustes deposito={deposito} />}
              </div>
              {ventana === 'transferir' && (
                <Modal titulo={`Transferir desde ${deposito.nombre}`} alCerrar={() => setVentana(null)}>
                  <Transferir desde={deposito} filas={paraTransferir} alGuardar={listo} />
                </Modal>
              )}
              {ventana === 'ajuste' && (
                <Modal ancho="grande" titulo={puede('stock.ajustar') ? `Hacer ajuste en ${deposito.nombre}` : `Registrar merma en ${deposito.nombre}`} alCerrar={() => setVentana(null)}>
                  <AjusteStock deposito={deposito} filas={filas} alGuardar={listo} />
                </Modal>
              )}
            </>
          )
        }}
      </ConDatos>
      {editando && <EditarDeposito deposito={deposito} alCerrar={() => setEditando(false)} />}
      {borrando && <BorrarDeposito deposito={deposito} alCerrar={() => setBorrando(false)} alBorrar={alBorrar} />}
    </>
  )
}

/**
 * Lo que sale en el PDF de un depósito (solo se ve al imprimir): arriba a la izquierda la fecha y hora de la descarga,
 * después el encabezado y la lista completa de lo que hay, por categoría, sin los filtros de la pantalla.
 */
function ListadoImpresion({ deposito, filas, descargado }: { deposito: Deposito; filas: StockFila[]; descargado: string | null }) {
  const categorias = useCategorias()
  const sectores = useSectores()
  const conLotes = (f: StockFila) => sectores.lista.find((s) => s.id === f.sector)?.conLotes ?? false
  const grupos = listadoPDF(filas, deposito.id, categorias.lista.map((c) => c.id), conLotes)
  const productos = grupos.reduce((n, g) => n + g.filas.length, 0)
  return (
    <div className="solo-impresion stk-pdf">
      <p className="stk-pdf-hora">Descargado el {fechaHoraPY(descargado ?? new Date().toISOString())}</p>
      <EncabezadoImpresion
        titulo={`Stock de ${deposito.nombre}`} sinFecha
        detalle={`${NOMBRE_TIPO_DEPOSITO[deposito.tipo]} · ${productos === 1 ? '1 producto' : `${productos} productos`} con stock`}
      />
      {productos === 0 ? <p>No hay nada en «{deposito.nombre}».</p> : (
        <table className="tabla">
          <thead><tr><th>Producto</th><th>Lotes</th><th className="num">Cantidad</th></tr></thead>
          <tbody>
            {grupos.map((g) => [
              <tr key={`g-${g.categoria}`} className="stk-pdf-grupo"><th colSpan={3}>{categorias.nombre(g.categoria) || 'Otros'}</th></tr>,
              ...g.filas.map((f) => (
                <tr key={f.productoId}>
                  <td>{f.nombre}{f.subcategoria && <span className="stk-pdf-sub"> · {f.subcategoria}</span>}</td>
                  <td>{f.lotes.map((l) => `${l.lote} (${cifra(l.cantidad)})`).join(', ')}</td>
                  <td className="num">{conUnidad(f.cantidad, f.unidad)}</td>
                </tr>
              )),
            ])}
          </tbody>
        </table>
      )}
    </div>
  )
}

/** Última medición de la máquina vinculada y, si está mal, qué hacer. */
function PanelTemperatura({ deposito }: { deposito: Deposito }) {
  const puede = usePuede()
  const m = deposito.maquina!
  const u = m.ultima
  const estado = estadoFrio(deposito)
  const rango = rangoTexto(m.tempMin, m.tempMax)
  return (
    <div className={`tarjeta stk-temp stk-temp-${estado}`} role={estado === 'mal' ? 'alert' : undefined}>
      <div className="stk-temp-fila">
        <div>
          <div className="suave chico">Máquina vinculada</div>
          <strong>{m.nombre}</strong>
          {rango && <div className="suave chico">Tiene que estar {rango}</div>}
        </div>
        <div className="stk-temp-valor">
          {u ? (
            <>
              <strong>{u.temperatura !== null ? grados(u.temperatura) : '—'}</strong>
              <div className="suave chico">{fechaHoraPY(u.fecha)} ({hace(u.fecha)}){u.usuarioNombre && ` · ${u.usuarioNombre}`}</div>
            </>
          ) : <span className="suave">Sin mediciones</span>}
        </div>
      </div>
      {estado === 'mal' && u && (
        <p className="stk-temp-aviso">
          {u.fueraDeRango
            ? <>La última temperatura está fuera de rango ({u.temperatura !== null ? grados(u.temperatura) : '—'}; tiene que estar {rango}). </>
            : <>La máquina quedó como «{NOMBRE_ESTADO[u.estado].toLowerCase()}». </>}
          <strong>Revisá la máquina o retirá los productos perecederos</strong> y pasalos a otro depósito con «Transferir».
        </p>
      )}
      {estado === 'vieja' && <p className="stk-temp-nota">La última medición es de {hace(u!.fecha)}: conviene medir de nuevo.</p>}
      {estado === 'sin_medir' && <p className="stk-temp-nota">Todavía no se cargó ninguna medición de esta máquina.</p>}
      {puede('maquinas.lectura') && (estado !== 'bien') && (
        <Link className="btn-discreto chico" to="/sector/maquinas">Cargar una medición</Link>
      )}
    </div>
  )
}

/** Una fila de la tabla: un producto con stock o, en la venta, uno «sin stock» (buffet) del que solo se registra lo vendido. */
type FilaTabla = { clave: string; categoriaId: string | null; nombre: string; f?: StockFila; v?: VendidoFila }

/**
 * Lo que hay en el depósito: tabla paginada (10 por página) con filtros de categoría y búsqueda (Mati, 2026-11-30).
 * Arriba a la derecha, las acciones (PDF de la lista completa, transferir, hacer ajuste).
 */
function TablaDeposito({ deposito, filas, vendido, acciones }: { deposito: Deposito; filas: StockFila[]; vendido: VendidoFila[]; acciones: ReactNode }) {
  const categorias = useCategorias()
  const sectores = useSectores()
  const [categoria, setCategoria] = useState('')
  const [buscar, setBuscar] = useState('')
  const [ocultarCeros, setOcultarCeros] = useState(true)
  const [pagina, setPagina] = useState(1)
  const esVenta = deposito.tipo === 'venta'
  const otros = categorias.lista.find((c) => c.sistema)?.id
  const conLotes = (f: StockFila) => sectores.lista.find((s) => s.id === f.sector)?.conLotes ?? false
  const hay = (f: { porDeposito: Record<string, number> }) => f.porDeposito[deposito.id] ?? 0
  const corresponde = (f: StockFila) => admite(deposito, f.categoriaId, otros)
  const vendidoDe = (id: string) => vendido.find((v) => v.productoId === id && v.depositoId === deposito.id)?.cantidad ?? 0

  const palabras = normalizar(buscar).split(/\s+/).filter(Boolean)
  const coincide = (texto: string) => palabras.every((p) => normalizar(texto).includes(p))
  const filtrar = <T,>(set: (v: T) => void) => (v: T) => { set(v); setPagina(1) }

  const lista = useMemo(() => {
    const visibles = filas.filter((f) =>
      (corresponde(f) || hay(f) !== 0) &&
      (!categoria || (f.categoriaId ?? '') === categoria) &&
      coincide(`${f.productoNombre} ${f.subcategoria} ${f.productoId}`) &&
      (!ocultarCeros || hay(f) !== 0 || (esVenta && vendidoDe(f.productoId) > 0)))
    // Los «sin stock» (buffet): no están en el stock, solo en lo vendido.
    const soloVentas = esVenta
      ? vendido.filter((v) => v.depositoId === deposito.id && !filas.some((f) => f.productoId === v.productoId) && coincide(v.productoNombre) && !categoria)
      : []
    const orden = categorias.lista.map((c) => c.id)
    const pos = (c: string | null) => orden.indexOf(c ?? '') + 1 || 9999
    const r: FilaTabla[] = [
      ...visibles.map((f) => ({ clave: f.productoId, categoriaId: f.categoriaId, nombre: f.productoNombre, f })),
      ...soloVentas.map((v) => ({ clave: `v-${v.productoId}`, categoriaId: null, nombre: v.productoNombre, v })),
    ]
    return r.sort((a, b) => (a.v ? 1 : 0) - (b.v ? 1 : 0) || pos(a.categoriaId) - pos(b.categoriaId) || a.nombre.localeCompare(b.nombre, 'es'))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filas, vendido, categoria, buscar, ocultarCeros, deposito, categorias.lista])
  const vista = paginar(lista, pagina)

  const usadas = categorias.lista.filter((c) => filas.some((f) => f.categoriaId === c.id && (corresponde(f) || hay(f) !== 0)))
  const conFiltro = palabras.length > 0 || !!categoria

  return (
    <>
      <div className="filtros stk-filtros">
        <label className="campo">
          <span>Categoría</span>
          <select value={categoria} onChange={(e) => filtrar(setCategoria)(e.target.value)}>
            <option value="">Todas</option>
            {usadas.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          </select>
        </label>
        <label className="campo">
          <span>Buscar</span>
          <input type="search" value={buscar} onChange={(e) => filtrar(setBuscar)(e.target.value)} placeholder="Nombre, subcategoría o código" />
        </label>
      </div>
      <label className="check stk-filtro">
        <input type="checkbox" checked={ocultarCeros} onChange={(e) => filtrar(setOcultarCeros)(e.target.checked)} />
        Ocultar los productos en 0
      </label>
      <div className="stk-sobre-tabla">
        <p className="suave chico" aria-live="polite">
          {vista.total ? `Mostrando ${vista.desde}–${vista.hasta} de ${vista.total === 1 ? '1 producto' : `${vista.total} productos`}` : 'Sin productos'}
        </p>
        <div className="stk-acciones">{acciones}</div>
      </div>
      {vista.total === 0 ? (
        <div className="tarjeta stk-vacio">
          {conFiltro ? (
            <>
              <p>Ningún producto coincide con el filtro.</p>
              <button type="button" className="btn-discreto" onClick={() => { setCategoria(''); setBuscar(''); setPagina(1) }}>Limpiar filtro</button>
            </>
          ) : <p>No hay nada en «{deposito.nombre}».</p>}
        </div>
      ) : (
        <>
          <table className="tabla stk-tabla">
            <thead>
              <tr>
                <th>Producto</th>
                <th className="stk-col-cat">Categoría</th>
                <th className="num">Hay</th>
                {esVenta && <th className="num">Vendido hoy</th>}
              </tr>
            </thead>
            <tbody>
              {vista.items.map(({ clave, f, v }) => {
                if (v) {
                  return (
                    <tr key={clave}>
                      <td>{v.productoNombre}<div className="suave chico">Solo se registra lo vendido</div></td>
                      <td className="suave stk-col-cat">—</td>
                      <td className="num suave">—</td>
                      <td className="num stk-total">{cifra(v.cantidad)}</td>
                    </tr>
                  )
                }
                const p = f!
                const n = hay(p)
                const lotes = conLotes(p) ? p.lotes.filter((l) => hay(l) > 0) : []
                return (
                  <tr key={clave} className={n === 0 ? 'apagado' : ''}>
                    <td>
                      {p.productoNombre}
                      {!p.activo && <span className="stk-desactivado">desactivado</span>}
                      {p.subcategoria && <div className="suave chico">{p.subcategoria}</div>}
                      {esVenta && n < 0 && <div className="chico stk-negativo">Se vendió más de lo que se cargó: faltan {cifra(-n)} por cargar.</div>}
                      {!corresponde(p) && <div className="chico stk-negativo">Su categoría no va en este depósito.</div>}
                      {lotes.length > 0 && (
                        <details className="stk-ver-lotes">
                          <summary>{lotes.length === 1 ? '1 lote' : `${lotes.length} lotes`}</summary>
                          <ul className="stk-lotes" aria-label={`Lotes de ${p.productoNombre}`}>
                            {lotes.map((l) => <li key={l.lote}><span>{l.lote}</span><strong>{cifra(hay(l))}</strong></li>)}
                          </ul>
                        </details>
                      )}
                    </td>
                    <td className="chico stk-col-cat">{categorias.nombre(p.categoriaId ?? '') || 'Otros'}</td>
                    <td className={`num stk-total${n < 0 ? ' stk-negativo' : ''}`}>
                      {cifra(n)}<span className="stk-unidad">{conUnidad(n, p.unidad).slice(cifra(n).length + 1)}</span>
                    </td>
                    {esVenta && <td className="num">{vendidoDe(p.productoId) ? cifra(vendidoDe(p.productoId)) : '—'}</td>}
                  </tr>
                )
              })}
            </tbody>
          </table>
          <Paginacion actual={vista.pagina} paginas={vista.paginas} ir={setPagina} />
        </>
      )}
    </>
  )
}

/** Pasa de este depósito a otro. Por ejemplo, 20 chipas de «Frío» a «Venta frente». */
function Transferir({ desde, filas, alGuardar }: { desde: Deposito; filas: StockFila[]; alGuardar: (mensaje: string) => void }) {
  const depositos = useDepositos()
  const sectores = useSectores()
  const [hacia, setHacia] = useState('')
  const [productoId, setProductoId] = useState('')
  const [lote, setLote] = useState('')
  const [cantidad, setCantidad] = useState(0)
  const [aviso, setAviso] = useState<string | null>(null)
  const registrar = useAccion((p: PedidoTransferencia) => post<Movimiento[]>('/transferencias', p), 'inventario')

  const hay = (f: { porDeposito: Record<string, number> }) => f.porDeposito[desde.id] ?? 0
  const conStock = filas.filter((f) => hay(f) > 0 || f.productoId === productoId)
  const fila = filas.find((f) => f.productoId === productoId)
  // Transferir es solo de un frío a otro frío (Mati, 2026-11-23). A la venta: «Sacar para la venta»; a una sucursal: «Envío a sucursal».
  const destinos = depositos.almacenes.filter((d) => d.id !== desde.id)
  const conLotes = !!fila && (sectores.lista.find((s) => s.id === fila.sector)?.conLotes ?? false)
  const lotes = (fila?.lotes ?? []).filter((l) => hay(l) > 0)
  const disponible = !fila ? 0 : conLotes ? hay(lotes.find((l) => l.lote === lote) ?? { porDeposito: {} }) : hay(fila)

  const limpiar = () => {
    setAviso(null)
    registrar.limpiarError()
  }
  const elegirProducto = (id: string) => {
    limpiar()
    setProductoId(id)
    // Sugiere el lote más viejo: es el que conviene mover primero.
    setLote(filas.find((f) => f.productoId === id)?.lotes.find((l) => hay(l) > 0)?.lote ?? '')
  }

  const guardar = async () => {
    limpiar()
    if (!fila) return setAviso('Elegí el producto.')
    if (!hacia || !destinos.some((d) => d.id === hacia)) return setAviso('Elegí a qué depósito va.')
    if (conLotes && !lote) return setAviso('Elegí el lote.')
    if (cantidad <= 0) return setAviso('Cargá cuánto pasa.')
    if (cantidad > disponible) return setAviso(`Solo hay ${conUnidad(disponible, fila.unidad)} en «${desde.nombre}»${conLotes ? ' en ese lote' : ''}.`)
    const r = await registrar.ejecutar({ productoId, lote: conLotes ? lote : null, cantidad, desde: desde.id, hacia })
    if (r) alGuardar(`Listo: ${conUnidad(cantidad, fila.unidad)} de ${fila.productoNombre}${conLotes ? ` (lote ${lote})` : ''} pasaron de «${desde.nombre}» a «${depositos.nombre(hacia)}».`)
  }

  const error = aviso ?? registrar.error
  return (
    <form className="stk-ventana" onSubmit={(e) => { e.preventDefault(); void guardar() }}>
        <p className="suave chico stk-ayuda">
          Pasá productos de «{desde.nombre}» a otro depósito.
          Para ponerlos a la venta usá <Link className="btn-discreto chico" to="/sector/salida">Sacar para la venta</Link>;
          para mandarlos a una sucursal, <Link className="btn-discreto chico" to="/sector/envio">Envío a sucursal</Link>.
        </p>
        <label className="campo">
          <span>Producto</span>
          <select value={productoId} onChange={(e) => elegirProducto(e.target.value)}>
            <option value="">Elegí un producto</option>
            {conStock.map((f) => <option key={f.productoId} value={f.productoId}>{f.productoNombre} ({conUnidad(hay(f), f.unidad)})</option>)}
          </select>
        </label>
        <label className="campo">
          <span>Hacia</span>
          <select value={hacia} onChange={(e) => { limpiar(); setHacia(e.target.value) }}>
            <option value="">Elegí el depósito</option>
            {destinos.map((d) => <option key={d.id} value={d.id}>{d.nombre}</option>)}
          </select>
        </label>
        {conLotes && (
          <label className="campo">
            <span>Lote</span>
            <select value={lote} onChange={(e) => { limpiar(); setLote(e.target.value) }}>
              <option value="">{lotes.length ? 'Elegí un lote' : 'Ningún lote con stock acá'}</option>
              {lotes.map((l, i) => <option key={l.lote} value={l.lote}>{l.lote} ({hay(l)}){i === 0 && lotes.length > 1 ? ' · el más viejo' : ''}</option>)}
            </select>
          </label>
        )}
        <Numero
          etiqueta={fila && (!conLotes || lote) ? `Cantidad (hay ${conUnidad(disponible, fila.unidad)})` : 'Cantidad'}
          valor={cantidad}
          onChange={(n) => { limpiar(); setCantidad(n) }}
        />
        <Aviso>{error}</Aviso>
        <button type="submit" className="btn-primario" disabled={registrar.enviando}>
          {registrar.enviando ? 'Guardando…' : 'Transferir'}
        </button>
    </form>
  )
}

// «Stock inicial» ya no se ofrece acá (Mati, 2026-11-30): lo que falte se corrige con un ajuste que suma.
type TipoVentana = Exclude<TipoAjuste, 'stock_inicial'>
const TIPOS: TipoVentana[] = ['ajuste', 'merma', 'vencimiento']
interface RenglonAjuste {
  id: number
  fila: StockFila
  lote: string
  cantidad: number
  sentido: 1 | -1
}

/**
 * Ventana «Hacer ajuste»: el administrador registra un ajuste, una merma o un vencimiento en este depósito, siempre con
 * motivo. El supervisor (Mati, 10/12) la ve como «Registrar merma»: solo merma y vencimiento (`stock.merma`); los ajustes
 * libres siguen siendo del administrador (`stock.ajustar`).
 */
function AjusteStock({ deposito, filas, alGuardar }: { deposito: Deposito; filas: StockFila[]; alGuardar: (mensaje: string) => void }) {
  const sectores = useSectores()
  const puede = usePuede()
  const tipos = puede('stock.ajustar') ? TIPOS : TIPOS.filter((t) => t !== 'ajuste')
  const [tipo, setTipo] = useState<TipoVentana>(tipos[0])
  const [lineas, setLineas] = useState<RenglonAjuste[]>([])
  const lista = useRef<HTMLDivElement>(null)
  const [motivo, setMotivo] = useState('')
  const [aviso, setAviso] = useState<string | null>(null)
  const guardarAjuste = useAccion((p: PedidoAjuste) => post<{ ajusteId: string }>('/ajustes', p), 'inventario')
  const hay = (f: { porDeposito: Record<string, number> }) => f.porDeposito[deposito.id] ?? 0
  const permiteSumar = (f: StockFila) => tipo === 'ajuste' && deposito.id !== DEPOSITO.materiaPrima && f.tipoProducto !== 'materia_prima'
  const usaLote = (f: StockFila) => sectores.lista.some((s) => s.id === f.sector && s.conLotes)
  const agregados = new Set(lineas.map((l) => l.fila.productoId))
  const opciones = filas.filter((f) => (permiteSumar(f) || hay(f) > 0) &&
    (f.tipoProducto !== 'insumo_interno' || deposito.tipo === 'almacen') &&
    (usaLote(f) || !agregados.has(f.productoId)))
    .map((f) => ({ id: f.productoId, nombre: f.productoNombre, fila: f, detalle: conUnidad(hay(f), f.unidad) + (f.activo ? '' : ' · desactivado') }))

  const limpiar = () => {
    setAviso(null)
    guardarAjuste.limpiarError()
  }
  const cambiar = (id: number, cambios: Partial<RenglonAjuste>) => {
    limpiar()
    setLineas(lineas.map((l) => l.id === id ? { ...l, ...cambios } : l))
  }
  const agregar = (fila: StockFila) => {
    limpiar()
    const id = (lineas[0]?.id ?? 0) + 1
    lista.current?.scrollTo(0, 0)
    setLineas([{ id, fila, sentido: hay(fila) > 0 ? -1 : 1, cantidad: 0, lote: '' }, ...lineas])
  }
  const guardar = async () => {
    limpiar()
    const items: PedidoAjuste['items'] = []
    for (const { fila, sentido, cantidad, lote } of lineas) {
      const { productoId, productoNombre } = fila
      const codigo = lote.trim().toUpperCase()
      if (usaLote(fila) && !codigo && fila.tipoProducto === 'elaborado') return setAviso(`Indicá el lote de ${productoNombre}.`)
      if (items.some((i) => i.productoId === productoId && i.lote === codigo)) return setAviso(`${productoNombre}: producto y lote repetidos.`)
      if (cantidad <= 0) return setAviso(`Cargá la cantidad de ${productoNombre}.`)
      const elegido = fila.lotes.find((l) => l.lote === codigo)
      const sinLote = hay(fila) - fila.lotes.reduce((total, l) => total + hay(l), 0)
      if (!codigo && usaLote(fila) && sentido < 0 && cantidad > sinLote) {
        return setAviso(`${productoNombre}: hay ${conUnidad(Math.max(0, sinLote), fila.unidad)} sin lote. Elegí el lote.`)
      }
      const disponible = codigo ? (elegido ? hay(elegido) : 0) : hay(fila)
      if (sentido < 0 && cantidad > disponible) return setAviso(`${productoNombre}${codigo ? ` · ${codigo}` : ''}: hay ${conUnidad(disponible, fila.unidad)}.`)
      items.push({ productoId, sentido, cantidad, lote: codigo })
    }
    if (!motivo.trim()) return setAviso('Escribí el motivo.')
    const r = await guardarAjuste.ejecutar({ tipo, depositoId: deposito.id, motivo: motivo.trim(), items })
    if (r) alGuardar(`${NOMBRE_TIPO_MOVIMIENTO[tipo]} en ${deposito.nombre}: ${cantidadProductos(items)}.`)
  }

  const error = aviso ?? guardarAjuste.error
  return (
    <form className="stk-ventana stk-ajustar" inert={guardarAjuste.enviando}
      onKeyDown={(e) => { if (e.key === 'Enter' && e.target instanceof HTMLInputElement) e.preventDefault() }}
      onSubmit={(e) => { e.preventDefault(); if (lineas.length && !guardarAjuste.enviando) void guardar() }}>
        <div className="segmentado stk-tipos" role="group" aria-label="Tipo">
          {tipos.map((t) => (
            <button key={t} type="button" className={tipo === t ? 'activo' : ''} aria-pressed={tipo === t}
              disabled={lineas.length > 0 && tipo !== t} onClick={() => { limpiar(); setTipo(t) }}>
              {NOMBRE_TIPO_MOVIMIENTO[t]}
            </button>
          ))}
        </div>
        <Buscador etiqueta="Agregar producto" placeholder="Buscar producto" opciones={opciones} elegido={null}
          onElegir={(o) => { if (o) agregar(o.fila) }} />
        <div className="stk-lineas-ajuste" ref={lista}>
          {lineas.map(({ id, fila, cantidad, lote, sentido }) => (
            <div className="stk-linea-ajuste" key={id}>
              <div className="stk-articulo">
                <strong>{fila.productoNombre}</strong>
                <div className="suave chico">Stock: {conUnidad(hay(fila), fila.unidad)}</div>
                {usaLote(fila) && <>
                  <input aria-label={`Lote de ${fila.productoNombre}`} placeholder="Lote" value={lote} maxLength={40}
                    list={`stk-lotes-${id}`} onChange={(e) => cambiar(id, { lote: e.target.value })} />
                  <datalist id={`stk-lotes-${id}`}>
                    {fila.lotes.filter((l) => sentido > 0 || hay(l) > 0).map((l) => <option key={l.lote} value={l.lote}>{hay(l)} {fila.unidad}</option>)}
                  </datalist>
                </>}
              </div>
              {permiteSumar(fila) ? (
                <select aria-label={`Cambio de ${fila.productoNombre}`} value={sentido} onChange={(e) => cambiar(id, { sentido: e.target.value === '1' ? 1 : -1 })}>
                  <option value="1">+ Sumar</option><option value="-1">− Restar</option>
                </select>
              ) : <span className="suave">− Restar</span>}
              <input type="number" inputMode="numeric" min={1} required max={1000000} placeholder="Cantidad" aria-label={`Cantidad de ${fila.productoNombre}`}
                value={cantidad || ''} onChange={(e) => cambiar(id, { cantidad: Number(e.target.value) })} />
              <button type="button" className="btn-discreto rojo" aria-label={`Quitar ${fila.productoNombre}`}
                onClick={() => { limpiar(); setLineas(lineas.filter((l) => l.id !== id)) }}><Icono nombre="cancelar" /></button>
            </div>
          ))}
        </div>
        <label className="campo">
          <span>Motivo</span>
          <input value={motivo} onChange={(e) => { limpiar(); setMotivo(e.target.value) }} maxLength={300} />
        </label>
        <Aviso>{error}</Aviso>
        <button type="submit" className="btn-primario" disabled={!lineas.length || guardarAjuste.enviando}>
          {guardarAjuste.enviando ? 'Guardando…' : `Guardar ${NOMBRE_TIPO_MOVIMIENTO[tipo].toLowerCase()}${lineas.length ? ` · ${cantidadProductos(lineas.map((l) => l.fila))}` : ''}`}
        </button>
    </form>
  )
}

function cantidadProductos(items: { productoId: string }[]) {
  const n = new Set(items.map((i) => i.productoId)).size
  return n === 1 ? '1 producto' : `${n} productos`
}

/** Los últimos ajustes, mermas y vencimientos de este depósito, debajo de la tabla. */
function UltimosAjustes({ deposito }: { deposito: Deposito }) {
  const recientes = useConsulta<BloqueAjuste[]>('/movimientos/ajustes', { deposito: deposito.id })
  if (recientes.error) return <Aviso>{recientes.error}</Aviso>
  if (!recientes.datos?.length) return null
  return (
    <>
      <h2>Últimos ajustes en {deposito.nombre}</h2>
      {recientes.datos.map((a) => (
        <details key={a.id} className="stk-bloque-ajuste">
          <summary>
            <strong>Ajuste del {fechaHoraPY(a.fecha).replace(/\/(\d{2})(\d{2}) /, '/$2 ')}</strong>
            <span className="suave chico">{a.usuarioNombre}</span>
            {a.tipo !== 'ajuste' && <span className={`stk-etiqueta stk-${a.tipo}`}>{NOMBRE_TIPO_MOVIMIENTO[a.tipo]}</span>}
            <span className="stk-cuenta-ajuste">{cantidadProductos(a.items)}</span>
          </summary>
          {a.motivo && <p className="suave chico">Motivo: {a.motivo}</p>}
          <table className="tabla">
            <thead><tr><th>Producto</th><th className="num">Cambio</th></tr></thead>
            <tbody>{a.items.map((m) => (
              <tr key={m.id}>
                <td>{m.productoNombre}{m.lote && <div className="suave chico">Lote {m.lote}</div>}</td>
                <td className={`num stk-cant ${m.cantidad < 0 ? 'stk-negativo' : 'stk-suma'}`}>{conSigno(m.cantidad)} {m.unidad}</td>
              </tr>
            ))}</tbody>
          </table>
        </details>
      ))}
      <p className="suave chico"><Link className="btn-discreto chico" to="/admin/historial">Ver todo en el historial</Link></p>
    </>
  )
}

/** Una sucursal: lo que se le envió en el período (no tiene stock en el sistema). */
function SucursalElegida({ sucursal, alBorrar, hoy }: { sucursal: Sucursal; alBorrar: () => void; hoy: string }) {
  const limite = limiteEnvios(useUsuario(), hoy)
  const [desde, setDesde] = useState(semanaEnvios(hoy).desde)
  const [hasta, setHasta] = useState(hoy)
  const puede = usePuede()
  const esDev = useEsDev()
  const [editando, setEditando] = useState(false)
  const [borrando, setBorrando] = useState(false)
  const envios = useConsulta<EnvioResumen[]>('/envios', { desde, hasta })
  return (
    <>
      <div className="stk-cabeza">
        <div>
          <h2>{sucursal.nombre} <span className="etiqueta stk-tipo-etiqueta">Sucursal</span></h2>
          <p className="suave chico">De las sucursales solo se registra lo que se les envía; lo que venden ellas no entra en el sistema.</p>
        </div>
        <div className="stk-cabeza-acciones">
          {puede('stock.mover') && <Link className="btn-secundario" to="/sector/envio">Nuevo envío</Link>}
          {puede('catalogos.editar') && <button type="button" className="btn-discreto" onClick={() => setEditando(true)}>Cambiar nombre</button>}
          {esDev && <button type="button" className="btn-discreto rojo" onClick={() => setBorrando(true)}>Borrar sucursal</button>}
        </div>
      </div>
      {limite && <p className="suave chico">Envíos de los últimos 7 días, incluido hoy.</p>}
      <div className="filtros stk-filtros">
        <RangoFechas desde={desde} hasta={hasta} setDesde={setDesde} setHasta={setHasta} minimo={limite?.desde} obligatorio={!!limite} />
        {!limite && <button type="button" className="btn-discreto" disabled={!desde && !hasta} onClick={() => { setDesde(''); setHasta('') }}>Todo el historial</button>}
      </div>
      <ConDatos consulta={envios}>
        {(lista) => {
          const filas = lista.filter((e) => e.sucursalId === sucursal.id)
          if (!filas.length) return <p className="suave">No hubo envíos a {sucursal.nombre}{desde && ` desde el ${diaLegible(desde)}`}{hasta && ` hasta el ${diaLegible(hasta)}`}.</p>
          return (
            <table className="tabla stk-tabla">
              <thead><tr><th>Producto</th><th className="num">Enviado</th><th className="num">Último envío</th></tr></thead>
              <tbody>
                {filas.map((f) => (
                  <tr key={f.productoId}>
                    <td>{f.productoNombre}<div className="suave chico">{f.envios === 1 ? '1 envío' : `${f.envios} envíos`}</div></td>
                    <td className="num stk-total">{cifra(f.cantidad)}</td>
                    <td className="num">{diaLegible(f.ultimo)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot><tr><th>Total</th><th className="num">{filas.reduce((s, f) => s + f.cantidad, 0)}</th><th /></tr></tfoot>
            </table>
          )
        }}
      </ConDatos>
      {editando && <RenombrarSucursal sucursal={sucursal} alCerrar={() => setEditando(false)} />}
      {borrando && <BorrarSucursal sucursal={sucursal} alCerrar={() => setBorrando(false)} alBorrar={alBorrar} />}
    </>
  )
}

function EditarDeposito({ deposito, alCerrar }: { deposito: Deposito; alCerrar: () => void }) {
  const [nombre, setNombre] = useState(deposito.nombre)
  const [codigo, setCodigo] = useState(deposito.codigo ?? '')
  const [descripcion, setDescripcion] = useState(deposito.descripcion)
  const [maquinaId, setMaquinaId] = useState(deposito.maquina?.id ?? '')
  const [cats, setCats] = useState<string[]>(deposito.categorias)
  const categorias = useCategorias()
  const esVenta = deposito.tipo === 'venta'
  const guardar = useAccion((b: object) => patch<Deposito>(`/depositos/${deposito.id}`, b))
  const alternar = (id: string) => setCats((x) => x.includes(id) ? x.filter((c) => c !== id) : [...x, id])
  return (
    <Modal titulo={`Editar «${deposito.nombre}»`} alCerrar={alCerrar}>
      <label className="campo"><span>Nombre</span><input value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={60} /></label>
      <label className="campo"><span>Código comercial (opcional)</span><input value={codigo} onChange={(e) => setCodigo(e.target.value)} maxLength={30} /></label>
      <label className="campo"><span>Descripción (opcional)</span><input value={descripcion} onChange={(e) => setDescripcion(e.target.value)} maxLength={200} /></label>
      {deposito.tipo === 'almacen' && <ElegirMaquina valor={maquinaId} onChange={setMaquinaId} />}
      {esVenta && <ElegirCategorias lista={categorias.lista} elegidas={cats} alternar={alternar} />}
      <Aviso>{guardar.error}</Aviso>
      <button className="btn-primario" disabled={guardar.enviando || !nombre.trim()} onClick={async () => {
        const b: Record<string, unknown> = { nombre: nombre.trim(), codigo: codigo.trim() || null, descripcion: descripcion.trim() }
        if (deposito.tipo === 'almacen') b.maquinaId = maquinaId || null
        if (esVenta) b.categorias = cats
        if (await guardar.ejecutar(b)) alCerrar()
      }}>{guardar.enviando ? 'Guardando…' : 'Guardar'}</button>
    </Modal>
  )
}

/** Máquina para ver la temperatura de un depósito frío (opcional: un depósito frío no tiene por qué tener una). */
function ElegirMaquina({ valor, onChange }: { valor: string; onChange: (id: string) => void }) {
  const maquinas = useConsulta<Maquina[]>('/maquinas')
  const sectores = useSectores()
  // Solo heladeras, freezers y cámaras (M13): un horno o una amasadora no guardan stock. La que ya tenía vinculada se
  // sigue mostrando aunque sea de otro tipo, para no perderla al editar.
  const lista = (maquinas.datos ?? []).filter((m) => m.id === valor || (m.activo && TIPOS_MAQUINA_DEPOSITO_FRIO.includes(m.tipo)))
  return (
    <label className="campo">
      <span>Máquina vinculada (opcional)</span>
      <select value={valor} onChange={(e) => onChange(e.target.value)}>
        <option value="">Ninguna</option>
        {lista.map((m) => (
          <option key={m.id} value={m.id}>
            {m.nombre} · {sectores.nombre(m.sector)}{m.tempMin !== null || m.tempMax !== null ? ` (${rangoTexto(m.tempMin, m.tempMax)})` : ''}
          </option>
        ))}
      </select>
      <small className="suave">Si tiene una, al abrir el depósito se ve la última temperatura medida y un aviso si está fuera de rango.</small>
    </label>
  )
}

function ElegirCategorias({ lista, elegidas, alternar }: { lista: Categoria[]; elegidas: string[]; alternar: (id: string) => void }) {
  return (
    <fieldset className="campo stk-categorias">
      <legend>Categorías que recibe</legend>
      <small className="suave">Solo los productos de estas categorías se pueden pasar a este depósito. Por ejemplo, el buffet va a Venta comedor.</small>
      {lista.filter((c) => c.activo || elegidas.includes(c.id)).map((c) => (
        <label key={c.id} className="check">
          <input type="checkbox" checked={elegidas.includes(c.id)} onChange={() => alternar(c.id)} />
          {c.nombre}
        </label>
      ))}
    </fieldset>
  )
}

function NuevoFrio({ alCerrar, alCrear }: { alCerrar: () => void; alCrear: (d: Deposito) => void }) {
  const [codigo, setCodigo] = useState('')
  const [nombre, setNombre] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [maquinaId, setMaquinaId] = useState('')
  const crear = useAccion((b: object) => post<Deposito>('/depositos', b))
  return (
    <Modal titulo="Nuevo depósito" alCerrar={alCerrar}>
      <p className="suave chico">Un lugar más donde guardar, con su propio stock: por ejemplo «Cámara 2», «Freezer del fondo» o «Depósito seco».</p>
      <label className="campo"><span>Nombre</span><input value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={60} placeholder="Ej.: Cámara 2" autoFocus /></label>
      <label className="campo"><span>Código comercial (opcional)</span><input value={codigo} onChange={(e) => setCodigo(e.target.value)} maxLength={30} /></label>
      <label className="campo"><span>Descripción (opcional)</span><input value={descripcion} onChange={(e) => setDescripcion(e.target.value)} maxLength={200} /></label>
      <ElegirMaquina valor={maquinaId} onChange={setMaquinaId} />
      <Aviso>{crear.error}</Aviso>
      <button className="btn-primario" disabled={crear.enviando || !nombre.trim()} onClick={async () => {
        const d = await crear.ejecutar({ nombre: nombre.trim(), codigo: codigo.trim() || null, descripcion: descripcion.trim(), maquinaId: maquinaId || null })
        if (d) alCrear(d)
      }}>{crear.enviando ? 'Creando…' : 'Crear depósito'}</button>
    </Modal>
  )
}

function BorrarDeposito({ deposito, alCerrar, alBorrar }: { deposito: Deposito; alCerrar: () => void; alBorrar: () => void }) {
  const borrar = useAccion(() => api(`/depositos/${deposito.id}`, { metodo: 'DELETE' }))
  return (
    <Modal titulo={`Borrar «${deposito.nombre}»`} alCerrar={alCerrar}>
      <p>
        El depósito tiene que estar vacío: si le queda algo, pasalo antes a otro con «Transferir».
        Lo que pasó por acá sigue en el historial.
      </p>
      <Aviso>{borrar.error}</Aviso>
      <div className="stk-botones">
        <button className="btn-secundario" onClick={alCerrar} disabled={borrar.enviando}>Cancelar</button>
        <button className="btn-primario peligro" disabled={borrar.enviando} onClick={async () => {
          if (await borrar.ejecutar()) { alCerrar(); alBorrar() }
        }}>{borrar.enviando ? 'Borrando…' : 'Sí, borrar'}</button>
      </div>
    </Modal>
  )
}

function NuevaSucursal({ alCerrar, alCrear }: { alCerrar: () => void; alCrear: (s: Sucursal) => void }) {
  const [nombre, setNombre] = useState('')
  const crear = useAccion((b: { nombre: string }) => post<Sucursal>('/sucursales', b))
  return (
    <Modal titulo="Nueva sucursal" alCerrar={alCerrar}>
      <p className="suave chico">Aparece como destino en «Envío a sucursal». No lleva stock: solo se registra lo que se le manda.</p>
      <label className="campo"><span>Nombre</span><input value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={80} placeholder="Ej.: Sucursal Luque" autoFocus /></label>
      <Aviso>{crear.error}</Aviso>
      <button className="btn-primario" disabled={crear.enviando || !nombre.trim()} onClick={async () => {
        const s = await crear.ejecutar({ nombre: nombre.trim() })
        if (s) alCrear(s)
      }}>{crear.enviando ? 'Creando…' : 'Crear sucursal'}</button>
    </Modal>
  )
}

function RenombrarSucursal({ sucursal, alCerrar }: { sucursal: Sucursal; alCerrar: () => void }) {
  const [nombre, setNombre] = useState(sucursal.nombre)
  const guardar = useAccion((b: { nombre: string }) => patch<Sucursal>(`/sucursales/${sucursal.id}`, b))
  return (
    <Modal titulo={`Cambiar nombre de «${sucursal.nombre}»`} alCerrar={alCerrar}>
      <label className="campo"><span>Nombre</span><input value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={80} /></label>
      <Aviso>{guardar.error}</Aviso>
      <button className="btn-primario" disabled={guardar.enviando || !nombre.trim()} onClick={async () => {
        if (await guardar.ejecutar({ nombre: nombre.trim() })) alCerrar()
      }}>{guardar.enviando ? 'Guardando…' : 'Guardar'}</button>
    </Modal>
  )
}

function BorrarSucursal({ sucursal, alCerrar, alBorrar }: { sucursal: Sucursal; alCerrar: () => void; alBorrar: () => void }) {
  const borrar = useAccion(() => api(`/sucursales/${sucursal.id}`, { metodo: 'DELETE' }))
  return (
    <Modal titulo={`Borrar «${sucursal.nombre}»`} alCerrar={alCerrar}>
      <p>Deja de aparecer como destino de los envíos. Lo que ya se le envió sigue en el historial y en la trazabilidad.</p>
      <Aviso>{borrar.error}</Aviso>
      <div className="stk-botones">
        <button className="btn-secundario" onClick={alCerrar} disabled={borrar.enviando}>Cancelar</button>
        <button className="btn-primario peligro" disabled={borrar.enviando} onClick={async () => {
          if (await borrar.ejecutar()) { alCerrar(); alBorrar() }
        }}>{borrar.enviando ? 'Borrando…' : 'Sí, borrar'}</button>
      </div>
    </Modal>
  )
}
