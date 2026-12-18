// Categorías de productos nuevas (Mati, 2026-11-21, migración 0017).
import initSqlJs from 'sql.js'
import { describe, expect, it } from 'vitest'
import type { Categoria, Producto } from '../src/shared/tipos'
import { nuevaPrueba } from './ayuda'

const MIGRACIONES = import.meta.glob<string>('../migrations/*.sql', { query: '?raw', import: 'default', eager: true })

// Mati, 2026-12-18 (migración 0030): «Chipas y bocaditos» se divide en Chipas, Cocina y Minutas, y se suma Postres.
const LAS_ONCE = ['Materia prima', 'Chipas', 'Cocina', 'Minutas', 'Postres', 'Buffet', 'Bebidas', 'Panificados', 'Amandau', 'Chipa Sticks', 'Otros']

describe('las 11 categorías', () => {
  it('quedan en este orden y cada producto del catálogo en la suya', async () => {
    const p = await nuevaPrueba()
    const admin = await p.entrar('admin')
    const cats = (await p.pedir<Categoria[]>(admin, 'GET', '/categorias')).body
    expect(cats.map((c) => c.nombre)).toEqual(LAS_ONCE)
    const prods = (await p.pedir<Producto[]>(admin, 'GET', '/productos')).body
    const de = (nombre: string) => cats.find((c) => c.id === prods.find((x) => x.nombre === nombre)!.categoriaId)!.nombre
    const sub = (nombre: string) => prods.find((x) => x.nombre === nombre)!.subcategoria
    for (const n of ['Chipa tradicional', "Chipa so'o", 'Chipa quesú', 'Chipa cheddar', 'Chipa pollo', 'Chipa JyQ', 'Chipa dulce',
      'Chipa pepperoni', 'Chipa mestizo', 'Argolla chica', 'Argolla grande']) expect(de(n), n).toBe('Chipas')
    for (const n of ['Asadito (brochet de pollo)', 'Croquete de carne', 'Croquete de huevo', 'Croquete de salchicha',
      'Empanada al horno (carne)', 'Empanada al horno (pollo)', 'Empanada al horno (JyQ)', 'Empanada frita (carne)',
      'Empanada frita (pollo)', 'Empanada frita (JyQ)', 'Empanada frita (choclo)', 'Marinera de carne', 'Marinera de pollo',
      'Mbeju', 'Sopa', 'Fugaza']) expect(de(n), n).toBe('Cocina')
    for (const n of ['Hamburguesa', 'Sándwich de milanesa', 'Sándwich de pollo', 'Sándwich de JyQ', 'Sándwich de verdura', 'Pollo muslo (frito)']) {
      expect(de(n), n).toBe('Minutas')
      expect(sub(n)).toBe('')
    }
    expect(de('Chipitas 250 g')).toBe('Chipa Sticks')
    expect(de('Menú buffet: plato del día')).toBe('Buffet')
    expect(de('Buffet general')).toBe('Buffet')
    expect(de('Pan felipe')).toBe('Panificados')
    expect(de('Cocido negro')).toBe('Bebidas')
    expect(prods.some((x) => x.categoriaId === null)).toBe(false)
    // Lo que se cobra por kilo es solo del comedor: el precio pasó a «precio comedor».
    expect(prods.find((x) => x.nombre === 'Buffet general')).toMatchObject({ precioVenta: null, precioComedor: 75000 })
  })

  it('un producto nuevo de materia prima va solo a «Materia prima»; los demás, a «Otros»', async () => {
    const p = await nuevaPrueba()
    const admin = await p.entrar('admin')
    const aceite = await p.pedir<Producto>(admin, 'POST', '/productos', { sector: 'cocina', nombre: 'Aceite', unidad: 'L', tipo: 'materia_prima' })
    expect(aceite.body.categoriaId).toBe('cat-materia-prima')
    const vaso = await p.pedir<Producto>(admin, 'POST', '/productos', { sector: 'cocina', nombre: 'Vaso descartable', tipo: 'reventa' })
    expect(vaso.body.categoriaId).toBe('cat-otros')
    // Si se elige una, se respeta.
    const leche = await p.pedir<Producto>(admin, 'POST', '/productos', { sector: 'cocina', nombre: 'Leche', tipo: 'materia_prima', categoriaId: 'cat-bebidas' })
    expect(leche.body.categoriaId).toBe('cat-bebidas')
  })
})

