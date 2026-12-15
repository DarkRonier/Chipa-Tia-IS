import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { destinoAlEntrar } from '../cliente/borrador-compra'
import { mensajeDe } from '../cliente/consultas'
import { useSesion } from '../cliente/sesion'

export default function Login() {
  const { entrar, motivoSalida } = useSesion()
  const [usuario, setUsuario] = useState('')
  const [clave, setClave] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)
  const navigate = useNavigate()

  const enviar = async (ev: FormEvent) => {
    ev.preventDefault()
    setEnviando(true)
    setError(null)
    try {
      const u = await entrar(usuario, clave)
      // Cada rol arranca en su pantalla de inicio, sin importar la URL anterior. Si quedó una compra sin guardar (la
      // sesión venció mientras la cargaba), vuelve a «Nueva compra» para recuperarla (Mati, 10/12). Una venta sin cobrar
      // la recupera la caja, que es el inicio del cajero.
      navigate(destinoAlEntrar(u), { replace: true })
    } catch (e) {
      setError(mensajeDe(e))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="login">
      <img className="logo-grande" src="./logo.png" alt="Chipa Tía" />
      <form onSubmit={enviar} className="tarjeta">
        <h1>Chipa Tía · Ingresar</h1>
        {motivoSalida && !error && <p className="error" role="alert">{motivoSalida}</p>}
        <label className="campo">
          <span>Usuario</span>
          <input value={usuario} onChange={(e) => setUsuario(e.target.value)} autoCapitalize="none" autoComplete="username" required />
        </label>
        <label className="campo">
          <span>Contraseña</span>
          <input type="password" value={clave} onChange={(e) => setClave(e.target.value)} autoComplete="current-password" required />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn-primario" type="submit" disabled={enviando}>{enviando ? 'Entrando…' : 'Entrar'}</button>
      </form>
    </div>
  )
}
