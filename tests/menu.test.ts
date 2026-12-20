// Barra lateral: qué opciones ve cada rol. El menú nunca ofrece una pantalla que la ruta no deja abrir (App.tsx).
import { describe, expect, it } from 'vitest'
import { menuDe } from '../src/cliente/menu'
import { inicioDe, puede, type Permiso } from '../src/shared/permisos'
import { PERFILES, q, type Perfil } from './quien'

/** Permisos que pide cada ruta en App.tsx. */
const RUTAS: Record<string, Permiso[][]> = {
  '/sector': [['stock.mover']],
  '/sector/produccion': [['produccion.cargar']],
  // El cajero y la caja del comedor abren ahí solo el stock de su caja (Mati, 10/12).
  '/depositos': [['stock.ver'], ['stock.ver_caja']],
  '/sector/salida': [['stock.mover']],
  '/sector/envio': [['stock.mover']],
  '/sector/historial': [['historial.ver']],
  '/sector/registros': [['produccion.corregir_propia']],
  '/sector/maquinas': [['maquinas.ver']],
  '/sector/limpieza': [['limpieza.cargar']],
  '/sector/lotes': [['lotes.ver']],
  '/trazabilidad': [['trazabilidad.ver']],
  '/admin': [['reportes.ver']],
  '/admin/usuarios': [['usuarios.gestionar']],
  '/admin/productos': [['productos.editar']],
  '/admin/catalogos': [['catalogos.editar']],
  '/admin/mantenimiento': [['catalogos.editar']],
  '/admin/registros': [['produccion.ver']],
  '/admin/controles': [['limpieza.controlar']],
  '/admin/historial': [['historial.ver']],
  '/admin/reportes': [['reportes.ver']],
  '/admin/datos': [['datos.gestionar']],
  '/compras': [['compras.registrar']],
  '/proveedores': [['proveedores.gestionar']],
  '/caja': [['caja.operar']],
  // Alcanza con cualquiera de los dos.
  '/finanzas': [['ie.completo'], ['ie.egresos_proveedores']],
}

const SECTORES = [
  { id: 'chiperia', nombre: 'Chipería' }, { id: 'chipitas', nombre: 'Chipitas' },
  { id: 'panaderia', nombre: 'Panadería' }, { id: 'cocina', nombre: 'Cocina y buffet' },
] as const
const sinQuery = (a: string) => a.split('?')[0]
const rutas = (rol: Perfil, conLotes = true) => [...new Set(menuDe(q(rol), conLotes, [...SECTORES]).flatMap((g) => g.opciones.map((o) => sinQuery(o.a))))]
const textos = (rol: Perfil, conLotes = true) => menuDe(q(rol), conLotes, [...SECTORES]).flatMap((g) => g.opciones.map((o) => o.texto))

