// I01–I05: descargar todos los datos en Excel, configurar los correos de resumen, copias de seguridad
// y registro de cambios del administrador (auditoría).
import { useEffect, useState, type FormEvent } from 'react'
import { get, patch, post } from '../../cliente/api'
import { mensajeDe, useAccion, useConsulta } from '../../cliente/consultas'
import { celdaDeValor, descargarExcel, descargarTexto, negrita, type Hoja } from '../../cliente/excel'
import { RangoFechas } from '../../components/Fecha'
import { Aviso, ConDatos } from '../../components/Estado'
import Paginacion from '../../components/Paginacion'
import { diaPY, fechaHoraPY, sumarDias } from '../../shared/hora'
import type { PaginaAuditoria, Configuracion, Copia, Exportacion } from '../../shared/tipos'
import '../../styles/reportes.css'
import BotonIcono from '../../components/BotonIcono'
import { useSectores } from '../../cliente/catalogo'
import { describirCambio } from '../../cliente/registroCambios'

export default function Datos() {
  return (
    <div className="rep-pagina">
      <h1>Datos</h1>
      <Exportar />
      <ConfiguracionCorreos />
      <Copias />
      <RegistroDeCambios />
      <section className="rep-seccion">
        <h2>Recuperación de datos</h2>
        <div className="tarjeta">
          <p>Descargá la copia JSON anterior al problema y pasásela a soporte técnico. Para recuperarla, soporte importa las tablas en una base de prueba, verifica los registros y saldos, y recién después planifica el cambio de base.</p>
          <p>La copia no guarda fotos, contraseñas ni sesiones. Las fotos se conservan aparte; si se perdió el acceso, hay que restablecerlo. El JSON no se importa desde esta pantalla.</p>
        </div>
      </section>
    </div>
  )
}

// ---------- I03: todos los datos en Excel ----------

/** Nombre legible de cada tabla para la pestaña del Excel y la auditoría. */
const NOMBRE_TABLA: Record<string, string> = {
  sectores: 'Sectores',
  usuarios: 'Usuarios',
  productos: 'Productos',
  maquinas: 'Máquinas',
  areas_limpieza: 'Áreas de limpieza',
  areas_sectores: 'Áreas por sector',
  tareas_limpieza: 'Tareas de limpieza',
  sucursales: 'Sucursales',
  lotes_mp: 'Lotes de materia prima',
  producciones: 'Producción',
  produccion_items: 'Producción por producto',
  lotes_chipa: 'Lotes de producción',
  lote_mp_usos: 'Materia prima usada por lote',
  lotes_proveedor: 'Lotes de proveedor',
  movimientos: 'Movimientos de stock',
  lecturas: 'Lecturas de máquinas',
  incidencias: 'Incidencias de máquinas',
  limpiezas: 'Limpiezas',
  limpieza_marcas: 'Limpiezas por tarea',
  auditoria: 'Auditoría',
  copias: 'Copias de seguridad',
  configuracion: 'Configuración',
  archivos: 'Archivos',
  cajas: 'Cajas',
  ventas: 'Ventas',
  compras: 'Compras',
  pagos_proveedor: 'Pagos a proveedores',
  proveedores: 'Proveedores',
  depositos: 'Depósitos',
  gastos_fijos: 'Gastos fijos',
}

function hojasDeExportacion(e: Exportacion): Hoja[] {
  const tablas = Object.entries(e.tablas)
  const indice: Hoja = {
    nombre: 'Índice',
    arriba: [
      [negrita('Chipa Tía · Todos los datos', { fontSize: 14 })],
      ['Generado', celdaDeValor(e.generadoEn)],
      ['Fechas y horas en hora de Paraguay. Sin contraseñas, sesiones ni el contenido de fotos y copias.'],
    ],
    encabezados: ['Hoja', 'Tabla', 'Registros'],
    filas: tablas.map(([t, filas]) => [NOMBRE_TABLA[t] ?? t, t, filas.length]),
    anchos: [30, 22, 12],
  }
  return [indice, ...tablas.map(([t, filas]): Hoja => {
    const columnas = [...new Set(filas.flatMap((f) => Object.keys(f)))]
    return {
      nombre: NOMBRE_TABLA[t] ?? t,
      encabezados: columnas,
      filas: filas.map((f) => columnas.map((c) => celdaDeValor(f[c]))),
    }
  })]
}

