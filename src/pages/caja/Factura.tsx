// M12: factura preimpresa de tres talonarios (Chipa Tía del frente, Chipa Tía Comedor y ChipaSticks). La hoja es siempre
// oficio 216 × 330 mm partida a la mitad: original arriba y duplicado abajo. Se imprimen solo los datos variables (fecha,
// cliente, detalle e importes) en las posiciones del formato (milímetros). El número, el timbrado y el encabezado ya
// vienen impresos en la hoja: el sistema no se mete con la numeración (Mati, 2026-11-30).
// El formato se calibra en Caja → Factura, dato por dato y al milímetro, con una hoja de prueba.
import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { api, post, put } from '../../cliente/api'
import { mensajeDe, useAccion, useConsulta } from '../../cliente/consultas'
import { useEsDev } from '../../cliente/sesion'
import { Aviso, ConDatos } from '../../components/Estado'
import Modal from '../../components/Modal'
import { conCorrimiento, describirCorrimiento, guardarCorrimiento, leerCorrimiento } from '../../cliente/corrimiento'
import { enLetras, miles } from '../../shared/dinero'
import { columnasIva, fechaFactura, renglonesFactura } from '../../shared/factura'
import {
  NOMBRE_TALONARIO, NOMBRE_USO_FACTURA, TALONARIOS, USOS_FACTURA,
  type ConfigFactura, type Iva, type PosicionFactura, type TalonarioId, type UsosFactura, type Venta,
} from '../../shared/tipos'
import '../../styles/compras.css'

// ---------- Hoja impresa ----------

/** Ancho aproximado de un texto en mm (Arial: ~0,5 em por letra), para achicar la letra si no entra. */
const anchoTexto = (t: string, pt: number) => t.length * pt * 0.3528 * 0.5

/**
 * Una copia (original o duplicado): cada dato en su lugar (mm), corrido por los márgenes y por `corrida`. Cada dato lleva
 * en `data-campo` qué medidas lo ubican, para resaltarlo y elegirlo con un clic en la vista previa.
 */
function Copia({ venta, config, corrida, copia }: { venta: Venta; config: ConfigFactura; corrida: PosicionFactura; copia: 'original' | 'duplicado' }) {
  const { neto, iva5, iva10, totalIva } = columnasIva(venta)
  const dx = config.margenIzquierdo + corrida.x
  const dy = config.margenSuperior + corrida.y
  const extraCampo = copia === 'duplicado' ? ' duplicado' : ''
  const en = (campo: string, p: PosicionFactura, hijo: ReactNode, alinear: 'left' | 'right' = 'left', extra: CSSProperties = {}) => (
    <div data-campo={campo + extraCampo} style={{
      position: 'absolute', top: `${p.y + dy}mm`, whiteSpace: 'nowrap', ...extra,
      ...(alinear === 'right' ? { right: `${config.anchoHoja - p.x - dx}mm` } : { left: `${p.x + dx}mm` }),
    }}>{hijo}</div>
  )
  const columna = (iva: Iva) => (iva === 0 ? config.columnaExentas : iva === 5 ? config.columna5 : config.columna10)
  const campoColumna = (iva: Iva) => (iva === 0 ? 'columnaExentas' : iva === 5 ? 'columna5' : 'columna10')
  const fila = (i: number) => config.detalle.y + i * config.altoRenglon
  const recorte = (ancho: number): CSSProperties => ({ maxWidth: `${Math.max(5, ancho)}mm`, overflow: 'hidden', textOverflow: 'ellipsis' })
  const letras = enLetras(venta.total)
  const totalLetras = letras.charAt(0).toUpperCase() + letras.slice(1)
  const lugarLetras = config.total.x - 28 - config.totalLetras.x
  const anchoLetras = anchoTexto(totalLetras, config.tamanoLetra)
  return (
    <>
      {en('fecha', config.fecha, fechaFactura(venta.dia))}
      {en('contado', config.contado, 'X', 'left', { fontWeight: 700 })}
      {en('cliente', config.cliente, venta.clienteNombre || 'Sin nombre', 'left', recorte(config.ruc.x - 30 - config.cliente.x))}
      {en('ruc', config.ruc, venta.clienteRuc || 'X')}
      {venta.clienteDireccion && en('direccion', config.direccion, venta.clienteDireccion, 'left', recorte(84))}
      {renglonesFactura(venta, config.maxRenglones, miles).map((r, n) => (
        <div key={n}>
          {r.codigo && en('detalle columnaCodigo', { x: config.columnaCodigo, y: fila(n) }, r.codigo, 'left', recorte(config.columnaCantidad - 12.5 - config.columnaCodigo))}
          {en('detalle columnaCantidad', { x: config.columnaCantidad, y: fila(n) }, r.cantidad, 'right')}
          {en('detalle columnaDescripcion', { x: config.columnaDescripcion, y: fila(n) }, r.descripcion, 'left', recorte(config.columnaPrecio - 19 - config.columnaDescripcion))}
          {en('detalle columnaPrecio', { x: config.columnaPrecio, y: fila(n) }, r.precio, 'right')}
          {en(`detalle ${campoColumna(r.iva)}`, { x: columna(r.iva), y: fila(n) }, r.importe < 0 ? `-${miles(-r.importe)}` : miles(r.importe), 'right')}
        </div>
      ))}
      {([0, 5, 10] as Iva[]).map((iva) => (
        <div key={iva}>{en(`subtotales ${campoColumna(iva)}`, { x: columna(iva), y: config.subtotales.y }, neto[iva] ? miles(neto[iva]) : '', 'right')}</div>
      ))}
      {en('total', config.total, miles(venta.total), 'right', { fontWeight: 700 })}
      {en('totalLetras', config.totalLetras, totalLetras, 'left', anchoLetras > lugarLetras ? { fontSize: `${(config.tamanoLetra * lugarLetras) / anchoLetras}pt` } : {})}
      {en('iva5', config.iva5, miles(iva5))}
      {en('iva10', config.iva10, miles(iva10))}
      {en('totalIva', config.totalIva, miles(totalIva))}
    </>
  )
}

