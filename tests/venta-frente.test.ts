import { describe, expect, it, vi } from 'vitest'
import { descuentoFrente, limitarPorcentaje, leerBorradorVenta } from '../src/cliente/borrador-venta'
import { JPEG_1PX, nuevaPrueba } from './ayuda'
import type { Producto, ProductoVenta } from '../src/shared/tipos'

const id = 'prod-chiperia-01'

describe('Caja del frente', () => {
  it('entrega la categoría y la referencia de la foto que puede abrir el vendedor', async () => {
    const p = await nuevaPrueba({ MODO_DEMO: '1' })
    const admin = await p.entrar('admin')
    await p.pedir(admin, 'PATCH', `/productos/${id}`, { precioVenta: 3000 })
    const foto = await p.pedir<Producto>(admin, 'PUT', `/productos/${id}/imagen`, { foto: JPEG_1PX })
    expect(foto.status).toBe(200)
    const vendedor = await p.entrar('cajero')
    const lista = await p.pedir<ProductoVenta[]>(vendedor, 'GET', '/ventas/productos?punto=frente')
    expect(lista.body.find((x) => x.id === id)).toMatchObject({ categoriaId: foto.body.categoriaId, imagen: foto.body.imagen })
    expect((await p.pedir(vendedor, 'GET', `/productos/${id}/imagen`)).body.dataUrl).toBe(JPEG_1PX)
  })

  it('busca por nombre y/o RUC solo en su punto sin repetir clientes ni incluir Varios', async () => {
    const p = await nuevaPrueba()
    const admin = await p.entrar('admin')
    await p.pedir(admin, 'PATCH', `/productos/${id}`, { precioVenta: 3000 })
    const vendedor = await p.entrar('cajero')
    await p.pedir(vendedor, 'POST', '/caja/abrir', { fondoInicial: 0 })
    for (const nombre of ['Ana López', 'Ana López', 'Varios']) {
      const r = await p.pedir(vendedor, 'POST', '/ventas', {
        items: [{ productoId: id, cantidad: 1 }], medio: 'efectivo', clienteNombre: nombre,
        clienteRuc: nombre === 'Varios' ? '1' : '001234-5', clienteDireccion: 'Centro',
      })
      expect(r.status).toBe(200)
    }
    const duplicado = await p.pedir(vendedor, 'POST', '/ventas/clientes/nuevo', { nombre: 'Ana', ruc: '0012345' })
    expect(duplicado.status).toBe(409)
    const ruta = '/ventas/clientes?punto=frente'
    for (const buscar of ['lopez', '0012345', 'Ana 1234-5']) {
      expect((await p.pedir(vendedor, 'POST', ruta, { buscar })).body).toEqual([
        { nombre: 'Ana López', ruc: '001234-5', direccion: 'Centro' },
      ])
    }
    for (const buscar of ['varios', '', '%_']) expect((await p.pedir(vendedor, 'POST', ruta, { buscar })).body).toEqual([])
    expect((await p.pedir(admin, 'POST', ruta, { buscar: 'Ana' })).status).toBe(403)
    expect((await p.pedir(vendedor, 'POST', '/ventas/clientes?punto=comedor', { buscar: 'Ana' })).status).toBe(403)
  })

  it('guarda antes de cobrar, busca por nombre o RUC y evita altas simultáneas del mismo documento', async () => {
    const p = await nuevaPrueba()
    const vendedor = await p.entrar('cajero')
    const ruta = '/ventas/clientes?punto=frente'
    const alta = (ruc: string) => p.pedir(vendedor, 'POST', '/ventas/clientes/nuevo?punto=frente', { nombre: '  María Díaz ', ruc })
    const altas = await Promise.all([alta('001.234-5'), alta('0012345')])
    expect(altas.map((r) => r.status).sort()).toEqual([200, 409])
    const cliente = altas.find((r) => r.status === 200)!.body
    expect(cliente).toMatchObject({ nombre: 'María Díaz', direccion: '' })
    for (const buscar of ['diaz', '0012345', 'Maria 234-5']) {
      expect((await p.pedir(vendedor, 'POST', ruta, { buscar })).body).toEqual([cliente])
    }
    expect((await alta('001 234-5')).status).toBe(409)
    expect((await alta('1')).status).toBe(409)
    for (const ruc of ['', '   ', '--', 'a/b']) expect((await alta(ruc)).status).toBe(400)
    expect((await p.pedir(vendedor, 'POST', '/ventas/clientes/nuevo', { nombre: ' ', ruc: '23456' })).status).toBe(400)
    for (const usuario of ['comedor', 'admin']) {
      const r = await p.pedir(await p.entrar(usuario), 'POST', '/ventas/clientes/nuevo', { nombre: 'Otra', ruc: '987' })
      expect(r.status).toBe(403)
    }
    expect(await p.sql('SELECT nombre FROM clientes')).toEqual([{ nombre: 'María Díaz' }])
    expect(await p.sql('SELECT id FROM ventas')).toEqual([])
  })

  it('limita el porcentaje y redondea una sola vez sobre toda la venta', () => {
    expect([-2, 0, 10, 20, 12.5, 105].map(limitarPorcentaje)).toEqual([0, 0, 10, 20, 12.5, 100])
    expect(descuentoFrente(3005, 10)).toBe(301)
    expect(descuentoFrente(6000, 12.5)).toBe(750)
    expect(descuentoFrente(6000, 120)).toBe(6000)
  })

  it('recupera porcentajes sin convertir importes de borradores anteriores en porcentajes', () => {
    const b = { carrito: [[id, 1]], platos: [], descuento: 1000 }
    vi.stubGlobal('localStorage', { getItem: () => JSON.stringify(b) })
    expect(leerBorradorVenta('venta')?.porcentaje).toBeUndefined()
    Object.assign(b, { porcentaje: 0, personalizado: true, motivoDescuento: 'Precio normal' })
    expect(leerBorradorVenta('venta')).toMatchObject({ porcentaje: 0, personalizado: true, motivoDescuento: 'Precio normal' })
    Object.assign(b, { porcentaje: 20 })
    expect(leerBorradorVenta('venta')?.porcentaje).toBe(20)
  })
})
