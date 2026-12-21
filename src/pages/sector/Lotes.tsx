// E01, E05, E07: estado de cada lote de materia prima (con bloqueo del administrador) y lotes de lo producido
// con lo que fue a la venta, a los depósitos fríos y lo que queda. Sectores con lotes (Chipería, Chipitas, Panadería) y el
// administrador. Lote de materia prima = lote del proveedor PPP-AAMMDD-N (Mati, 2026-12-18), sin vencimiento. No se cargan
// acá: entran solo con una factura de compra (Mati, 2026-12-20).
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { patch } from '../../cliente/api'
import { useAccion, useConsulta } from '../../cliente/consultas'
import { usePuede, useUsuario } from '../../cliente/sesion'
import { inicioDe } from '../../shared/permisos'
import { RangoFechas } from '../../components/Fecha'
import { Aviso, ConDatos } from '../../components/Estado'
import { IconoLotes } from '../../components/Iconos'
import Volver from '../../components/Volver'
import { diaLegible, diaPY, sumarDias } from '../../shared/hora'
import { cantidadConUnidad, textoUsoMP, type LoteChipa, type LoteMP } from '../../shared/tipos'
import '../../styles/lotes.css'
import BotonIcono from '../../components/BotonIcono'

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

/** Chips de estado: Disponible, o Bloqueado y Agotado (puede tener los dos). */
export function EstadoLoteMP({ lote }: { lote: LoteMP }) {
  if (lote.disponible) {
    return <span className="lot-estados"><span className="lot-estado disponible">Disponible</span></span>
  }
  return (
    <span className="lot-estados">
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
        ? <PantallaLotes comprar={puede('compras.registrar')} bloquear={puede('lotes.bloquear')} />
        : <Aviso>Los lotes son de Chipería, Chipitas y Panadería.</Aviso>}
    </>
  )
}

function PantallaLotes({ comprar, bloquear }: { comprar: boolean; bloquear: boolean }) {
  const lotesMP = useConsulta<LoteMP[]>('/lotes-mp')
  return (
    <>
      <h2>Lotes de materia prima</h2>
      <p className="suave chico">
        La materia prima entra al stock solo con la factura de compra del proveedor. El lote se arma solo: siglas del
        proveedor, fecha de carga y número de carga del día (por ejemplo LAC-261218-1).
      </p>
      {comprar && <p className="chico"><Link className="btn-discreto" to="/compras/nueva">Cargar una factura de compra</Link></p>}
      <ConDatos consulta={lotesMP}>{(lotes) => <ListaLotesMP lotes={lotes} esAdmin={bloquear} />}</ConDatos>
      <h2>Lotes de producción</h2>
      <p className="suave chico">CH Chipería, CS Chipitas, PN Panadería. Cocina y buffet no hace lotes.</p>
      <ListaLotesChipa />
    </>
  )
}

// ---------- Lotes de materia prima (E07) ----------

type Filtro = 'todos' | 'disponibles' | 'bloqueados' | 'agotados'

