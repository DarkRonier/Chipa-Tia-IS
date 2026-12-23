// Un mismo tablero para sacar de un almacén a venta o enviar a una sucursal.
import { useMemo, useState, type ReactNode } from 'react'
import { claveCarga, esSalida, useCarga, type CargaSalida, type Linea } from '../../cliente/borrador-carga'
import { useUsuario } from '../../cliente/sesion'
import LimpiarCarga from './LimpiarCarga'
import { post } from '../../cliente/api'
import { useCategorias, useDepositos } from '../../cliente/catalogo'
import { useAccion, useConsulta, useRefresco } from '../../cliente/consultas'
import { Aviso, ConDatos } from '../../components/Estado'
import { SelectorSector, useSector, useSectorActivo } from '../../components/Layout'
import BotonIcono from '../../components/BotonIcono'
import { IconoEnvio, IconoVenta } from '../../components/Iconos'
import Volver from '../../components/Volver'
import { diaPY, fechaHoraPY } from '../../shared/hora'
import { cifra } from '../../shared/dinero'
import { veTodosLosSectores } from '../../shared/permisos'
import {
  cantidadConUnidad, CATEGORIA_MATERIA_PRIMA, DEPOSITO, type Movimiento, type ParteLote,
  type PedidoEnvio, type Producto, type RespuestaEnvio, type StockFila, type Sucursal,
} from '../../shared/tipos'
import SelectorProductos, { type ProductoSelector } from './SelectorProductos'
import { useStock } from './Stock'
import '../../styles/produccion.css'
import '../../styles/stock.css'

/** «Salen 65 del lote CH-261117-1 y 35 del CH-261118-1» (M1). */
export function textoPartes(partes: ParteLote[], verbo = 'Salen') {
  const t = partes.map((p, i) => `${cifra(p.cantidad)} del ${i === 0 ? 'lote ' : ''}${p.lote ?? 'stock sin lote'}`)
  return `${verbo} ${t.length > 1 ? `${t.slice(0, -1).join(', ')} y ${t[t.length - 1]}` : t[0]}`
}

/**
 * De qué lotes sale `cantidad`: primero `primero` y después los demás, el más viejo primero (los lotes ya vienen en ese
 * orden). Lo mismo que hace el servidor con `seguir`. Vacío si no alcanza.
 */
export function planLotes(lotes: { lote: string; hay: number }[], primero: string, cantidad: number): ParteLote[] {
  const orden = [...lotes.filter((l) => l.lote === primero), ...lotes.filter((l) => l.lote !== primero)].filter((l) => l.hay > 0)
  const partes: ParteLote[] = []
  let falta = cantidad
  for (const l of orden) {
    if (falta <= 0) break
    const sale = Math.min(l.hay, falta)
    partes.push({ lote: l.lote, cantidad: sale })
    falta -= sale
  }
  return falta > 0 ? [] : partes
}

type Saldo = { porDeposito: Record<string, number> }
const en = (f: Saldo, id: string) => f.porDeposito[id] ?? 0

export function disponibleEn(f: (Saldo & { lotes: Saldo[] }) | undefined, origen: string, porLote: boolean) {
  if (!f || !origen) return 0
  const saldo = en(f, origen)
  const lotes = porLote ? f.lotes.reduce((s, l) => s + Math.max(0, en(l, origen)), 0) : saldo
  return Math.max(0, Math.floor(Math.min(saldo, lotes)))
}

export function limitarCantidad(n: number, max: number) {
  return Math.max(0, Math.min(Math.floor(n), max))
}

const vacia = (): CargaSalida => ({ desde: '', hacia: '', lineas: [] })

type ProductoSalida = ProductoSelector & { unidad: string; tipo: Producto['tipo'] | null }

/** El catálogo omite los desactivados, pero el stock restante todavía se puede enviar. */
export function catalogoEnvio(productos: Producto[], stock: StockFila[]): ProductoSalida[] {
  const lista: ProductoSalida[] = productos.filter((p) => !p.sinStock && p.tipo !== 'materia_prima' && p.tipo !== 'insumo_interno')
  const ids = new Set(productos.map((p) => p.id))
  for (const f of stock) {
    if (f.activo || f.tipoProducto === 'insumo_interno' || ids.has(f.productoId) || f.categoriaId === CATEGORIA_MATERIA_PRIMA) continue
    lista.push({ id: f.productoId, nombre: f.productoNombre, unidad: f.unidad, categoriaId: f.categoriaId,
      imagen: null, codigo: '', tipo: null })
  }
  return lista
}

