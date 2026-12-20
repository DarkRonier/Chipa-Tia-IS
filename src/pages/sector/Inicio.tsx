// Inicio del sector: botones grandes a cada tarea, con lo cargado hoy. Arriba, los avisos de ESE sector solamente
// (también cuando lo mira el administrador: sin gastos fijos ni caja; revisión 2026-11-30, M3).
import { Link } from 'react-router-dom'
import { useConsulta } from '../../cliente/consultas'
import { usePuede } from '../../cliente/sesion'
import Avisos from '../../components/Avisos'
import { Icono, type NombreIcono } from '../../components/Iconos'
import { useSectorActivo } from '../../components/Layout'
import { diaPY } from '../../shared/hora'
import type { Lectura, Limpieza, Produccion } from '../../shared/tipos'
import '../../styles/iconos.css'

/** "1 carga hoy", "3 cargas hoy"; mientras carga o si la consulta falla, nada. */
function cuenta(datos: unknown[] | undefined, singular: string, plural: string) {
  if (!datos) return undefined
  return `${datos.length} ${datos.length === 1 ? singular : plural} hoy`
}

type Boton = { a: string; i: NombreIcono; t: string; d?: string }

export default function Inicio() {
  const sector = useSectorActivo()
  // El administrador entra a cualquier sector, pero la producción la registra solo cada sector (Mati, 2026-11-30).
  const puede = usePuede()
  const cargaProduccion = puede('produccion.cargar')
  const hoy = diaPY()
  const filtro = { sector: sector.id, desde: hoy, hasta: hoy }
  const cargas = useConsulta<Produccion[]>('/producciones', filtro)
  const lecturas = useConsulta<Lectura[]>('/lecturas', filtro)
  const limpiezas = useConsulta<Limpieza[]>('/limpiezas', filtro)

  const botones: Boton[] = [
    ...(cargaProduccion
      ? ([{ a: '/sector/produccion', i: 'produccion', t: 'Registrar producción', d: cuenta(cargas.datos, 'carga', 'cargas') }] as Boton[])
      : []),
    ...(puede('produccion.corregir_propia') ? ([{ a: '/sector/registros', i: 'registros', t: 'Mis cargas de producción' }] as Boton[]) : []),
    { a: '/depositos', i: 'stock', t: 'Depósitos' },
    { a: '/sector/salida', i: 'venta', t: 'Sacar para la venta' },
    { a: '/sector/envio', i: 'envio', t: 'Envío a sucursal' },
    { a: '/sector/maquinas', i: 'maquinas', t: 'Máquinas y temperatura', d: cuenta(lecturas.datos, 'lectura', 'lecturas') },
    { a: '/sector/limpieza', i: 'limpieza', t: 'Limpieza', d: cuenta(limpiezas.datos, 'reporte', 'reportes') },
    ...(sector.conLotes ? ([{ a: '/sector/lotes', i: 'lotes', t: 'Materia prima y lotes' }] as Boton[]) : []),
    ...(puede('trazabilidad.ver') ? ([{ a: '/trazabilidad', i: 'trazabilidad', t: 'Trazabilidad' }] as Boton[]) : []),
    { a: '/sector/historial', i: 'historial', t: 'Historial de salidas' },
    { a: '/compras', i: 'compras', t: 'Compras' },
  ]

  return (
    <>
      <h1>{sector.nombre || ' '}</h1>
      <Avisos sector={sector.id} />
      <div className="grilla-botones con-iconos">
        {botones.map((b) => (
          <Link key={b.a} to={b.a} className="boton-grande con-icono">
            <div className="icono-caja"><Icono nombre={b.i} /></div>
            <strong>{b.t}</strong>
            {b.d && <span>{b.d}</span>}
          </Link>
        ))}
      </div>
    </>
  )
}