function Exportar() {
  const [estado, setEstado] = useState<{ tipo: 'armando' | 'ok' | 'error'; texto: string } | null>(null)
  const descargar = async () => {
    setEstado({ tipo: 'armando', texto: 'Juntando los datos…' })
    try {
      const datos = await get<Exportacion>('/exportar')
      setEstado({ tipo: 'armando', texto: 'Armando el Excel…' })
      const archivo = `chipa-tia-datos-${diaPY()}.xlsx`
      await descargarExcel(archivo, hojasDeExportacion(datos))
      const registros = Object.values(datos.tablas).reduce((a, f) => a + f.length, 0)
      setEstado({ tipo: 'ok', texto: `Listo: se descargó ${archivo} con ${Object.keys(datos.tablas).length} tablas y ${registros.toLocaleString('es-PY')} registros.` })
    } catch (e) {
      console.error(e)
      setEstado({ tipo: 'error', texto: mensajeDe(e) })
    }
  }
  return (
    <section className="rep-seccion">
      <h2>Todos los datos</h2>
      <div className="tarjeta">
        <p className="rep-nota">Un Excel con una hoja por tabla, sin contraseñas.</p>
        <button type="button" className="btn-primario" onClick={() => void descargar()} disabled={estado?.tipo === 'armando'}>
          {estado?.tipo === 'armando' ? estado.texto : 'Descargar todos los datos en Excel'}
        </button>
        {estado?.tipo === 'ok' && <Aviso tipo="ok">{estado.texto}</Aviso>}
        {estado?.tipo === 'error' && <Aviso>{estado.texto}</Aviso>}
      </div>
    </section>
  )
}

// ---------- H04: a quién llegan los resúmenes ----------

function ConfiguracionCorreos() {
  const config = useConsulta<Configuracion>('/config')
  return (
    <section className="rep-seccion">
      <h2>Resúmenes por correo</h2>
      <ConDatos consulta={config}>{(c) => <FormularioConfig actual={c} />}</ConDatos>
    </section>
  )
}

function FormularioConfig({ actual }: { actual: Configuracion }) {
  const [correo, setCorreo] = useState(actual.correoReportes)
  const [url, setUrl] = useState(actual.urlPublica)
  const [guardado, setGuardado] = useState(false)
  const guardar = useAccion((c: Partial<Configuracion>) => patch<Configuracion>('/config', c))
  const cambio = correo.trim() !== actual.correoReportes || url.trim() !== actual.urlPublica
  const [ultimo, setUltimo] = useState(actual)
  // Si la configuración cambió en otro lado y acá no se tocó nada, se muestra la nueva.
  if (ultimo.correoReportes !== actual.correoReportes || ultimo.urlPublica !== actual.urlPublica) {
    setUltimo(actual)
    if (correo.trim() === ultimo.correoReportes && url.trim() === ultimo.urlPublica) {
      setCorreo(actual.correoReportes)
      setUrl(actual.urlPublica)
    }
  }
  const estaPagina = location.href.split('#')[0].replace(/\/(index\.html)?$/, '')

  const enviar = async (ev: FormEvent) => {
    ev.preventDefault()
    setGuardado(false)
    const r = await guardar.ejecutar({ correoReportes: correo, urlPublica: url })
    if (r) {
      // Lo que quedó guardado, ya ordenado por el servidor (minúsculas, sin barra final).
      setCorreo(r.correoReportes)
      setUrl(r.urlPublica)
      setGuardado(true)
    }
  }

  return (
    <form className="tarjeta" onSubmit={enviar}>
      <label className="campo">
        <span>Correo que recibe los resúmenes</span>
        <input
          type="text" inputMode="email" autoCapitalize="none" autoComplete="email" placeholder="administracion@chipatia.com"
          value={correo} onChange={(e) => { setCorreo(e.target.value); setGuardado(false) }}
        />
        <span className="chico suave">Para varios, separalos con coma (hasta 5).</span>
      </label>
      <label className="campo">
        <span>Dirección pública del sistema</span>
        <input
          type="url" inputMode="url" autoCapitalize="none" placeholder="https://chipatia.com"
          value={url} onChange={(e) => { setUrl(e.target.value); setGuardado(false) }}
        />
        <span className="chico suave">
          Se usa en el enlace de los correos.{' '}
          {url.trim() !== estaPagina && (
            <BotonIcono icono="enlace" texto="Usar la dirección de esta página" className="en-texto" onClick={() => { setUrl(estaPagina); setGuardado(false) }} />
          )}
        </span>
      </label>
      {guardar.error && <Aviso>{guardar.error}</Aviso>}
      {guardado && !cambio && <Aviso tipo="ok">Guardado.</Aviso>}
      <button type="submit" className="btn-primario" disabled={guardar.enviando || !cambio}>
        {guardar.enviando ? 'Guardando…' : 'Guardar'}
      </button>
    </form>
  )
}

// ---------- I02 e I05: copias de seguridad ----------

