// Ronda 3 del evaluador: las reversas (anulaciones y correcciones) no son salidas en los reportes, el mensaje de la
// corrección de producción cuando el depósito de venta no recibe el producto, el refresco de las mesas que mira el
// administrador y la compra que reparte un producto entre Venta frente y Venta comedor.
import { afterEach, describe, expect, it, vi } from 'vitest'
import { programarRefresco, type DocumentoVisible } from '../src/cliente/consultas'
import { diaPY } from '../src/shared/hora'
import {
  textoNoRecibeEnCorreccion, type Categoria, type Compra, type Produccion, type Producto, type Reporte, type SerieReporte, type StockFila, type Venta,
} from '../src/shared/tipos'
import { nuevaPrueba, type Prueba } from './ayuda'

const EMPANADA = 'prod-cocina-10'

afterEach(() => {
  vi.useRealTimers()
})

const hoy = () => diaPY()
const reporteDeHoy = async (p: Prueba, token: string) =>
  (await p.pedir<Reporte>(token, 'GET', `/reportes?desde=${hoy()}&hasta=${hoy()}`)).body

/** Bebidas habilitada para Cocina y una «Gaseosa 500 ml» de venta directa (la reciben Venta frente y Venta comedor). */
async function conGaseosa() {
  const p = await nuevaPrueba()
  const admin = await p.entrar('admin')
  const bebidas = (await p.pedir<Categoria[]>(admin, 'GET', '/categorias')).body.find((k) => k.nombre === 'Bebidas')!
  await p.pedir(admin, 'PATCH', `/categorias/${bebidas.id}`, { sectores: ['cocina'] })
  const gaseosa = (await p.pedir<Producto>(admin, 'POST', '/productos', {
    sector: 'cocina', nombre: 'Gaseosa 500 ml', categoriaId: bebidas.id, tipo: 'reventa', precioVenta: 6000,
  })).body
  const sup = await p.entrar('supervisor')
  const enDeposito = async (deposito: string) =>
    (await p.pedir<StockFila[]>(sup, 'GET', '/stock?todos=1')).body.find((f) => f.productoId === gaseosa.id)?.porDeposito[deposito] ?? 0
  return { p, admin, sup, gaseosa, enDeposito }
}

