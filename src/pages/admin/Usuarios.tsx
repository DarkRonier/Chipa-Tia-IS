// A01–A04: el administrador crea usuarios, cambia nombre, rol y contraseña, y borra usuarios.
import { useState, type FormEvent } from 'react'
import { patch, post } from '../../cliente/api'
import { nombreRol, useSectores } from '../../cliente/catalogo'
import { useAccion, useConsulta } from '../../cliente/consultas'
import { useUsuario } from '../../cliente/sesion'
import { Aviso, ConDatos } from '../../components/Estado'
import { diaLegible, diaPY } from '../../shared/hora'
import { ROLES, type Rol, type Usuario } from '../../shared/tipos'
import '../../styles/catalogos.css'
import BotonIcono from '../../components/BotonIcono'

const CLAVE_MINIMA = 6

type NombreDeRol = (r: Rol) => string

export default function Usuarios() {
  const yo = useUsuario()
  const consulta = useConsulta<Usuario[]>('/usuarios')
  const sectores = useSectores()
  const rolTexto: NombreDeRol = (r) => nombreRol(r, sectores.nombre)
  // «Borrar usuarios»: la lista pasa a elegir usuarios para borrar (los administradores no se pueden elegir).
  const [administrando, setAdministrando] = useState(false)
  const [elegidos, setElegidos] = useState<string[]>([])
  const alternar = (id: string) => setElegidos((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]))
  const terminar = () => {
    setAdministrando(false)
    setElegidos([])
  }

  return (
    <>
      <h1>Usuarios</h1>
      <ConDatos consulta={consulta}>
        {(lista) => (
          <div className="lista-cat">
            {lista.map((u) => administrando
              ? <FilaElegible key={u.id} u={u} esYo={u.id === yo.id} rolTexto={rolTexto} elegido={elegidos.includes(u.id)} alternar={alternar} />
              : <FilaUsuario key={u.id} u={u} esYo={u.id === yo.id} rolTexto={rolTexto} />)}
          </div>
        )}
      </ConDatos>
      {administrando
        ? <BorrarUsuarios ids={elegidos} nombres={(consulta.datos ?? []).filter((u) => elegidos.includes(u.id)).map((u) => u.nombre)} terminar={terminar} />
        : (
          <>
            <NuevoUsuario rolTexto={rolTexto} />
            <button type="button" className="btn-secundario btn-administrar" onClick={() => setAdministrando(true)}>
              Borrar usuarios
            </button>
          </>
        )}
    </>
  )
}

function Cabecera({ u, esYo, rolTexto }: { u: Usuario; esYo: boolean; rolTexto: NombreDeRol }) {
  return (
    <div>
      <div className="cabeza">
        <span className="nombre">{u.nombre}{esYo && ' (vos)'}</span>
        <span className="etiqueta">{rolTexto(u.rol)}</span>
        {!u.activo && <span className="etiqueta apagada">Desactivado</span>}
        {u.activo && u.debeCambiarClave && <span className="etiqueta aviso-clave">Debe cambiar la contraseña</span>}
      </div>
      <div className="detalle">Usuario: <strong>{u.usuario}</strong> · creado el {diaLegible(diaPY(u.creadoEn))}</div>
    </div>
  )
}

function FilaElegible({ u, esYo, rolTexto, elegido, alternar }: {
  u: Usuario; esYo: boolean; rolTexto: NombreDeRol; elegido: boolean; alternar: (id: string) => void
}) {
  const bloqueada = u.rol === 'admin'
  return (
    <label className={`fila-cat elegible${bloqueada ? ' bloqueada' : ''}${elegido ? ' elegida' : ''}`}>
      <input type="checkbox" checked={elegido} disabled={bloqueada} onChange={() => alternar(u.id)} aria-label={`Elegir a ${u.nombre}`} />
      <Cabecera u={u} esYo={esYo} rolTexto={rolTexto} />
    </label>
  )
}

