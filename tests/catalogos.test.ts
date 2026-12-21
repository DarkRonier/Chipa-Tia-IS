import { describe, expect, it } from 'vitest'
import { buscarEnCaja, productoConCodigo } from '../src/cliente/productos'
import type { Maquina, Producto, ProductoVenta } from '../src/shared/tipos'
import { nuevaPrueba } from './ayuda'

describe('catálogos', () => {
  it('el supervisor da de alta el producto y administración fija precios, IVA y un código único para caja', async () => {
    const p = await nuevaPrueba()
    const supervisor = await p.entrar('supervisor')
    const admin = await p.entrar('admin')
    const producto = { sector: 'cocina', nombre: 'Cocido frío' }
    const conPrecio = await p.pedir(supervisor, 'POST', '/productos', { ...producto, precioVenta: 5000 })
    expect(conPrecio.status).toBe(403)
    const alta = await p.pedir<Producto>(supervisor, 'POST', '/productos', producto)
    expect(alta.body).toMatchObject({ ...producto, categoriaId: 'cat-otros', precioVenta: null, precioComedor: null, iva: 10 })

    const ruta = `/productos/${alta.body.id}`
    expect((await p.pedir(supervisor, 'PATCH', ruta, { precioComedor: 6000 })).status).toBe(403)
    expect((await p.pedir(supervisor, 'PATCH', ruta, { iva: 5 })).status).toBe(403)
    const venta = { precioVenta: 5000, precioComedor: 6000, iva: 5, codigo: '00Ab12' }
    expect((await p.pedir(admin, 'PATCH', ruta, venta)).body).toMatchObject(venta)
    const caja = await p.pedir<ProductoVenta[]>(await p.entrar('cajero'), 'GET', '/ventas/productos')
    expect(caja.body.find((x) => x.id === alta.body.id)).toMatchObject({ codigo: '00Ab12', precio: 5000, iva: 5 })

    // La baja no libera el código, ni para otro sector ni cambiando las mayúsculas.
    expect((await p.pedir(admin, 'PATCH', ruta, { activo: false })).body.activo).toBe(false)
    const repetido = await p.pedir(admin, 'PATCH', '/productos/prod-chiperia-01', { codigo: '00aB12' })
    expect(repetido).toMatchObject({ status: 409, body: { error: { codigo: 'codigo_producto_repetido' } } })
    await expect(p.sql('UPDATE productos SET codigo = ? WHERE id = ?', '00AB12', 'prod-chiperia-01'))
      .rejects.toThrow(/CODIGO_PRODUCTO_REPETIDO/)
  })

  it('dev da de alta y baja máquinas; administración ajusta el rango y solo puede reutilizar números libres', async () => {
    const p = await nuevaPrueba()
    const dev = await p.entrar('dev')
    const admin = await p.entrar('admin')
    const cocina = await p.entrar('cocina')
    const heladera = { sector: 'cocina', nombre: 'Heladera de bebidas', tipo: 'heladera', tempMin: 0, tempMax: 5 }
    expect((await p.pedir(admin, 'POST', '/maquinas', heladera)).status).toBe(403)
    const alta = await p.pedir<Maquina>(dev, 'POST', '/maquinas', heladera)
    expect(alta.body).toMatchObject({ ...heladera, numero: 8, activo: true })

    const ruta = `/maquinas/${alta.body.id}`
    expect((await p.pedir(admin, 'PATCH', ruta, { tempMin: 6 })).status).toBe(400)
    expect((await p.pedir(admin, 'PATCH', ruta, { tempMin: 1 })).body).toMatchObject({ tempMin: 1, tempMax: 5 })
    const anterior = '/maquinas/maq-cocina-2'
    expect((await p.pedir(admin, 'PATCH', ruta, { numero: 2 })).status).toBe(409)
    expect((await p.pedir(admin, 'PATCH', anterior, { activo: false })).status).toBe(403)
    expect((await p.pedir(dev, 'PATCH', anterior, { activo: false })).body.activo).toBe(false)
    expect((await p.pedir(admin, 'PATCH', ruta, { numero: 2 })).status).toBe(200)
    expect((await p.pedir(dev, 'PATCH', anterior, { activo: true })).status).toBe(409)

    const lista = await p.pedir<Maquina[]>(cocina, 'GET', '/maquinas')
    expect(lista.body.filter((m) => m.numero === 2)).toMatchObject([{ id: alta.body.id, tempMin: 1, tempMax: 5 }])
  })

  it('caja prioriza el código exacto sobre nombres y prefijos y no elige entre dos coincidencias exactas', () => {
    const chipa = { id: 'chipa', nombre: 'Chipa tradicional', codigo: '001Ab' }
    const paquete = { id: 'paquete', nombre: 'Paquete 001Ab', codigo: '001Ab2' }
    const cocido = { id: 'cocido', nombre: 'Cocido negro', codigo: '001234' }
    const lista = [paquete, chipa, cocido]

    expect(buscarEnCaja(lista, ' 001ab\r')).toEqual([chipa])
    expect(buscarEnCaja(lista, 'paquete')).toEqual([paquete])
    expect(buscarEnCaja(lista, '001234')).toEqual([cocido])
    expect(buscarEnCaja(lista, '1234')).toEqual([])
    expect(buscarEnCaja(lista, '0012')).toEqual([])

    // Al editar, solo se excluye al propio producto.
    expect(productoConCodigo(lista, '001AB', chipa.id)).toBeUndefined()
    expect(productoConCodigo(lista, '001AB', paquete.id)).toBe(chipa)

    // Una base anterior puede traer códigos repetidos: no se vende el primero por azar.
    const duplicado = { ...paquete, codigo: '001ab' }
    expect(buscarEnCaja([duplicado, chipa], '001Ab')).toEqual([])
  })
})