describe('las reversas no son salidas ni entradas en los reportes (ronda 3, hallazgo 1)', () => {
  it('compra anulada (venta directa y materia prima), venta anulada, pago anulado y producción corregida', async () => {
    const { p, admin, sup, gaseosa, enDeposito } = await conGaseosa()
    // Compras: 6 gaseosas al comedor y 4 kg de harina, las dos anuladas; 12 gaseosas al frente que quedan.
    const harina = (await p.pedir<Producto>(admin, 'POST', '/productos', { sector: 'cocina', nombre: 'Harina de trigo', unidad: 'kg', tipo: 'materia_prima' })).body
    const comprar = async (items: unknown[]) => {
      const r = await p.pedir<Compra>(sup, 'POST', '/compras', { items })
      expect(r.status, JSON.stringify(r.body)).toBe(200)
      return r.body
    }
    const alComedor = await comprar([{ productoId: gaseosa.id, cantidad: 6, precioUnitario: 5000, depositoId: 'comedor' }])
    const deHarina = await comprar([{ productoId: harina.id, cantidad: 4, precioUnitario: 8000 }])
    const queda = await comprar([{ productoId: gaseosa.id, cantidad: 12, precioUnitario: 5000, depositoId: 'venta' }])
    for (const c of [alComedor, deHarina]) {
      expect((await p.pedir(sup, 'POST', `/compras/${c.id}/anular`, { motivo: 'error' })).status).toBe(200)
    }
    // Un pago anulado: no toca el stock, pero tampoco tiene que aparecer en ningún lado.
    const pago = await p.pedir<Compra>(sup, 'POST', `/compras/${queda.id}/pagos`, { importe: 10000, medio: 'efectivo' })
    expect(pago.status, JSON.stringify(pago.body)).toBe(200)
    expect((await p.pedir(sup, 'POST', `/pagos-proveedor/${pago.body.pagos![0].id}/anular`, { motivo: 'error' })).status).toBe(200)

    // Ventas: 3 gaseosas que quedan y 2 anuladas.
    const cajero = await p.entrar('cajero')
    expect((await p.pedir(cajero, 'POST', '/caja/abrir', { fondoInicial: 0 })).status).toBe(200)
    const vender = (cantidad: number) => p.pedir<Venta>(cajero, 'POST', '/ventas', { items: [{ productoId: gaseosa.id, cantidad }], medio: 'efectivo' })
    expect((await vender(3)).status).toBe(200)
    const anulada = await vender(2)
    expect(anulada.status).toBe(200)
    expect((await p.pedir(admin, 'POST', `/ventas/${anulada.body.id}/anular`, { motivo: 'error' })).status).toBe(200)

    // Producción corregida: 10 cocinadas y 5 guardadas, corregidas a 7 y 8.
    const cocina = await p.entrar('cocina')
    const prod = await p.pedir<Produccion>(cocina, 'POST', '/producciones', { turno: 'dia', items: [{ productoId: EMPANADA, cocinado: 10, guardado: 5 }] })
    expect(prod.status).toBe(200)
    expect((await p.pedir(cocina, 'PATCH', `/producciones/${prod.body.id}`, { items: [{ productoId: EMPANADA, cocinado: 7, guardado: 8 }] })).status).toBe(200)

    // El stock sí refleja todo.
    expect([await enDeposito('venta'), await enDeposito('comedor')]).toEqual([9, 0])

    const r = await reporteDeHoy(p, admin)
    // Lo único que salió: las 3 gaseosas vendidas y lo usado en la producción (la materia prima que agrega
    // tests/ayuda.ts). Ninguna fila de compra ni de ajuste por la corrección.
    expect(r.salidas).toEqual([
      { sector: 'panaderia', tipo: 'produccion', cantidad: 1, unidad: 'kg', materiaPrima: true },
      { sector: 'cocina', tipo: 'venta', cantidad: 3, unidad: 'unidades', materiaPrima: false },
    ])
    // La producción cuenta lo corregido, no lo cargado más la corrección.
    expect(r.produccion.find((f) => f.productoId === EMPANADA)).toMatchObject({ cocinado: 7, guardado: 8 })
    // La serie (gráficos) tampoco ve las reversas: no hubo envíos ni «sacar para la venta».
    const serie = (await p.pedir<SerieReporte>(admin, 'GET', `/reportes/serie?desde=${hoy()}&hasta=${hoy()}`)).body
    expect(serie.dias[0].sectores.cocina).toMatchObject({ cocinado: 7, guardado: 8, enviado: 0, vendido: 0 })
    // Con el filtro del sector da lo mismo.
    const deCocina = (await p.pedir<Reporte>(admin, 'GET', `/reportes?desde=${hoy()}&hasta=${hoy()}&sector=cocina`)).body
    expect(deCocina.salidas.map((s) => s.tipo)).toEqual(['venta'])
    // El supervisor ve el mismo reporte.
    expect((await reporteDeHoy(p, sup)).salidas).toEqual(r.salidas)

    // El correo (mermas y vencimientos) y el reporte de compras no cuentan las anuladas.
    const compras = (await p.pedir<{ cantidadCompras: number; totalComprado: number; totalPagado: number }>(sup, 'GET', `/reportes/compras?desde=${hoy()}&hasta=${hoy()}`)).body
    expect(compras).toMatchObject({ cantidadCompras: 1, totalComprado: 60_000, totalPagado: 0 })
  })
})