/** Dibujo de la hoja vacía de cada talonario (solo para la vista previa). */
const dibujoHoja = (t: TalonarioId) => `${import.meta.env.BASE_URL}factura-hoja-${t}.svg`

/** La hoja entera: original arriba y duplicado corrido `config.duplicado` (media hoja). */
export function HojaFactura({ venta, config, fondo = false, regla = false, resaltar, alElegir }: {
  venta: Venta; config: ConfigFactura; fondo?: boolean; regla?: boolean
  /** Dato resaltado en la vista previa (valor de `data-campo`). */
  resaltar?: string
  /** Clic en un dato de la vista previa. */
  alElegir?: (campo: string) => void
}) {
  const clic = (e: MouseEvent<HTMLDivElement>) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>('[data-campo]')
    if (el && alElegir) alElegir(el.dataset.campo!.split(' ').filter((x) => x !== 'duplicado' && x !== 'detalle' && x !== 'subtotales').at(-1) ?? el.dataset.campo!.split(' ')[0])
  }
  const estilo: CSSProperties = {
    width: `${config.anchoHoja}mm`, height: `${config.altoHoja}mm`, fontSize: `${config.tamanoLetra}pt`,
    ...(fondo ? { backgroundImage: `url('${dibujoHoja(config.talonario)}')` } : {}),
  }
  return (
    <div className={`hoja-factura${fondo ? ' con-fondo' : ''}${alElegir ? ' elegible' : ''}`} style={estilo} onClick={alElegir ? clic : undefined}>
      {resaltar && <style>{`.hoja-factura [data-campo~="${resaltar}"] { outline: 0.4mm solid #e67e22; background: rgba(230, 126, 34, 0.15); }`}</style>}
      <Copia venta={venta} config={config} corrida={{ x: 0, y: 0 }} copia="original" />
      <Copia venta={venta} config={config} corrida={config.duplicado} copia="duplicado" />
      {regla && <Regla config={config} />}
    </div>
  )
}

/**
 * Solo en la hoja de prueba: una regla de 10 cm al pie, para comprobar que la hoja salió a tamaño real.
 */
