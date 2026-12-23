// M10: compras a proveedores. La compra se carga en su propia página (/compras/nueva) y queda pendiente de pago.
// Los sectores ven sus compras sin información de pagos. Pendientes y Resumen requieren permisos adicionales.
// Los proveedores tienen su propio menú (/proveedores).
import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { get, patch, post } from '../../cliente/api'
import {
  claveBorradorCompra, guardarBorradorCompra, leerBorradorCompra, resumenBorradorCompra, type BorradorCompra, type RenglonCompra,
} from '../../cliente/borrador-compra'
import { useSectores } from '../../cliente/catalogo'
import { useAccion, useConsulta } from '../../cliente/consultas'
import { celdaDia, descargarExcel, negrita } from '../../cliente/excel'
import { usePuede, useUsuario } from '../../cliente/sesion'
import { RangoFechas, SelectorFecha } from '../../components/Fecha'
import Buscador, { normalizar } from '../../components/Buscador'
import BotonIcono, { Acciones, LinkIcono } from '../../components/BotonIcono'
import { Aviso, ConDatos } from '../../components/Estado'
import { Icono } from '../../components/Iconos'
import Modal from '../../components/Modal'
import PartesPago, { faltaEnPartes, importesFinales, parteNueva, type ParteForm } from '../../components/PartesPago'
import Volver from '../../components/Volver'
import { gs, leerImporte, miles } from '../../shared/dinero'
import { diaLegible, diaPY, fechaHoraPY, inicioDeMes } from '../../shared/hora'
import {
  NOMBRE_ESTADO_COMPRA, NOMBRE_MEDIO_PAGO, describirParte,
  type Compra, type CompraVisible, type CuentaProveedor, type EstadoCompra, type PagoProveedor, type PedidoCompra, type ProductoCompra, type Proveedor,
  type ReporteCompras,
} from '../../shared/tipos'
import '../../styles/compras.css'

type Pestana = 'pendientes' | 'lista' | 'resumen'

export default function Compras() {
  const puede = usePuede()
  const { id: usuarioId } = useUsuario()
  const [params, setParams] = useSearchParams()
  // Una compra que quedó a medio cargar (sesión vencida, página recargada): se ofrece seguir con ella.
  const [sinGuardar] = useState(() => {
    const b = leerBorradorCompra(claveBorradorCompra(usuarioId))
    return b ? resumenBorradorCompra(b) : null
  })
  const pestanas: [Pestana, string][] = [
    ...(puede('reportes.compras') ? [['pendientes', 'Pendientes de pago'] as [Pestana, string]] : []),
    ['lista', 'Todas las compras'],
    ...(puede('reportes.compras') ? [['resumen', 'Resumen'] as [Pestana, string]] : []),
  ]
  const pedida = params.get('ver')
  const pestana = pestanas.find(([p]) => p === pedida)?.[0] ?? pestanas[0][0]
  const nueva = params.get('nueva')
  const detalle = params.get('compra')
  // Se anuló una compra desde esta pantalla (evaluación ronda 4): el cartel de «Compra guardada» ya no vale.
  const anulada = params.get('anulada')
  // Viene de la cuenta de un proveedor: la lista arranca filtrada por él.
  const proveedor = params.get('proveedor') ?? ''
  return (
    <>
      <Volver titulo="Compras" icono={<Icono nombre="compras" />}
        accion={<Link to="/compras/nueva" className="btn-primario btn-accion">+ Nueva compra</Link>} />
      {sinGuardar && !nueva && (
        <div className="tarjeta compra-recuperada">
          <Aviso tipo="ok">
            Tenés una compra sin guardar ({sinGuardar.renglones} {sinGuardar.renglones === 1 ? 'renglón' : 'renglones'} · {gs(sinGuardar.total)}).
          </Aviso>
          <Link to="/compras/nueva" className="btn-secundario">Seguir con esa compra</Link>
        </div>
      )}
      {anulada && <Aviso tipo="ok">Compra anulada: se descontó del stock.</Aviso>}
      {nueva && !anulada && pestana !== 'resumen' && (
        <Aviso tipo="ok">
          Compra guardada: lo comprado ya suma al stock.
          {pestana === 'pendientes' && ' Quedó pendiente de pago.'}
        </Aviso>
      )}
      {pestanas.length > 1 && <div className="segmentado" role="tablist">
        {pestanas.map(([p, t]) => (
          <button key={p} type="button" role="tab" aria-selected={pestana === p} className={pestana === p ? 'activo' : ''}
            onClick={() => setParams(proveedor ? { ver: p, proveedor } : { ver: p }, { replace: true })}>
            {t}
          </button>
        ))}
      </div>}
      {pestana === 'pendientes' && <ListaCompras soloPendientes abrir={nueva} proveedorInicial={proveedor} />}
      {pestana === 'lista' && <ListaCompras abrir={nueva} proveedorInicial={proveedor} />}
      {pestana === 'resumen' && <Resumen />}
      {detalle && puede('reportes.compras') && (
        <Modal titulo="Compra" ancho="grande" alCerrar={() => {
          const q = new URLSearchParams(params)
          q.delete('compra')
          setParams(q, { replace: true })
        }}>
          <DetalleCompra key={detalle} id={detalle} conCabecera />
        </Modal>
      )}
    </>
  )
}

/** Menú propio de proveedores (supervisor y administrador). */
export function PaginaProveedores() {
  return (
    <Proveedores />
  )
}

// ---------- Piezas ----------

/** Campo de importe en guaraníes: muestra los puntos de miles mientras se escribe. */
export function EtiquetaEstado({ c }: { c: Pick<Compra, 'estado' | 'vencida'> }) {
  return (
    <span className={`etq-compra ${c.vencida ? 'vencida' : c.estado}`}>
      {c.vencida ? 'Vencida' : NOMBRE_ESTADO_COMPRA[c.estado]}
    </span>
  )
}

// ---------- Nueva compra (página propia: /compras/nueva) ----------

type RenglonForm = RenglonCompra

let siguienteClave = 1
const renglonVacio = (): RenglonForm => ({ clave: siguienteClave++, productoId: '', libre: false, detalle: '', cantidad: '', precio: 0, lote: '', vence: '', deposito: '' })

/** Depósito de venta por defecto: Venta frente si recibe el producto; si no, el único (o primero) que lo recibe. */
const depositoInicial = (p: ProductoCompra) => p.depositosVenta?.find((d) => d.id === 'venta')?.id ?? p.depositosVenta?.[0]?.id ?? ''

/**
 * Si el producto ya está en otro renglón, el nuevo arranca en un depósito de venta que todavía no tiene (para repartir
 * entre el frente y el comedor, ronda 3); si no queda ninguno, en el de siempre.
 */
const depositoLibre = (p: ProductoCompra, otros: RenglonForm[]) => {
  if (p.tipo === 'insumo_interno') return p.depositoDefaultId ?? ''
  const usados = new Set(otros.filter((r) => r.productoId === p.id).map((r) => r.deposito))
  return usados.size ? p.depositosVenta?.find((d) => !usados.has(d.id))?.id ?? depositoInicial(p) : depositoInicial(p)
}

/** La unidad de medida como se muestra al cargar la factura: lo que se cuenta por unidad dice «und» (Mati, 2026-12-20). */
export const unidadCorta = (unidad: string) => (!unidad || unidad === 'unidades' ? 'und' : unidad)
const aCantidad = (s: string) => Number(s.replace(',', '.')) || 0