describe('migración a las categorías nuevas (0017)', () => {
  it('reasigna los productos de una base con las categorías de antes y traslada lo que compra cada sector', async () => {
    const SQL = await initSqlJs()
    const db = new SQL.Database()
    const nombres = Object.keys(MIGRACIONES).sort()
    const i = nombres.findIndex((n) => n.includes('0017_'))
    for (const n of nombres.slice(0, i)) db.exec(MIGRACIONES[n])
    db.exec(`
      INSERT INTO categorias (id, nombre, activo, orden) VALUES ('cat-propia', 'Combos', 1, 5);
      INSERT INTO productos (id, sector, nombre, unidad, activo, orden, tipo, categoria_id) VALUES
        ('x-queso', 'chiperia', 'Queso Paraguay', 'kg', 1, 50, 'materia_prima', 'cat-otros'),
        ('x-gaseosa', 'cocina', 'Gaseosa 500 ml', 'unidades', 1, 50, 'reventa', 'cat-otros'),
        ('x-vino', 'cocina', 'Vino tinto', 'unidades', 1, 51, 'reventa', 'cat-bebidas'),
        ('x-helado', 'cocina', 'Paleta de frutilla', 'unidades', 1, 52, 'reventa', 'cat-heladeria'),
        ('x-postre', 'cocina', 'Postre de la casa', 'unidades', 1, 53, 'elaborado', 'cat-otros'),
        ('x-vela', 'cocina', 'Vela de cumpleaños', 'unidades', 1, 54, 'reventa', 'cat-otros'),
        ('x-combo', 'cocina', 'Combo chipa y cocido', 'unidades', 1, 55, 'elaborado', 'cat-propia');
      INSERT INTO categorias_sectores (categoria_id, sector) VALUES
        ('cat-otros', 'chiperia'), ('cat-otros', 'panaderia'), ('cat-bebidas', 'cocina'), ('cat-heladeria', 'cocina');
    `)
    db.exec(MIGRACIONES[nombres[i]])
    const cat = (id: string) => db.exec(`SELECT c.nombre FROM productos p JOIN categorias c ON c.id = p.categoria_id WHERE p.id = '${id}'`)[0].values[0][0]
    expect(cat('x-queso')).toBe('Materia prima')
    expect(cat('x-gaseosa')).toBe('Bebidas')
    expect(cat('x-vino')).toBe('Bebidas')
    expect(cat('x-helado')).toBe('Amandau')
    expect(cat('x-postre')).toBe('Buffet')
    expect(cat('x-vela')).toBe('Otros')
    expect(cat('x-combo')).toBe('Combos')
    expect(cat('prod-chipitas-01')).toBe('Chipa Sticks')
    expect(cat('prod-chiperia-01')).toBe('Chipas y bocaditos')
    expect(cat('prod-panaderia-02')).toBe('Panificados')
    const habilitadas = db.exec(`SELECT c.nombre, x.sector FROM categorias_sectores x JOIN categorias c ON c.id = x.categoria_id ORDER BY c.nombre, x.sector`)[0].values
    expect(habilitadas).toEqual([
      ['Amandau', 'cocina'], ['Bebidas', 'cocina'], ['Materia prima', 'chiperia'], ['Materia prima', 'panaderia'],
      ['Otros', 'chiperia'], ['Otros', 'panaderia'],
    ])
    const viejas = db.exec(`SELECT COUNT(*) FROM categorias WHERE nombre IN ('Chipería', 'Chipitas', 'Heladería')`)[0].values[0][0]
    expect(viejas).toBe(0)
  })
})

describe('migraciones compatibles con D1', () => {
  // D1 (Cloudflare) corta con «too many terms in compound SELECT» si una sentencia une más de 5 SELECT; sql.js no.
  it('ninguna sentencia une más de 5 SELECT con UNION', () => {
    for (const [nombre, texto] of Object.entries(MIGRACIONES)) {
      const sinComentarios = texto.replace(/--.*$/gm, '')
      for (const sentencia of sinComentarios.split(';')) {
        const unidos = (sentencia.match(/\bUNION\b/gi) ?? []).length + 1
        expect(unidos, `${nombre}: ${sentencia.trim().slice(0, 80)}`).toBeLessThanOrEqual(5)
      }
    }
  })
})

