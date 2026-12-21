import { describe, expect, it, vi } from 'vitest'
import type { LoteMP, Produccion, Producto, StockFila, TrazabilidadLote, TrazabilidadMP, TrazabilidadSucursal } from '../src/shared/tipos'
import { nuevaPrueba } from './ayuda'

const CHIPA = 'prod-chiperia-01'

async function conProveedor() {
  const p = await nuevaPrueba()
  const admin = await p.entrar('admin')
  const chiperia = await p.entrar('chiperia')
  const queso = await p.pedir<Producto>(admin, 'POST', '/productos', {
    sector: 'chiperia', nombre: 'Queso Paraguay', tipo: 'materia_prima', unidad: 'kg',
  })
  expect(queso.status).toBe(200)
  const proveedor = await p.pedir(admin, 'POST', '/proveedores', { nombre: 'Lácteos del Sur', codigo: 'LDS' })
  expect(proveedor.status).toBe(200)
  const productoId = queso.body.id
  async function comprar(cantidad: number) {
    const compra = await p.pedir(admin, 'POST', '/compras', {
      proveedorId: proveedor.body.id, items: [{ productoId, cantidad, precioUnitario: 30000 }],
    })
    expect(compra.status).toBe(200)
    const disponibles = await p.pedir<LoteMP[]>(chiperia, 'GET', '/lotes-mp?disponibles=1')
    const lote = disponibles.body.find((l) => l.compraId === compra.body.id)
    if (!lote) throw new Error('La compra no generó un lote disponible para Chipería')
    return { compra: compra.body, lote }
  }
  return { ...p, admin, chiperia, productoId, comprar }
}

