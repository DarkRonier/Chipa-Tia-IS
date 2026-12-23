import { describe, expect, it } from 'vitest'
import { menuDe } from '../src/cliente/menu'
import { permisosDe, puede, type Permiso, type Quien } from '../src/shared/permisos'
import type { Auditoria, Producto, Sucursal, Usuario } from '../src/shared/tipos'
import { JPEG_1PX, nuevaPrueba } from './ayuda'

describe('permisos y seguridad', () => {
  it('el menú ofrece las pantallas de cada función solo a los roles autorizados', () => {
    const perfiles: Quien[] = [
      { rol: 'dev' },
      { rol: 'admin' },
      { rol: 'supervisor' },
      { rol: 'productor', sectores: ['cocina'] },
      { rol: 'vendedor', puntos: ['frente'] },
    ]
    const conPermiso = (permiso: Permiso) => perfiles.filter((q) => puede(q, permiso)).map((q) => q.rol)
    const conAcceso = (ruta: string) => perfiles
      .filter((q) => menuDe(q, false).some((grupo) => grupo.opciones.some((opcion) => opcion.a === ruta)))
      .map((q) => q.rol)

    expect(conAcceso('/sector/envio')).toEqual(conPermiso('stock.mover'))
    expect(menuDe({ rol: 'admin' }, false).flatMap((g) => g.opciones).filter((o) => o.icono === 'envio'))
      .toEqual([{ a: '/sector/envio', texto: 'Envío a sucursal', icono: 'envio' }])
    expect(conPermiso('usuarios.gestionar')).toEqual(['dev', 'admin'])
    expect(conAcceso('/admin/usuarios')).toEqual(conPermiso('usuarios.gestionar'))
    expect(conPermiso('clientes.gestionar')).toEqual(['dev', 'admin', 'supervisor'])
    expect(conAcceso('/admin/clientes')).toEqual(conPermiso('clientes.gestionar'))
    expect(conPermiso('caja.revisar')).toEqual(['dev', 'admin'])
    expect(permisosDe({ rol: 'dev' })).toEqual(expect.arrayContaining([...permisosDe({ rol: 'admin' })]))
    expect(conPermiso('trazabilidad.ver')).toEqual(['dev', 'admin', 'supervisor'])
    expect(conAcceso('/trazabilidad')).toEqual(conPermiso('trazabilidad.ver'))
    expect(conPermiso('produccion.cargar')).toEqual(['productor'])
    expect(conAcceso('/sector/produccion')).toEqual(conPermiso('produccion.cargar'))
    expect(conPermiso('caja.operar')).toEqual(['dev', 'admin', 'vendedor'])
    expect(conAcceso('/caja')).toEqual(conPermiso('caja.operar'))
    expect(conAcceso('/mesas')).toEqual([])
    for (const punto of ['comedor', 'comedor-2']) {
      const menu = menuDe({ rol: 'vendedor', puntos: [punto] }, false)
      expect(menu.flatMap((g) => g.opciones.map((o) => o.a))).toEqual(['/caja', '/mesas', '/depositos'])
    }
  })

  it('X-Sector y el punto de caja no amplían el alcance asignado al operador', async () => {
    const p = await nuevaPrueba()
    const admin = await p.entrar('admin')
    const asignacion = await p.pedir(admin, 'PATCH', '/usuarios/usr-chipitas', { sectores: ['chipitas', 'panaderia'] })
    expect(asignacion.status).toBe(200)
    const productor = await p.entrar('sticks')
    const harina = await p.pedir<Producto>(admin, 'POST', '/productos', {
      nombre: 'Harina de trigo', sector: 'panaderia', tipo: 'materia_prima', unidad: 'kg',
    })
    expect(harina.status).toBe(200)
    const carga = await p.pedir(productor, 'POST', '/producciones', {
      turno: 'dia',
      items: [{ productoId: 'prod-panaderia-01', cocinado: 10, guardado: 0 }],
      materiaPrima: [{ productoId: harina.body.id, cantidad: 1 }],
    }, { 'X-Sector': 'panaderia' })
    expect(carga).toMatchObject({ status: 200, body: { sector: 'panaderia' } })

    const ajeno = await p.pedir<Producto[]>(productor, 'GET', '/productos', undefined, { 'X-Sector': 'cocina' })
    const elaborados = ajeno.body.filter((producto) => producto.tipo === 'elaborado')
    expect(new Set(elaborados.map((producto) => producto.sector))).toEqual(new Set(['chipitas']))
    expect((await p.pedir(productor, 'GET', '/productos?sector=cocina')).status).toBe(403)

    const vendedor = await p.entrar('cajero')
    const apertura = await p.pedir(vendedor, 'POST', '/caja/abrir', { fondoInicial: 1000 })
    expect(apertura).toMatchObject({ status: 200, body: { punto: 'frente' } })
    expect((await p.pedir(vendedor, 'GET', '/caja?punto=comedor')).status).toBe(403)
    expect((await p.pedir(vendedor, 'POST', '/caja/abrir?punto=comedor', { fondoInicial: 1000 })).status).toBe(403)
  })

  it('solo dev crea sucursales y el administrador puede renombrarlas pero no desactivarlas', async () => {
    const p = await nuevaPrueba()
    const dev = await p.entrar('dev')
    const admin = await p.entrar('admin')
    const supervisor = await p.entrar('supervisor')
    const nueva = { nombre: 'Terminal' }
    expect((await p.pedir(admin, 'POST', '/sucursales', nueva)).status).toBe(403)
    const alta = await p.pedir<Sucursal>(dev, 'POST', '/sucursales', nueva)
    expect(alta.status).toBe(200)

    const ruta = `/sucursales/${alta.body.id}`
    const cambio = { nombre: 'Terminal Norte' }
    expect((await p.pedir(supervisor, 'PATCH', ruta, cambio)).status).toBe(403)
    expect((await p.pedir(admin, 'PATCH', ruta, cambio)).status).toBe(200)
    expect((await p.pedir(admin, 'PATCH', ruta, { activo: false })).status).toBe(403)

    const lista = await p.pedir<Sucursal[]>(supervisor, 'GET', '/sucursales')
    expect(lista.body).toContainEqual({ id: alta.body.id, nombre: cambio.nombre, activo: true })
  })

  it('rechaza fotos demasiado grandes o con formato falso antes de guardar la lectura', async () => {
    const p = await nuevaPrueba()
    const cocina = await p.entrar('cocina')
    const lectura = { maquinaId: 'maq-cocina-1', momento: 'inicio', estado: 'funciona', temperatura: 3 }
    const enorme = await p.pedir(cocina, 'POST', '/lecturas', {
      ...lectura, foto: 'data:image/jpeg;base64,' + 'A'.repeat(3 * 1024 * 1024),
    })
    expect(enorme).toMatchObject({ status: 413, body: { error: { codigo: 'demasiado_grande' } } })

    const falsa = await p.pedir(cocina, 'POST', '/lecturas', {
      ...lectura, foto: `data:image/jpeg;base64,${btoa('<svg></svg>')}`,
    })
    expect(falsa.status).toBe(400)
    expect(falsa.body.error.mensaje).toMatch(/foto/)
    expect(await p.sql('SELECT 1 FROM lecturas')).toEqual([])
    expect(await p.sql('SELECT 1 FROM archivos')).toEqual([])

    const valida = await p.pedir(cocina, 'POST', '/lecturas', { ...lectura, foto: JPEG_1PX })
    expect(valida.status).toBe(200)
  })

  it('restablecer una clave deja constancia sin exponer credenciales en usuarios ni auditoría', async () => {
    const p = await nuevaPrueba()
    const admin = await p.entrar('admin')
    const clave = 'temporal-de-cocina'
    const cambio = await p.pedir(admin, 'POST', '/usuarios/usr-cocina/clave', { clave })
    expect(cambio.status).toBe(200)
    const cocina = await p.entrar('cocina', clave)
    const perfil = await p.pedir<Usuario>(cocina, 'GET', '/auth/yo')
    expect(perfil.body).toMatchObject({ id: 'usr-cocina', debeCambiarClave: false })

    const usuarios = await p.pedir<Usuario[]>(admin, 'GET', '/usuarios')
    expect(usuarios.body).toContainEqual(expect.objectContaining({ id: 'usr-cocina' }))
    const auditoria = await p.pedir<Auditoria[]>(admin, 'GET', '/auditoria?tabla=usuarios')
    expect(auditoria.body).toContainEqual(expect.objectContaining({
      accion: 'restablecer_clave', registroId: 'usr-cocina', usuarioId: 'usr-admin',
    }))

    const salidas = JSON.stringify([cambio.body, perfil.body, usuarios.body, auditoria.body])
    expect(salidas).not.toContain(clave)
    expect(salidas).not.toMatch(/clave_?hash|token_?hash|pbkdf2\$|[a-f0-9]{64}/i)
  })
})