describe('qué compra cada sector de entrada (Mati, 2026-11-21; categorías separadas 2026-12-18)', () => {
  it('lo de «Chipas y bocaditos» pasa a Chipas, Cocina y Minutas; Postres, a quien compraba Buffet; Amandau ninguno', async () => {
    const p = await nuevaPrueba()
    const admin = await p.entrar('admin')
    const cats = (await p.pedir<Categoria[]>(admin, 'GET', '/categorias')).body
    const de = (nombre: string) => [...(cats.find((c) => c.nombre === nombre)?.sectores ?? [])].sort()
    expect(de('Chipas')).toEqual(['chiperia'])
    expect(de('Cocina')).toEqual(['chiperia'])
    expect(de('Minutas')).toEqual(['chiperia'])
    expect(de('Postres')).toEqual(['cocina'])
    expect(de('Chipa Sticks')).toEqual(['chipitas'])
    expect(de('Buffet')).toEqual(['cocina'])
    expect(de('Panificados')).toEqual(['panaderia'])
    expect(de('Materia prima')).toEqual(['chiperia', 'chipitas', 'panaderia'])
    expect(de('Bebidas')).toEqual(['chiperia', 'cocina'])
    expect(de('Amandau')).toEqual([])
    expect(de('Otros')).toEqual(['chiperia', 'chipitas', 'cocina', 'panaderia'])
  })
})

describe('categorías separadas y precio por caja (migración 0030)', () => {
  it('respeta las categorías propias, pasa los postres del buffet y copia el precio al comedor de lo que ya vendía', async () => {
    const SQL = await initSqlJs()
    const db = new SQL.Database()
    const nombres = Object.keys(MIGRACIONES).sort()
    const i = nombres.findIndex((n) => n.includes('0030_'))
    for (const n of nombres.slice(0, i)) db.exec(MIGRACIONES[n])
    db.exec(`
      INSERT INTO categorias (id, nombre, activo, orden) VALUES ('cat-propia', 'Combos', 1, 9);
      INSERT INTO productos (id, sector, nombre, unidad, activo, orden, tipo, categoria_id, precio_venta, subcategoria) VALUES
        ('x-flan', 'cocina', 'Flan casero', 'unidades', 1, 50, 'elaborado', 'cat-buffet', 7000, ''),
        ('x-tarta', 'cocina', 'Lemon pie', 'unidades', 1, 51, 'elaborado', 'cat-buffet', 9000, 'Postres'),
        ('x-gaseosa', 'cocina', 'Gaseosa', 'unidades', 1, 52, 'reventa', 'cat-bebidas', 8000, ''),
        ('x-combo', 'cocina', 'Combo chipa y cocido', 'unidades', 1, 53, 'elaborado', 'cat-propia', 12000, ''),
        ('x-mamon', 'cocina', 'Dulce de mamón con queso', 'unidades', 1, 54, 'elaborado', 'cat-buffet', 6000, ''),
        ('x-lomito', 'cocina', 'Lomito árabe', 'unidades', 1, 55, 'elaborado', 'cat-bocaditos', 20000, '');
      UPDATE productos SET precio_venta = 3000 WHERE id = 'prod-chiperia-01';
    `)
    db.exec(MIGRACIONES[nombres[i]])
    const fila = (id: string) => db.exec(`SELECT c.nombre, p.subcategoria, p.precio_venta, p.precio_comedor FROM productos p JOIN categorias c ON c.id = p.categoria_id WHERE p.id = '${id}'`)[0].values[0]
    expect(fila('x-flan')).toEqual(['Postres', '', 7000, 7000])
    expect(fila('x-tarta')).toEqual(['Postres', '', 9000, 9000])
    expect(fila('x-gaseosa')).toEqual(['Bebidas', '', 8000, 8000])
    expect(fila('x-combo')).toEqual(['Combos', '', 12000, null])
    expect(fila('prod-chiperia-01')).toEqual(['Chipas', '', 3000, null])
    // Sin subcategoría (como quedó la base de la entrega), las minutas y los postres se reconocen por el nombre.
    expect(fila('x-mamon')).toEqual(['Postres', '', 6000, 6000])
    expect(fila('x-lomito')).toEqual(['Minutas', '', 20000, null])
    const recibe = (dep: string) => db.exec(`SELECT c.nombre FROM deposito_categorias d JOIN categorias c ON c.id = d.categoria_id WHERE d.deposito_id = '${dep}' ORDER BY c.orden`)[0].values.flat()
    expect(recibe('venta')).toEqual(['Chipas', 'Cocina', 'Minutas', 'Postres', 'Bebidas', 'Panificados', 'Amandau', 'Chipa Sticks', 'Otros'])
    expect(recibe('comedor')).toEqual(['Postres', 'Buffet', 'Bebidas'])
  })
})
