// Pantalla de inicio del administrador: lo de hoy en todos los sectores (producción, envíos, temperaturas
// fuera de rango, máquinas con fallas y limpiezas por controlar) y accesos rápidos.
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useSectores } from '../../cliente/catalogo'
import Avisos from '../../components/Avisos'
import { maquinasConAvisoDeTemperatura, type Alerta } from '../../shared/alertas'
import { invalidar, useConsulta, useRefresco } from '../../cliente/consultas'
import { useDiaPY } from '../../cliente/useDiaPY'
import { usePuede } from '../../cliente/sesion'
import type { Permiso } from '../../shared/permisos'
import { Aviso, Cargando, ConDatos } from '../../components/Estado'
import GraficosResumen from '../../components/graficos/GraficosResumen'
import { Icono, type NombreIcono } from '../../components/Iconos'
import { diaDeSemana, diaLegible, diaPY, fechaHoraPY } from '../../shared/hora'
import { NOMBRE_ESTADO, type Limpieza, type Reporte, type SectorId } from '../../shared/tipos'
import { IrAlEnlacePendiente } from '../../components/Layout'
import '../../styles/reportes.css'
import '../../styles/iconos.css'

const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']
const num = (n: number) => n.toLocaleString('es-PY')
const grados = (t: number | null) => (t === null ? '—' : `${String(t).replace('.', ',').replace('-', '−')} °C`)
const hora = (iso: string) => fechaHoraPY(iso).slice(11)

const ATAJOS: [string, NombreIcono, string, Permiso][] = [
  ['/admin/reportes', 'reportes', 'Reportes', 'reportes.ver'],
  ['/compras', 'compras', 'Compras', 'compras.registrar'],
  ['/proveedores', 'compras', 'Proveedores', 'proveedores.gestionar'],
  ['/admin/registros', 'registros', 'Producción', 'produccion.ver'],
  ['/depositos', 'ajustes', 'Depósitos', 'stock.ver'],
  ['/sector/maquinas', 'maquinas', 'Máquinas', 'maquinas.ver'],
  ['/admin/controles', 'controles', 'Limpieza y temperatura', 'limpieza.ver'],
  ['/sector/lotes', 'lotes', 'Lotes', 'lotes.ver'],
  ['/admin/datos', 'datos', 'Datos', 'datos.gestionar'],
]