function Regla({ config }: { config: ConfigFactura }) {
  return (
    <div className="regla-factura" style={{ left: '20mm', top: `${config.altoHoja - 14}mm` }}>
      <div className="regla-linea" style={{ width: '100mm' }}>
        {Array.from({ length: 11 }, (_, i) => <span key={i} style={{ left: `${i * 10}mm` }} />)}
      </div>
      <p>Esta línea tiene que medir 10 cm (hoja a tamaño real, escala 100).</p>
    </div>
  )
}

/** Pone la hoja en la página solo para imprimir (fuera de la app) y abre el diálogo de impresión. */
function Imprimir({ venta, config, alTerminar, regla = false }: { venta: Venta; config: ConfigFactura; alTerminar: () => void; regla?: boolean }) {
  // alTerminar cambia en cada dibujo de la pantalla de atrás: si fuera dependencia del efecto, el diálogo se abriría dos veces.
  const terminar = useRef(alTerminar)
  terminar.current = alTerminar
  useEffect(() => {
    const estilo = document.createElement('style')
    estilo.textContent = `@page { size: ${config.anchoHoja}mm ${config.altoHoja}mm; margin: 0; }`
    document.head.appendChild(estilo)
    document.body.classList.add('con-factura')
    const fin = () => terminar.current()
    window.addEventListener('afterprint', fin)
    const t = setTimeout(() => window.print(), 50)
    return () => {
      clearTimeout(t)
      window.removeEventListener('afterprint', fin)
      document.body.classList.remove('con-factura')
      estilo.remove()
    }
  }, [config])
  return createPortal(<div className="factura-portal"><HojaFactura venta={venta} config={config} regla={regla} /></div>, document.body)
}

/**
 * Imprime la factura: primero una ventana corta (qué hoja poner), después el diálogo de impresión del navegador. Sin
 * número de hoja: la numeración la lleva el talonario, no el sistema.
 */
export function ImprimirFactura({ venta, config, alTerminar, prueba = false, alConfirmar, error, enviando }: {
  venta: Venta; config: ConfigFactura; alTerminar: () => void; prueba?: boolean
  /** Deja la factura registrada al tocar «Imprimir» (M8: recién ahí queda «facturada»). false = no se pudo. */
  alConfirmar?: () => Promise<boolean>
  error?: string | null
  enviando?: boolean
}) {
  const [listo, setListo] = useState(false)
  const [corrimiento, setCorrimiento] = useState(leerCorrimiento)
  if (listo) return <Imprimir venta={venta} config={conCorrimiento(config, corrimiento)} alTerminar={alTerminar} regla={prueba} />
  const imprimir = async () => {
    if (!alConfirmar || (await alConfirmar())) setListo(true)
  }
  return (
    <Modal titulo={prueba ? 'Imprimir hoja de prueba' : 'Imprimir factura'} alCerrar={alTerminar}>
      <div className="aviso-hoja">
        <p>
          {prueba
            ? <>Poné en la impresora una hoja oficio común (216 × 330 mm).</>
            : <>Poné en la impresora una hoja de factura <strong>{NOMBRE_TALONARIO[config.talonario]}</strong>, con el original arriba.</>}
        </p>
        {venta.mesa && <p className="suave chico">Factura de la {venta.mesa}: va cada plato con su peso.</p>}
        <AjusteRapido valor={corrimiento} alCambiar={(c) => setCorrimiento(guardarCorrimiento(c))} />
        <ConsejoImpresora />
        <Aviso>{error}</Aviso>
        <div className="botones-par">
          <button type="button" className="btn-primario" autoFocus disabled={enviando} onClick={() => void imprimir()}>{enviando ? 'Preparando…' : 'Imprimir'}</button>
          <button type="button" className="btn-secundario" onClick={alTerminar}>Cancelar</button>
        </div>
      </div>
    </Modal>
  )
}

/**
 * Ajuste rápido de esta impresora: corre toda la factura (original y duplicado) de a medio milímetro o de a uno, y queda
 * guardado en esta computadora para las próximas. Lo puede usar el cajero; el formato de cada dato sigue en Caja → Factura.
 */