describe('corrección de producción: lo que el depósito de venta de la carga no recibe (ronda 3, hallazgo 2)', () => {
  it('el texto dice lo que se puede hacer, en singular, plural y sin otro depósito', () => {
    expect(textoNoRecibeEnCorreccion('Venta comedor', 'Cocina', 1, 'Venta frente'))
      .toBe('Venta comedor no recibe Cocina: cargalo como guardado o hacé una carga nueva a Venta frente.')
    expect(textoNoRecibeEnCorreccion('Venta comedor', 'Cocina', 2, 'Venta frente'))
      .toBe('Venta comedor no recibe Cocina: cargalos como guardado o hacé una carga nueva a Venta frente.')
    expect(textoNoRecibeEnCorreccion('Venta frente', 'Otros', 1, null)).toBe('Venta frente no recibe Otros: cargalo como guardado.')
    expect(textoNoRecibeEnCorreccion('Venta comedor', 'Cocina', 1, 'Venta frente', true))
      .toBe('Venta comedor no recibe Cocina: cargalo en el congelador o hacé una carga nueva a Venta frente.')
  })

  it('el servidor lo rechaza con ese texto, también si un producto que solo tenía guardado pasa a tener cocinado', async () => {
    const p = await nuevaPrueba()
    const admin = await p.entrar('admin')
    const cocina = await p.entrar('cocina')
    await p.pedir(admin, 'PATCH', '/productos/prod-cocina-16', { categoriaId: 'cat-buffet' })
    const original = await p.pedir<Produccion>(cocina, 'POST', '/producciones', {
      turno: 'dia', depositoVentaId: 'comedor',
      items: [{ productoId: 'prod-cocina-16', cocinado: 5, guardado: 0 }, { productoId: EMPANADA, cocinado: 0, guardado: 4 }],
    })
    expect(original.status, JSON.stringify(original.body)).toBe(200)
    const ruta = `/producciones/${original.body.id}`
    const texto = 'Venta comedor no recibe Cocina: cargalo como guardado o hacé una carga nueva a Venta frente.'
    const r = await p.pedir(cocina, 'PATCH', ruta, { items: [{ productoId: EMPANADA, cocinado: 2, guardado: 4 }] })
    expect(r.status).toBe(400)
    expect(r.body.error.mensaje).toBe(texto)
    // Como guardado sí se puede.
    expect((await p.pedir(cocina, 'PATCH', ruta, { items: [{ productoId: EMPANADA, cocinado: 0, guardado: 6 }] })).status).toBe(200)
  })
})

describe('mesas que mira el administrador: se actualizan solas (ronda 3, hallazgo 3)', () => {
  /** Un documento de mentira: la pestaña a la vista o no, y quién escucha el cambio. */
  function documento(): DocumentoVisible & { mostrar: (v: boolean) => void; oyentes: number } {
    const fs = new Set<() => void>()
    const d = {
      visibilityState: 'visible',
      addEventListener: (_: 'visibilitychange', f: () => void) => void fs.add(f),
      removeEventListener: (_: 'visibilitychange', f: () => void) => void fs.delete(f),
      mostrar(v: boolean) {
        d.visibilityState = v ? 'visible' : 'hidden'
        for (const f of fs) f()
      },
      get oyentes() { return fs.size },
    }
    return d
  }

  it('recarga cada tanto con la pestaña a la vista, no con la pestaña oculta, y al volver a ella', () => {
    vi.useFakeTimers()
    const doc = documento()
    const recargar = vi.fn()
    const parar = programarRefresco(recargar, 15_000, doc)
    vi.advanceTimersByTime(14_999)
    expect(recargar).toHaveBeenCalledTimes(0)
    vi.advanceTimersByTime(1)
    expect(recargar).toHaveBeenCalledTimes(1)
    // Oculta: ni el intervalo ni el aviso de ocultarse recargan.
    doc.mostrar(false)
    vi.advanceTimersByTime(60_000)
    expect(recargar).toHaveBeenCalledTimes(1)
    // Al volver a la pestaña, enseguida.
    doc.mostrar(true)
    expect(recargar).toHaveBeenCalledTimes(2)
    vi.advanceTimersByTime(15_000)
    expect(recargar).toHaveBeenCalledTimes(3)
    // Al salir de la pantalla no queda nada andando.
    parar()
    expect(doc.oyentes).toBe(0)
    vi.advanceTimersByTime(60_000)
    doc.mostrar(true)
    expect(recargar).toHaveBeenCalledTimes(3)
  })
})

