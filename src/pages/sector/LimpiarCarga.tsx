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
        <Modal titulo="¿Limpiar la carga?" mostrarCerrar={false} alCerrar={() => setAbierto(false)}>
          <p>Se descartarán los datos sin registrar y su respaldo. No se puede deshacer.</p>
          <div className="limpiar-carga-botones">
            <button type="button" className="btn-secundario" onClick={() => setAbierto(false)}>Cancelar</button>
            {/* showModal toma el atributo nativo al abrir, después del montaje de React. */}
            <button type="button" className="btn-primario" disabled={deshabilitado}
              ref={(boton) => { if (boton) boton.autofocus = true }}
              onClick={() => { setAbierto(false); alLimpiar() }}>Sí, limpiar</button>
          </div>
        </Modal>
      )}
    </>
  )
}
