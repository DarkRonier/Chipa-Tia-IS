import { useState } from 'react'
import { diaPY } from '../shared/hora'
import { useRefresco } from './consultas'

/** Actualiza la ventana de fechas al cambiar el día en Paraguay o al volver a la pestaña. */
export function useDiaPY() {
  const [hoy, setHoy] = useState(() => diaPY())
  useRefresco(() => setHoy(diaPY()), 30_000)
  return hoy
}