/**
 * Carga de una compra. Proveedor y comprobante son opcionales (hay proveedores locales sin nombre ni factura, como el
 * del huevo o el queso). Al guardar vuelve a la vista de compras que corresponde a la cuenta.
 * Lo que se va cargando queda en un borrador local, por usuario (Mati, 10/12): si la sesión vence o se recarga la
 * página, al volver acá se recupera. Se borra al guardar, al descartarla o al salir sin guardar.
 */
export function NuevaCompra() {
  const u = useUsuario()
  const puede = usePuede()
  const navegar = useNavigate()
  const libre = u.rol !== 'productor'
  const hoy = diaPY()
  const claveBorrador = claveBorradorCompra(u.id)
  const [borrador] = useState(() => {
    const b = leerBorradorCompra(claveBorrador)
    if (b) siguienteClave = Math.max(siguienteClave, ...b.renglones.map((r) => r.clave + 1))
    return b
  })
  const [recuperada, setRecuperada] = useState(borrador !== null)
  const proveedores = useConsulta<Proveedor[]>('/proveedores')
  const productos = useConsulta<ProductoCompra[]>('/compras/productos')
  const [proveedor, setProveedor] = useState<Proveedor | null>(borrador?.proveedor ?? null)
  const [comprobante, setComprobante] = useState(borrador?.comprobante ?? '')
  const [diaCompra, setDiaCompra] = useState(borrador?.diaCompra || hoy)
  const [vencimiento, setVencimiento] = useState(borrador?.vencimiento ?? '')
  const [nota, setNota] = useState(borrador?.nota ?? '')
  const [renglones, setRenglones] = useState<RenglonForm[]>(() => {
    const rs = borrador?.renglones ?? []
    // Siempre queda una línea vacía al final para seguir cargando.
    return rs.length && (rs[rs.length - 1].productoId || rs[rs.length - 1].libre) ? [...rs, renglonVacio()] : rs.length ? rs : [renglonVacio()]
  })
  /** Renglón marcado para quitar (después de un clic derecho o de mantenerlo apretado): su «Quitar» queda resaltado. */
  const [menu, setMenu] = useState<number | null>(null)
  /** I16: adónde quería ir al salir con la compra a medio cargar (se confirma en pantalla). */
  const [saliendo, setSaliendo] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const guardar = useAccion((p: PedidoCompra) => post<CompraVisible>('/compras', p), 'compra')
  /** La compra ya se guardó o se descartó al salir: no se vuelve a escribir el borrador. */
  const terminada = useRef(false)

  // Cada cambio queda en el borrador (sin nada cargado, se borra). Nada se registra en el servidor hasta «Guardar compra».
  useEffect(() => {
    if (terminada.current) return
    const b: BorradorCompra = { proveedor, comprobante, diaCompra, vencimiento, nota, renglones }
    guardarBorradorCompra(claveBorrador, b)
  }, [claveBorrador, proveedor, comprobante, diaCompra, vencimiento, nota, renglones])
  const olvidarBorrador = () => {
    terminada.current = true
    guardarBorradorCompra(claveBorrador, null)
  }
  const descartar = () => {
    setRecuperada(false)
    setProveedor(null)
    setComprobante('')
    setDiaCompra(hoy)
    setVencimiento('')
    setNota('')
    setRenglones([renglonVacio()])
    setAviso(null)
    guardar.limpiarError()
    guardarBorradorCompra(claveBorrador, null)
  }

  // El basurero se esconde al tocar en otro lado o con Escape.
  useEffect(() => {
    if (menu === null) return
    const cerrar = (e: Event) => {
      if (e instanceof KeyboardEvent && e.key !== 'Escape') return
      if (e instanceof MouseEvent && (e.target as HTMLElement).closest('.btn-quitar-renglon')) return
      setMenu(null)
    }
    document.addEventListener('mousedown', cerrar)
    document.addEventListener('keydown', cerrar)
    return () => {
      document.removeEventListener('mousedown', cerrar)
      document.removeEventListener('keydown', cerrar)
    }
  }, [menu])

  const lista = productos.datos ?? []
  const porId = useMemo(() => new Map(lista.map((p) => [p.id, p])), [lista])
  const opciones = useMemo(() => lista.map((p) => ({
    ...p,
    // Siempre con su unidad de medida (Mati, 2026-12-20): lo que se cuenta por unidad dice «und».
    detalle: [p.categoriaNombre, unidadCorta(p.unidad)].filter(Boolean).join(' · '),
  })), [lista])
  const opcionesProveedor = useMemo(() => (proveedores.datos ?? []).map((p) => ({ ...p, codigo: p.ruc, detalle: p.telefono })), [proveedores.datos])

  const cantidadDe = (r: RenglonForm) => (r.productoId ? aCantidad(r.cantidad) : r.libre ? aCantidad(r.cantidad) || 1 : 0)
  const subtotal = (r: RenglonForm) => Math.round(cantidadDe(r) * r.precio)
  const total = renglones.reduce((s, r) => s + subtotal(r), 0)
  const usado = (r: RenglonForm) => !!r.productoId || r.libre
  const cambiar = (clave: number, cambios: Partial<RenglonForm>) => setRenglones((rs) => {
    const nuevos = rs.map((r) => (r.clave === clave ? { ...r, ...cambios } : r))
    // Siempre queda una línea vacía al final para seguir cargando.
    return usado(nuevos[nuevos.length - 1]) ? [...nuevos, renglonVacio()] : nuevos
  })
  const quitar = (clave: number) => {
    setMenu(null)
    setRenglones((rs) => {
      const quedan = rs.filter((x) => x.clave !== clave)
      return quedan.length && !usado(quedan[quedan.length - 1]) ? quedan : [...quedan, renglonVacio()]
    })
  }
  const enfocar = (id: string) => {
    const el = document.getElementById(id) as HTMLInputElement | null
    // Si el campo todavía está deshabilitado (la línea recién se completa), se enfoca después de dibujarla.
    if (el && !el.disabled) el.focus()
    else requestAnimationFrame(() => document.getElementById(id)?.focus())
  }

  const enviar = async () => {
    setAviso(null)
    guardar.limpiarError()
    const usados = renglones.filter((r) => r.productoId || (r.libre && r.detalle.trim()))
    if (!usados.length) return setAviso('Cargá al menos un producto.')
    for (const r of usados) {
      const nombre = r.productoId ? porId.get(r.productoId)?.nombre ?? 'el producto' : r.detalle
      if (r.productoId && aCantidad(r.cantidad) <= 0) { enfocar(`cant-${r.clave}`); return setAviso(`Cargá la cantidad de ${nombre}.`) }
      // La materia prima acepta decimales (10,5 kg); lo de venta directa se cuenta por unidad.
      if (r.productoId && porId.get(r.productoId)?.tipo === 'reventa' && !Number.isInteger(aCantidad(r.cantidad))) {
        enfocar(`cant-${r.clave}`)
        return setAviso(`${nombre} se vende por unidad: cargá un número entero.`)
      }
      if (r.precio <= 0) { enfocar(`precio-${r.clave}`); return setAviso(`Cargá el precio de ${nombre}.`) }
      // El mismo producto se puede repartir entre distintos destinos.
      const p = porId.get(r.productoId)
      if (p?.tipo === 'insumo_interno' && !r.deposito) return setAviso(`Elegí el almacén para ${nombre}.`)
      const repetido = p && usados.find((o) => o !== r && o.productoId === r.productoId
        && (p.tipo === 'materia_prima' || o.deposito === r.deposito))
      if (p && repetido && usados.indexOf(repetido) < usados.indexOf(r)) {
        enfocar(`cant-${r.clave}`)
        const destinos = p.almacenes ?? p.depositosVenta ?? []
        const destino = destinos.length > 1 ? destinos.find((d) => d.id === r.deposito)?.nombre : null
        return setAviso(destino
          ? `${nombre} está dos veces para ${destino}: juntá las cantidades en un solo renglón o elegí otro depósito en «Entra en».`
          : `${nombre} está repetido en la compra: juntá las cantidades en un solo renglón.`)
      }
    }
    const r = await guardar.ejecutar({
      proveedorId: proveedor?.id ?? null,
      comprobante,
      diaCompra,
      vencimiento: vencimiento || null,
      nota,
      items: usados.map((x) => ({
        productoId: x.productoId || null,
        detalle: x.productoId ? null : x.detalle.trim(),
        cantidad: cantidadDe(x),
        precioUnitario: x.precio,
        depositoId: x.productoId ? x.deposito || null : null,
      })),
    })
    if (r) {
      olvidarBorrador()
      navegar(`/compras?ver=${puede('reportes.compras') ? 'pendientes' : 'lista'}&nueva=${r.id}`)
    }
  }

  const sinProductos = productos.datos && productos.datos.length === 0
  const cargados = renglones.filter(usado).length
  const aMedias = cargados > 0 || !!proveedor || !!comprobante.trim() || !!nota.trim()

  // I16: con la compra a medio cargar, salir por un link (Volver, Cancelar, el menú) pide confirmación en pantalla. Cerrar
  // o recargar la pestaña lo pregunta el navegador.
  useEffect(() => {
    if (!aMedias || guardar.enviando) return
    const alTocar = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as HTMLElement | null)?.closest?.('a[href]') as HTMLAnchorElement | null
      const href = a?.getAttribute('href') ?? ''
      if (!a || a.target === '_blank' || !href.startsWith('#/')) return
      e.preventDefault()
      e.stopPropagation()
      setSaliendo(href.slice(1))
    }
    const alCerrar = (e: BeforeUnloadEvent) => { e.preventDefault() }
    document.addEventListener('click', alTocar, true)
    window.addEventListener('beforeunload', alCerrar)
    return () => {
      document.removeEventListener('click', alTocar, true)
      window.removeEventListener('beforeunload', alCerrar)
    }
  }, [aMedias, guardar.enviando])

  return (
    <>
      <Volver titulo="Nueva compra" icono={<Icono nombre="compras" />} a="/compras" />
      {recuperada && borrador && (
        <div className="tarjeta compra-recuperada">
          <Aviso tipo="ok">
            {(() => {
              const { renglones: n, total: t } = resumenBorradorCompra(borrador)
              return <>Recuperamos la compra que quedó sin guardar ({n} {n === 1 ? 'renglón' : 'renglones'} · {gs(t)}). Todavía no se guardó: revisala y guardala, o descartala.</>
            })()}
          </Aviso>
          <button type="button" className="btn-secundario" onClick={descartar}>Descartar esa compra</button>
        </div>
      )}
      {sinProductos && (
        <Aviso>
          {libre
            ? 'No hay productos activos. Cargalos en Productos.'
            : 'Tu sector todavía no tiene categorías habilitadas para comprar. Pedíselo al administrador.'}
        </Aviso>
      )}
      <section className="tarjeta datos-compra" aria-label="Datos de la compra">
        <Buscador
          etiqueta="Proveedor" opciones={opcionesProveedor} elegido={proveedor ? opcionesProveedor.find((p) => p.id === proveedor.id) ?? null : null}
          onElegir={(p) => setProveedor(p)} vaciable placeholder="Sin nombre (opcional): buscá por nombre o RUC"
          sinResultados={puede('proveedores.gestionar') ? undefined
            : () => <>No está cargado. Dejalo vacío y avisale al supervisor para que lo agregue.</>}
        />
        <label className="campo">
          <span>N° de factura o recibo <span className="opcional">opcional</span></span>
          <input value={comprobante} maxLength={60} onChange={(e) => setComprobante(e.target.value)} placeholder="001-001-0001234" />
        </label>
        <SelectorFecha titulo="Fecha de la compra" valor={diaCompra} hoy={hoy} maximo={vencimiento} elegir={setDiaCompra} obligatorio />
        <SelectorFecha titulo={puede('reportes.compras') ? 'Vence el pago' : 'Vence la factura'} valor={vencimiento} hoy={hoy} minimo={diaCompra} elegir={setVencimiento} futuro opcional />
      </section>
      {puede('proveedores.gestionar') && !proveedores.cargando && !opcionesProveedor.length && (
        <p className="suave chico">Todavía no hay proveedores: la compra queda «Sin nombre», o crealos en <Link className="btn-discreto chico" to="/proveedores">Proveedores</Link>.</p>
      )}

      <section className="tarjeta renglones" aria-label="Productos comprados">
        <div className="renglon renglon-cabeza" aria-hidden="true">
          <span>Producto</span><span>Cantidad</span><span>Precio unitario</span><span className="a-la-derecha">Subtotal</span><span />
        </div>
        {renglones.map((r, i) => {
          const p = porId.get(r.productoId)
          const variosDepositos = (p?.depositosVenta?.length ?? 0) > 1
          const ultimo = i === renglones.length - 1
          return (
            <div key={r.clave} className={`renglon${menu === r.clave ? ' con-menu' : ''}${!usado(r) ? ' vacio' : ''}`}
              onContextMenu={(e) => {
                if (!usado(r) && renglones.length === 1) return
                e.preventDefault()
                setMenu(r.clave)
                e.currentTarget.querySelector<HTMLButtonElement>('.btn-quitar-renglon')?.focus()
              }}>
              {r.libre ? (
                <label className="campo renglon-producto">
                  <span className="solo-lector">Detalle del gasto</span>
                  <input id={`prod-${r.clave}`} value={r.detalle} maxLength={200} placeholder="Otro gasto sin stock: flete, servicio…" autoFocus
                    onChange={(e) => cambiar(r.clave, { detalle: e.target.value })}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); enfocar(`cant-${r.clave}`) } }} />
                </label>
              ) : (
                <Buscador
                  className="renglon-producto" inputId={`prod-${r.clave}`} sinEtiqueta etiqueta={`Producto ${i + 1}`} opciones={opciones} alEscribir
                  elegido={opciones.find((x) => x.id === r.productoId) ?? null}
                  placeholder={ultimo && i > 0 ? 'Agregar otro producto…' : 'Buscá el producto por nombre o código…'}
                  onElegir={(x) => {
                    if (!x) return
                    cambiar(r.clave, { productoId: x.id, libre: false, detalle: '', deposito: depositoLibre(x, renglones.filter((o) => o.clave !== r.clave)) })
                    enfocar(`cant-${r.clave}`)
                  }}
                  extra={libre ? { texto: '+ Otro gasto sin stock (flete, servicio…)', alElegir: () => cambiar(r.clave, { productoId: '', libre: true }) } : undefined}
                />
              )}
              <label className="campo renglon-cantidad">
                <span className="etq-movil">Cantidad</span>
                <span className="con-sufijo">
                  <input id={`cant-${r.clave}`} inputMode="decimal" value={r.cantidad} placeholder={r.libre ? '1' : '0'} disabled={!usado(r)}
                    onChange={(e) => cambiar(r.clave, { cantidad: e.target.value })}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); enfocar(`precio-${r.clave}`) } }} />
                  {p && <span className="sufijo">{unidadCorta(p.unidad)}</span>}
                </span>
              </label>
              <label className="campo renglon-precio">
                <span className="etq-movil">Precio unitario</span>
                <span className="con-sufijo">
                  <span className="prefijo">Gs.</span>
                  <input id={`precio-${r.clave}`} inputMode="numeric" value={r.precio ? miles(r.precio) : ''} placeholder="0" disabled={!usado(r)}
                    onChange={(e) => cambiar(r.clave, { precio: leerImporte(e.target.value) })}
                    onKeyDown={(e) => {
                      if (e.key !== 'Enter') return
                      e.preventDefault()
                      const siguiente = renglones[i + 1]
                      if (siguiente) enfocar(`prod-${siguiente.clave}`)
                    }} />
                </span>
              </label>
              <output className="renglon-subtotal" aria-label="Subtotal">{usado(r) ? gs(subtotal(r)) : ''}</output>
              <div className="renglon-acciones">
                {usado(r) && (
                  <BotonIcono
                    icono="basurero" tono="peligro" className="btn-quitar-renglon" palabra="Quitar"
                    texto={`Quitar ${p?.nombre ?? (r.detalle.trim() || 'este renglón')} de la compra`} onClick={() => quitar(r.clave)}
                  />
                )}
              </div>
              {p?.tipo === 'insumo_interno' && (
                <div className="renglon-lote">
                  <label className="campo">
                    <span>Entra en</span>
                    <select value={r.deposito} disabled={!!p.depositoDefaultId} required
                      onChange={(e) => cambiar(r.clave, { deposito: e.target.value })}>
                      <option value="">{p.almacenes?.length ? 'Elegí el almacén' : 'Sin almacenes activos'}</option>
                      {p.almacenes?.map((d) => <option key={d.id} value={d.id}>{d.nombre}</option>)}
                    </select>
                  </label>
                </div>
              )}
              {p && (p.conLotes || variosDepositos) && (
                <div className="renglon-lote">
                  {variosDepositos && (
                    <div className="renglon-deposito">
                      <span id={`dep-${r.clave}`}>Entra en</span>
                      <div className="segmentado" role="group" aria-labelledby={`dep-${r.clave}`}>
                        {p.depositosVenta!.map((d) => (
                          <button key={d.id} type="button" className={r.deposito === d.id ? 'activo' : ''} aria-pressed={r.deposito === d.id}
                            onClick={() => cambiar(r.clave, { deposito: d.id })}>{d.nombre}</button>
                        ))}
                      </div>
                    </div>
                  )}
                  {p.loteMP && (
                    <span className="suave chico">
                      Entra con el lote del proveedor: {proveedor?.codigo ? `${proveedor.codigo}-${hoy.slice(2).replaceAll('-', '')}-…` : `VAR-${hoy.slice(2).replaceAll('-', '')}`} (el mismo para toda esta factura).
                    </span>
                  )}
                </div>
              )}
            </div>
          )
        })}
        <div className="renglones-pie">
          <span className="suave chico">
            {cargados > 0 ? `${cargados} ${cargados === 1 ? 'producto' : 'productos'}` : ''}
          </span>
          <div className="total-compra"><span>Total</span><strong>{gs(total)}</strong></div>
        </div>
      </section>

      <label className="campo">
        <span>Nota <span className="opcional">opcional</span></span>
        <input value={nota} maxLength={300} onChange={(e) => setNota(e.target.value)} />
      </label>
      <p className="suave chico">
        Lo comprado suma al stock.
        {puede('compras.pagar') && ' La compra queda pendiente de pago. Podés marcar el pago en Pendientes de pago.'}
      </p>
      <Aviso>{aviso ?? guardar.error}</Aviso>
      <div className="fila-acciones acciones-form">
        <button type="button" className="btn-primario" disabled={guardar.enviando || !cargados} onClick={() => void enviar()}>
          {guardar.enviando ? 'Guardando…' : `Guardar compra${total ? ` · ${gs(total)}` : ''}`}
        </button>
        <LinkIcono to="/compras" icono="cancelar" texto="Cancelar la compra" palabra="Cancelar" />
      </div>
      {saliendo !== null && (
        <Modal titulo="¿Salir sin guardar la compra?" alCerrar={() => setSaliendo(null)}>
          <p>
            Cargaste {cargados === 0 ? 'datos de la compra' : cargados === 1 ? '1 producto' : `${cargados} productos`}
            {total ? <> por <strong>{gs(total)}</strong></> : null}. Si salís ahora, se pierde todo lo cargado.
          </p>
          <div className="fila-acciones">
            <button type="button" className="btn-primario" autoFocus onClick={() => setSaliendo(null)}>Seguir cargando</button>
            <button type="button" className="btn-secundario peligro" onClick={() => { const a = saliendo; setSaliendo(null); olvidarBorrador(); navegar(a) }}>
              Salir sin guardar
            </button>
          </div>
        </Modal>
      )}
    </>
  )
}

