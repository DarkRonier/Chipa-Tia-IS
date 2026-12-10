// «Stock de mi caja» (Mati, 10/12): el cajero ve lo que hay en Venta frente y la caja del comedor, en Venta comedor.
// Solo lectura: una tabla de productos y cantidades, sin transferir, ajustar ni registrar mermas, y sin otros depósitos,
// lotes ni movimientos. Sale de GET /stock/caja (permiso `stock.ver_caja`). Lo demás de Depósitos es del administrador.
import { useMemo, useState } from 'react'
import { useConsulta } from '../../cliente/consultas'
import { normalizar } from '../../components/Buscador'
import { ConDatos } from '../../components/Estado'
import { Icono } from '../../components/Iconos'
import type { StockCaja as TipoStockCaja } from '../../shared/tipos'
import { conUnidad } from '../Depositos'
import '../../styles/stock.css'

export default function StockCaja() {
  const stock = useConsulta<TipoStockCaja>('/stock/caja')
  const [buscar, setBuscar] = useState('')
  const filas = useMemo(() => {
    const b = normalizar(buscar.trim())
    return (stock.datos?.filas ?? []).filter((f) => !b || normalizar(f.productoNombre).includes(b))
  }, [stock.datos, buscar])
  return (
    <>
      <div className="titulo">
        <span className="icono-titulo"><Icono nombre="stock" /></span>
        <h1>Stock de mi caja</h1>
      </div>
      <ConDatos consulta={stock}>
        {(s) => (
          <>
            <p className="suave">
              Lo que hay en <strong>{s.deposito.nombre}</strong>, el depósito del que sale lo que vendés. Cada venta lo descuenta y cada
              anulación lo devuelve.
            </p>
            {s.filas.length > 8 && (
              <input className="buscar" type="search" placeholder="Buscar producto por nombre…" value={buscar} onChange={(e) => setBuscar(e.target.value)} />
            )}
            {filas.length ? (
              <table className="tabla tabla-tarjetas">
                <thead><tr><th>Producto</th><th>Categoría</th><th className="num">Hay</th></tr></thead>
                <tbody>
                  {filas.map((f) => (
                    <tr key={f.productoId}>
                      <td data-etiqueta="Producto"><strong>{f.productoNombre}</strong></td>
                      <td data-etiqueta="Categoría">{f.categoria ?? 'Otros'}</td>
                      <td data-etiqueta="Hay" className={`num${f.cantidad < 0 ? ' stk-negativo' : ''}`}>
                        <strong>{conUnidad(f.cantidad, f.unidad)}</strong>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="suave">{s.filas.length ? 'Ningún producto coincide con la búsqueda.' : `Todavía no hay productos en ${s.deposito.nombre}.`}</p>
            )}
            {s.filas.some((f) => f.cantidad < 0) && (
              <p className="suave chico">Un número en rojo es lo que se vendió sin que estuviera cargado: avisale al administrador.</p>
            )}
          </>
        )}
      </ConDatos>
    </>
  )
}