describe('Lotes de materia prima', () => {
  it('cada factura recibe su número de proveedor y el stock coincide con los saldos tras la amasada', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-20T13:00:00Z') })
    const { pedir, admin, chiperia, productoId, comprar } = await conProveedor()
    const { compra, lote } = await comprar(10.5)
    const segunda = await comprar(5)
    expect(compra.items[0]).toMatchObject({ productoId, cantidad: 10.5, lote: 'LDS-261220-1' })
    expect(lote).toMatchObject({
      codigo: 'LDS-261220-1', proveedor: 'Lácteos del Sur', productoId, unidad: 'kg', saldo: 10.5, disponible: true,
    })
    expect(segunda.lote.codigo).toBe('LDS-261220-2')

    const amasada = await pedir(chiperia, 'POST', '/producciones', {
      turno: 'dia', lotesMP: [{ id: lote.id, cantidad: 3.25 }], items: [{ productoId: CHIPA, cocinado: 100, guardado: 0 }],
    })
    expect(amasada.status).toBe(200)
    const lotes = await pedir<LoteMP[]>(admin, 'GET', '/lotes-mp')
    expect(lotes.body.find((l) => l.id === lote.id)).toMatchObject({ consumido: 3.25, saldo: 7.25 })
    expect(lotes.body.find((l) => l.id === segunda.lote.id)).toMatchObject({ consumido: 0, saldo: 5 })
    const stock = await pedir<StockFila[]>(admin, 'GET', '/stock?sector=chiperia')
    expect(stock.body.find((f) => f.productoId === productoId)?.porDeposito.materia_prima).toBe(12.25)

  })

  it('solo administración bloquea el lote: impide usarlo y audita cada cambio de estado una vez', async () => {
    const { pedir, entrar, sql, admin, chiperia, comprar } = await conProveedor()
    const { lote } = await comprar(20)
    const ruta = `/lotes-mp/${lote.id}`
    const supervisor = await entrar('supervisor')
    expect((await pedir(chiperia, 'PATCH', ruta, { bloqueado: true })).status).toBe(403)
    expect((await pedir(supervisor, 'PATCH', ruta, { bloqueado: true })).status).toBe(403)
    const bloqueo = await pedir(admin, 'PATCH', ruta, { bloqueado: true })
    expect(bloqueo).toMatchObject({ status: 200, body: { bloqueado: true, disponible: false } })
    expect((await pedir(admin, 'PATCH', ruta, { bloqueado: true })).status).toBe(200)
    expect((await pedir(chiperia, 'GET', '/lotes-mp?disponibles=1')).body).toEqual([])
    expect((await pedir(supervisor, 'GET', '/lotes-mp')).body).toMatchObject([{ id: lote.id, bloqueado: true }])

    const pedido = {
      turno: 'dia', lotesMP: [{ id: lote.id, cantidad: 1 }], items: [{ productoId: CHIPA, cocinado: 30, guardado: 0 }],
    }
    const intento = await pedir(chiperia, 'POST', '/producciones', pedido)
    expect(intento).toMatchObject({ status: 409, body: { error: { codigo: 'lote_mp_no_disponible' } } })
    const desbloqueo = await pedir(admin, 'PATCH', ruta, { bloqueado: false })
    expect(desbloqueo.body).toMatchObject({ bloqueado: false, disponible: true, saldo: 20 })
    expect((await pedir(chiperia, 'POST', '/producciones', pedido)).status).toBe(200)

    const cambios = await sql(`SELECT accion, usuario_id, antes, despues FROM auditoria
      WHERE tabla = 'lotes_mp' AND registro_id = ? ORDER BY accion`, lote.id)
    expect(cambios).toMatchObject([
      { accion: 'bloquear', usuario_id: 'usr-admin' }, { accion: 'desbloquear', usuario_id: 'usr-admin' },
    ])
    expect(JSON.parse(cambios[0].antes)).toMatchObject({ bloqueado: false })
    expect(JSON.parse(cambios[0].despues)).toMatchObject({ lote: lote.descripcion, bloqueado: true })
    expect(JSON.parse(cambios[1].despues)).toMatchObject({ lote: lote.descripcion, bloqueado: false })
  })

  it('rastrea el queso hasta la sucursal y de vuelta a la factura, sin dar trazabilidad al productor', async () => {
    const { pedir, entrar, admin, chiperia, comprar } = await conProveedor()
    const { compra, lote } = await comprar(25)
    const produccion = await pedir<Produccion>(chiperia, 'POST', '/producciones', {
      turno: 'dia', lotesMP: [{ id: lote.id, cantidad: 12.5 }],
      items: [{ productoId: CHIPA, cocinado: 200, guardado: 300 }],
    })
    expect(produccion.status).toBe(200)
    const codigo = produccion.body.lote!.codigo
    const envio = await pedir(chiperia, 'POST', '/envios', {
      sucursalId: 'suc-centro', items: [{ productoId: CHIPA, lote: codigo, cantidad: 100 }],
    })
    expect(envio.status).toBe(200)
    const desdeMP = `/trazabilidad/mp/${lote.id}`
    const desdeLote = `/trazabilidad/lote/${codigo}`
    const desdeSucursal = '/trazabilidad/sucursal/suc-centro'
    const amasada = { codigo, produccionId: produccion.body.id, lotesMP: [{ id: lote.id, cantidad: 12.5, unidad: 'kg' }] }
    const salida = { envioId: envio.body.envioId, lote: codigo, sucursalId: 'suc-centro', cantidad: -100 }

    const ida = await pedir<TrazabilidadMP>(admin, 'GET', desdeMP)
    expect(ida.body).toMatchObject({ loteMP: { id: lote.id }, lotesChipa: [amasada], envios: [salida] })
    const detalle = await pedir<TrazabilidadLote>(await entrar('dev'), 'GET', desdeLote)
    expect(detalle.body).toMatchObject({
      lote: { ...amasada, horno: 200, congelador: 300, stock: 200 }, produccion: { id: produccion.body.id }, envios: [salida],
    })
    const vuelta = await pedir<TrazabilidadSucursal>(await entrar('supervisor'), 'GET', desdeSucursal)
    expect(vuelta.body).toMatchObject({
      sucursal: { id: 'suc-centro' }, envios: [salida], lotesChipa: [amasada], lotesMP: [{ id: lote.id, compraId: compra.id }],
    })
    expect((await pedir(chiperia, 'GET', '/lotes-chipa')).status).toBe(200)
    expect((await pedir(chiperia, 'GET', desdeMP)).status).toBe(403)
    expect((await pedir(chiperia, 'GET', desdeLote)).status).toBe(403)
    expect((await pedir(chiperia, 'GET', desdeSucursal)).status).toBe(403)
    expect((await pedir(await entrar('cajero'), 'GET', '/trazabilidad/lotes')).status).toBe(403)
  })
})