function ListaLotesMP({ lotes, esAdmin }: { lotes: LoteMP[]; esAdmin: boolean }) {
  const verTraza = usePuede()('trazabilidad.ver')
  const [filtro, setFiltro] = useState<Filtro>('todos')
  const [busca, setBusca] = useState('')
  const [cuantos, setCuantos] = useState(POR_PAGINA)
  const [confirmando, setConfirmando] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const cambiar = useAccion((id: string, bloqueado: boolean) => patch<LoteMP>(`/lotes-mp/${encodeURIComponent(id)}`, { bloqueado }), 'inventario')

  if (!lotes.length) return <p className="lot-vacio">Todavía no hay lotes de materia prima: aparecen al cargar la primera factura de compra.</p>

  const q = busca.trim().toLowerCase()
  const buscados = q ? lotes.filter((l) => `${l.codigo} ${l.insumo} ${l.proveedor}`.toLowerCase().includes(q)) : lotes
  const grupos: Record<Filtro, LoteMP[]> = {
    todos: buscados,
    disponibles: buscados.filter((l) => l.disponible),
    bloqueados: buscados.filter((l) => l.bloqueado),
    agotados: buscados.filter((l) => l.agotado),
  }
  const nombres: Record<Filtro, string> = { todos: 'Todos', disponibles: 'Disponibles', bloqueados: 'Bloqueados', agotados: 'Agotados' }
  const visibles = grupos[filtro]

  const confirmar = async (l: LoteMP) => {
    const r = await cambiar.ejecutar(l.id, !l.bloqueado)
    if (r) {
      setConfirmando(null)
      setAviso(r.bloqueado
        ? `${r.descripcion} quedó bloqueado: ya no aparece para elegir al registrar producción.`
        : `${r.descripcion} quedó desbloqueado: vuelve a aparecer para elegir.`)
    }
  }

  return (
    <>
      <label className="campo">
        <span>Buscar</span>
        <input value={busca} placeholder="Código (LAC-261218-1), materia prima o proveedor" onChange={(e) => { setBusca(e.target.value); setCuantos(POR_PAGINA) }} />
      </label>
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
          <thead><tr><th>Lote</th><th className="lot-col-estado">Estado</th></tr></thead>
          <tbody>
            {visibles.slice(0, cuantos).map((l) => {
              const abierto = confirmando === l.id
              return [
                <tr key={l.id} className={abierto ? 'lot-con-confirmacion' : ''}>
                  <td className={l.disponible ? '' : 'apagado'}>
                    <strong className="lot-codigo">{l.codigo}</strong> · <strong>{l.insumo}</strong> · {l.proveedor}
                    <div className="lot-sub">
                      {cantidadMP(l)} · ingresó {diaLegible(l.fechaIngreso)}{l.compraId ? ' con una compra' : ' (cargado a mano, antes de que fuera solo por compras)'}
                    </div>
                    <div className="lot-sub lot-uso">{usoLoteMP(l)}</div>
                    {verTraza && <Link className="btn-discreto chico" to={enlaceTrazaMP(l.id)}>Ver trazabilidad</Link>}
                  </td>
                  <td>
                    <EstadoLoteMP lote={l} />
                    {esAdmin && !abierto && (
                      <div>
                        <BotonIcono
                          icono={l.bloqueado ? 'candadoAbierto' : 'candado'} texto={l.bloqueado ? `Desbloquear ${l.insumo} ${l.codigo}` : `Bloquear ${l.insumo} ${l.codigo}`} palabra={l.bloqueado ? 'Desbloquear' : 'Bloquear'}
                          tono={l.bloqueado ? 'positivo' : 'peligro'}
                          onClick={() => { setConfirmando(l.id); setAviso(null); cambiar.limpiarError() }}
                        />
                      </div>
                    )}
                  </td>
                </tr>,
                abierto && (
                  <tr key={`${l.id}-confirmar`} className="lot-confirmar">
                    <td colSpan={2}>
                      <p>
                        {l.bloqueado
                          ? <>¿Desbloquear <strong>{l.descripcion}</strong>? Vuelve a aparecer para elegir al registrar producción.</>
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

// ---------- Lotes de producción (E03–E05) ----------

function ListaLotesChipa() {
  const verTraza = usePuede()('trazabilidad.ver')
  const hoy = diaPY()
  const [desde, setDesde] = useState(sumarDias(hoy, -30))
  const [hasta, setHasta] = useState(hoy)
  const [cuantos, setCuantos] = useState(POR_PAGINA)
  const lotes = useConsulta<LoteChipa[]>('/lotes-chipa', { desde, hasta })
  return (
    <>
      <div className="lot-fechas">
        <RangoFechas desde={desde} hasta={hasta}
          setDesde={(dia) => { setDesde(dia); setCuantos(POR_PAGINA) }}
          setHasta={(dia) => { setHasta(dia); setCuantos(POR_PAGINA) }} />
      </div>
      <ConDatos consulta={lotes}>
        {(lista) => lista.length === 0 ? (
          <p className="lot-vacio">No hay lotes de producción en estas fechas.</p>
        ) : (
          <>
            <table className="tabla lot-tabla">
              <thead><tr><th>Lote</th><th className="num">A la venta</th><th className="num">Guardado</th><th className="num">Queda</th></tr></thead>
              <tbody>
                {lista.slice(0, cuantos).flatMap((l) => [
                  <tr key={l.id} className={`lot-fila-lote${l.stock === 0 ? ' apagado' : ''}`}>
                    <td>
                      {verTraza ? <Link className="lot-codigo btn-discreto chico" to={enlaceTrazaLote(l.codigo)}>{l.codigo}</Link>
                        : <strong className="lot-codigo">{l.codigo}</strong>}
                      <div className="lot-sub">{diaLegible(l.dia)} · lote {l.amasada} del día</div>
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