function BorrarUsuarios({ ids, nombres, terminar }: { ids: string[]; nombres: string[]; terminar: () => void }) {
  const [confirmando, setConfirmando] = useState(false)
  const [clave, setClave] = useState('')
  const [hecho, setHecho] = useState<string | null>(null)
  const borrar = useAccion(() => post<{ borrados: number }>('/usuarios/borrar', { ids, clave }))

  const confirmar = async (e: FormEvent) => {
    e.preventDefault()
    const r = await borrar.ejecutar()
    if (r) {
      setHecho(r.borrados === 1 ? 'Usuario borrado.' : `${r.borrados} usuarios borrados.`)
      setConfirmando(false)
      setClave('')
    } else {
      setClave('')
    }
  }

  if (hecho) {
    return (
      <div className="tarjeta panel-borrar">
        <Aviso tipo="ok">{hecho}</Aviso>
        <div className="botones-cat">
          <button type="button" className="btn-primario" onClick={terminar}>Listo</button>
        </div>
      </div>
    )
  }

  return (
    <div className="tarjeta panel-borrar">
      {!confirmando ? (
        <>
          <p>{ids.length === 0 ? 'Elegí los usuarios que querés borrar.' : `${ids.length} elegido${ids.length === 1 ? '' : 's'}.`}</p>
          <div className="botones-cat">
            <button type="button" className="btn-primario peligro" disabled={ids.length === 0} onClick={() => setConfirmando(true)}>
              Borrar
            </button>
            <button type="button" className="btn-secundario" onClick={terminar}>Cancelar</button>
          </div>
        </>
      ) : (
        <form className="editor sin-margen" onSubmit={confirmar}>
          <p className="ancho">
            Vas a borrar a <strong>{nombres.join(', ')}</strong>. No van a poder entrar más; lo que cargaron queda en el historial.
          </p>
          <label className="campo ancho">
            <span>Tu contraseña</span>
            <input type="password" value={clave} onChange={(e) => { setClave(e.target.value); borrar.limpiarError() }} autoFocus autoComplete="current-password" />
          </label>
          <div className="botones-cat">
            <button className="btn-primario peligro" disabled={borrar.enviando || !clave}>
              {borrar.enviando ? 'Borrando…' : 'Sí, borrar'}
            </button>
            <button type="button" className="btn-secundario" onClick={() => { setConfirmando(false); borrar.limpiarError() }}>Volver</button>
          </div>
        </form>
      )}
      <Aviso>{borrar.error}</Aviso>
    </div>
  )
}

type Modo = null | 'editar' | 'clave'

function FilaUsuario({ u, esYo, rolTexto }: { u: Usuario; esYo: boolean; rolTexto: NombreDeRol }) {
  const [modo, setModo] = useState<Modo>(null)
  const [nombre, setNombre] = useState(u.nombre)
  const [rol, setRol] = useState<Rol>(u.rol)
  const [clave, setClave] = useState('')
  const [hecho, setHecho] = useState<string | null>(null)
  const cambiar = useAccion((cuerpo: Partial<Pick<Usuario, 'nombre' | 'rol' | 'activo'>>) => patch<Usuario>(`/usuarios/${u.id}`, cuerpo))
  const restablecer = useAccion((nueva: string) => post<{ ok: boolean }>(`/usuarios/${u.id}/clave`, { clave: nueva }))
  const enviando = cambiar.enviando || restablecer.enviando

  const abrir = (m: Modo) => {
    setModo(m)
    setHecho(null)
    setNombre(u.nombre)
    setRol(u.rol)
    setClave('')
    cambiar.limpiarError()
    restablecer.limpiarError()
  }

  const guardar = async (e: FormEvent) => {
    e.preventDefault()
    const cuerpo: { nombre?: string; rol?: Rol } = {}
    if (nombre.trim() !== u.nombre) cuerpo.nombre = nombre
    if (rol !== u.rol) cuerpo.rol = rol
    if (!cuerpo.nombre && !cuerpo.rol) return setModo(null)
    if (await cambiar.ejecutar(cuerpo)) {
      setModo(null)
      setHecho(cuerpo.rol ? `Listo. ${u.usuario} ahora es ${rolTexto(cuerpo.rol)}; la próxima vez que entre ve su nuevo sector.` : 'Nombre guardado.')
    }
  }

  const guardarClave = async (e: FormEvent) => {
    e.preventDefault()
    if (await restablecer.ejecutar(clave)) {
      setModo(null)
      setHecho(u.rol === 'admin'
        ? `Contraseña cambiada. ${u.usuario} entra con «${clave}» y al entrar la tiene que cambiar.`
        : `Contraseña cambiada. ${u.usuario} entra con «${clave}».`)
      setClave('')
    }
  }

  const activar = async () => {
    if (await cambiar.ejecutar({ activo: true })) {
      setModo(null)
      setHecho(`${u.usuario} puede volver a entrar.`)
    }
  }

  return (
    <div className={`fila-cat${u.activo ? '' : ' inactiva'}`}>
      <Cabecera u={u} esYo={esYo} rolTexto={rolTexto} />

      {modo === null && (
        <div className="acciones-cat con-botones">
          <BotonIcono icono="editar" texto={esYo ? 'Cambiar mi nombre' : `Editar ${u.usuario}`} palabra={esYo ? 'Cambiar mi nombre' : 'Editar'} onClick={() => abrir('editar')} />
          {!esYo && u.activo && (
            <BotonIcono icono="clave" texto={`Cambiar la contraseña de ${u.usuario}`} palabra="Contraseña" onClick={() => abrir('clave')} />
          )}
          {!u.activo && (
            <BotonIcono icono="activar" texto={`Activar ${u.usuario}`} palabra="Activar" tono="positivo" disabled={enviando} onClick={() => void activar()} />
          )}
        </div>
      )}

      {modo === 'editar' && (
        <form className="editor" onSubmit={guardar}>
          <label className="campo">
            <span>Nombre</span>
            <input value={nombre} onChange={(e) => setNombre(e.target.value)} autoFocus maxLength={80} />
          </label>
          <label className="campo">
            <span>Rol</span>
            <select value={rol} onChange={(e) => setRol(e.target.value as Rol)} disabled={esYo}>
              {ROLES.map((r) => <option key={r} value={r}>{rolTexto(r)}</option>)}
            </select>
          </label>
          {esYo && <p className="pista-campo ancho">No podés quitarte el rol de administrador.</p>}
          {!esYo && rol !== u.rol && <p className="pista-campo ancho">Al cambiarle el rol se cierra su sesión.</p>}
          <div className="botones-cat">
            <button className="btn-primario" disabled={enviando}>{enviando ? 'Guardando…' : 'Guardar'}</button>
            <button type="button" className="btn-secundario" onClick={() => abrir(null)}>Cancelar</button>
          </div>
        </form>
      )}

      {modo === 'clave' && (
        <form className="editor" onSubmit={guardarClave}>
          <label className="campo ancho">
            <span>Contraseña nueva para {u.usuario}</span>
            <input
              value={clave}
              onChange={(e) => setClave(e.target.value)}
              autoFocus
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              minLength={CLAVE_MINIMA}
            />
            <span className="pista-campo">Mínimo {CLAVE_MINIMA} caracteres. Se cierra su sesión abierta.</span>
          </label>
          <div className="botones-cat">
            <button className="btn-primario" disabled={enviando || clave.length < CLAVE_MINIMA}>
              {enviando ? 'Guardando…' : 'Guardar contraseña'}
            </button>
            <button type="button" className="btn-secundario" onClick={() => abrir(null)}>Cancelar</button>
          </div>
        </form>
      )}

      <Aviso>{cambiar.error ?? restablecer.error}</Aviso>
      {hecho && modo === null && <Aviso tipo="ok">{hecho}</Aviso>}
    </div>
  )
}