describe('compra: el mismo producto a Venta frente y a Venta comedor (ronda 3, hallazgo 4)', () => {
  it('reparte en dos renglones; el detalle dice adónde fue cada uno y la anulación saca de cada depósito lo suyo', async () => {
    const { p, sup, gaseosa, enDeposito } = await conGaseosa()
    const r = await p.pedir<Compra>(sup, 'POST', '/compras', {
      items: [
        { productoId: gaseosa.id, cantidad: 12, precioUnitario: 5000, depositoId: 'venta' },
        { productoId: gaseosa.id, cantidad: 12, precioUnitario: 5000, depositoId: 'comedor' },
      ],
    })
    expect(r.status, JSON.stringify(r.body)).toBe(200)
    expect(r.body.items.map((i) => [i.cantidad, i.depositoVenta])).toEqual([[12, 'Venta frente'], [12, 'Venta comedor']])
    expect([await enDeposito('venta'), await enDeposito('comedor')]).toEqual([12, 12])

    // Con cantidades distintas y el comedor primero, cada renglón sigue diciendo el suyo.
    const otra = await p.pedir<Compra>(sup, 'POST', '/compras', {
      items: [
        { productoId: gaseosa.id, cantidad: 4, precioUnitario: 5000, depositoId: 'comedor' },
        { productoId: gaseosa.id, cantidad: 10, precioUnitario: 5000, depositoId: 'venta' },
      ],
    })
    expect(otra.status).toBe(200)
    expect(otra.body.items.map((i) => [i.cantidad, i.depositoVenta])).toEqual([[4, 'Venta comedor'], [10, 'Venta frente']])
    const detalle = (await p.pedir<Compra>(sup, 'GET', `/compras/${otra.body.id}`)).body
    expect(detalle.items.map((i) => i.depositoVenta)).toEqual(['Venta comedor', 'Venta frente'])
    expect([await enDeposito('venta'), await enDeposito('comedor')]).toEqual([22, 16])

    // La anulación saca 4 del comedor y 10 del frente.
    expect((await p.pedir(sup, 'POST', `/compras/${otra.body.id}/anular`, { motivo: 'error' })).status).toBe(200)
    expect([await enDeposito('venta'), await enDeposito('comedor')]).toEqual([12, 12])
    // Anular dos veces no saca otra vez.
    expect((await p.pedir(sup, 'POST', `/compras/${otra.body.id}/anular`, { motivo: 'error' })).status).toBe(409)
    expect([await enDeposito('venta'), await enDeposito('comedor')]).toEqual([12, 12])
  })

  it('dos renglones al mismo depósito siguen rechazados, con el depósito en el mensaje', async () => {
    const { p, sup, gaseosa, enDeposito } = await conGaseosa()
    const comprar = (items: unknown[]) => p.pedir(sup, 'POST', '/compras', { items })
    const mismo = await comprar([
      { productoId: gaseosa.id, cantidad: 12, precioUnitario: 5000, depositoId: 'comedor' },
      { productoId: gaseosa.id, cantidad: 6, precioUnitario: 5000, depositoId: 'comedor' },
    ])
    expect(mismo.status).toBe(400)
    expect(mismo.body.error.mensaje).toBe('Gaseosa 500 ml está dos veces para Venta comedor: juntá las cantidades en un solo renglón o elegí otro depósito en «Entra en».')
    // Sin elegir depósito, los dos van a Venta frente: también es repetido.
    const sinElegir = await comprar([
      { productoId: gaseosa.id, cantidad: 12, precioUnitario: 5000 },
      { productoId: gaseosa.id, cantidad: 6, precioUnitario: 5000, depositoId: 'venta' },
    ])
    expect(sinElegir.status).toBe(400)
    expect(sinElegir.body.error.mensaje).toContain('dos veces para Venta frente')
    expect([await enDeposito('venta'), await enDeposito('comedor')]).toEqual([0, 0])
  })
})