export default function Resumen() {
  const hoy = useDiaPY()
  const reporte = useConsulta<Reporte>('/reportes', { desde: hoy, hasta: hoy })
  const pendientes = useConsulta<Limpieza[]>('/limpiezas', { sinControlar: true })
  // Los mismos avisos que muestra <Avisos> (misma consulta): para no repetir abajo una temperatura que ya está arriba.
  const avisos = useConsulta<Alerta[]>('/alertas', {})
  const actualizar = () => invalidar('resumen')
  useRefresco(actualizar, 60_000)
  const sectores = useSectores()
  const puede = usePuede()

  return (
    <div className="rep-pagina">
      <IrAlEnlacePendiente />
      <div className="titulo no-imprimir">
        <h1>Resumen</h1>
        {puede('clientes.gestionar') && <Link className="btn-discreto acceso-clientes" to="/admin/clientes"><Icono nombre="usuarios" /> Clientes</Link>}
      </div>
      <div className="fila-acciones">
        <p className="suave rep-rango">
          Hoy, {DIAS[diaDeSemana(hoy)].toLowerCase()} {diaLegible(hoy)} · todos los sectores
          {reporte.actualizadoEn && !reporte.error && ` · Actualizado a las ${hora(reporte.actualizadoEn)}`}
        </p>
        <button type="button" className="btn-secundario btn-accion no-imprimir" onClick={actualizar}>Actualizar</button>
      </div>
      <ConDatos consulta={reporte}>
        {(r) => (
          <>
            <div className="cifras">
              <Cifra n={r.totales.cargasProduccion} texto="cargas de producción" />
              <Cifra n={r.totales.unidadesCocinadas} texto="unidades cocinadas" />
              <Cifra n={r.totales.unidadesGuardadas} texto="unidades guardadas en frío" />
              <Cifra n={r.totales.unidadesEnviadas} texto="unidades enviadas" />
              <Cifra n={r.totales.temperaturasFueraDeRango} texto="temperaturas fuera de rango" alerta={r.totales.temperaturasFueraDeRango > 0} />
              <Cifra n={r.totales.limpiezas} texto={`limpiezas hoy (${num(r.totales.limpiezasSinControlar)} sin controlar)`} />
            </div>

            <h2>Para revisar</h2>
            <Aviso>{avisos.error}</Aviso>
            <Avisos nombreSector={sectores.nombre} />
            <Alertas r={r} pendientes={pendientes} nombre={sectores.nombre} conAviso={maquinasConAvisoDeTemperatura(avisos.datos)} hayAvisos={!!avisos.error || avisos.datos?.length !== 0} />

            <h2>Producción de hoy por sector</h2>
            <table className="tabla rep-tabla" aria-label="Producción de hoy por sector">
              <thead><tr><th>Sector</th><th className="num">Cocinado</th><th className="num">Guardado</th></tr></thead>
              <tbody>
                {(sectores.lista.length ? sectores.lista.map((s) => s.id) : ([...new Set(r.produccion.map((p) => p.sector))] as SectorId[])).map((s) => {
                  const filas = r.produccion.filter((p) => p.sector === s)
                  return (
                    <tr key={s}>
                      <td>{sectores.nombre(s)}{filas.length === 0 && <div className="rep-muted">Sin carga todavía</div>}</td>
                      <td className="num">{num(filas.reduce((a, f) => a + f.cocinado, 0))}</td>
                      <td className="num">{num(filas.reduce((a, f) => a + f.guardado, 0))}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            <p className="chico"><Link className="btn-discreto" to={`/admin/reportes?desde=${hoy}&hasta=${hoy}`}>Ver el reporte completo de hoy</Link></p>
          </>
        )}
      </ConDatos>

      <GraficosResumen />

      <h2>Accesos rápidos</h2>
      <div className="grilla-botones con-iconos">
        {ATAJOS.filter(([, , , p]) => puede(p)).map(([a, i, t]) => (
          <Link key={a} to={a} className="boton-grande con-icono">
            <div className="icono-caja"><Icono nombre={i} /></div><strong>{t}</strong>
          </Link>
        ))}
      </div>
    </div>
  )
}

function Cifra({ n, texto, alerta = false }: { n: number; texto: string; alerta?: boolean }) {
  return <div className={alerta ? 'cifra alerta' : 'cifra'}><strong>{num(n)}</strong><span>{texto}</span></div>
}

function Alertas({ r, pendientes, nombre, conAviso, hayAvisos }: {
  r: Reporte
  pendientes: { datos: Limpieza[] | undefined; error: string | null }
  nombre: (s: SectorId) => string
  /** Máquinas cuya temperatura ya figura en los avisos de arriba; null mientras se buscan. */
  conAviso: Set<string> | null
  /** Si arriba hay algún aviso: entonces no se dice «Todo en orden». */
  hayAvisos: boolean
}) {
  const items: ReactNode[] = []
  // Cada temperatura fuera de rango una sola vez: si la máquina ya tiene el aviso de arriba, acá no se repite.
  for (const l of conAviso ? r.temperaturasFueraDeRango.filter((x) => !conAviso.has(x.maquinaId)) : []) {
    items.push(
      <Link key={l.id} to="/admin/controles?ver=temperaturas" className="item alerta">
        <strong>{grados(l.temperatura)} en N° {l.maquinaNumero} · {l.maquinaNombre}</strong>
        <span className="chico">{nombre(l.sector)} · {hora(l.fecha)} · {l.usuarioNombre}{l.observacion ? ` · ${l.observacion}` : ''}</span>
      </Link>,
    )
  }
  for (const l of r.maquinasConFallas) {
    items.push(
      <Link key={l.id} to="/admin/controles?ver=temperaturas" className="item alerta">
        <strong>{NOMBRE_ESTADO[l.estado]}: N° {l.maquinaNumero} · {l.maquinaNombre}</strong>
        <span className="chico">{nombre(l.sector)} · {hora(l.fecha)}{l.observacion ? ` · ${l.observacion}` : ''}</span>
      </Link>,
    )
  }
  const sinHacer = r.limpiezas.reduce((a, l) => a + l.tareasNoHechas, 0)
  if (sinHacer > 0) {
    items.push(
      <Link key="sin-hacer" to="/admin/controles" className="item">
        <strong>{sinHacer === 1 ? '1 tarea de limpieza no se hizo hoy' : `${num(sinHacer)} tareas de limpieza no se hicieron hoy`}</strong>
        <span className="chico">{r.limpiezas.filter((l) => l.tareasNoHechas > 0).map((l) => `${l.areaNombre} (${nombre(l.sector)})`).join(' · ')}</span>
      </Link>,
    )
  }
  const lista = pendientes.datos
  if (lista && lista.length > 0) {
    const masVieja = lista.reduce((a, l) => (l.dia < a ? l.dia : a), lista[0].dia)
    items.push(
      <Link key="pendientes" to={`/admin/controles?desde=${masVieja}`} className="item">
        <strong>{lista.length === 1 ? '1 limpieza espera el visto bueno' : `${num(lista.length)} limpiezas esperan el visto bueno`}</strong>
        <span className="chico">{masVieja < diaPY() ? `La más vieja es del ${diaLegible(masVieja)}.` : 'Todas de hoy.'}</span>
      </Link>,
    )
  }
  return (
    <div className="rep-alertas">
      {items}
      {pendientes.error && <Aviso>{pendientes.error}</Aviso>}
      {!pendientes.error && lista === undefined && <Cargando texto="Buscando limpiezas sin controlar…" />}
      {!pendientes.error && items.length === 0 && lista !== undefined && !hayAvisos && (
        <p className="ok" role="status">Todo en orden: sin temperaturas fuera de rango, máquinas con fallas ni limpiezas por controlar.</p>
      )}
    </div>
  )
}
