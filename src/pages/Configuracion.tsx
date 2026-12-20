// Configuración de este aparato: tema claro / oscuro y, para el administrador, el acceso a cambiar su contraseña.
// Herramientas de Dev (lo que antes era el modo super-administrador: lo que se hace cada varios meses): solo las ve el
// usuario Dev (Mati, 2026-12-18).
// La app no explica en ningún lado cómo llegar (revisión 2026-11-30, I8; Mati pidió no cambiar la contraseña).
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import Volver from '../components/Volver'
import { useEsDev, useUsuario } from '../cliente/sesion'
import { GestionMesas } from './caja/Mesas'
import { GestionPuntos } from './caja/PuntosVenta'

type Tema = 'claro' | 'oscuro' | 'sistema'

const CLAVE_TEMA = 'chipa-tia-tema'
const COLOR_BARRA = { light: '#b8001a', dark: '#c8102e' }

/** Sin elección guardada el tema es claro (también lo aplica el script de index.html antes del primer render). */
function leerTema(): Tema {
  try {
    const v = localStorage.getItem(CLAVE_TEMA)
    return v === 'oscuro' || v === 'sistema' ? v : 'claro'
  } catch {
    return 'claro'
  }
}

/** Aplica el tema al documento: «Seguir el sistema» quita el atributo y deja mandar a prefers-color-scheme. */
function aplicarTema(tema: Tema) {
  const raiz = document.documentElement
  if (tema === 'claro') raiz.dataset.theme = 'light'
  else if (tema === 'oscuro') raiz.dataset.theme = 'dark'
  else delete raiz.dataset.theme
  const oscuro = tema === 'oscuro' || (tema === 'sistema' && matchMedia('(prefers-color-scheme: dark)').matches)
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', oscuro ? COLOR_BARRA.dark : COLOR_BARRA.light)
}

const icono = (trazo: ReactNode) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {trazo}
  </svg>
)

const OPCIONES: { valor: Tema; nombre: string; icono: ReactNode }[] = [
  {
    valor: 'claro', nombre: 'Claro',
    icono: icono(<><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>),
  },
  {
    valor: 'oscuro', nombre: 'Oscuro',
    icono: icono(<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />),
  },
  {
    // «Seguir el sistema» y no «Como el celular» (Mati, 2026-12-20): se usa sobre todo en Windows; el ícono es un monitor.
    valor: 'sistema', nombre: 'Seguir el sistema',
    icono: icono(<><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></>),
  },
]

export default function Configuracion() {
  const usuario = useUsuario()
  const esDev = useEsDev()
  const administra = usuario.rol === 'admin' || esDev
  const [tema, setTema] = useState<Tema>(leerTema)

  const elegir = (t: Tema) => {
    setTema(t)
    aplicarTema(t)
    try {
      localStorage.setItem(CLAVE_TEMA, t)
    } catch {
      // sin almacenamiento: el tema vale hasta que se cierre la pestaña
    }
  }

  return (
    <div className="configuracion">
      <Volver titulo="Configuración" a="/" />
      <form className="tarjeta" onSubmit={(e) => e.preventDefault()}>
        <fieldset>
          <legend>Aspecto</legend>
          {OPCIONES.map((o) => (
            <label key={o.valor} className="opcion-tema">
              <input type="radio" name="tema" checked={tema === o.valor} onChange={() => elegir(o.valor)} />
              {o.icono}
              <span>{o.nombre}</span>
            </label>
          ))}
        </fieldset>
      </form>
      {administra && (
        <div className="tarjeta">
          <Link className="btn-discreto" to="/clave">Cambiar mi contraseña</Link>
        </div>
      )}
      {administra && (
        <div className="tarjeta">
          <p className="suave chico">Dónde cae cada dato sobre la hoja preimpresa, la numeración y el timbrado.</p>
          <Link className="btn-discreto" to="/caja?ver=factura">Factura preimpresa: márgenes y numeración</Link>
        </div>
      )}
      {esDev && <HerramientasDev />}
    </div>
  )
}

/** Lo que hace solo el usuario Dev: todo lo que se hace cada varios meses. */
export const LO_QUE_HACE_DEV = 'crear y borrar depósitos fríos y sucursales, agregar, desactivar y reactivar máquinas, crear cajas (puntos de venta) y crear mesas'

/** Herramientas de Dev: las cajas y las mesas del comedor (alta, nombre y baja). Depósitos y máquinas, en sus pantallas. */
function HerramientasDev() {
  return (
    <section className="tarjeta ajustes-avanzados">
      <h2>Herramientas de Dev</h2>
      <p className="suave chico">Como Dev podés {LO_QUE_HACE_DEV}. Los depósitos y las máquinas se manejan desde sus pantallas.</p>
      <GestionPuntos />
      <GestionMesas />
    </section>
  )
}
