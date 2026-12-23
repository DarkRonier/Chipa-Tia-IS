import { describe, expect, it } from 'vitest'
import { detalleFiltrosPDF, ENCABEZADOS_EXPORTACION, ENCABEZADOS_PDF, FILTRO_VACIO, filasExportacion, filaPDF, indexarCaja, productoConCodigo } from '../src/cliente/productos'
import type { Categoria, Maquina, Producto, ProductoVenta } from '../src/shared/tipos'
import { JPEG_1PX, nuevaPrueba, ok } from './ayuda'

describe('catálogos', () => {
  it('el encabezado del PDF solo identifica los filtros activos', () => {
    const nombres = { sector: () => 'Cocina', categoria: () => 'Bebidas', sectoresCategoria: () => [] }
    expect(detalleFiltrosPDF(FILTRO_VACIO, nombres)).toBe('')
    expect(detalleFiltrosPDF({ ...FILTRO_VACIO, tipo: 'materia_prima' }, nombres)).toBe('Tipo: Materia prima')
    expect(detalleFiltrosPDF({ ...FILTRO_VACIO, categoria: 'ninguna', texto: '  ' }, nombres)).toBe('Sin categoría')
    expect(detalleFiltrosPDF({ sector: 'cocina', tipo: 'reventa', categoria: 'beb', estado: 'activos', texto: ' agua ' }, nombres))
      .toBe('Sector: Cocina · Tipo: Venta directa · Categoría: Bebidas · Estado: Activos · Búsqueda: agua')
  })

  it('habilita las nuevas categorías comerciales solo en el frente y deja los insumos fuera de venta', async () => {
    const { sql } = await nuevaPrueba()
    const filas = await sql(`SELECT c.nombre, d.deposito_id AS deposito FROM categorias c
      LEFT JOIN deposito_categorias d ON d.categoria_id = c.id
      WHERE c.activo = 1 AND c.nombre IN ('Kiosco', 'Almacén', 'Tabaco y vapeadores', 'Bazar y recuerdos', 'Insumos internos')
      ORDER BY c.nombre`)
    expect(filas).toEqual([
      { nombre: 'Almacén', deposito: 'venta' }, { nombre: 'Bazar y recuerdos', deposito: 'venta' },
      { nombre: 'Insumos internos', deposito: null }, { nombre: 'Kiosco', deposito: 'venta' },
      { nombre: 'Tabaco y vapeadores', deposito: 'venta' },
    ])
  })

  it('el PDF separa la unidad y prioriza el mayor precio habitual, eventos y mayorista', async () => {
    const { entrar, pedir } = await nuevaPrueba()
    const [p] = ok(await pedir<Producto[]>(await entrar('admin'), 'GET', '/productos'))
    expect(ENCABEZADOS_PDF).toEqual(['Producto', 'Código', 'Categoría', 'Unidad', 'Precio de venta', 'Cantidad de alerta', 'IVA', 'Estado'])
    const casos: [number | null, number | null, number | null, number | null, string][] = [
      [5000, 3000, 9000, 10000, '5.000'], [3000, 5000, null, null, '5.000'],
      [null, 3000, 9000, null, '3.000'], [0, null, 9000, null, '0'],
      [null, null, 4000, 6000, '4.000'], [null, null, null, 6000, '6.000'], [null, null, null, null, ''],
    ]
    for (const [precioVenta, precioComedor, precioEventos, precioMayorista, esperado] of casos) {
      const fila = filaPDF({ ...p, unidad: 'kg', precioVenta, precioComedor, precioEventos, precioMayorista }, () => 'Prueba')
      expect(fila).toHaveLength(ENCABEZADOS_PDF.length)
      expect(fila.slice(2, 5)).toEqual(['Prueba', 'kg', esperado])
    }
  })

  it('exporta los precios especiales y la cantidad de alerta sin confundir cero con vacío', async () => {
    const { entrar, pedir } = await nuevaPrueba()
    const p = ok(await pedir<Producto>(await entrar('admin'), 'POST', '/productos', {
      sector: 'cocina', nombre: 'Masa de prueba', precioMayorista: 0, precioEventos: 15000, cantidadAlerta: 2.5,
    }))
    const [fila] = filasExportacion([p], { sector: id => id, categoria: id => id ?? '', sectoresCategoria: () => [] })
    expect(fila).toHaveLength(ENCABEZADOS_EXPORTACION.length)
    expect(Object.fromEntries(ENCABEZADOS_EXPORTACION.map((h, i) => [h, fila[i]]))).toMatchObject({
      'Precio mayorista': 'Gs. 0', 'Precio eventos': 'Gs. 15.000', 'Cantidad de alerta': '2,5', 'Precio frente': '', IVA: 'IVA 10 %',
    })
  })

  it('la alerta admite fracciones, se desactiva con cero y nunca puede ser negativa', async () => {
    const { entrar, pedir, sql } = await nuevaPrueba()
    const admin = await entrar('admin')
    const datos = { sector: 'cocina', nombre: 'Masa por kilo', unidad: 'kg' }
    const lista = async () => ok(await pedir<Producto[]>(admin, 'GET', '/productos'))
    expect((await lista())[0]).toMatchObject({ cantidadAlerta: 0, precioMayorista: null, precioEventos: null })
    expect((await pedir(admin, 'POST', '/productos', { ...datos, cantidadAlerta: -1 })).status).toBe(400)
    const p = ok(await pedir<Producto>(admin, 'POST', '/productos', { ...datos, cantidadAlerta: 2.5 }))
    const ruta = `/productos/${p.id}`
    expect((await lista()).find(x => x.id === p.id)?.cantidadAlerta).toBe(2.5)
    ok(await pedir(admin, 'PATCH', ruta, { cantidadAlerta: 0.001 }))
    for (const cantidadAlerta of [-0.1, 0.0001, null, 'abc']) {
      expect((await pedir(admin, 'PATCH', ruta, { cantidadAlerta })).status).toBe(400)
    }
    await expect(sql('UPDATE productos SET cantidad_alerta = -1 WHERE id = ?', p.id)).rejects.toThrow(/CHECK/)
    ok(await pedir(admin, 'PATCH', ruta, { cantidadAlerta: 0 }))
    expect((await lista()).find(x => x.id === p.id)?.cantidadAlerta).toBe(0)
  })

  it('guarda precios especiales solo con permiso de administración y no habilita las cajas', async () => {
    const { entrar, pedir } = await nuevaPrueba()
    const admin = await entrar('admin')
    const supervisor = await entrar('supervisor')
    const datos = { sector: 'cocina', nombre: 'Bandeja especial' }
    const precios = { precioMayorista: 12000, precioEventos: 15000 }
    for (const campo of Object.keys(precios)) {
      expect((await pedir(supervisor, 'POST', '/productos', { ...datos, [campo]: 0 })).status).toBe(403)
    }
    const p = ok(await pedir<Producto>(admin, 'POST', '/productos', { ...datos, ...precios, precioMayorista: '12.000' }))
    expect(p).toMatchObject({ ...precios, precioVenta: null, precioComedor: null })
    const ruta = `/productos/${p.id}`
    for (const campo of Object.keys(precios)) {
      expect((await pedir(supervisor, 'PATCH', ruta, { [campo]: null })).status).toBe(403)
      expect((await pedir(admin, 'PATCH', ruta, { [campo]: -1 })).status).toBe(400)
      expect((await pedir(admin, 'PATCH', ruta, { [campo]: 1.5 })).status).toBe(400)
    }
    ok(await pedir(supervisor, 'PATCH', ruta, { ...precios, unidad: 'paquetes' }))
    const listar = async () => ok(await pedir<Producto[]>(admin, 'GET', '/productos')).find(x => x.id === p.id)
    expect(await listar()).toMatchObject(precios)
    expect(ok(await pedir<ProductoVenta[]>(await entrar('cajero'), 'GET', '/ventas/productos')).some(x => x.id === p.id)).toBe(false)
    ok(await pedir(admin, 'PATCH', ruta, { precioMayorista: null, precioEventos: '' }))
    expect(await listar()).toMatchObject({ precioMayorista: null, precioEventos: null })
  })

  it('admin y dev cambian la portada de la categoría; caja la ve y el supervisor no la edita', async () => {
    const { entrar, pedir } = await nuevaPrueba()
    const admin = await entrar('admin')
    const dev = await entrar('dev')
    const supervisor = await entrar('supervisor')
    const caja = await entrar('cajero')
    const k = ok(await pedir<Categoria>(admin, 'POST', '/categorias', { nombre: 'Jugos', sectores: ['cocina'] }))
    const ruta = `/categorias/${k.id}/imagen`
    const foto = { foto: JPEG_1PX }
    const listar = async () => ok(await pedir<Categoria[]>(caja, 'GET', '/categorias')).find((x) => x.id === k.id)
    expect(k.imagen).toBeNull()
    expect((await pedir(caja, 'GET', ruta)).status).toBe(404)
    expect((await pedir(supervisor, 'PUT', ruta, foto)).status).toBe(403)
    expect((await pedir(caja, 'PUT', ruta, foto)).status).toBe(403)
    expect((await pedir(admin, 'PUT', ruta, { foto: 'no es una foto' })).status).toBe(400)
    const primera = ok(await pedir(admin, 'PUT', ruta, foto)).imagen
    expect(primera).toMatch(/^fotos\/categorias\//)
    expect(await listar()).toEqual({ ...k, imagen: primera })
    expect(ok(await pedir(caja, 'GET', ruta))).toEqual({ dataUrl: JPEG_1PX })
    expect((await pedir(supervisor, 'DELETE', ruta)).status).toBe(403)
    const otra = ok(await pedir(dev, 'PUT', ruta, foto)).imagen
    expect(otra).toMatch(/^fotos\/categorias\//)
    expect(otra).not.toBe(primera)
    expect(await listar()).toEqual({ ...k, imagen: otra })
    ok(await pedir(dev, 'DELETE', ruta))
    expect(await listar()).toEqual(k)
    expect((await pedir(caja, 'GET', ruta)).status).toBe(404)
  })

  it('el supervisor da de alta el producto y administración fija precios, IVA y un código único para caja', async () => {
    const p = await nuevaPrueba()
    const supervisor = await p.entrar('supervisor')
    const admin = await p.entrar('admin')
    const producto = { sector: 'cocina', nombre: 'Cocido frío' }
    const conPrecio = await p.pedir(supervisor, 'POST', '/productos', { ...producto, precioVenta: 5000 })
    expect(conPrecio.status).toBe(403)
    expect((await p.pedir(supervisor, 'POST', '/productos', { ...producto, iva: 5 })).status).toBe(403)
    expect((await p.pedir(supervisor, 'POST', '/productos', { ...producto, iva: 0 })).status).toBe(403)
    const insumo = { sector: 'cocina', tipo: 'materia_prima', nombre: 'Té negro', iva: 10 }
    expect(ok(await p.pedir<Producto>(supervisor, 'POST', '/productos', insumo)).iva).toBe(10)
    expect(ok(await p.pedir<Producto>(admin, 'POST', '/productos', { ...producto, nombre: 'Té frío', iva: 5 })).iva).toBe(5)
    const alta = await p.pedir<Producto>(supervisor, 'POST', '/productos', producto)
    expect(alta.body).toMatchObject({ ...producto, categoriaId: 'cat-otros', precioVenta: null, precioComedor: null, iva: 10 })

    const ruta = `/productos/${alta.body.id}`
    // La portada de la categoría es de administración, pero la foto del producto sigue a cargo del supervisor.
    const imagen = ok(await p.pedir<Producto>(supervisor, 'PUT', `${ruta}/imagen`, { foto: JPEG_1PX })).imagen
    expect(imagen).toMatch(/^fotos\/productos\//)
    expect(ok(await p.pedir(admin, 'GET', `${ruta}/imagen`))).toEqual({ dataUrl: JPEG_1PX })
    expect((await p.pedir(supervisor, 'PATCH', ruta, { precioComedor: 6000 })).status).toBe(403)
    expect((await p.pedir(supervisor, 'PATCH', ruta, { iva: 5 })).status).toBe(403)
    const venta = { precioVenta: 5000, precioComedor: 6000, iva: 5, codigo: '00Ab12' }
    expect((await p.pedir(admin, 'PATCH', ruta, venta)).body).toMatchObject(venta)
    const caja = await p.pedir<ProductoVenta[]>(await p.entrar('cajero'), 'GET', '/ventas/productos')
    expect(caja.body.find((x) => x.id === alta.body.id)).toMatchObject({ codigo: '00Ab12', precio: 5000, iva: 5, imagen })
    expect(ok(await p.pedir(supervisor, 'DELETE', `${ruta}/imagen`)).imagen).toBeNull()

    // La baja no libera el código, ni para otro sector ni cambiando las mayúsculas.
    expect((await p.pedir(admin, 'PATCH', ruta, { activo: false })).body.activo).toBe(false)
    const repetido = await p.pedir(admin, 'PATCH', '/productos/prod-chiperia-01', { codigo: '00aB12' })
    expect(repetido).toMatchObject({ status: 409, body: { error: { codigo: 'codigo_producto_repetido' } } })
    await expect(p.sql('UPDATE productos SET codigo = ? WHERE id = ?', '00AB12', 'prod-chiperia-01'))
      .rejects.toThrow(/CODIGO_PRODUCTO_REPETIDO/)
  })

  it('solo administración puede activar, desactivar y cambiar el control de stock de un producto', async () => {
    const { entrar, pedir } = await nuevaPrueba()
    const supervisor = await entrar('supervisor')
    const admin = await entrar('admin')
    const datos = { sector: 'cocina', nombre: 'Ensalada por kilo' }
    expect((await pedir(supervisor, 'POST', '/productos', { ...datos, sinStock: true })).status).toBe(403)
    const p = ok(await pedir<Producto>(supervisor, 'POST', '/productos', { ...datos, sinStock: false }))
    const ruta = `/productos/${p.id}`
    expect((await pedir(supervisor, 'PATCH', ruta, { activo: false })).status).toBe(403)
    expect((await pedir(supervisor, 'PATCH', ruta, { sinStock: true })).status).toBe(403)
    ok(await pedir(admin, 'PATCH', ruta, { activo: false, sinStock: true }))
    expect((await pedir(supervisor, 'PATCH', ruta, { activo: true })).status).toBe(403)
    expect((await pedir(supervisor, 'PATCH', ruta, { sinStock: false })).status).toBe(403)
    expect(ok(await pedir<Producto>(supervisor, 'PATCH', ruta, { codigo: 'ENS-KG' })))
      .toMatchObject({ codigo: 'ENS-KG', activo: false, sinStock: true })
    expect(ok(await pedir<Producto>(admin, 'PATCH', ruta, { activo: true, sinStock: false })))
      .toMatchObject({ activo: true, sinStock: false })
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
    const buscar = indexarCaja(lista)
    expect(buscar('')).toBe(lista)
    expect(buscar('CÓCIDO')).toEqual([cocido])

    expect(buscar(' 001ab' + String.fromCharCode(13))).toEqual([chipa])
    expect(buscar('paquete')).toEqual([paquete])
    expect(buscar('001234')).toEqual([cocido])
    expect(buscar('1234')).toEqual([])
    expect(buscar('0012')).toEqual([])

    // Al editar, solo se excluye al propio producto.
    expect(productoConCodigo(lista, '001AB', chipa.id)).toBeUndefined()
    expect(productoConCodigo(lista, '001AB', paquete.id)).toBe(chipa)

    // Una base anterior puede traer códigos repetidos: no se vende el primero por azar.
    const duplicado = { ...paquete, codigo: '001ab' }
    expect(indexarCaja([duplicado, chipa])('001Ab')).toEqual([])
  })
})
