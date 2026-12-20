// Los envíos comparten el tablero de venta, pero se confirman y facturan por sucursal.
import { useState } from 'react'
import { useConsulta, useRefresco } from '../../cliente/consultas'
import { useUsuario } from '../../cliente/sesion'
import { Aviso, ConDatos } from '../../components/Estado'
import { useSector } from '../../components/Layout'
import { cifra } from '../../shared/dinero'
import { fechaHoraPY } from '../../shared/hora'
import type { EnvioHoy, RespuestaEnvio } from '../../shared/tipos'
import { useFactura } from '../caja/Factura'
import { TableroSalida } from './Salida'

export default function Envio() {
  const sector = useSector()
  return <Formulario key={`${useUsuario().id}:${sector}`} />
}

function Formulario() {
  const [listo, setListo] = useState<RespuestaEnvio | null>(null)
  const factura = useFactura()
  const sector = useSector()
  const hoy = useConsulta<EnvioHoy[]>('/envios/hoy', { sector })
  useRefresco(hoy.recargar, 30000)
  const imprimir = (id: string) => void factura.imprimir(`/envios/${encodeURIComponent(id)}/factura`)
  const resumen = (
    <>
      <Aviso>{factura.error}</Aviso>
      <ConDatos consulta={hoy}>{(envios) => envios.length ? (
        <ul className="prod-filas">
          {envios.map((e) => (
            <li key={e.envioId} className="envio-resumen">
              <strong>{e.sucursal}</strong>
              <time className="suave chico" dateTime={e.fecha}>{fechaHoraPY(e.fecha).split(' ')[1]}</time>
              <span className="chico">Desde {e.deposito} · {e.productos === 1 ? '1 producto' : `${cifra(e.productos)} productos`}
                {' · '}{e.unidades === 1 ? '1 unidad' : `${cifra(e.unidades)} unidades`}</span>
              {e.factura && <span className="suave chico">Factura {e.factura}</span>}
              <button type="button" className="btn-secundario chico" disabled={factura.enviando} onClick={() => imprimir(e.envioId)}>
                {e.factura ? 'Reimprimir factura' : 'Imprimir factura del envío'}
              </button>
            </li>
          ))}
        </ul>
      ) : <p className="suave">Todavía no hay envíos hoy.</p>}</ConDatos>
    </>
  )
  const comprobante = listo && (
    <div className="ok stk-listo" role="status">
      <strong>Envío a {listo.movimientos[0]?.sucursalNombre} registrado.</strong>
      <span>{fechaHoraPY(listo.movimientos[0].fecha)} · {listo.movimientos[0].usuarioNombre}</span>
      <span>Podés imprimir la factura desde «Envíos de hoy».</span>
    </div>
  )
  return (
    <>
      <TableroSalida envio={{ alRegistrar: setListo, limpiar: () => setListo(null), comprobante, resumen }} />
      {factura.vista}
    </>
  )
}
