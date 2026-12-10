// D05, D06: historial de movimientos del stock (salidas a venta, envíos, mermas, vencimientos, ajustes, transferencias,
// compras y ventas), filtrable por fecha, depósito, sucursal, producto y tipo. Cada fila dice quién, cuándo, en qué
// depósito y por qué. En un sector: lo que elabora el sector y, de lo comprado, solo lo que movió el mismo sector
// (revisión 2026-11-30, M9; la regla está en src/server/productosDelSector.ts).
import { useState } from 'react'
import { useDepositos } from '../../cliente/catalogo'
import { useConsulta } from '../../cliente/consultas'
import { ConDatos } from '../../components/Estado'
import { SelectorSector, useSectorActivo } from '../../components/Layout'
import { IconoHistorial } from '../../components/Iconos'
import Volver from '../../components/Volver'
import { useUsuario } from '../../cliente/sesion'
import { inicioDe } from '../../shared/permisos'
import { cifra } from '../../shared/dinero'
import { fechaHoraPY } from '../../shared/hora'
import { NOMBRE_TIPO_MOVIMIENTO, type Movimiento, type Producto, type Sucursal, type TipoMovimiento } from '../../shared/tipos'
import { useStock } from './Stock'
import '../../styles/stock.css'
import BotonIcono from '../../components/BotonIcono'

/** "+8" o "−3" (con signo menos tipográfico). */
export const conSigno = (n: number) => (n > 0 ? `+${cifra(n)}` : n < 0 ? `−${cifra(-n)}` : '0')

const SALIDAS: TipoMovimiento[] = ['salida_venta', 'envio', 'merma', 'vencimiento', 'ajuste']

/** Opciones del filtro de tipo: el valor es la lista que entiende `GET /movimientos?tipo=`. */
const OPCIONES_TIPO: { valor: string; texto: string }[] = [
  { valor: SALIDAS.join(','), texto: 'Todas las salidas' },
  { valor: 'salida_venta', texto: NOMBRE_TIPO_MOVIMIENTO.salida_venta },
  { valor: 'envio', texto: 'Envíos a sucursal' },
  { valor: 'merma', texto: NOMBRE_TIPO_MOVIMIENTO.merma },
  { valor: 'vencimiento', texto: NOMBRE_TIPO_MOVIMIENTO.vencimiento },
  { valor: 'ajuste', texto: 'Ajustes' },
  { valor: 'transferencia', texto: 'Transferencias entre depósitos' },
  { valor: 'stock_inicial', texto: NOMBRE_TIPO_MOVIMIENTO.stock_inicial },
  { valor: 'compra', texto: 'Compras a proveedores' },
  { valor: 'venta', texto: 'Ventas en caja' },
  { valor: 'produccion', texto: 'Producción (lo guardado)' },
  { valor: '', texto: 'Todos los movimientos' },
]