describe('menú lateral', () => {
  it('cada rol ve solo pantallas que puede abrir, sin repetidas y con su inicio', () => {
    for (const rol of PERFILES) {
      const lista = rutas(rol)
      const sinSectores = menuDe(q(rol), true, [...SECTORES]).flatMap((g) => g.opciones.filter((o) => !o.sector).map((o) => o.a))
      expect(lista.length).toBeGreaterThan(0)
      expect(new Set(sinSectores).size).toBe(sinSectores.length)
      expect(lista).toContain(inicioDe(q(rol).rol))
      for (const a of lista) {
        const opciones = RUTAS[a]
        expect(opciones, `${a} no está en la tabla de rutas`).toBeDefined()
        expect(opciones.some((ps) => ps.every((p) => puede(q(rol), p))), `${rol} no puede abrir ${a}`).toBe(true)
      }
      for (const g of menuDe(q(rol), true)) expect(g.opciones.length).toBeGreaterThan(0)
    }
  })

  it('el administrador ve todo: gestión, finanzas completas y la vista del sector', () => {
    const t = textos('admin')
    for (const x of ['Resumen', 'Producción', 'Depósitos', 'Caja', 'Compras', 'Proveedores', 'Finanzas', 'Reportes', 'Productos', 'Catálogos', 'Mantenimiento', 'Usuarios', 'Datos']) {
      expect(t).toContain(x)
    }
    // La producción la registra cada sector (Mati, 2026-11-30): el administrador la ve, pero no la carga.
    expect(t).not.toContain('Registrar producción')
    expect(rutas('admin')).not.toContain('/sector/produccion')
  })

  it('Administración va primero, con el Resumen adentro como primera opción', () => {
    for (const rol of ['admin', 'supervisor'] as const) {
      const [primero] = menuDe(q(rol), true, [...SECTORES])
      expect(primero.titulo).toBe('Administración')
      expect(primero.opciones[0].texto).toBe('Resumen')
    }
    expect(menuDe(q('admin'), true, [...SECTORES]).map((g) => g.titulo)).not.toContain('General')
  })

  it('el administrador tiene una entrada por cada sector, que lleva a su vista; ya no hay «Vista del sector»', () => {
    const grupo = menuDe(q('admin'), true, [...SECTORES]).find((g) => g.titulo === 'Sectores')!
    expect(grupo.opciones.map((o) => [o.texto, o.a, o.sector])).toEqual(SECTORES.map((s) => [s.nombre, '/sector', s.id]))
    expect(textos('admin')).not.toContain('Vista del sector')
  })

  it('Productos, Catálogos y Mantenimiento son pantallas separadas, cada una con su acceso', () => {
    const opciones = menuDe(q('admin'), true, [...SECTORES]).flatMap((g) => g.opciones)
    const a = (texto: string) => opciones.find((o) => o.texto === texto)?.a
    expect(a('Productos')).toBe('/admin/productos')
    expect(a('Catálogos')).toBe('/admin/catalogos')
    expect(a('Mantenimiento')).toBe('/admin/mantenimiento')
  })

  it('el supervisor no ve gestión ni caja; de ingresos y egresos solo «Egresos»', () => {
    const t = textos('supervisor')
    expect(t).toContain('Egresos')
    expect(t).toContain('Compras')
    // Productos sí (Mati, 2026-11-30): en Administración, como el administrador.
    expect(menuDe(q('supervisor'), false).find((g) => g.titulo === 'Administración')?.opciones.map((o) => o.texto)).toContain('Productos')
    for (const x of ['Finanzas', 'Caja', 'Usuarios', 'Catálogos', 'Mantenimiento', 'Datos', 'Chipería']) expect(t).not.toContain(x)
  })

  it('el cajero y la caja del comedor ven la caja y «Stock de mi caja» (no Depósitos completo; Mati, 10/12)', () => {
    for (const rol of ['cajero', 'caja_comedor'] as const) {
      expect(rutas(rol)).toEqual(['/caja', '/depositos'])
      expect(textos(rol)).toEqual(['Caja', 'Stock de mi caja'])
      expect(puede(q(rol), 'stock.ver')).toBe(false)
    }
    // El administrador y el supervisor siguen viendo «Depósitos» (la pantalla completa), no «Stock de mi caja».
    for (const rol of ['admin', 'supervisor'] as const) expect(textos(rol)).not.toContain('Stock de mi caja')
  })

  it('Depósitos está en los accesos de Producción', () => {
    for (const rol of ['admin', 'supervisor'] as const) {
      const grupo = menuDe(q(rol), true, [...SECTORES]).find((g) => g.titulo === 'Producción')!
      expect(grupo.opciones.find((o) => o.texto === 'Depósitos')?.a).toBe('/depositos')
    }
    expect(rutas('chipitas', false)).toContain('/depositos')
  })

  it('solo administración, supervisión y dev ven Trazabilidad', () => {
    for (const rol of PERFILES) {
      expect(rutas(rol).includes('/trazabilidad'), rol).toBe(['admin', 'supervisor', 'dev'].includes(rol))
    }
  })

  it('un sector ve sus tareas y lotes si corresponde', () => {
    expect(rutas('chiperia', true)).toEqual(expect.arrayContaining(['/sector/lotes', '/compras']))
    for (const s of ['chipitas', 'panaderia', 'cocina'] as const) {
      const lista = rutas(s, false)
      expect(lista).not.toContain('/sector/lotes')
      expect(lista).not.toContain('/trazabilidad')
      expect(lista).toContain('/sector/produccion')
      expect(lista).not.toContain('/admin')
    }
  })
})