// ---------- Lista de compras ----------

function ListaCompras({ soloPendientes = false, abrir = null, proveedorInicial = '' }: { soloPendientes?: boolean; abrir?: string | null; proveedorInicial?: string }) {
  const puede = usePuede()
  const conPagos = puede('reportes.compras')
  const hoy = diaPY()
  const sectores = useSectores()
  // Al volver de una carga, incluir también comprobantes de meses anteriores.
  const [desde, setDesde] = useState(soloPendientes || proveedorInicial || abrir ? '' : inicioDeMes(hoy))
  const [hasta, setHasta] = useState(soloPendientes || proveedorInicial ? '' : hoy)
  const [proveedor, setProveedor] = useState(proveedorInicial)
  const [estado, setEstado] = useState<'' | EstadoCompra>('')
  const proveedores = useConsulta<Proveedor[]>('/proveedores')
  const compras = useConsulta<CompraVisible[]>('/compras', {
    desde, hasta, proveedor, estado: !conPagos ? undefined : soloPendientes ? 'pendiente,parcial' : estado,
  })
  const [abierta, setAbierta] = useState<string | null>(abrir)

  return (
    <>
      <div className="tarjeta filtros">
        <RangoFechas desde={desde} hasta={hasta} setDesde={setDesde} setHasta={setHasta} />
        <label className="campo">
          <span>Proveedor</span>
          <select value={proveedor} onChange={(e) => setProveedor(e.target.value)}>
            <option value="">Todos</option>
            {(proveedores.datos ?? []).map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
          </select>
        </label>
        {conPagos && !soloPendientes && (
          <label className="campo">
            <span>Estado</span>
            <select value={estado} onChange={(e) => setEstado(e.target.value as EstadoCompra | '')}>
              <option value="">Todos</option>
              {(Object.keys(NOMBRE_ESTADO_COMPRA) as EstadoCompra[]).map((e) => <option key={e} value={e}>{NOMBRE_ESTADO_COMPRA[e]}</option>)}
            </select>
          </label>
        )}
      </div>
      <ConDatos consulta={compras}>
        {(lista) => {
          if (!lista.length) return <p className="suave">{soloPendientes ? 'No hay compras por pagar.' : 'No hay compras en ese período.'}</p>
          const deuda = conPagos ? lista.reduce((s, c) => s + ('saldo' in c ? c.saldo : 0), 0) : 0
          return (
            <>
              <p className="suave">
                {lista.length} {lista.length === 1 ? 'compra' : 'compras'} · Total {gs(lista.filter((c) => !c.anuladaEn).reduce((s, c) => s + c.total, 0))}
                {deuda > 0 && ` · Falta pagar ${gs(deuda)}`}
              </p>
              <div className="tabla-marco">
                <table className="tabla tabla-tarjetas">
                  <thead>
                    <tr>
                      <th>Proveedor</th><th>Fecha</th><th>Comprobante</th>
                      {conPagos && <th>Cargó</th>}
                      <th className="num">Total</th>
                      {conPagos && <><th>Estado</th><th className="num">Falta pagar</th></>}
                      <th className="acciones"><span className="solo-lector">Acciones</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {lista.map((c) => {
                      const abre = () => setAbierta(abierta === c.id ? null : c.id)
                      return (
                        <Fragment key={c.id}>
                          <tr className={`se-abre${c.anuladaEn ? ' apagado' : ''}${abierta === c.id ? ' con-detalle' : ''}`} onClick={abre}>
                            <td data-etiqueta="Proveedor"><strong>{c.proveedorNombre}</strong>{!conPagos && c.anuladaEn && ' · Anulada'}</td>
                            <td data-etiqueta="Fecha">
                              {diaLegible(c.diaCompra)}
                              {conPagos && 'vencimiento' in c && c.vencimiento && <span className="suave chico"> · vence {diaLegible(c.vencimiento)}</span>}
                            </td>
                            <td data-etiqueta="Comprobante" className={c.comprobante ? undefined : 'vacia'}>{c.comprobante || <span className="suave">—</span>}</td>
                            {conPagos && <td data-etiqueta="Cargó">{c.sector ? sectores.nombre(c.sector) : c.usuarioNombre}</td>}
                            <td data-etiqueta="Total" className="num"><strong>{gs(c.total)}</strong></td>
                            {conPagos && 'estado' in c && <>
                              <td data-etiqueta="Estado"><EtiquetaEstado c={c} /></td>
                              <td data-etiqueta="Falta pagar" className={`num${c.saldo > 0 ? '' : ' vacia'}`}>
                                {c.saldo > 0 ? gs(c.saldo) : <span className="suave">—</span>}
                              </td>
                            </>}
                            <td className="acciones">
                              <BotonIcono
                                icono="ver" texto={abierta === c.id ? 'Ocultar el detalle' : conPagos ? 'Ver detalle y pagos' : 'Ver detalle'} palabra={abierta === c.id ? 'Ocultar' : 'Ver detalle'} presionado={abierta === c.id}
                                onClick={(e) => { e.stopPropagation(); abre() }}
                              />
                            </td>
                          </tr>
                          {abierta === c.id && (
                            <tr className="fila-detalle"><td colSpan={conPagos ? 8 : 5}><DetalleCompra id={c.id} /></td></tr>
                          )}
                        </Fragment>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )
        }}
      </ConDatos>
    </>
  )
}

function DetalleCompra({ id, conCabecera = false }: { id: string; conCabecera?: boolean }) {
  const puede = usePuede()
  const c = useConsulta<CompraVisible>(`/compras/${id}`)
  return (
    <ConDatos consulta={c}>
      {(compra) => (
        <div className="detalle-compra">
          {conCabecera && (
            <p><strong>{compra.proveedorNombre}</strong> · {diaLegible(compra.diaCompra)}{compra.comprobante && ` · ${compra.comprobante}`} · {gs(compra.total)}</p>
          )}
          <table className="tabla">
            <thead><tr><th>Detalle</th><th>Cant.</th><th>Precio</th><th>Subtotal</th></tr></thead>
            <tbody>
              {compra.items.map((i) => (
                <tr key={i.id}>
                  <td>{i.productoNombre ?? i.detalle}{i.lote && <span className="suave"> · lote {i.lote}</span>}{i.vencimiento && <span className="suave"> · vence {diaLegible(i.vencimiento)}</span>}{i.depositoVenta && <span className="suave"> · entró en {i.depositoVenta}</span>}{!i.productoId && <span className="suave chico"> (sin stock)</span>}</td>
                  <td>{String(i.cantidad).replace('.', ',')}</td>
                  <td>{miles(i.precioUnitario)}</td>
                  <td>{miles(i.subtotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="chico suave">
            Cargada por {compra.usuarioNombre} el {fechaHoraPY(compra.fecha)}
            {compra.nota && <> · {compra.nota}</>}
          </p>
          {compra.anuladaEn && (
            <Aviso>Anulada por {compra.anuladaPorNombre} el {fechaHoraPY(compra.anuladaEn)}: {compra.motivoAnulacion}</Aviso>
          )}
          {puede('reportes.compras') && 'pagos' in compra && compra.pagos && <Pagos compra={compra} />}
        </div>
      )}
    </ConDatos>
  )
}

/** Los pagos agrupados por registro: las partes de un pago híbrido van juntas. */
function agruparPagos(pagos: PagoProveedor[]): PagoProveedor[][] {
  const grupos = new Map<string, PagoProveedor[]>()
  for (const g of pagos) grupos.set(g.registro, [...(grupos.get(g.registro) ?? []), g])
  return [...grupos.values()]
}

function Pagos({ compra }: { compra: Compra }) {
  const puede = usePuede()
  const puedePagar = puede('compras.pagar')
  const { pathname } = useLocation()
  const [, setParams] = useSearchParams()
  const hoy = diaPY()
  const [partes, setPartes] = useState<ParteForm[]>(() => [parteNueva('transferencia')])
  const [diaPago, setDiaPago] = useState(hoy)
  const [nota, setNota] = useState('')
  const [anulando, setAnulando] = useState<string | null>(null)
  const [motivo, setMotivo] = useState('')
  const importes = importesFinales(partes, compra.saldo, 'compra')
  const monto = importes.reduce((s, x) => s + x.importe, 0)
  const pagar = useAccion(() => post<Compra>(`/compras/${compra.id}/pagos`, { partes: importes, diaPago, nota }), 'compra')
  const problema = faltaEnPartes(partes, compra.saldo, 'compra')
  const listo = () => { setPartes([parteNueva('transferencia')]); setNota('') }
  const anular = useAccion((ruta: string) => post<Compra>(ruta, { motivo }), 'compra')
  const pagos = compra.pagos ?? []

  const confirmarAnulacion = async (ruta: string) => {
    if (await anular.ejecutar(ruta)) {
      setAnulando(null)
      setMotivo('')
      // En Compras, la compra anulada reemplaza el cartel de «Compra guardada» (sale `nueva` de la dirección).
      if (ruta === `/compras/${compra.id}/anular` && pathname === '/compras') {
        setParams((p) => {
          const q = new URLSearchParams(p)
          q.delete('nueva')
          q.set('anulada', compra.id)
          return q
        }, { replace: true })
      }
    }
  }
  const pedirMotivo = (clave: string, ruta: string, texto: string) =>
    anulando === clave && (
      <div className="filtros anular">
        <label className="campo"><span>Motivo</span><input value={motivo} maxLength={300} autoFocus onChange={(e) => setMotivo(e.target.value)} /></label>
        <button type="button" className="btn-primario" disabled={anular.enviando || !motivo.trim()} onClick={() => void confirmarAnulacion(ruta)}>{texto}</button>
        <BotonIcono icono="cancelar" texto="Cancelar" palabra="Cancelar" onClick={() => setAnulando(null)} />
      </div>
    )

  return (
    <>
      <h3>Pagos</h3>
      {pagos.length ? (
        <ul className="lista-pagos">
          {agruparPagos(pagos).map((grupo) => {
            const parte = (g: PagoProveedor, varias: boolean) => (
              <li key={g.id} className={g.anulado ? 'apagado' : ''}>
                <span>
                  {!varias && <>{diaLegible(g.diaPago)} · </>}
                  {describirParte(g)} · <strong>{gs(g.importe)}</strong>
                  {!varias && <> · {g.usuarioNombre}{g.nota && ` · ${g.nota}`}</>}
                </span>
                {g.anulado
                  ? <span className="chico"> (anulado: {g.motivoAnulacion})</span>
                  : puedePagar && anulando !== g.id && <BotonIcono icono="anular" texto={varias ? 'Anular esta parte del pago' : 'Anular este pago'} palabra="Anular" tono="peligro" onClick={() => { setAnulando(g.id); setMotivo('') }} />}
                {pedirMotivo(g.id, `/pagos-proveedor/${g.id}/anular`, varias ? 'Anular esta parte' : 'Anular este pago')}
              </li>
            )
            if (grupo.length === 1) return parte(grupo[0], false)
            const g0 = grupo[0]
            const vigente = grupo.filter((g) => !g.anulado).reduce((s, g) => s + g.importe, 0)
            return (
              <li key={g0.registro} className="pago-partes">
                <span>
                  {diaLegible(g0.diaPago)} · Pago en {grupo.length} partes · <strong>{gs(vigente)}</strong> · {g0.usuarioNombre}{g0.nota && ` · ${g0.nota}`}
                </span>
                <ul>{grupo.map((g) => parte(g, true))}</ul>
              </li>
            )
          })}
        </ul>
      ) : <p className="suave chico">Todavía no tiene pagos.</p>}
      <p><strong>Pagado {gs(compra.pagado)}</strong> · Falta <strong>{gs(compra.saldo)}</strong></p>
      {puedePagar && compra.estado !== 'anulada' && compra.saldo > 0 && (
        <div className="tarjeta">
          <PartesPago partes={partes} onChange={setPartes} objetivo={compra.saldo} modo="compra" />
          <div className="filtros pago-datos">
            <SelectorFecha titulo="Fecha del pago" valor={diaPago} hoy={hoy} elegir={setDiaPago} obligatorio />
            <label className="campo"><span>Nota (opcional)</span><input value={nota} maxLength={300} onChange={(e) => setNota(e.target.value)} /></label>
            <p className="suave chico">Usá una transferencia de la empresa o efectivo ya entregado a Administración. No se descuenta de la caja de ventas.</p>
          </div>
          {problema && partes.every((x) => x.importe > 0) && <p className="chico diferencia-negativa">{problema}</p>}
          <div className="fila-acciones">
            <button type="button" className="btn-primario" disabled={pagar.enviando || problema !== null}
              onClick={() => void pagar.ejecutar().then((r) => r && listo())}>
              {monto > 0 ? `Registrar pago de ${gs(monto)}` : 'Registrar pago'}
            </button>
            {partes.length === 1 && partes[0].importe === 0 && (
              <button type="button" className="btn-secundario" disabled={pagar.enviando}
                onClick={() => setPartes([{ ...partes[0], importe: compra.saldo }])}>
                Completar saldo ({gs(compra.saldo)})
              </button>
            )}
          </div>
        </div>
      )}
      <Aviso>{pagar.error ?? anular.error}</Aviso>
      {puede('compras.anular') && compra.estado !== 'anulada' && compra.pagado === 0 && (
        <>
          {anulando !== 'compra' && <div className="fila-acciones"><BotonIcono icono="anular" texto="Anular la compra" palabra="Anular la compra" tono="peligro" onClick={() => { setAnulando('compra'); setMotivo('') }} /></div>}
          {pedirMotivo('compra', `/compras/${compra.id}/anular`, 'Anular la compra y descontar el stock')}
        </>
      )}
    </>
  )
}

// ---------- Proveedores ----------

interface DatosProveedor { nombre: string; codigo: string; ruc: string; telefono: string; notas: string }
const VACIO: DatosProveedor = { nombre: '', codigo: '', ruc: '', telefono: '', notas: '' }

/** Las 3 primeras letras del nombre, sin acentos ni Ñ: «Lácteos Trébol» → LAC. */
const codigoSugerido = (nombre: string) =>
  nombre.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3)

function CamposProveedor({ d, set }: { d: DatosProveedor; set: (d: DatosProveedor) => void }) {
  // Mientras no se toque el código, sigue al nombre.
  const [tocado, setTocado] = useState(!!d.codigo)
  return (
    <>
      <label className="campo"><span>Nombre</span><input value={d.nombre} maxLength={100} required autoFocus
        onChange={(e) => set({ ...d, nombre: e.target.value, ...(tocado ? {} : { codigo: codigoSugerido(e.target.value) }) })} /></label>
      <label className="campo">
        <span>Código de lote (3 letras)</span>
        <input value={d.codigo} maxLength={3} required autoCapitalize="characters" spellCheck={false} placeholder="LAC"
          onChange={(e) => { setTocado(true); set({ ...d, codigo: e.target.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3) }) }} />
        <span className="suave chico">
          Va en los lotes de lo que trae: {d.codigo.length === 3 ? d.codigo : 'LAC'}-AAMMDD-1, -2… (una por factura del día, hasta 9). VAR es para lo que entra sin proveedor.
        </span>
      </label>
      <label className="campo"><span>RUC <span className="opcional">opcional</span></span><input value={d.ruc} maxLength={30} onChange={(e) => set({ ...d, ruc: e.target.value })} /></label>
      <label className="campo"><span>Teléfono <span className="opcional">opcional</span></span><input value={d.telefono} maxLength={40} onChange={(e) => set({ ...d, telefono: e.target.value })} /></label>
      <label className="campo"><span>Notas <span className="opcional">opcional</span></span><textarea value={d.notas} maxLength={300} rows={3} onChange={(e) => set({ ...d, notas: e.target.value })} /></label>
    </>
  )
}

/** Qué ventana está abierta en la pantalla de proveedores. */
type VentanaProveedor = { tipo: 'nuevo' } | { tipo: 'editar'; p: Proveedor } | { tipo: 'activo'; p: Proveedor }

function Proveedores() {
  const puede = usePuede()
  const c = useConsulta<Proveedor[]>('/proveedores', { todos: true })
  const [ventana, setVentana] = useState<VentanaProveedor | null>(null)
  const [ok, setOk] = useState<string | null>(null)
  const [busca, setBusca] = useState('')
  const conCuenta = puede('reportes.compras')
  const abrir = (v: VentanaProveedor) => { setOk(null); setVentana(v) }
  const listo = (texto: string) => { setVentana(null); setOk(texto) }
  return (
    <>
      <Volver titulo="Proveedores" icono={<Icono nombre="compras" />}
        accion={<button type="button" className="btn-primario btn-accion" onClick={() => abrir({ tipo: 'nuevo' })}>+ Nuevo proveedor</button>} />
      {ok && <Aviso tipo="ok">{ok}</Aviso>}
      <ConDatos consulta={c}>
        {(lista) => {
          if (!lista.length) return <p className="suave">Todavía no hay proveedores. Agregá el primero con «+ Nuevo proveedor».</p>
          const q = normalizar(busca)
          const vistos = q ? lista.filter((p) => normalizar([p.nombre, p.codigo, p.ruc, p.telefono, p.notas].join(' ')).includes(q)) : lista
          const conSaldo = lista.some((p) => p.saldo !== null)
          return (
            <>
              {lista.length > 5 && (
                <label className="campo prov-buscar">
                  <span className="solo-lector">Buscar proveedor</span>
                  <input type="search" value={busca} placeholder="Buscar por nombre, RUC o teléfono…" onChange={(e) => setBusca(e.target.value)} />
                </label>
              )}
              {vistos.length ? (
                <div className="tabla-marco">
                  <table className="tabla tabla-tarjetas">
                    <thead>
                      <tr>
                        <th>Proveedor</th><th>Código</th><th>RUC</th><th>Teléfono</th><th>Notas</th>
                        {conSaldo && <th className="num">Se le debe</th>}
                        <th className="acciones"><span className="solo-lector">Acciones</span></th>
                      </tr>
                    </thead>
                    <tbody>
                      {vistos.map((p) => (
                        <FilaProveedor key={p.id} p={p} conSaldo={conSaldo} conCuenta={conCuenta} abrir={abrir} />
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : <p className="suave">No hay proveedores con «{busca}».</p>}
            </>
          )
        }}
      </ConDatos>
      {ventana?.tipo === 'nuevo' && <ModalProveedor alCerrar={() => setVentana(null)} alGuardar={listo} />}
      {ventana?.tipo === 'editar' && <ModalProveedor original={ventana.p} alCerrar={() => setVentana(null)} alGuardar={listo} />}
      {ventana?.tipo === 'activo' && <ConfirmarActivo p={ventana.p} alCerrar={() => setVentana(null)} alGuardar={listo} />}
    </>
  )
}

function FilaProveedor({ p, conSaldo, conCuenta, abrir }: {
  p: Proveedor; conSaldo: boolean; conCuenta: boolean; abrir: (v: VentanaProveedor) => void
}) {
  const nada = <span className="suave">—</span>
  return (
    <tr className={p.activo ? '' : 'apagado'}>
      <td data-etiqueta="Proveedor"><strong>{p.nombre}</strong>{!p.activo && <span className="etiqueta apagada">Desactivado</span>}</td>
      <td data-etiqueta="Código" className="sin-cortar">{p.codigo ? <strong>{p.codigo}</strong> : <span className="error">Falta</span>}</td>
      <td data-etiqueta="RUC" className={p.ruc ? 'sin-cortar' : 'vacia'}>{p.ruc || nada}</td>
      <td data-etiqueta="Teléfono" className={p.telefono ? 'sin-cortar' : 'vacia'}>{p.telefono || nada}</td>
      <td data-etiqueta="Notas" className={`texto-largo${p.notas ? '' : ' vacia'}`}>{p.notas || nada}</td>
      {conSaldo && (
        <td data-etiqueta="Se le debe" className="num">
          {p.saldo === null ? nada : p.saldo > 0 ? <strong>{gs(p.saldo)}</strong> : <span className="suave">Sin deuda</span>}
        </td>
      )}
      <td className="acciones">
        <Acciones>
          <BotonIcono icono="editar" texto={`Editar ${p.nombre}`} palabra="Editar" onClick={() => abrir({ tipo: 'editar', p })} />
          {p.activo
            ? <BotonIcono icono="desactivar" texto={`Desactivar ${p.nombre}`} palabra="Desactivar" tono="peligro" onClick={() => abrir({ tipo: 'activo', p })} />
            : <BotonIcono icono="activar" texto={`Reactivar ${p.nombre}`} palabra="Reactivar" tono="positivo" onClick={() => abrir({ tipo: 'activo', p })} />}
          {conCuenta && <LinkIcono icono="cuenta" texto={`Cuenta de ${p.nombre}`} palabra="Cuenta" to={`/proveedores/${p.id}`} />}
        </Acciones>
      </td>
    </tr>
  )
}

/** Alta y edición de un proveedor, en ventana. */
function ModalProveedor({ original, alCerrar, alGuardar }: { original?: Proveedor; alCerrar: () => void; alGuardar: (texto: string) => void }) {
  const [d, setD] = useState<DatosProveedor>(original
    ? { nombre: original.nombre, codigo: original.codigo, ruc: original.ruc, telefono: original.telefono, notas: original.notas }
    : VACIO)
  const guardar = useAccion((datos: DatosProveedor) =>
    original ? patch<Proveedor>(`/proveedores/${original.id}`, datos) : post<Proveedor>('/proveedores', datos), 'compra')
  return (
    <Modal titulo={original ? `Editar «${original.nombre}»` : 'Nuevo proveedor'} alCerrar={alCerrar}>
      <form className="prov-form" onSubmit={async (e) => {
        e.preventDefault()
        const p = await guardar.ejecutar(d)
        if (p) alGuardar(original ? `Se guardaron los cambios de «${p.nombre}».` : `«${p.nombre}» agregado.`)
      }}>
        <CamposProveedor d={d} set={setD} />
        <Aviso>{guardar.error}</Aviso>
        <div className="prov-botones">
          <button type="button" className="btn-secundario" onClick={alCerrar} disabled={guardar.enviando}>Cancelar</button>
          <button className="btn-primario" disabled={guardar.enviando}>
            {guardar.enviando ? 'Guardando…' : original ? 'Guardar cambios' : 'Agregar proveedor'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

/** Desactivar o reactivar siempre pide confirmación. */
function ConfirmarActivo({ p, alCerrar, alGuardar }: { p: Proveedor; alCerrar: () => void; alGuardar: (texto: string) => void }) {
  const desactivar = p.activo
  const guardar = useAccion(() => patch<Proveedor>(`/proveedores/${p.id}`, { activo: !desactivar }), 'compra')
  return (
    <Modal titulo={desactivar ? `Desactivar «${p.nombre}»` : `Reactivar «${p.nombre}»`} alCerrar={alCerrar}>
      {desactivar ? (
        <p>
          Ya no aparece para elegir en «Nueva compra». Sus compras, pagos y lo que se le debe no cambian,
          y lo podés reactivar cuando quieras.
        </p>
      ) : (
        <p>Vuelve a aparecer para elegir en «Nueva compra».</p>
      )}
      {desactivar && (p.saldo ?? 0) > 0 && <p><strong>Ojo: todavía se le deben {gs(p.saldo!)}.</strong></p>}
      <Aviso>{guardar.error}</Aviso>
      <div className="prov-botones">
        <button type="button" className="btn-secundario" onClick={alCerrar} disabled={guardar.enviando}>Cancelar</button>
        <button type="button" className={`btn-primario${desactivar ? ' peligro' : ''}`} disabled={guardar.enviando} onClick={async () => {
          if (await guardar.ejecutar()) alGuardar(desactivar ? `«${p.nombre}» desactivado.` : `«${p.nombre}» reactivado.`)
        }}>
          {guardar.enviando ? 'Guardando…' : desactivar ? 'Sí, desactivar' : 'Sí, reactivar'}
        </button>
      </div>
    </Modal>
  )
}

/** Pantalla propia con la cuenta corriente de un proveedor: compras, pagos y saldo (/proveedores/:id). */
export function PaginaCuentaProveedor() {
  const { id = '' } = useParams()
  const c = useConsulta<CuentaProveedor>(`/proveedores/${id}/cuenta`)
  const [compra, setCompra] = useState<string | null>(null)
  const nombre = c.datos?.proveedor.nombre
  return (
    <>
      <Volver titulo={nombre ? `Cuenta de ${nombre}` : 'Cuenta del proveedor'} a="/proveedores" icono={<Icono nombre="cuenta" />} />
      <ConDatos consulta={c}>
        {(k) => (
          <>
            {(k.proveedor.ruc || k.proveedor.telefono || !k.proveedor.activo) && (
              <p className="suave">
                {[k.proveedor.ruc && `RUC ${k.proveedor.ruc}`, k.proveedor.telefono && `Tel. ${k.proveedor.telefono}`].filter(Boolean).join(' · ')}
                {!k.proveedor.activo && <span className="etiqueta apagada">Desactivado</span>}
              </p>
            )}
            <div className="cifras prov-cifras">
              <div className="cifra"><span>Comprado</span><strong>{gs(k.totalComprado)}</strong></div>
              <div className="cifra"><span>Pagado</span><strong>{gs(k.totalPagado)}</strong></div>
              <div className={`cifra${k.saldo > 0 ? ' alerta' : ''}`}><span>Se le debe</span><strong>{k.saldo > 0 ? gs(k.saldo) : 'Sin deuda'}</strong></div>
            </div>
            {k.saldo > 0 && (
              <div className="prov-pagar">
                <Link to={`/compras?ver=pendientes&proveedor=${id}`} className="btn-primario btn-accion">Ver compras pendientes</Link>
              </div>
            )}
            <h2>Movimientos</h2>
            {k.movimientos.length ? (
              <table className="tabla tabla-tarjetas">
                <thead>
                  <tr>
                    <th>Fecha</th><th>Detalle</th><th className="num">Compra</th><th className="num">Pago</th><th className="num">Saldo</th>
                    <th className="acciones"><span className="solo-lector">Acciones</span></th>
                  </tr>
                </thead>
                <tbody>
                  {[...k.movimientos].reverse().map((m) => (
                    <tr key={`${m.tipo}-${m.id}`}>
                      <td data-etiqueta="Fecha" className="sin-cortar">{diaLegible(m.dia)}</td>
                      <td data-etiqueta="Detalle">{m.detalle}</td>
                      <td data-etiqueta="Compra" className={`num${m.tipo === 'compra' ? '' : ' vacia'}`}>{m.tipo === 'compra' ? miles(m.importe) : ''}</td>
                      <td data-etiqueta="Pago" className={`num${m.tipo === 'pago' ? '' : ' vacia'}`}>{m.tipo === 'pago' ? miles(m.importe) : ''}</td>
                      <td data-etiqueta="Saldo" className="num"><strong>{miles(m.saldo)}</strong></td>
                      <td className="acciones">
                        <BotonIcono icono="ver" texto={m.tipo === 'compra' ? 'Ver la compra y sus pagos' : 'Ver la compra de este pago'} palabra="Ver compra" onClick={() => setCompra(m.compraId)} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : <p className="suave">Todavía no hay compras a este proveedor.</p>}
            <p className="suave chico">Lo más nuevo arriba. Las compras y pagos anulados no cuentan.</p>
          </>
        )}
      </ConDatos>
      {compra && <Modal titulo="Compra" ancho="grande" alCerrar={() => setCompra(null)}><DetalleCompra id={compra} conCabecera /></Modal>}
    </>
  )
}

// ---------- Resumen (reporte simple) ----------

function Resumen() {
  const hoy = diaPY()
  const [desde, setDesde] = useState(inicioDeMes(hoy))
  const [hasta, setHasta] = useState(hoy)
  const r = useConsulta<ReporteCompras>('/reportes/compras', { desde, hasta })
  const exportar = useAccion(async () => {
    const d = await get<ReporteCompras>('/reportes/compras', { desde, hasta })
    const arriba = [[negrita(`Compras y pagos a proveedores · ${diaLegible(d.desde)} al ${diaLegible(d.hasta)}`)]]
    await descargarExcel(`compras-${d.desde}-a-${d.hasta}.xlsx`, [
      {
        nombre: 'Resumen', arriba, encabezados: ['Concepto', 'Importe (Gs.)'],
        filas: [
          ['Compras del período', d.cantidadCompras], ['Total comprado', d.totalComprado], ['Total pagado en el período', d.totalPagado],
          ['Falta pagar de las compras del período', d.pendientePeriodo], ['Deuda total hoy', d.deudaTotal], ['Deuda vencida hoy', d.deudaVencida],
        ],
      },
      { nombre: 'Por proveedor', arriba, encabezados: ['Proveedor', 'Comprado', 'Pagado', 'Saldo'], filas: d.porProveedor.map((p) => [p.proveedorNombre, p.comprado, p.pagado, p.saldo]) },
      { nombre: 'Por categoría', arriba, encabezados: ['Categoría', 'Importe'], filas: d.porCategoria.map((k) => [k.categoriaNombre, k.importe]) },
      {
        nombre: 'Pagos', arriba, encabezados: ['Fecha', 'Proveedor', 'Comprobante', 'Medio', 'Importe', 'Cargado por'],
        filas: d.pagos.map((g) => [celdaDia(g.diaPago), g.proveedorNombre, g.comprobante, describirParte(g), g.importe, g.usuarioNombre]),
      },
    ])
  }, 'lectura')
  return (
    <>
      <div className="tarjeta filtros">
        <RangoFechas desde={desde} hasta={hasta} setDesde={setDesde} setHasta={setHasta} obligatorio />
        <button type="button" className="btn-secundario" disabled={exportar.enviando} onClick={() => void exportar.ejecutar()}>Descargar Excel</button>
      </div>
      <Aviso>{exportar.error}</Aviso>
      <ConDatos consulta={r}>
        {(d) => (
          <>
            <div className="cifras">
              <div className="cifra"><span className="suave chico">Comprado ({d.cantidadCompras})</span><strong>{gs(d.totalComprado)}</strong></div>
              <div className="cifra"><span className="suave chico">Pagado en el período</span><strong>{gs(d.totalPagado)}</strong></div>
              <div className="cifra"><span className="suave chico">Deuda total hoy</span><strong>{gs(d.deudaTotal)}</strong></div>
              <div className="cifra"><span className="suave chico">Deuda vencida</span><strong>{gs(d.deudaVencida)}</strong></div>
            </div>
            {d.porVencer.length > 0 && (
              <>
                <h2>Por vencer o vencidas</h2>
                <ul className="lista-pagos">
                  {d.porVencer.map((c) => (
                    <li key={c.id}>
                      <Link to={`/compras?ver=resumen&compra=${encodeURIComponent(c.id)}`}>{diaLegible(c.vencimiento!)} · {c.proveedorNombre}{c.comprobante && ` (${c.comprobante})`}</Link>
                      {' · '}falta <strong>{gs(c.saldo)}</strong> <EtiquetaEstado c={c} />
                    </li>
                  ))}
                </ul>
              </>
            )}
            <h2>Por proveedor</h2>
            {d.porProveedor.length ? (
              <div className="marco-desliza">
                <table className="tabla">
                  <thead><tr><th>Proveedor</th><th>Comprado</th><th>Pagado</th><th>Saldo</th></tr></thead>
                  <tbody>{d.porProveedor.map((p) => <tr key={p.proveedorId}><td>{p.proveedorNombre}</td><td>{miles(p.comprado)}</td><td>{miles(p.pagado)}</td><td>{miles(p.saldo)}</td></tr>)}</tbody>
                </table>
              </div>
            ) : <p className="suave">Sin compras ni pagos en el período.</p>}
            {d.porCategoria.length > 0 && (
              <>
                <h2>Por categoría</h2>
                <table className="tabla">
                  <tbody>{d.porCategoria.map((k) => <tr key={k.categoriaId ?? 'sin'}><td>{k.categoriaNombre}</td><td>{gs(k.importe)}</td></tr>)}</tbody>
                </table>
              </>
            )}
            {d.porMedio.length > 0 && (
              <p className="suave">Pagos por medio: {d.porMedio.map((m) => `${NOMBRE_MEDIO_PAGO[m.medio]} ${gs(m.importe)}`).join(' · ')}</p>
            )}
          </>
        )}
      </ConDatos>
    </>
  )
}