export function AjusteRapido({ valor, alCambiar }: { valor: PosicionFactura; alCambiar: (c: PosicionFactura) => void }) {
  const [paso, setPaso] = useState(1)
  const mover = (dx: number, dy: number) => alCambiar({ x: valor.x + dx * paso, y: valor.y + dy * paso })
  const hay = valor.x !== 0 || valor.y !== 0
  return (
    <details className="ajuste-rapido" open={hay}>
      <summary>¿Las letras salen corridas? Ajustá esta impresora{hay ? ` (${describirCorrimiento(valor)})` : ''}</summary>
      <div className="calibrar">
        <p className="suave chico">
          Mové toda la factura hacia donde tienen que ir las letras. Queda guardado en esta computadora para las próximas
          facturas. Si solo un dato cae mal, avisá a soporte.
        </p>
        <div className="segmentado chico" role="group" aria-label="De a cuántos milímetros">
          {[0.5, 1].map((p) => (
            <button key={p} type="button" className={p === paso ? 'activo' : ''} aria-pressed={p === paso} onClick={() => setPaso(p)}>
              De a {String(p).replace('.', ',')} mm
            </button>
          ))}
        </div>
        <div className="flechas-mm" role="group" aria-label="Correr toda la factura">
          <button type="button" className="btn-secundario arriba" onClick={() => mover(0, -1)}>▲ Subir</button>
          <button type="button" className="btn-secundario izquierda" onClick={() => mover(-1, 0)}>◀ Izquierda</button>
          <span className="centro chico">{String(paso).replace('.', ',')} mm</span>
          <button type="button" className="btn-secundario derecha" onClick={() => mover(1, 0)}>Derecha ▶</button>
          <button type="button" className="btn-secundario abajo" onClick={() => mover(0, 1)}>▼ Bajar</button>
        </div>
        <p className="chico" aria-live="polite">Ahora: <strong>{describirCorrimiento(valor)}</strong>.</p>
        {hay && <button type="button" className="btn-secundario" onClick={() => alCambiar({ x: 0, y: 0 })}>Volver a cero</button>}
      </div>
    </details>
  )
}

/**
 * Lo que más traba al imprimir: el navegador recuerda el último destino, y como los reportes se bajan con «Guardar como
 * PDF», la impresora no aparece. Se elige una vez y queda.
 */
function ConsejoImpresora() {
  return (
    <details className="consejo-impresora">
      <summary>¿No aparece la impresora?</summary>
      <ol>
        <li>En la ventana de impresión, abrí la lista <strong>Destino</strong> (o <strong>Impresora</strong>) y elegí la impresora. Si no está, tocá <strong>Ver más…</strong>.</li>
        <li>El navegador se acuerda de la última elegida: después de la primera vez ya aparece sola. Si alguien bajó un reporte como PDF, puede volver a «Guardar como PDF» y hay que elegirla de nuevo.</li>
        <li>Si tampoco está en «Ver más…», la impresora no está instalada en Windows: Configuración → Bluetooth y dispositivos → Impresoras y escáneres → Agregar dispositivo.</li>
        <li>La hoja es oficio (216 × 330 mm). Si en <strong>Más opciones</strong> aparece la escala, dejala en <strong>100</strong>.</li>
      </ol>
    </details>
  )
}

/** En Mesas ya se confirmó la impresión. Usamos la hoja registrada y el ajuste de esta impresora. */
export function useFacturaDirecta() {
  const [hoja, setHoja] = useState<{ venta: Venta; config: ConfigFactura } | null>(null)
  const { ejecutar, enviando, error, limpiarError } = useAccion((ruta: string) =>
    post<{ venta: Venta; config: ConfigFactura }>(ruta), 'factura')
  const imprimir = useCallback(async (ruta: string) => {
    const r = await ejecutar(ruta)
    if (!r) return false
    setHoja({ venta: r.venta, config: conCorrimiento(r.config, leerCorrimiento()) })
    return true
  }, [ejecutar])
  const vista = hoja && <Imprimir {...hoja} alTerminar={() => setHoja(null)} />
  return { imprimir, vista, enviando: enviando || !!hoja, error, limpiarError }
}

/**
 * Factura de `ruta` (`/ventas/:id/factura` o `/envios/:id/factura`): primero la pide sin registrar nada (GET) y abre la
 * ventana; recién al tocar «Imprimir» la deja registrada (POST) y abre el diálogo de impresión. Así una venta no
 * queda «facturada» si se cancela (revisión 2026-11-30, M8). `vista` va en la página; `ultima` es la última venta o
 * envío cuya impresión se confirmó.
 */
