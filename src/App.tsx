import { Navigate, Route, Routes } from 'react-router-dom'
import { lazy, type ReactElement } from 'react'
import { useSesion } from './cliente/sesion'
import { inicioDe, puede, veAdministracion, type Permiso } from './shared/permisos'
import { Cargando } from './components/Estado'
import Layout, { RecordarEnlaceReporte } from './components/Layout'
import Login from './pages/Login'
import CambiarClave from './pages/CambiarClave'

const Configuracion = lazy(() => import('./pages/Configuracion'))
const InicioSector = lazy(() => import('./pages/sector/Inicio'))
const Produccion = lazy(() => import('./pages/sector/Produccion'))
const Depositos = lazy(() => import('./pages/Depositos'))
const Salida = lazy(() => import('./pages/sector/Salida'))
const Envio = lazy(() => import('./pages/sector/Envio'))
const Historial = lazy(() => import('./pages/sector/Historial'))
const Maquinas = lazy(() => import('./pages/sector/Maquinas'))
const LimpiezaPage = lazy(() => import('./pages/sector/Limpieza'))
const Lotes = lazy(() => import('./pages/sector/Lotes'))
const Trazabilidad = lazy(() => import('./pages/sector/Trazabilidad'))
const Resumen = lazy(() => import('./pages/admin/Resumen'))
const Usuarios = lazy(() => import('./pages/admin/Usuarios'))
const Catalogos = lazy(() => import('./pages/admin/Catalogos'))
const Mantenimiento = lazy(() => import('./pages/admin/Mantenimiento'))
const PaginaProductos = lazy(() => import('./pages/admin/Productos').then((m) => ({ default: m.PaginaProductos })))
const Registros = lazy(() => import('./pages/admin/Registros'))
const Controles = lazy(() => import('./pages/admin/Controles'))
const Reportes = lazy(() => import('./pages/admin/Reportes'))
const Datos = lazy(() => import('./pages/admin/Datos'))
const Caja = lazy(() => import('./pages/caja/Caja'))
const StockCaja = lazy(() => import('./pages/caja/StockCaja'))
const Finanzas = lazy(() => import('./pages/finanzas/Finanzas'))
const Compras = lazy(() => import('./pages/compras/Compras'))
const NuevaCompra = lazy(() => import('./pages/compras/Compras').then((m) => ({ default: m.NuevaCompra })))
const PaginaCuentaProveedor = lazy(() => import('./pages/compras/Compras').then((m) => ({ default: m.PaginaCuentaProveedor })))
const PaginaProveedores = lazy(() => import('./pages/compras/Compras').then((m) => ({ default: m.PaginaProveedores })))
const Clientes = lazy(() => import('./pages/caja/Clientes'))

export default function App() {
  const { usuario, cargando } = useSesion()
  if (cargando) return <div className="login"><Cargando /></div>
  if (!usuario) {
    return (
      <>
        {/* El enlace del correo (H04) abre el reporte después de entrar. */}
        <RecordarEnlaceReporte />
        <Routes>
          <Route path="*" element={<Login />} />
        </Routes>
      </>
    )
  }
  if (usuario.debeCambiarClave) return <CambiarClave />
  const p = (permiso: Permiso) => puede(usuario, permiso)
  // Cada pantalla se monta solo si el rol tiene el permiso (src/shared/permisos.ts); si no, vuelve a su inicio.
  const ruta = (path: string, permiso: Permiso | Permiso[], element: ReactElement) =>
    ([] as Permiso[]).concat(permiso).every(p) ? <Route key={path} path={path} element={element} /> : null
  // Pantallas de administración: además del permiso, solo administrador y supervisor (revisión 2026-11-30, I6). Los
  // sectores ven lo suyo por /sector/…; las cajas, solo la caja.
  const admin = (path: string, permiso: Permiso, element: ReactElement) => (veAdministracion(usuario) ? ruta(path, permiso, element) : null)
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Navigate to={inicioDe(usuario.rol)} replace />} />
        {/* Inicio del sector: los sectores y el administrador (que trabaja en cualquier sector, ver `entraASector`).
            Registrar producción, solo los sectores (Mati, 2026-11-30). */}
        {ruta('sector', 'stock.mover', <InicioSector />)}
        {ruta('sector/produccion', 'produccion.cargar', <Produccion />)}
        {/* Las cajas (Mati, 10/12) ven en /depositos solo el stock de su depósito, en solo lectura. */}
        {p('stock.ver') ? ruta('depositos', 'stock.ver', <Depositos />) : ruta('depositos', 'stock.ver_caja', <StockCaja />)}
        {/* Las pantallas de stock de antes ahora son Depósitos. */}
        <Route path="sector/stock" element={<Navigate to="/depositos" replace />} />
        <Route path="admin/stock" element={<Navigate to="/depositos" replace />} />
        {ruta('sector/salida', 'stock.mover', <Salida />)}
        {ruta('sector/envio', 'stock.mover', <Envio />)}
        {ruta('sector/historial', 'historial.ver', <Historial />)}
        {/* «Mis cargas»: lo que cargó el sector, con la corrección de lo propio y reciente. */}
        {ruta('sector/registros', 'produccion.corregir_propia', <Registros />)}
        {ruta('sector/maquinas', 'maquinas.ver', <Maquinas />)}
        {ruta('sector/limpieza', 'limpieza.cargar', <LimpiezaPage />)}
        {ruta('sector/lotes', 'lotes.ver', <Lotes />)}
        {ruta('trazabilidad', 'trazabilidad.ver', <Trazabilidad />)}
        <Route path="clave" element={<CambiarClave />} />
        <Route path="configuracion" element={<Configuracion />} />
        {ruta('admin', 'reportes.ver', <Resumen />)}
        {ruta('admin/usuarios', 'usuarios.gestionar', <Usuarios />)}
        {admin('admin/clientes', 'clientes.gestionar', <Clientes />)}
        {ruta('admin/productos', 'productos.editar', <PaginaProductos />)}
        {ruta('admin/catalogos', 'catalogos.editar', <Catalogos />)}
        {ruta('admin/mantenimiento', 'catalogos.editar', <Mantenimiento />)}
        {admin('admin/registros', 'produccion.ver', <Registros />)}
        {admin('admin/controles', 'limpieza.controlar', <Controles />)}
        {admin('admin/historial', 'historial.ver', <Historial />)}
        {ruta('admin/reportes', 'reportes.ver', <Reportes />)}
        {ruta('admin/datos', 'datos.gestionar', <Datos />)}
        {ruta('compras', 'compras.registrar', <Compras />)}
        {ruta('compras/nueva', 'compras.registrar', <NuevaCompra />)}
        {ruta('proveedores', 'proveedores.gestionar', <PaginaProveedores />)}
        {ruta('proveedores/:id', ['proveedores.gestionar', 'reportes.compras'], <PaginaCuentaProveedor />)}
        {ruta('caja', 'caja.operar', <Caja />)}
        {ruta('mesas', ['caja.operar', 'mesas.operar'], <Caja enMesas />)}
        {(p('ie.completo') || p('ie.egresos_proveedores')) && <Route path="finanzas" element={<Finanzas />} />}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
