import { useEffect, useState } from 'react'
import { prepararCatalogo } from './servidor'

export function Activar({ iniciar }: { iniciar: () => void }) {
  const [ocupado, cambiar] = useState(true)
  const [error, avisar] = useState(false)
  useEffect(() => {
    prepararCatalogo().then(listo => listo ? iniciar() : cambiar(false))
  }, [iniciar])

  async function activar(archivo: File) {
    cambiar(true)
    avisar(false)
    try {
      if (await prepararCatalogo(archivo)) return iniciar()
    } catch {
      // No exponer datos del archivo ni errores SQL.
    }
    avisar(true)
    cambiar(false)
  }

  return <div className="login">
    <img className="logo-grande" src="./logo.png" alt="Chipa Tía" />
    <section className="tarjeta">
      <h1>Chipa Tía · DEV</h1>
      {ocupado ? <p role="status">Preparando catálogo…</p> : <>
        <p>Elegí <strong>Catalogo-DEV.chipa</strong> una sola vez en este navegador. Las pruebas no afectan a producción.</p>
        <label className="campo"><span>Activar catálogo</span>
          <input type="file" accept=".chipa" onChange={e => {
            const archivo = e.target.files?.[0]
            if (archivo) void activar(archivo)
          }} />
        </label>
        {error && <p className="error" role="alert">No se pudo activar. Verificá el archivo y el almacenamiento del navegador. Si ya lo activaste en otra pestaña, recargá.</p>}
      </>}
    </section>
  </div>
}