export function useFactura() {
  const [imprimiendo, setImprimiendo] = useState<{ ruta: string; venta: Venta; config: ConfigFactura } | null>(null)
  const [ultima, setUltima] = useState<Venta | undefined>(undefined)
  const [pidiendo, setPidiendo] = useState(false)
  const [errorVer, setErrorVer] = useState<string | null>(null)
  const confirmar = useAccion((ruta: string) => post<{ venta: Venta; config: ConfigFactura }>(ruta), 'factura')
  const { limpiarError } = confirmar
  const imprimir = useCallback(async (ruta: string) => {
    setErrorVer(null)
    setPidiendo(true)
    try {
      const r = await api<{ venta: Venta; config: ConfigFactura }>(ruta)
      limpiarError()
      setImprimiendo({ ruta, ...r })
    } catch (e) {
      setErrorVer(mensajeDe(e))
    } finally {
      setPidiendo(false)
    }
  }, [limpiarError])
  const alConfirmar = async () => {
    if (!imprimiendo) return false
    const r = await confirmar.ejecutar(imprimiendo.ruta)
    if (!r) return false
    setImprimiendo({ ruta: imprimiendo.ruta, ...r })
    setUltima(r.venta)
    return true
  }
  const vista = imprimiendo && (
    <ImprimirFactura venta={imprimiendo.venta} config={imprimiendo.config} alTerminar={() => setImprimiendo(null)}
      alConfirmar={alConfirmar} error={confirmar.error} enviando={confirmar.enviando} />
  )
  return { imprimir, vista, error: errorVer, enviando: pidiendo || confirmar.enviando, ultima }
}

// ---------- Asignación de talonarios y calibración (solo Dev calibra) ----------

const VENTA_PRUEBA: Venta = {
  id: 'prueba', numero: 0, cajaId: '', clienteNombre: 'Cliente de prueba S.A.', clienteRuc: '80000000-1', clienteDireccion: 'Ruta 1 km 300, Coronel Bogado',
  subtotal: 64_000, descuento: 4000, total: 60_000, medio: 'efectivo', pagos: [], recibido: null, vuelto: null, usuarioId: '', usuarioNombre: '', punto: '', puntoNombre: '', fecha: new Date().toISOString(),
  dia: new Date().toISOString().slice(0, 10), anulada: false, anuladaEn: null, motivoAnulacion: null, factura: null,
  items: [
    { productoId: 'a', codigo: 'CH01', nombre: 'Chipa tradicional', cantidad: 10, precioUnitario: 3000, subtotal: 30_000, iva: 10 },
    { productoId: 'b', codigo: 'CO02', nombre: 'Cocido con leche', cantidad: 2, precioUnitario: 5000, subtotal: 10_000, iva: 5 },
    { productoId: 'c', codigo: 'GA05', nombre: 'Gaseosa 500 ml', cantidad: 3, precioUnitario: 8000, subtotal: 24_000, iva: 10 },
  ],
}

type CampoNum = { [K in keyof ConfigFactura]: ConfigFactura[K] extends number ? K : never }[keyof ConfigFactura]
type CampoPos = { [K in keyof ConfigFactura]: ConfigFactura[K] extends PosicionFactura ? K : never }[keyof ConfigFactura]
type Columna = 'columnaCodigo' | 'columnaCantidad' | 'columnaDescripcion' | 'columnaPrecio' | 'columnaExentas' | 'columna5' | 'columna10'

/**
 * Lo que se puede mover al milímetro: todo junto, el duplicado, cada dato (x e y) y cada columna del detalle (solo x).
 * «Primer renglón» y «Valor parcial» solo se mueven hacia arriba o abajo (la x la dan las columnas).
 */
