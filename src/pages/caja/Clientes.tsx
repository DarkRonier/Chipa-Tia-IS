import { useState } from 'react'
import { api, patch, post } from '../../cliente/api'
import { usePuntos } from '../../cliente/catalogo'
import { useAccion, useConsulta } from '../../cliente/consultas'
import { paginar } from '../../cliente/productos'
import { usePuede } from '../../cliente/sesion'
import BotonIcono, { Acciones } from '../../components/BotonIcono'
import { normalizar } from '../../components/Buscador'
import { Aviso, ConDatos } from '../../components/Estado'
import Modal from '../../components/Modal'
import Paginacion from '../../components/Paginacion'
import type { ClientePadron, PuntoVenta } from '../../shared/tipos'
import '../../styles/clientes.css'

type Cliente = Omit<ClientePadron, 'mayorista'> & { direccion: string; punto: string; mayorista?: boolean }
type Operacion = { tipo: 'nuevo'; cliente?: never } | { tipo: 'editar' | 'borrar'; cliente: Cliente }

export function filtrarClientes(lista: Cliente[], buscar: string) {
  const palabras = normalizar(buscar).replace(/[.-]/g, '').split(/\s+/).filter(Boolean)
  if (!palabras.length) return lista
  return lista.filter((c) => {
    const datos = `${normalizar(c.nombre).replace(/[.-]/g, '')} ${c.ruc.replace(/[. -]/g, '')}`
    return palabras.every((p) => datos.includes(p))
  })
}

export default function Clientes() {
  const consulta = useConsulta<Cliente[]>('/clientes')
  const puntos = usePuntos()
  const [buscar, setBuscar] = useState('')
  const [pagina, setPagina] = useState(1)
  const [operacion, setOperacion] = useState<Operacion | null>(null)
  const [aviso, setAviso] = useState('')
  const vista = paginar(filtrarClientes(consulta.datos ?? [], buscar), pagina)
  function abrir(op: Operacion) {
    setAviso('')
    setOperacion(op)
  }
  return (
    <>
      <div className="titulo clientes-titulo">
        <h1>Clientes</h1>
        <button type="button" className="btn-primario" onClick={() => abrir({ tipo: 'nuevo' })}
          disabled={!puntos.activos.length}>Nuevo cliente</button>
      </div>
      <section className="tarjeta clientes-padron">
        <label className="campo"><span>Buscar por nombre, RUC o CI</span>
          <input type="search" maxLength={150} autoComplete="off" value={buscar}
            onChange={(e) => { setBuscar(e.target.value); setPagina(1); setAviso('') }} />
        </label>
        <Aviso>{puntos.error}</Aviso>
        {puntos.datos && !puntos.activos.length && <Aviso>No hay cajas activas para registrar clientes.</Aviso>}
        <Aviso tipo="ok">{aviso}</Aviso>
        <ConDatos consulta={consulta}>{(lista) => !vista.total
          ? <p role="status">{lista.length ? 'Sin coincidencias.' : 'Todavía no hay clientes registrados.'}</p>
          : <>
            <span className="suave chico" role="status">{vista.desde}–{vista.hasta} de {vista.total}</span>
            <ul className="clientes-lista">
              {vista.items.map((c) => (
                <li key={c.ruc}>
                  <div>
                    <strong>{c.nombre}</strong>
                    <div>RUC / CI: {c.ruc}</div>
                    {c.direccion && <div className="suave chico">{c.direccion}</div>}
                  </div>
                  <div>{puntos.nombre(c.punto)}{c.mayorista && <strong className="clientes-tarifa">Mayorista</strong>}</div>
                  <Acciones>
                    <BotonIcono icono="editar" palabra="Editar" texto={`Editar a ${c.nombre}, ${c.ruc}`}
                      onClick={() => abrir({ tipo: 'editar', cliente: c })} />
                    <BotonIcono icono="basurero" tono="peligro" palabra="Borrar" texto={`Borrar a ${c.nombre}, ${c.ruc}`}
                      onClick={() => abrir({ tipo: 'borrar', cliente: c })} />
                  </Acciones>
                </li>
              ))}
            </ul>
            <Paginacion actual={vista.pagina} paginas={vista.paginas} ir={setPagina} />
          </>
        }</ConDatos>
      </section>
      {operacion && <Ficha operacion={operacion} puntos={puntos.activos} cerrar={() => setOperacion(null)}
        listo={(mensaje) => {
          if (operacion.tipo === 'nuevo') { setBuscar(''); setPagina(1) }
          setAviso(mensaje)
          setOperacion(null)
        }} />}
    </>
  )
}

