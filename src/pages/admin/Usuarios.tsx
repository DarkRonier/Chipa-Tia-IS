// A01–A04: el administrador crea usuarios, cambia nombre, rol y contraseña, y borra usuarios.
// Cinco roles (Mati, 2026-12-18): Dev, Administrador y Supervisor ven todo; Vendedor y Productor, lo que tienen permitido:
// su caja (Frente, Comedor 1, Comedor 2…; una sola por vendedor) o los sectores, uno o varios, que se marcan al crear o editar el usuario. El rol Dev solo lo
// ve y lo da otro Dev.
import { useState, type FormEvent } from 'react'
import { patch, post } from '../../cliente/api'
import { nombreRol, usePuntos, useSectores } from '../../cliente/catalogo'
import { useAccion, useConsulta } from '../../cliente/consultas'
import { useUsuario } from '../../cliente/sesion'
import { Aviso, ConDatos } from '../../components/Estado'
import { diaLegible, diaPY } from '../../shared/hora'
import { NOMBRE_ROL } from '../../shared/permisos'
import { ROLES, SECTOR_IDS, type PuntoCaja, type Rol, type SectorId, type Usuario } from '../../shared/tipos'
import '../../styles/catalogos.css'
import BotonIcono from '../../components/BotonIcono'

const CLAVE_MINIMA = 6

type NombreDeRol = (u: Pick<Usuario, 'rol' | 'sectores' | 'puntos'>) => string

/** Qué hace cada rol, en una línea, debajo de la lista para elegir. */
const AYUDA_ROL: Record<Rol, string> = {
  productor: 'Carga la producción, la limpieza y las máquinas de sus sectores, y compra en las categorías de su sector.',
  vendedor: 'Abre y cierra su caja, vende y factura. En una caja del comedor, también las mesas y el pesaje.',
  supervisor: 'Registra compras, mermas y fallas. Consulta pagos a proveedores, pero no los registra ni los anula.',
  admin: 'Todo menos vender y cargar producción.',
  dev: 'Todos los permisos de Administrador, más funciones técnicas como calibrar facturas y crear cajas, mesas, máquinas, depósitos fríos y sucursales.',
}

/** Roles que puede dar quien edita: Dev solo lo da otro Dev. */
const rolesPara = (yo: Rol) => ROLES.filter((r) => r !== 'dev' || yo === 'dev')

/** Sectores (productor) o cajas (vendedor) que tiene permitidos: uno o varios, con botones que se prenden y apagan. */
function ElegirAlcance({ rol, sectores, puntos, cambiarSectores, cambiarPuntos }: {
  rol: Rol | ''
  sectores: SectorId[]
  puntos: PuntoCaja[]
  cambiarSectores: (s: SectorId[]) => void
  cambiarPuntos: (p: PuntoCaja[]) => void
}) {
  const nombres = useSectores()
  const cajas = usePuntos()
  if (rol !== 'productor' && rol !== 'vendedor') return null
  const alternar = <T extends string>(lista: T[], x: T, orden: T[]) => orden.filter((o) => (o === x ? !lista.includes(x) : lista.includes(o)))
  const opciones = rol === 'productor'
    ? SECTOR_IDS.map((s) => ({ id: s, texto: nombres.nombre(s), activo: sectores.includes(s), tocar: () => cambiarSectores(alternar(sectores, s, SECTOR_IDS)) }))
    // Las cajas activas, y también una desactivada que el vendedor todavía tiene (para poder sacársela).
    : cajas.lista.filter((p) => p.activo || puntos.includes(p.id)).map((p) => ({
        id: p.id, texto: p.activo ? p.nombre : `${p.nombre} (desactivada)`, activo: puntos.includes(p.id),
        // Una sola caja por vendedor (Mati, 2026-12-18): tocar otra la cambia.
        tocar: () => cambiarPuntos([p.id]),
      }))
  const titulo = rol === 'productor' ? 'Sectores en los que trabaja' : 'Caja en la que vende'
  return (
    <fieldset className="campo ancho alcance-usuario">
      <legend>{titulo}</legend>
      <div className="chips" role="group" aria-label={titulo}>
        {opciones.map((o) => (
          <button key={o.id} type="button" className={`chip${o.activo ? ' activo' : ''}`} aria-pressed={o.activo} onClick={o.tocar}>
            {o.texto}
          </button>
        ))}
      </div>
      <span className="pista-campo">{rol === 'productor' ? 'Uno o varios. Con varios, elige en el menú en cuál trabaja.' : 'Una sola: al entrar abre y cierra solo esa caja.'}</span>
    </fieldset>
  )
}

