import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import { ProveedorSesion } from './cliente/sesion'
// Orden fijo de estilos compartidos: no depende de cuál pantalla se visite primero.
import './styles/lateral.css'
import './styles/iconos.css'
import './styles/modal.css'
import './styles/compras.css'
import './styles/caja.css'
import './styles/calendario.css'
import './styles/lotes.css'
import './styles/produccion.css'
import './styles/productos.css'
import './styles/stock.css'
import './styles/catalogos.css'
import './styles/controles.css'
import './styles/graficos.css'
import './styles/reportes.css'
import './styles.css'
import './styles/impresion.css'
import App from './App'

const root = createRoot(document.getElementById('root')!)
const iniciar = () => root.render(
  <StrictMode>
    <ProveedorSesion>
      <HashRouter>
        <App />
      </HashRouter>
    </ProveedorSesion>
  </StrictMode>,
)

if (import.meta.env.PROD && import.meta.env.VITE_MODO === 'demo') {
  document.title = 'Chipa Tía · DEV'
  import('./demo/Activar').then(({ Activar }) => root.render(<Activar iniciar={iniciar} />))
} else iniciar()