const tamaño = (bytes: number) =>
  bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024)).toLocaleString('es-PY')} KB` : `${(bytes / 1024 / 1024).toFixed(1).replace('.', ',')} MB`

function Copias() {
  const copias = useConsulta<Copia[]>('/copias')
  const hacer = useAccion(() => post<Copia>('/copias'))
  const [hecha, setHecha] = useState<Copia | null>(null)
  const [bajando, setBajando] = useState<string | null>(null)
  const [errorBajar, setErrorBajar] = useState<string | null>(null)

  const hacerAhora = async () => {
    setHecha(null)
    const c = await hacer.ejecutar()
    if (c) setHecha(c)
  }
  const bajar = async (c: Copia) => {
    setBajando(c.clave)
    setErrorBajar(null)
    try {
      const datos = await get<unknown>(`/copias/${encodeURIComponent(c.clave)}`)
      descargarTexto(`chipa-tia-${c.clave.replace(/^copias\//, 'copia-')}`, JSON.stringify(datos, null, 1))
    } catch (e) {
      setErrorBajar(mensajeDe(e))
    } finally {
      setBajando(null)
    }
  }

  return (
    <section className="rep-seccion">
      <h2>Copias de seguridad</h2>
      <div className="tarjeta">
        <p className="rep-nota">Copia automática los lunes a las 06:30 (hora de Paraguay). No incluye fotos.</p>
        <button type="button" className="btn-secundario" onClick={() => void hacerAhora()} disabled={hacer.enviando}>
          {hacer.enviando ? 'Haciendo la copia…' : 'Hacer copia ahora'}
        </button>
        {hacer.error && <Aviso>{hacer.error}</Aviso>}
        {hecha && <Aviso tipo="ok">Copia guardada: {fechaHoraPY(hecha.fecha)} · {tamaño(hecha.bytes)}.</Aviso>}
        {errorBajar && <Aviso>{errorBajar}</Aviso>}
        <ConDatos consulta={copias}>
          {(lista) => lista.length === 0 ? <p className="suave">Todavía no hay copias.</p> : (
            <ul className="rep-copias" aria-label="Copias guardadas">
              {lista.map((c) => (
                <li key={c.clave}>
                  <div>
                    <strong>{fechaHoraPY(c.fecha)}</strong>
                    <div className="rep-muted">
                      <span className={`rep-etiqueta${c.origen === 'automatica' ? ' rep-verde' : ''}`}>
                        {c.origen === 'automatica' ? 'Semanal automática' : 'Hecha a mano'}
                      </span>{' '}
                      {tamaño(c.bytes)}
                    </div>
                  </div>
                  <button type="button" className="btn-secundario" onClick={() => void bajar(c)} disabled={bajando !== null}
                    aria-label={`Descargar la copia del ${fechaHoraPY(c.fecha)}`}>
                    {bajando === c.clave ? 'Bajando…' : 'Descargar'}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </ConDatos>
      </div>
    </section>
  )
}

// ---------- Registro de cambios (auditoría) ----------
// Cada cambio en una frase completa, sin nombres internos ni JSON (revisión 2026-11-30, M4): src/cliente/registroCambios.ts.

const FILTRO_TABLAS = [
  'producciones', 'movimientos', 'incidencias', 'lotes_mp', 'limpiezas', 'usuarios', 'productos', 'maquinas', 'areas_limpieza', 'tareas_limpieza',
  'sucursales', 'sectores', 'configuracion', 'copias', 'cajas', 'ventas', 'compras', 'pagos_proveedor', 'proveedores', 'depositos', 'gastos_fijos',
]

function RegistroDeCambios() {
  const hoy = diaPY()
  const [tabla, setTabla] = useState('')
  const [desde, setDesde] = useState(() => sumarDias(hoy, -30))
  const [hasta, setHasta] = useState(hoy)
  const rangoMal = !!desde && !!hasta && desde > hasta
  const [pagina, setPagina] = useState(1)
  useEffect(() => setPagina(1), [tabla, desde, hasta])
  const consulta = useConsulta<PaginaAuditoria>(rangoMal ? null : '/auditoria', { tabla, desde, hasta, pagina })
  const sectores = useSectores()

  return (
    <section className="rep-seccion">
      <h2>Registro de cambios</h2>
      <div className="tarjeta rep-fechas">
        <RangoFechas desde={desde} hasta={hasta} setDesde={setDesde} setHasta={setHasta} />
        <label className="campo rep-sector"><span>Qué</span>
          <select value={tabla} onChange={(e) => setTabla(e.target.value)}>
            <option value="">Todo</option>
            {FILTRO_TABLAS.map((t) => <option key={t} value={t}>{NOMBRE_TABLA[t] ?? t}</option>)}
          </select>
        </label>
      </div>
      {rangoMal ? <Aviso>La fecha desde no puede ser posterior a la fecha hasta.</Aviso> : (
        <ConDatos consulta={consulta}>
          {({ registros, total, paginas }) => total === 0 ? <p className="suave">No hay cambios con esos filtros.</p> : (
            <>
              <p className="suave chico">{total} {total === 1 ? 'cambio' : 'cambios'} · Página {pagina} de {paginas}</p>
              <Paginacion actual={pagina} paginas={paginas} ir={setPagina} />
              <div className="rep-auditoria">
                {registros.map((a) => {
                  const { titulo, detalle } = describirCambio(a, sectores.nombre)
                  return (
                    <article key={a.id} className="rep-cambio">
                      <span className="rep-muted">{fechaHoraPY(a.fecha)}</span>
                      <strong>{a.usuarioNombre}: {titulo.charAt(0).toLowerCase()}{titulo.slice(1)}.</strong>
                      {detalle.length > 0 && <ul>{detalle.map((d, i) => <li key={i}>{d}</li>)}</ul>}
                    </article>
                  )
                })}
              </div>
              <Paginacion actual={pagina} paginas={paginas} ir={setPagina} />
            </>
          )}
        </ConDatos>
      )}
    </section>
  )
}