/** Lista de movimientos: tabla en la computadora, tarjetas en el celular. */
export function TablaMovimientos({ movimientos }: { movimientos: Movimiento[] }) {
  return (
    <table className="tabla stk-movs">
      <thead>
        <tr><th>Fecha</th><th>Producto</th><th>Tipo</th><th className="num">Cant.</th></tr>
      </thead>
      <tbody>
        {movimientos.map((m) => (
          <tr key={m.id}>
            <td className="stk-cuando">
              {fechaHoraPY(m.fecha)}
              <div className="suave chico">{m.usuarioNombre}</div>
            </td>
            <td className="stk-que">
              {m.productoNombre}
              {m.lote && <div className="suave chico">Lote {m.lote}</div>}
            </td>
            <td className="stk-tipo">
              <span className={`stk-etiqueta stk-${m.tipo}`}>{NOMBRE_TIPO_MOVIMIENTO[m.tipo]}</span>
              {m.sucursalNombre && <div className="chico">{m.sucursalNombre}</div>}
              {m.tipo === 'salida_venta' || m.tipo === 'transferencia' ? (
                // Sale de un depósito y entra en otro: el motivo dice «De «Frío» a «Venta frente»».
                m.motivo && <div className="suave chico">{m.motivo}</div>
              ) : (
                <>
                  <div className="suave chico">{m.depositoNombre}</div>
                  {m.motivo && <div className="suave chico">Motivo: {m.motivo}</div>}
                </>
              )}
            </td>
            <td className={`num stk-cant ${m.cantidad < 0 ? 'stk-resta' : 'stk-suma'}`}>{conSigno(m.cantidad)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default function Historial() {
  const { id: sector } = useSectorActivo()
  // Al cambiar de sector (administrador) los filtros de producto vuelven a cero.
  return <Pantalla key={sector} />
}

function Pantalla() {
  const usuario = useUsuario()
  // Administrador y supervisor (sin sector propio) ven todos los sectores, también lo desactivado.
  const esAdmin = usuario.rol === 'admin' || usuario.rol === 'supervisor'
  const { id: sector, nombre: nombreSector } = useSectorActivo()
  const [desde, setDesde] = useState('')
  const [hasta, setHasta] = useState('')
  const [sucursal, setSucursal] = useState('')
  const [deposito, setDeposito] = useState('')
  const depositos = useDepositos()
  const [producto, setProducto] = useState('')
  const [tipo, setTipo] = useState(OPCIONES_TIPO[0].valor)
  // Administrador y supervisor: también «Todos los sectores» (ahí están las ventas en caja y las mermas de lo comprado,
  // que no son de ningún sector).
  const [todosSectores, setTodosSectores] = useState(false)

  const sucursales = useConsulta<Sucursal[]>('/sucursales', { todos: esAdmin })
  const productos = useConsulta<Producto[]>('/productos', { sector, todos: esAdmin })
  const stock = useStock(sector)
  const fechasAlReves = !!desde && !!hasta && desde > hasta
  const movimientos = useConsulta<Movimiento[]>(fechasAlReves ? null : '/movimientos', {
    ...(esAdmin && todosSectores ? { todos: 1 } : { sector }), desde, hasta, sucursal, producto, tipo, deposito,
  })

  // Productos para filtrar: lo que elabora el sector (también lo desactivado que todavía tiene stock) y lo comprado que
  // aparece en su historial. Así Chipería no ve en la lista las bebidas o la materia prima que nunca movió (M9).
  const opcionesProducto = (productos.datos ?? []).filter((p) => p.tipo === 'elaborado').map((p) => ({ id: p.id, nombre: p.nombre }))
  const sumar = (id: string, nombre: string) => {
    if (!opcionesProducto.some((p) => p.id === id)) opcionesProducto.push({ id, nombre })
  }
  for (const f of stock.datos ?? []) if (f.sector === sector) sumar(f.productoId, f.productoNombre)
  for (const m of movimientos.datos ?? []) sumar(m.productoId, m.productoNombre)
  const elegido = (productos.datos ?? []).find((p) => p.id === producto)
  if (elegido) sumar(elegido.id, elegido.nombre)
  const hayFiltros = !!(desde || hasta || sucursal || deposito || producto || tipo !== OPCIONES_TIPO[0].valor)
  const limpiar = () => {
    setDesde('')
    setHasta('')
    setSucursal('')
    setDeposito('')
    setProducto('')
    setTipo(OPCIONES_TIPO[0].valor)
  }

  return (
    <>
      <Volver titulo={esAdmin ? `Historial de salidas · ${todosSectores ? 'todos los sectores' : nombreSector}` : 'Historial de salidas'} a={inicioDe(usuario.rol)} icono={<IconoHistorial />} />
      <SelectorSector todos={{ activo: todosSectores, cambiar: setTodosSectores }} />
      <div className="tarjeta filtros stk-filtros">
        <label className="campo"><span>Desde</span><input type="date" value={desde} max={hasta || undefined} onChange={(e) => setDesde(e.target.value)} /></label>
        <label className="campo"><span>Hasta</span><input type="date" value={hasta} min={desde || undefined} onChange={(e) => setHasta(e.target.value)} /></label>
        <label className="campo">
          <span>Depósito</span>
          <select value={deposito} onChange={(e) => setDeposito(e.target.value)}>
            <option value="">Todos</option>
            {depositos.lista.map((d) => <option key={d.id} value={d.id}>{d.nombre}{d.activo ? '' : ' (desactivado)'}</option>)}
          </select>
        </label>
        <label className="campo">
          <span>Sucursal</span>
          <select value={sucursal} onChange={(e) => setSucursal(e.target.value)}>
            <option value="">Todas</option>
            {(sucursales.datos ?? []).map((s) => <option key={s.id} value={s.id}>{s.nombre}{s.activo ? '' : ' (desactivada)'}</option>)}
          </select>
        </label>
        <label className="campo">
          <span>Producto</span>
          <select value={producto} onChange={(e) => setProducto(e.target.value)}>
            <option value="">Todos</option>
            {opcionesProducto.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
          </select>
        </label>
        <label className="campo">
          <span>Tipo</span>
          <select value={tipo} onChange={(e) => setTipo(e.target.value)}>
            {OPCIONES_TIPO.map((o) => <option key={o.texto} value={o.valor}>{o.texto}</option>)}
          </select>
        </label>
        {hayFiltros && <BotonIcono icono="quitarFiltros" texto="Quitar filtros" palabra="Quitar filtros" className="stk-limpiar" onClick={limpiar} />}
      </div>
      {fechasAlReves ? (
        <p className="error" role="alert">La fecha desde no puede ser posterior a la fecha hasta.</p>
      ) : (
        <ConDatos consulta={movimientos}>
          {(lista) => {
            if (lista.length === 0) return <p className="suave">{hayFiltros ? 'No hay movimientos con esos filtros.' : 'Todavía no hay salidas registradas.'}</p>
            const reales = lista.filter((m) => m.tipo !== 'transferencia') // pasar de un depósito a otro no es entrar ni salir
            const salieron = reales.filter((m) => m.cantidad < 0).reduce((s, m) => s - m.cantidad, 0)
            const entraron = reales.filter((m) => m.cantidad > 0).reduce((s, m) => s + m.cantidad, 0)
            return (
              <>
                <p className="suave stk-resumen" role="status">
                  {lista.length === 1 ? '1 movimiento' : `${cifra(lista.length)} movimientos`}
                  {salieron > 0 && <> · salieron <strong>{cifra(salieron)}</strong></>}
                  {entraron > 0 && <> · entraron <strong>{cifra(entraron)}</strong></>}
                </p>
                <TablaMovimientos movimientos={lista} />
              </>
            )
          }}
        </ConDatos>
      )}
    </>
  )
}