function Ficha({ operacion, puntos, cerrar, listo }: {
  operacion: Operacion
  puntos: PuntoVenta[]
  cerrar: () => void
  listo: (mensaje: string) => void
}) {
  const { cliente, tipo } = operacion
  const puede = usePuede()
  const tarifa = puede('clientes.mayorista')
  const [nombre, setNombre] = useState(cliente?.nombre ?? '')
  const [ruc, setRuc] = useState(cliente?.ruc ?? '')
  const [direccion, setDireccion] = useState(cliente?.direccion ?? '')
  const [punto, setPunto] = useState(cliente?.punto ?? puntos[0]?.id ?? '')
  const [mayorista, setMayorista] = useState(cliente?.mayorista ?? false)
  const cambio = useAccion(async () => {
    if (tipo === 'borrar') {
      await api('/clientes', { metodo: 'DELETE', cuerpo: { ruc: cliente.ruc } })
      return 'Cliente borrado.'
    }
    const datos = { nombre, ruc, direccion, ...(tarifa && mayorista !== cliente?.mayorista ? { mayorista } : {}) }
    if (tipo === 'nuevo') await post(`/clientes?punto=${encodeURIComponent(punto)}`, datos)
    else await patch('/clientes', { ...datos, rucAnterior: cliente.ruc })
    return tipo === 'nuevo' ? 'Cliente registrado.' : 'Cambios guardados.'
  })
  const ocupado = cambio.enviando
  const titulo = tipo === 'nuevo' ? 'Nuevo cliente' : tipo === 'editar' ? 'Editar cliente' : 'Borrar cliente'
  return (
    <Modal titulo={titulo} alCerrar={() => { if (!ocupado) cerrar() }} mostrarCerrar={!ocupado}>
      <form className="clientes-ficha" autoComplete="off" onSubmit={async (e) => {
        e.preventDefault()
        if (ocupado) return
        const mensaje = await cambio.ejecutar()
        if (mensaje) listo(mensaje)
      }}>
        {tipo === 'borrar' ? <div>
          ¿Borrar a <strong>{cliente.nombre}</strong> (RUC / CI: {cliente.ruc}) del padrón?
          <p>Se conservan las ventas y facturas anteriores.</p>
        </div> : <>
          <label className="campo"><span>Nombre o razón social</span>
            <input required maxLength={120} disabled={ocupado} value={nombre} onChange={(e) => setNombre(e.target.value)} />
          </label>
          <label className="campo"><span>RUC / CI</span>
            <input required maxLength={30} disabled={ocupado} value={ruc} onChange={(e) => setRuc(e.target.value)} />
          </label>
          <label className="campo"><span>Dirección (opcional)</span>
            <input maxLength={120} disabled={ocupado} value={direccion} onChange={(e) => setDireccion(e.target.value)} />
          </label>
          {tipo === 'nuevo' && <label className="campo"><span>Caja</span>
            <select required value={punto} disabled={ocupado} onChange={(e) => setPunto(e.target.value)}>
              {puntos.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
            </select>
          </label>}
          {tarifa && <label className="check">
            <input type="checkbox" checked={mayorista} disabled={ocupado} onChange={(e) => setMayorista(e.target.checked)} />Mayorista
          </label>}
        </>}
        <Aviso>{cambio.error}</Aviso>
        <div className="clientes-botones">
          <button type="button" className="btn-secundario" disabled={ocupado} onClick={cerrar}>Cancelar</button>
          <button className="btn-primario" disabled={ocupado || !nombre.trim() || !ruc.trim()}>
            {tipo === 'borrar' ? 'Borrar' : 'Guardar'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
