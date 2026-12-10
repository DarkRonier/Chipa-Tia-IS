// Mientras el modo super-administrador está activo, una etiqueta siempre a la vista arriba de cada pantalla (escritorio
// y celular): «Modo super · quedan 23 min», con un botón para salir. Sin el modo no muestra nada; tampoco explica cómo
// se activa (revisión 2026-11-30, I8).
import { useEffect, useState } from 'react'
import { useSesion } from '../cliente/sesion'
import { MINUTOS_SUPER } from '../shared/permisos'
import '../styles/super.css'

/**
 * Minutos que quedan (redondeado hacia arriba) hasta `hasta`; 0 si ya pasó. Nunca más que MINUTOS_SUPER: la hora de
 * referencia puede ser de antes de activar el modo (o el reloj del servidor ir adelantado) y daría «quedan 31 min».
 */
export function minutosQuedan(hasta: string, ahora = Date.now()): number {
  const ms = Date.parse(hasta) - ahora
  return ms > 0 ? Math.min(MINUTOS_SUPER, Math.ceil(ms / 60_000)) : 0
}

export default function EtiquetaSuper() {
  const { usuario, salirSuper } = useSesion()
  const [ahora, setAhora] = useState(() => Date.now())
  const [saliendo, setSaliendo] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const hasta = usuario?.rol === 'admin' ? usuario.superHasta ?? null : null

  useEffect(() => {
    if (!hasta) return
    setAhora(Date.now()) // al activar (o renovar) el modo, contar desde ahora y no desde que se montó la etiqueta
    const t = setInterval(() => setAhora(Date.now()), 15_000)
    return () => clearInterval(t)
  }, [hasta])

  if (!hasta) return null
  const quedan = minutosQuedan(hasta, ahora)
  if (quedan === 0) return null

  const salir = async () => {
    setError(null)
    setSaliendo(true)
    try {
      await salirSuper()
    } catch {
      setError('No se pudo salir. Probá de nuevo.')
    } finally {
      setSaliendo(false)
    }
  }

  return (
    <div className="etiqueta-super no-imprimir" role="status">
      <span><strong>Modo super</strong> · {quedan === 1 ? 'queda 1 min' : `quedan ${quedan} min`}</span>
      {error && <span className="etiqueta-super-error">{error}</span>}
      <button type="button" className="btn-discreto chico" onClick={() => void salir()} disabled={saliendo}>
        {saliendo ? 'Saliendo…' : 'Salir del modo super'}
      </button>
    </div>
  )
}