type Elemento = 'todo' | CampoPos | Columna
const ELEMENTOS: { id: Elemento; nombre: string; ejes: 'xy' | 'x' | 'y' }[] = [
  { id: 'todo', nombre: 'Todo junto', ejes: 'xy' },
  { id: 'duplicado', nombre: 'Duplicado (la copia de abajo, todo junto)', ejes: 'xy' },
  { id: 'fecha', nombre: 'Fecha de emisión', ejes: 'xy' },
  { id: 'contado', nombre: 'X de «Contado»', ejes: 'xy' },
  { id: 'cliente', nombre: 'Señor(es)', ejes: 'xy' },
  { id: 'ruc', nombre: 'C.I. o RUC', ejes: 'xy' },
  { id: 'direccion', nombre: 'Dirección', ejes: 'xy' },
  { id: 'detalle', nombre: 'Detalle: primer renglón', ejes: 'y' },
  { id: 'columnaCodigo', nombre: 'Columna COD (inicio)', ejes: 'x' },
  { id: 'columnaCantidad', nombre: 'Columna CANT. (borde derecho)', ejes: 'x' },
  { id: 'columnaDescripcion', nombre: 'Columna DESCRIPCIÓN (inicio)', ejes: 'x' },
  { id: 'columnaPrecio', nombre: 'Columna PRECIO UNITARIO (borde derecho)', ejes: 'x' },
  { id: 'columnaExentas', nombre: 'Columna EXENTAS (borde derecho)', ejes: 'x' },
  { id: 'columna5', nombre: 'Columna 5 % (borde derecho)', ejes: 'x' },
  { id: 'columna10', nombre: 'Columna 10 % (borde derecho)', ejes: 'x' },
  { id: 'subtotales', nombre: 'Valor parcial', ejes: 'y' },
  { id: 'total', nombre: 'Total a pagar (borde derecho)', ejes: 'xy' },
  { id: 'totalLetras', nombre: 'Total en letras', ejes: 'xy' },
  { id: 'iva5', nombre: 'Liquidación del IVA 5 %', ejes: 'xy' },
  { id: 'iva10', nombre: 'Liquidación del IVA 10 %', ejes: 'xy' },
  { id: 'totalIva', nombre: 'Total IVA', ejes: 'xy' },
]
const PASOS = [0.5, 1, 5]

const NUMEROS: [CampoNum, string][] = [
  ['tamanoLetra', 'Tamaño de letra (pt)'], ['altoRenglon', 'Alto de cada renglón (mm)'], ['maxRenglones', 'Renglones del detalle'],
]

const aNumero = (s: string) => Number(s.replace(',', '.'))
const redondo = (n: number) => Math.round(n * 10) / 10

export function ConfigurarFactura() {
  const esDev = useEsDev()
  return (
    <>
      <UsosTalonarios />
      {esDev && <CalibrarFactura />}
    </>
  )
}

function CalibrarFactura() {
  const [talonario, setTalonario] = useState<TalonarioId>('frente')
  const c = useConsulta<ConfigFactura>('/factura/config', { talonario })
  return (
    <>
      <h2>Talonario</h2>
      <div className="segmentado" role="tablist" aria-label="Talonario">
        {TALONARIOS.map((t) => (
          <button key={t} type="button" role="tab" aria-selected={t === talonario} className={t === talonario ? 'activo' : ''} onClick={() => setTalonario(t)}>
            {NOMBRE_TALONARIO[t]}
          </button>
        ))}
      </div>
      <ConDatos consulta={c}>{(config) => config.talonario === talonario ? <FormFactura key={talonario} inicial={config} /> : null}</ConDatos>
    </>
  )
}

/** Qué talonario usa la caja del frente, la del comedor, Chipitas y los demás envíos a sucursal. */
function UsosTalonarios() {
  const c = useConsulta<UsosFactura>('/factura/usos')
  const guardar = useAccion((u: UsosFactura) => put<UsosFactura>('/factura/usos', u), 'factura')
  return (
    <>
      <h2>Qué factura sale en cada lugar</h2>
      <ConDatos consulta={c}>
        {(usos) => (
          <div className="tarjeta filtros">
            {USOS_FACTURA.map((uso) => (
              <label key={uso} className="campo">
                <span>{NOMBRE_USO_FACTURA[uso]}</span>
                <select value={usos[uso]} disabled={guardar.enviando} onChange={(e) => void guardar.ejecutar({ ...usos, [uso]: e.target.value as TalonarioId })}>
                  {TALONARIOS.map((t) => <option key={t} value={t}>{NOMBRE_TALONARIO[t]}</option>)}
                </select>
              </label>
            ))}
          </div>
        )}
      </ConDatos>
      <Aviso>{guardar.error}</Aviso>
    </>
  )
}

