// Los envíos comparten el tablero de venta, pero se confirman y facturan por sucursal.
import { useState } from 'react'
import { Aviso } from '../../components/Estado'
import { useSector } from '../../components/Layout'
import { cifra } from '../../shared/dinero'
import { fechaHoraPY } from '../../shared/hora'
import type { RespuestaEnvio } from '../../shared/tipos'
import { useFactura } from '../caja/Factura'
import { TableroSalida } from './Salida'

export default function Envio() {
  const sector = useSector()
  return <Formulario key={sector} />
}

function Formulario() {
  const [listo, setListo] = useState<RespuestaEnvio | null>(null)
  const factura = useFactura()
  const comprobante = listo && (
    <div className="ok stk-listo" role="status">
      <strong>Envío a {listo.movimientos[0]?.sucursalNombre} registrado.</strong>
      <span>{fechaHoraPY(listo.movimientos[0]?.fecha ?? new Date().toISOString())} · {listo.movimientos[0]?.usuarioNombre}</span>
      <ul>
        {listo.movimientos.map((m) => (
          <li key={m.id}>{cifra(-m.cantidad)} × {m.productoNombre}{m.lote ? ` · lote ${m.lote}` : ''}</li>
        ))}
      </ul>
      <div className="fila-acciones">
        <button type="button" className="btn-primario" disabled={factura.enviando} onClick={() => void factura.imprimir(`/envios/${listo.envioId}/factura`)}>
          {factura.ultima?.id === listo.envioId ? 'Imprimir la factura de nuevo' : 'Imprimir factura del envío'}
        </button>
      </div>
      <Aviso>{factura.error}</Aviso>
    </div>
  )
  return (
    <>
      <TableroSalida envio={{ alRegistrar: setListo, limpiar: () => setListo(null), comprobante }} />
      {factura.vista}
    </>
  )
}