function NuevoUsuario({ rolTexto }: { rolTexto: NombreDeRol }) {
  const [nombre, setNombre] = useState('')
  const [usuario, setUsuario] = useState('')
  const [rol, setRol] = useState<Rol | ''>('')
  const [clave, setClave] = useState('')
  const [creado, setCreado] = useState<string | null>(null)
  const crear = useAccion(() => post<Usuario>('/usuarios', { nombre, usuario, rol, clave }))

  const enviar = async (e: FormEvent) => {
    e.preventDefault()
    setCreado(null)
    const u = await crear.ejecutar()
    if (u) {
      setCreado(`Usuario ${u.usuario} creado (${rolTexto(u.rol)}).`)
      setNombre('')
      setUsuario('')
      setRol('')
      setClave('')
    }
  }

  return (
    <form className="form-cat" onSubmit={enviar}>
      <h2>Nuevo usuario</h2>
      <div className="tarjeta filtros">
        <label className="campo">
          <span>Nombre y apellido</span>
          <input value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={80} />
        </label>
        <label className="campo">
          <span>Usuario (para entrar, sin espacios)</span>
          <input
            value={usuario}
            onChange={(e) => setUsuario(e.target.value.toLowerCase())}
            autoCapitalize="none"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
            maxLength={40}
          />
        </label>
        <label className="campo">
          <span>Rol</span>
          <select value={rol} onChange={(e) => setRol(e.target.value as Rol | '')}>
            <option value="">Elegí…</option>
            {ROLES.map((r) => <option key={r} value={r}>{rolTexto(r)}</option>)}
          </select>
        </label>
        <label className="campo">
          <span>Contraseña inicial (mín. {CLAVE_MINIMA})</span>
          <input
            value={clave}
            onChange={(e) => setClave(e.target.value)}
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
          />
        </label>
        <button className="btn-primario" disabled={crear.enviando}>{crear.enviando ? 'Creando…' : 'Crear usuario'}</button>
      </div>
      <Aviso>{crear.error}</Aviso>
      {creado && <Aviso tipo="ok">{creado}</Aviso>}
    </form>
  )
}
