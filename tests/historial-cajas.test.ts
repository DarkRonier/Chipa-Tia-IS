import { expect, it } from 'vitest'
import type { Caja } from '../src/shared/tipos'
import { aLaVez, nuevaPrueba, ok } from './ayuda'

it('solo un administrador puede revisar una caja cerrada y devolverla a pendientes sin alterar el cierre', async () => {
  const p = await nuevaPrueba()
  const admin = await p.entrar('admin')
  const vendedor = await p.entrar('cajero')
  const caja = ok(await p.pedir<Caja>(vendedor, 'POST', '/caja/abrir', { fondoInicial: 1000 }))
  const ruta = `/cajas/${caja.id}/revision`
  const revisar = (token: string, revisada: boolean) => p.pedir<Caja>(token, 'PATCH', ruta, { revisada, entregado: revisada ? 800 : undefined })
  expect((await revisar(admin, true)).status).toBe(409)
  ok(await p.pedir(vendedor, 'POST', '/caja/cerrar', { contado: 900 }))
  for (const token of [vendedor, await p.entrar('supervisor'), await p.entrar('dev'), await p.entrar('cocina')]) {
    expect((await revisar(token, true)).status).toBe(403)
  }
  const detalle = async () => ok(await p.pedir<Caja>(admin, 'GET', `/cajas/${caja.id}`))
  const pendiente = await detalle()
  expect(pendiente).toMatchObject({ revisadaEn: null, revisadaPorNombre: null, abierta: false,
    esperadoEfectivo: 1000, contadoEfectivo: 900, entregadoEfectivo: null, diferencia: -100 })
  for (const entregado of [undefined, '', null, -1, 0.5, '0']) {
    expect((await p.pedir(admin, 'PATCH', ruta, { revisada: true, entregado })).status).toBe(400)
  }
  expect((await p.pedir(admin, 'PATCH', ruta, { revisada: 'false' })).status).toBe(400)
  const respuestas = await aLaVez(p, () => revisar(admin, true))
  expect(respuestas.map((r) => r.status).sort()).toEqual([200, 409])
  expect(await detalle()).toEqual({ ...pendiente, entregadoEfectivo: 800, revisadaEn: expect.any(String), revisadaPorNombre: expect.any(String) })
  ok(await revisar(admin, false))
  expect(await detalle()).toEqual(pendiente)
  expect(await p.sql("SELECT accion FROM auditoria WHERE tabla = 'cajas' AND registro_id = ? AND accion <> 'cerrar' ORDER BY rowid", caja.id))
    .toEqual([{ accion: 'revisar' }, { accion: 'pendiente' }])
  expect(ok(await p.pedir<Caja>(admin, 'PATCH', ruta, { revisada: true, entregado: 0 })))
    .toMatchObject({ contadoEfectivo: 900, entregadoEfectivo: 0 })
})

it('el historial separa cierres de aperturas y combina fechas inclusivas con el punto de venta', async () => {
  const { entrar, pedir } = await nuevaPrueba()
  const admin = await entrar('admin')
  for (const punto of ['frente', 'comedor', 'comedor-2']) {
    ok(await pedir(admin, 'POST', `/caja/abrir?punto=${punto}`, {}))
    if (punto !== 'frente') ok(await pedir(admin, 'POST', `/caja/cerrar?punto=${punto}`, { contado: 0 }))
  }
  const buscar = async (filtro = '') => ok(await pedir<Caja[]>(admin, 'GET', '/cajas?cerradas=1' + filtro))
  const lista = await buscar()
  expect(lista).toHaveLength(2)
  const dia = lista[0].dia
  expect(await buscar(`&desde=${dia}&hasta=${dia}&punto=comedor-2`)).toMatchObject([{ punto: 'comedor-2', revisadaEn: null }])
  expect(await buscar('&hasta=2001-01-01')).toEqual([])
  expect((await pedir(admin, 'GET', '/cajas?desde=2026-01-02&hasta=2026-01-01')).status).toBe(400)
})