/**
 * En la calibración: si esta computadora tiene un corrimiento rápido, se avisa, porque la hoja de prueba sale con él
 * sumado. Se puede volver a cero desde acá.
 */
function CorrimientoDeEstaComputadora() {
  const [c, setC] = useState(leerCorrimiento)
  if (!c.x && !c.y) return null
  return (
    <div className="tarjeta calibrar">
      <p className="suave">
        Esta computadora tiene un ajuste rápido de impresora: <strong>{describirCorrimiento(c)}</strong>. Se suma a todo lo de
        abajo, también a la hoja de prueba.
      </p>
      <button type="button" className="btn-secundario" onClick={() => setC(guardarCorrimiento({ x: 0, y: 0 }))}>Volver a cero</button>
    </div>
  )
}

function FormFactura({ inicial }: { inicial: ConfigFactura }) {
  const t = inicial.talonario
  const [d, setD] = useState(inicial)
  const [ok, setOk] = useState(false)
  const [prueba, setPrueba] = useState(false)
  const [fondo, setFondo] = useState(true)
  const [elegido, setElegido] = useState<Elemento>('todo')
  const [paso, setPaso] = useState(1)
  const guardar = useAccion(() => put<ConfigFactura>(`/factura/config?talonario=${t}`, d), 'factura')
  const cambiar = (x: Partial<ConfigFactura>) => { setOk(false); setD((antes) => ({ ...antes, ...x })) }
  const el = ELEMENTOS.find((x) => x.id === elegido)!

  /** Lo que vale ahora el elemento elegido: { x, y } (una columna solo tiene x). */
  const valor = (e: Elemento, dd = d): { x: number | null; y: number | null } => {
    if (e === 'todo') return { x: dd.margenIzquierdo, y: dd.margenSuperior }
    const v = dd[e]
    return typeof v === 'number' ? { x: v, y: null } : { x: el.ejes === 'y' ? null : v.x, y: v.y }
  }
  const poner = (e: Elemento, x: number | null, y: number | null) => {
    if (e === 'todo') return cambiar({ margenIzquierdo: x ?? d.margenIzquierdo, margenSuperior: y ?? d.margenSuperior })
    const v = d[e]
    if (typeof v === 'number') return cambiar({ [e]: x ?? v })
    cambiar({ [e]: { x: x ?? v.x, y: y ?? v.y } })
  }
  const mover = (dx: number, dy: number) => {
    const v = valor(elegido)
    poner(elegido, v.x === null ? null : redondo(v.x + dx * paso), v.y === null ? null : redondo(v.y + dy * paso))
  }
  const teclas = (e: KeyboardEvent<HTMLDivElement>) => {
    const d = ({ ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] } as Record<string, [number, number]>)[e.key]
    if (!d || (e.target as HTMLElement).tagName === 'INPUT' || (e.target as HTMLElement).tagName === 'SELECT') return
    e.preventDefault()
    if ((d[0] && el.ejes === 'y') || (d[1] && el.ejes === 'x')) return
    mover(d[0], d[1])
  }
  const v = valor(elegido)
  const num = (k: CampoNum, etiqueta: string) => (
    <label key={k} className="campo">
      <span>{etiqueta}</span>
      <input inputMode="decimal" value={String(d[k])} onChange={(e) => cambiar({ [k]: aNumero(e.target.value) || 0 })} />
    </label>
  )
  const eje = (cual: 'x' | 'y', etiqueta: string) => {
    const actual = v[cual]
    if (actual === null) return null
    return (
      <label className="campo">
        <span>{etiqueta}</span>
        <input inputMode="decimal" value={String(actual)}
          onChange={(e) => poner(elegido, cual === 'x' ? aNumero(e.target.value) || 0 : null, cual === 'y' ? aNumero(e.target.value) || 0 : null)} />
      </label>
    )
  }
  return (
    <>
      <p className="suave">
        La factura <strong>{NOMBRE_TALONARIO[t]}</strong> sale sobre su hoja preimpresa: oficio 216 × 330 mm partida a la mitad,
        original arriba y duplicado abajo. Se imprimen solo la fecha, el cliente, el detalle y los importes. Para ajustar,
        imprimí una hoja de prueba en una hoja oficio común, ponela encima de una factura en blanco y miralas a contraluz.
        Después elegí el dato que cae mal (o tocalo en la vista previa) y movelo con las flechas. Guardá y probá de nuevo.
      </p>

      <CorrimientoDeEstaComputadora />

      <h2>Ajustar al milímetro</h2>
      <div className="tarjeta calibrar" onKeyDown={teclas}>
        <label className="campo">
          <span>Qué mover</span>
          <select value={elegido} onChange={(e) => setElegido(e.target.value as Elemento)}>
            {ELEMENTOS.map((x) => <option key={x.id} value={x.id}>{x.nombre}</option>)}
          </select>
        </label>
        <div className="segmentado chico" role="group" aria-label="De a cuántos milímetros">
          {PASOS.map((p) => (
            <button key={p} type="button" className={p === paso ? 'activo' : ''} aria-pressed={p === paso} onClick={() => setPaso(p)}>
              De a {String(p).replace('.', ',')} mm
            </button>
          ))}
        </div>
        <div className="flechas-mm" role="group" aria-label={`Mover ${el.nombre.toLowerCase()}`}>
          <button type="button" className="btn-secundario arriba" disabled={el.ejes === 'x'} onClick={() => mover(0, -1)}>▲ Subir</button>
          <button type="button" className="btn-secundario izquierda" disabled={el.ejes === 'y'} onClick={() => mover(-1, 0)}>◀ Izquierda</button>
          <span className="centro chico">{String(paso).replace('.', ',')} mm</span>
          <button type="button" className="btn-secundario derecha" disabled={el.ejes === 'y'} onClick={() => mover(1, 0)}>Derecha ▶</button>
          <button type="button" className="btn-secundario abajo" disabled={el.ejes === 'x'} onClick={() => mover(0, 1)}>▼ Bajar</button>
        </div>
        <div className="filtros">
          {eje('x', elegido === 'todo' ? 'Corrido a la derecha (mm)' : 'Desde el borde izquierdo (mm)')}
          {eje('y', elegido === 'todo' ? 'Corrido hacia abajo (mm)' : elegido === 'duplicado' ? 'Desde el original (mm)' : 'Desde el borde de arriba (mm)')}
        </div>
        <p className="suave chico">También se mueve con las flechas del teclado. El dato elegido se ve resaltado en naranja en la vista previa.</p>
      </div>

      <details className="tarjeta">
        <summary>Letra y renglones del detalle</summary>
        <div className="filtros">{NUMEROS.map(([k, x]) => num(k, x))}</div>
      </details>

      <Aviso>{guardar.error}</Aviso>
      {ok && <Aviso tipo="ok">Formato de {NOMBRE_TALONARIO[t]} guardado.</Aviso>}
      <div className="botones-par">
        <button type="button" className="btn-primario" disabled={guardar.enviando} onClick={() => void guardar.ejecutar().then((r) => { if (r) setOk(true) })}>Guardar formato</button>
        <button type="button" className="btn-secundario" onClick={() => setPrueba(true)}>Imprimir hoja de prueba</button>
      </div>
      <ConsejoImpresora />
      <h2>Vista previa</h2>
      <label className="check">
        <input type="checkbox" checked={fondo} onChange={(e) => setFondo(e.target.checked)} />
        <span>Verla sobre el dibujo de la hoja {NOMBRE_TALONARIO[t]}</span>
      </label>
      <div className="vista-factura">
        <HojaFactura venta={VENTA_PRUEBA} config={d} fondo={fondo} resaltar={elegido === 'todo' ? undefined : elegido}
          alElegir={(c) => { if (ELEMENTOS.some((x) => x.id === c)) setElegido(c as Elemento) }} />
      </div>
      {prueba && <ImprimirFactura venta={VENTA_PRUEBA} config={d} prueba alTerminar={() => setPrueba(false)} />}
    </>
  )
}