/** Sin el sector o la caja marcados, el vendedor o el productor no puede trabajar. */
const faltaAlcance = (rol: Rol | '', sectores: SectorId[], puntos: PuntoCaja[]) =>
  (rol === 'productor' && !sectores.length) || (rol === 'vendedor' && puntos.length !== 1)

export default function Usuarios() {
  const yo = useUsuario()
  const consulta = useConsulta<Usuario[]>('/usuarios')
  const sectores = useSectores()
  const cajas = usePuntos()
  const rolTexto: NombreDeRol = (u) => nombreRol(u, sectores.nombre, cajas.nombre)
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
            <NuevoUsuario rolTexto={rolTexto} yo={yo.rol} />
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
        <span className="etiqueta">{rolTexto(u)}</span>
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
  const bloqueada = u.rol === 'admin' || u.rol === 'dev'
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
  const yo = useUsuario()
  const [modo, setModo] = useState<Modo>(null)
  const [nombre, setNombre] = useState(u.nombre)
  const [rol, setRol] = useState<Rol>(u.rol)
  const [sectores, setSectores] = useState<SectorId[]>(u.sectores)
  const [puntos, setPuntos] = useState<PuntoCaja[]>(u.puntos)
  const [clave, setClave] = useState('')
  const [hecho, setHecho] = useState<string | null>(null)
  const cambiar = useAccion((cuerpo: Partial<Pick<Usuario, 'nombre' | 'rol' | 'activo' | 'sectores' | 'puntos'>>) => patch<Usuario>(`/usuarios/${u.id}`, cuerpo))
  const restablecer = useAccion((nueva: string) => post<{ ok: boolean }>(`/usuarios/${u.id}/clave`, { clave: nueva }))
  const enviando = cambiar.enviando || restablecer.enviando

  const abrir = (m: Modo) => {
    setModo(m)
    setHecho(null)
    setNombre(u.nombre)
    setRol(u.rol)
    setSectores(u.sectores)
    setPuntos(u.puntos)
    setClave('')
    cambiar.limpiarError()
    restablecer.limpiarError()
  }

  const guardar = async (e: FormEvent) => {
    e.preventDefault()
    const cuerpo: { nombre?: string; rol?: Rol; sectores?: SectorId[]; puntos?: PuntoCaja[] } = {}
    if (nombre.trim() !== u.nombre) cuerpo.nombre = nombre
    if (rol !== u.rol) cuerpo.rol = rol
    const cambiaAlcance = sectores.join() !== u.sectores.join() || puntos.join() !== u.puntos.join()
    if (rol === 'productor' && (cuerpo.rol || cambiaAlcance)) cuerpo.sectores = sectores
    if (rol === 'vendedor' && (cuerpo.rol || cambiaAlcance)) cuerpo.puntos = puntos
    if (!cuerpo.nombre && !cuerpo.rol && !cuerpo.sectores && !cuerpo.puntos) return setModo(null)
    const r = await cambiar.ejecutar(cuerpo)
    if (r) {
      setModo(null)
      setHecho(cuerpo.rol
        ? `Listo. ${u.usuario} ahora es ${rolTexto(r)}; vuelve a entrar con su rol nuevo.`
        : cuerpo.sectores || cuerpo.puntos ? `Listo. ${u.usuario} ahora es ${rolTexto(r)}; vuelve a entrar con lo nuevo.` : 'Nombre guardado.')
    }
  }

  const guardarClave = async (e: FormEvent) => {
    e.preventDefault()
    if (await restablecer.ejecutar(clave)) {
      setModo(null)
      setHecho(u.rol === 'admin' || u.rol === 'dev'
        ? `Contraseña actualizada. ${u.usuario} deberá cambiarla al volver a entrar.`
        : `Contraseña actualizada para ${u.usuario}.`)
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
              {rolesPara(yo.rol).map((r) => <option key={r} value={r}>{NOMBRE_ROL[r]}</option>)}
            </select>
            {!esYo && <span className="pista-campo">{AYUDA_ROL[rol]}</span>}
          </label>
          <ElegirAlcance rol={rol} sectores={sectores} puntos={puntos} cambiarSectores={setSectores} cambiarPuntos={setPuntos} />
          {esYo && <p className="pista-campo ancho">No podés quitarte tu rol.</p>}
          {!esYo && rol !== u.rol && <p className="pista-campo ancho">Al cambiarle el rol se cierra su sesión.</p>}
          {!esYo && rol === u.rol && (sectores.join() !== u.sectores.join() || puntos.join() !== u.puntos.join()) && (
            <p className="pista-campo ancho">Al cambiarle {rol === 'productor' ? 'los sectores' : 'las cajas'} se cierra su sesión.</p>
          )}
          <div className="botones-cat">
            <button className="btn-primario" disabled={enviando || faltaAlcance(rol, sectores, puntos)}>{enviando ? 'Guardando…' : 'Guardar'}</button>
            <button type="button" className="btn-secundario" onClick={() => abrir(null)}>Cancelar</button>
          </div>
        </form>
      )}

      {modo === 'clave' && (
        <form className="editor" onSubmit={guardarClave}>
          <label className="campo ancho">
            <span>Contraseña nueva para {u.usuario}</span>
            <input
              type="password"
              value={clave}
              onChange={(e) => setClave(e.target.value)}
              autoFocus
              autoComplete="new-password"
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

function NuevoUsuario({ rolTexto, yo }: { rolTexto: NombreDeRol; yo: Rol }) {
  const [nombre, setNombre] = useState('')
  const [usuario, setUsuario] = useState('')
  const [rol, setRol] = useState<Rol | ''>('')
  const [sectores, setSectores] = useState<SectorId[]>([])
  const [puntos, setPuntos] = useState<PuntoCaja[]>([])
  const [clave, setClave] = useState('')
  const [creado, setCreado] = useState<string | null>(null)
  const crear = useAccion(() => post<Usuario>('/usuarios', {
    nombre, usuario, rol, clave,
    ...(rol === 'productor' ? { sectores } : {}),
    ...(rol === 'vendedor' ? { puntos } : {}),
  }))

  const enviar = async (e: FormEvent) => {
    e.preventDefault()
    setCreado(null)
    const u = await crear.ejecutar()
    if (u) {
      setCreado(`Usuario ${u.usuario} creado (${rolTexto(u)}).`)
      setNombre('')
      setUsuario('')
      setRol('')
      setSectores([])
      setPuntos([])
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
            {rolesPara(yo).map((r) => <option key={r} value={r}>{NOMBRE_ROL[r]}</option>)}
          </select>
          {rol && <span className="pista-campo">{AYUDA_ROL[rol]}</span>}
        </label>
        <ElegirAlcance rol={rol} sectores={sectores} puntos={puntos} cambiarSectores={setSectores} cambiarPuntos={setPuntos} />
        <label className="campo">
          <span>Contraseña inicial (mín. {CLAVE_MINIMA})</span>
          <input
            type="password"
            value={clave}
            onChange={(e) => setClave(e.target.value)}
            autoComplete="new-password"
            minLength={CLAVE_MINIMA}
            required
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
          />
        </label>
        <button className="btn-primario" disabled={crear.enviando || faltaAlcance(rol, sectores, puntos)}>{crear.enviando ? 'Creando…' : 'Crear usuario'}</button>
      </div>
      <Aviso>{crear.error}</Aviso>
      {creado && <Aviso tipo="ok">{creado}</Aviso>}
    </form>
  )
}
