// E10, G08, temperaturas fuera de rango, incidencias de máquinas y vencimientos de compras (M10): todos los avisos juntos, para el inicio de cada sector, el Resumen del
// administrador y del supervisor, y el correo. Cada uno ve solo los avisos de lo que tiene permiso de ver.
import { Hono } from 'hono'
import type { Alerta } from '../../shared/alertas'
import { puede, type Permiso } from '../../shared/permisos'
import type { SectorId } from '../../shared/tipos'
import { alertasLotes } from '../alertasLotes'
import type { BaseD1, Entorno, UsuarioSesion } from '../entorno'
import { sectorPara } from '../sesion'
import { alertasCaja } from './caja'
import { alertasCompras } from './compras'
import { alertasGastosFijos } from './finanzas'
import { alertasIncidencias } from './incidencias'
import { alertasLimpieza } from './limpieza'
import { alertasTemperatura } from './maquinas'

export const rutasAlertas = new Hono<Entorno>()

/**
 * Avisos de un sector (o de todos con null). Los lotes de materia prima son de Chipería. Con `quien`, solo los de lo
 * que puede ver (el correo diario no lo pasa: va al administrador, que ve todo).
 */
type Quien = Pick<UsuarioSesion, 'rol' | 'sectores' | 'puntos'>
const ADMIN: Quien = { rol: 'admin', sectores: [], puntos: [] }

export async function todasLasAlertas(db: BaseD1, sector: SectorId | null, quien: Quien = ADMIN): Promise<Alerta[]> {
  const ve = (p: Permiso) => puede(quien, p)
  const nada = Promise.resolve<Alerta[]>([])
  const conLotes = (sector === null || sector === 'chiperia') && ve('lotes.ver')
  const [caja, fijos, compras, lotes, limpieza, incidencias, temperaturas] = await Promise.all([
    ve('caja.operar') ? alertasCaja(db, quien) : nada,
    ve('ie.completo') ? alertasGastosFijos(db) : nada,
    ve('compras.pagar') ? alertasCompras(db) : nada,
    conLotes ? alertasLotes(db) : nada,
    ve('limpieza.ver') ? alertasLimpieza(db, sector) : nada,
    ve('maquinas.ver') ? alertasIncidencias(db, sector) : nada,
    ve('maquinas.ver') ? alertasTemperatura(db, sector) : nada,
  ])
  const todos = [...caja, ...fijos, ...compras, ...temperaturas, ...incidencias, ...lotes, ...limpieza]
  // En la vista de un sector (también el administrador mirando un sector), solo los avisos de ese sector: nada de
  // gastos fijos, caja ni pagos a proveedores (revisión 2026-11-30, M3).
  return sector ? todos.filter((a) => a.sector === sector) : todos
}

rutasAlertas.get('/alertas', async (c) => {
  const u = c.get('usuario')
  const sector = sectorPara(u, c.req.query('sector'))
  return c.json<Alerta[]>(await todasLasAlertas(c.env.DB, sector, u))
})