/** /envios reserva los lotes fijos antes de repartir la única línea que puede seguir con otros lotes. */
export function lotesParaLinea(lotes: { lote: string; hay: number }[], otras: ParteLote[], elegido: string | null, total: number) {
  const reservado = new Map(otras.map((o) => [o.lote, o.cantidad]))
  const opciones = lotes.filter((l) => l.hay > 0 && !reservado.has(l.lote))
  const disponibles = lotes.map((l) => ({ lote: l.lote, hay: l.hay - (reservado.get(l.lote) ?? 0) }))
  const saldo = Math.max(0, total - otras.reduce((s, o) => s + o.cantidad, 0))
  const propio = opciones.find((l) => l.lote === elegido)?.hay ?? 0
  const soloEste = disponibles.some((l) => l.hay < 0)
  const max = elegido && (!propio || soloEste) ? Math.min(saldo, propio) : saldo
  return { opciones, disponibles, max, propio }
}

export default function Salida() {
  const sector = useSector()
  return <TableroSalida key={`${useUsuario().id}:${sector}`} />
}

interface EnvioSucursal {
  alRegistrar: (envio: RespuestaEnvio) => void
  limpiar: () => void
  comprobante: ReactNode
  resumen: ReactNode
}

export function TableroSalida({ envio }: { envio?: EnvioSucursal }) {
  const { id: sector, conLotes } = useSectorActivo()
  const stock = useStock(sector)
  useRefresco(stock.recargar, 30000)
  const productos = useConsulta<Producto[]>('/productos', { sector })
  const hoy = diaPY()
  const deHoy = useConsulta<Movimiento[]>(envio ? null : '/movimientos', { sector, desde: hoy, hasta: hoy, tipo: 'salida_venta' })
  const sucursales = useConsulta<Sucursal[]>(envio ? '/sucursales' : null)
  const usuario = useUsuario()
  const carga = useCarga(claveCarga(envio ? 'envio' : 'salida', usuario.id, sector), esSalida, vacia)
  const { desde, hacia, lineas } = carga.datos
  const [confirmacion, setConfirmacion] = useState<number | null>(null)
  const confirmando = confirmacion === carga.revision
  const depositos = useDepositos()
  const categorias = useCategorias()
  const [listo, setListo] = useState('')
  const [aviso, setAviso] = useState('')
  const saldos = useMemo(() => new Map((stock.datos ?? []).map((f) => [f.productoId, f])), [stock.datos])
  const otros = categorias.lista.find((c) => c.sistema)?.id ?? ''
  const almacenes = depositos.almacenes.filter((d) => d.id !== DEPOSITO.materiaPrima)
  const catalogo = useMemo(() => (productos.datos ?? []).filter((p) => !p.sinStock && p.tipo !== 'insumo_interno'), [productos.datos])
  const ventas = envio ? [] : depositos.venta.filter((d) => catalogo.some((p) => d.categorias.includes(p.categoriaId ?? otros)))
  const venta = ventas.find((d) => d.id === hacia) ?? (hacia ? undefined : ventas[0])
  const destinos = envio ? (sucursales.datos ?? []).filter((s) => s.activo) : ventas
  const destino = envio ? destinos.find((d) => d.id === hacia) : venta
  const esEnvio = !!envio
  const lista = useMemo(() => esEnvio ? catalogoEnvio(productos.datos ?? [], stock.datos ?? [])
    : catalogo.filter((p) => venta?.categorias.includes(p.categoriaId ?? otros)),
  [esEnvio, productos.datos, stock.datos, catalogo, venta, otros])
  const porLote = (p: ProductoSalida) => conLotes && (p.tipo === 'elaborado' || p.tipo === null)
  const hay = (p: ProductoSalida) => disponibleEn(saldos.get(p.id), desde, porLote(p))
  const lotesDe = (f?: StockFila) => (f?.lotes ?? []).map((l) => ({ lote: l.lote, hay: en(l, desde) })).filter((l) => l.hay > 0)
  const elegidos = new Set(lineas.map((l) => l.productoId))
  const filas = lineas.map((l) => {
    const p = lista.find((p) => p.id === l.productoId)
    const lotes = p && porLote(p) ? lotesDe(saldos.get(p.id)) : []
    const otras = lineas.filter((o) => o.productoId === l.productoId && o.clave !== l.clave)
    const { max, opciones, disponibles, propio } = lotesParaLinea(lotes, otras, l.lote, p ? hay(p) : 0)
    const plan = l.lote && propio > 0 ? planLotes(disponibles, l.lote, l.cantidad) : []
    const seguir = !!l.lote && (!envio || l.cantidad > propio)
    return { ...l, p, max, opciones, plan, seguir }
  })
  const unidades = filas.reduce((s, f) => s + f.cantidad, 0)
  const registrar = useAccion(async () => {
    if (!destino) return
    const items = filas.map(({ productoId, cantidad, lote, seguir }) => ({ productoId, cantidad, lote, seguir }))
    if (envio) {
      const pedido: PedidoEnvio = { sector, desde, sucursalId: destino.id, items }
      return post<RespuestaEnvio>('/envios', pedido)
    }
    return post<{ productos: number }>('/salidas', { sector, desde, hacia: destino.id, items })
  }, 'inventario')
  const limpiar = () => {
    setListo('')
    setAviso('')
    setConfirmacion(null)
    envio?.limpiar()
    registrar.limpiarError()
  }
  const cambiar = (clave: number, cambios: Partial<Linea>) => {
    limpiar()
    carga.cambiar({ lineas: lineas.map((l) => l.clave === clave ? { ...l, ...cambios } : l) })
  }
  const agregar = (p: ProductoSalida, otroLote?: string) => {
    if (!hay(p) || (!otroLote && elegidos.has(p.id)) || registrar.enviando) return
    limpiar()
    const lote = porLote(p) ? otroLote ?? lotesDe(saldos.get(p.id))[0].lote : null
    const clave = Math.max(0, ...lineas.map((l) => l.clave)) + 1
    carga.cambiar({ hacia: destino?.id ?? hacia, lineas: [...lineas, { clave, productoId: p.id, cantidad: 1, lote }] })
  }
  const puedeGuardar = destino && almacenes.some((d) => d.id === desde) && filas.length > 0 &&
    !stock.error && !sucursales.error && filas.every((f) => f.cantidad > 0 && f.cantidad <= f.max) && !registrar.enviando
  const guardar = async () => {
    if (!puedeGuardar || !destino) return
    if (envio && !confirmando) { setAviso(''); setConfirmacion(carga.revision); return }
    limpiar()
    const r = await registrar.ejecutar()
    if (!r) { stock.recargar(); return }
    if ('envioId' in r) envio?.alRegistrar(r)
    else setListo(`Se registró la salida de ${depositos.nombre(desde)} a ${destino.nombre}.`)
    carga.limpiar({ desde, hacia, lineas: [] })
  }

  const titulo = envio ? 'Productos a enviar' : 'Productos que salen'
  return (
    <>
      <Volver titulo={envio ? 'Envío a sucursal' : 'Sacar para la venta'} icono={envio ? <IconoEnvio /> : <IconoVenta />} accion={
        <LimpiarCarga key={carga.revision} deshabilitado={registrar.enviando} alLimpiar={() => { limpiar(); carga.limpiar() }} />
      } />
      {envio && veTodosLosSectores(usuario) && <SelectorSector />}
      <Aviso>{carga.error}</Aviso>
      <div className="prod-tablero salida-tablero">
        <section className="prod-tabla prod-entra salida-hoy">
          <h2 className="prod-tabla-cabeza">{envio ? 'Envíos de hoy' : 'Salidas de hoy'}</h2>
          <div className="prod-tabla-cuerpo">
            {envio ? envio.resumen : <ConDatos consulta={deHoy}>{(movimientos) => {
              const salidas = movimientos.filter((m) => m.cantidad < 0)
              if (!salidas.length) return <p className="suave">Todavía no hay salidas hoy.</p>
              return <ul className="prod-filas">{salidas.map((m) => (
                <li key={m.id} className="salida-mov">
                  <strong>{m.productoNombre}</strong><b>{cifra(-m.cantidad)}</b>
                  <span className="suave chico">{fechaHoraPY(m.fecha).split(' ')[1]} · {m.motivo}{m.lote && ` · ${m.lote}`}</span>
                </li>
              ))}</ul>
            }}</ConDatos>}
          </div>
        </section>
        <section className="prod-selector" aria-label="Productos">
          <label className="campo salida-origen">
            <span>Sale de</span>
            <select value={desde} disabled={!!lineas.length || registrar.enviando} onChange={(e) => { limpiar(); carga.cambiar({ desde: e.target.value }) }}>
              <option value="">Elegí un depósito</option>
              {almacenes.map((d) => <option key={d.id} value={d.id}>{d.nombre}</option>)}
            </select>
          </label>
          <Aviso>{depositos.error ?? productos.error ?? categorias.error ?? stock.error}</Aviso>
          {!desde ? <p className="prod-tabla-nota suave">Elegí de dónde salen los productos para ver el stock.</p> : (
            <ConDatos consulta={stock}>{() => (
              <SelectorProductos categorias={categorias.lista} productos={lista} elegir={agregar}
                marca={(id) => elegidos.has(id) ? (envio ? 'En el envío' : 'En la salida') : null}
                bloqueado={(p) => hay(p) === 0 || elegidos.has(p.id) || registrar.enviando}
                detalle={(p) => hay(p) ? cantidadConUnidad(hay(p), p.unidad) : 'Sin stock'} />
            )}</ConDatos>
          )}
        </section>
        <section className="prod-tabla prod-sale" aria-label={titulo}>
          <h2 className="prod-tabla-cabeza">{titulo} <span>{elegidos.size}</span></h2>
          <label className="campo salida-origen">
            <span>{envio ? 'Sucursal' : 'Va a'}</span>
            <select value={destino?.id ?? ''} disabled={registrar.enviando || (!envio && (!!lineas.length || ventas.length < 2))}
              onChange={(e) => { limpiar(); carga.cambiar({ hacia: e.target.value }) }}>
              {envio && <option value="">{sucursales.datos ? 'Elegí la sucursal' : 'Cargando…'}</option>}
              {destinos.map((d) => <option key={d.id} value={d.id}>{d.nombre}</option>)}
            </select>
          </label>
          <Aviso>{sucursales.error}</Aviso>
          {envio && sucursales.datos && !destinos.length && <p className="prod-tabla-nota suave">No hay sucursales activas.</p>}
          <div className="prod-tabla-cuerpo">
            {envio?.comprobante}
            {!filas.length && !envio?.comprobante && <p className="suave">Elegí los productos en el selector. Acá podés ajustar las cantidades.</p>}
            <ul className="prod-filas">
              {filas.map(({ clave, productoId, cantidad, p, max, opciones, lote, plan }, i) => {
                const nombre = p?.nombre ?? saldos.get(productoId)?.productoNombre ?? productoId
                const agotado = !!lote && !opciones.some((l) => l.lote === lote)
                const otro = envio && cantidad < max && !filas.slice(i + 1).some((f) => f.productoId === productoId)
                  ? opciones.find((l) => l.lote !== lote) : null
                return (
                  <li key={clave} className="salida-linea">
                    <div><strong>{nombre}</strong><div className="suave chico">Disponible: {cantidadConUnidad(max, p?.unidad ?? '')}</div></div>
                    <input type="number" inputMode="numeric" aria-label={`Cantidad de ${nombre}`} min={1} max={max} step={1}
                      disabled={registrar.enviando || !max} value={cantidad || ''} placeholder="0" onChange={(e) => {
                        const n = Number(e.target.value)
                        cambiar(clave, { cantidad: limitarCantidad(n, max) })
                        if (n > max) setAviso(`De ${nombre} solo hay ${max} en ${depositos.nombre(desde)}.`)
                      }} />
                    <BotonIcono icono="cancelar" tono="peligro" texto={`Quitar ${nombre}`} disabled={registrar.enviando}
                      onClick={() => { limpiar(); carga.cambiar({ lineas: lineas.filter((l) => l.clave !== clave) }) }} />
                    {agotado ? <span className="error chico">El lote se agotó. {opciones.length ? 'Elegí otro lote.' : 'Quitá esta línea.'}</span>
                      : cantidad > max && <span className="error chico">Cambió el stock. Ajustá la cantidad o quitá el producto.</span>}
                    {lote && opciones.length > 0 && <label className="campo"><span>Lote de salida</span>
                      <select value={agotado ? '' : lote} disabled={registrar.enviando} onChange={(e) => cambiar(clave, { lote: e.target.value })}>
                        {agotado && <option disabled value="">Elegí otro lote</option>}
                        {opciones.map((l) => <option key={l.lote} value={l.lote}>{l.lote} ({cifra(l.hay)})</option>)}
                      </select>
                    </label>}
                    {plan.length > 1 && <span className="aviso-lotes chico">{textoPartes(plan)}</span>}
                    {p && otro && <button type="button" className="btn-discreto chico envio-otro" disabled={registrar.enviando}
                      onClick={() => agregar(p, otro.lote)}>Otro lote</button>}
                  </li>
                )
              })}
            </ul>
          </div>
          <div className="prod-selector-pie">
            <Aviso>{aviso || registrar.error}</Aviso>
            <Aviso tipo="ok">{listo}</Aviso>
            {confirmando && destino ? (
              <div className="stk-confirmar" role="group" aria-label="Confirmar envío">
                <p>¿Registrar el envío de <strong>{cifra(unidades)}</strong> {unidades === 1 ? 'unidad' : 'unidades'} de {depositos.nombre(desde)} a <strong>{destino.nombre}</strong>?</p>
                <div className="stk-botones">
                  <button type="button" className="btn-secundario" onClick={() => setConfirmacion(null)}>Volver</button>
                  <button type="button" className="btn-primario" disabled={!puedeGuardar} onClick={() => void guardar()}>Sí, registrar envío</button>
                </div>
              </div>
            ) : (
              <button type="button" className="btn-primario prod-guardar" disabled={!puedeGuardar} onClick={() => void guardar()}>
                {registrar.enviando ? 'Registrando…' : envio ? `Registrar envío${unidades ? ` (${cifra(unidades)})` : ''}` : `Pasar a ${destino?.nombre ?? 'venta'}`}
              </button>
            )}
          </div>
        </section>
      </div>
    </>
  )
}
