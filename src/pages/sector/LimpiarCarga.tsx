import { useState } from 'react'
import Modal from '../../components/Modal'

export default function LimpiarCarga({ deshabilitado, alLimpiar }: { deshabilitado: boolean; alLimpiar: () => void }) {
  const [abierto, setAbierto] = useState(false)
  return (
    <>
      <button type="button" className="btn-secundario limpiar-carga" disabled={deshabilitado} onClick={() => setAbierto(true)}>
        Limpiar carga
      </button>
      {abierto && (
        <Modal titulo="¿Limpiar la carga?" alCerrar={() => setAbierto(false)}>
          <p>Se descartarán los datos sin registrar y su respaldo. No se puede deshacer.</p>
          <div className="prod-confirmar-botones">
            <button type="button" className="btn-secundario" onClick={() => setAbierto(false)}>Cancelar</button>
            <button type="button" className="btn-secundario peligro" disabled={deshabilitado}
              onClick={() => { setAbierto(false); alLimpiar() }}>Sí, limpiar</button>
          </div>
        </Modal>
      )}
    </>
  )
}
