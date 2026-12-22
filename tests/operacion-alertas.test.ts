import { describe, expect, it } from 'vitest'
import type { Alerta } from '../src/shared/alertas'
import type { AreaLimpieza, Incidencia, Lectura, Limpieza } from '../src/shared/tipos'
import { JPEG_1PX, nuevaPrueba, type Prueba } from './ayuda'

async function planillaCocina(p: Prueba, cocina: string) {
  const areas = await p.pedir<AreaLimpieza[]>(cocina, 'GET', '/areas')
  const area = areas.body.find((a) => a.id === 'cocina')
  if (!area) throw new Error('Cocina no figura entre las áreas de limpieza')
  const marcas = area.tareas.map((t) => t.pideNumero
    ? { tareaId: t.id, marca: 'XX', numero: '2' }
    : { tareaId: t.id, marca: 'X' })
  return { areaId: area.id, marcas }
}

describe('operación', () => {
  it('el sector registra la temperatura y la foto; el servidor calcula si está fuera de rango', async () => {
    const p = await nuevaPrueba()
    const cocina = await p.entrar('cocina')
    const chiperia = await p.entrar('chiperia')
    const lectura = { maquinaId: 'maq-cocina-1', momento: 'inicio', estado: 'funciona' }
    const incompleta = await p.pedir(cocina, 'POST', '/lecturas', lectura)
    expect(incompleta.status).toBe(400)
    expect(incompleta.body.error.mensaje).toMatch(/temperatura/)

    const datos = { ...lectura, temperatura: 9, fueraDeRango: false, foto: JPEG_1PX }
    expect((await p.pedir(chiperia, 'POST', '/lecturas', datos)).status).toBe(403)
    const tomada = await p.pedir<Lectura>(cocina, 'POST', '/lecturas', datos)
    expect(tomada.body).toMatchObject({ sector: 'cocina', temperatura: 9, fueraDeRango: true, tieneFoto: true })
    const foto = `/lecturas/${tomada.body.id}/foto`
    expect((await p.pedir(cocina, 'GET', foto)).body.dataUrl).toBe(JPEG_1PX)
    expect((await p.pedir(chiperia, 'GET', foto)).status).toBe(403)

    const limite = await p.pedir<Lectura>(cocina, 'POST', '/lecturas', { ...lectura, momento: 'fin', temperatura: 5 })
    expect(limite.body.fueraDeRango).toBe(false)
    const fuera = await p.pedir<Lectura[]>(cocina, 'GET', '/lecturas?fueraDeRango=1')
    expect(fuera.body.map((l) => l.id)).toEqual([tomada.body.id])
  })

  it('cocina reporta una falla sin lectura y supervisión la resuelve una sola vez', async () => {
    const p = await nuevaPrueba()
    const cocina = await p.entrar('cocina')
    const supervisor = await p.entrar('supervisor')
    const falla = { maquinaId: 'maq-cocina-1', tipo: 'falla', descripcion: 'No enfría' }
    expect((await p.pedir(await p.entrar('panaderia'), 'POST', '/incidencias', falla)).status).toBe(403)
    const aviso = await p.pedir<Incidencia>(cocina, 'POST', '/incidencias', falla)
    expect(aviso.body).toMatchObject({ ...falla, sector: 'cocina', usuarioId: 'usr-cocina', resueltaEn: null })
    expect(await p.sql('SELECT id FROM lecturas')).toEqual([])
    const alertas = async () => (await p.pedir<Alerta[]>(cocina, 'GET', '/alertas')).body
      .filter((a) => a.tipo === 'incidencia_maquina')
    expect(await alertas()).toMatchObject([{ sector: 'cocina', enlace: '/maquinas?maquina=maq-cocina-1' }])

    const ruta = `/incidencias/${aviso.body.id}/resolver`
    const cierre = { resolucion: 'Se cambió el burlete' }
    expect((await p.pedir(cocina, 'POST', ruta, cierre)).status).toBe(403)
    const resuelta = await p.pedir<Incidencia>(supervisor, 'POST', ruta, cierre)
    expect(resuelta.body).toMatchObject({ ...cierre, resueltaPor: 'usr-supervisor', resueltaEn: expect.any(String) })
    const repetida = await p.pedir(supervisor, 'POST', ruta, cierre)
    expect(repetida).toMatchObject({ status: 409, body: { error: { codigo: 'ya_resuelta' } } })
    expect(await alertas()).toEqual([])
    expect(await p.sql('SELECT accion FROM auditoria WHERE registro_id = ? ORDER BY rowid', aviso.body.id))
      .toEqual([{ accion: 'crear' }, { accion: 'resolver' }])
  })

  it('una tarea marcada «No se hizo» exige control individual y conserva la marca', async () => {
    const p = await nuevaPrueba()
    const cocina = await p.entrar('cocina')
    const supervisor = await p.entrar('supervisor')
    const planilla = await planillaCocina(p, cocina)
    planilla.marcas[0].marca = '-'
    const alta = await p.pedir<Limpieza>(cocina, 'POST', '/limpiezas', planilla)
    expect(alta.status).toBe(200)
    const ruta = `/limpiezas/${alta.body.id}/control`
    expect((await p.pedir(supervisor, 'POST', `${ruta}?enGrupo=1`)).status).toBe(409)
    expect((await p.pedir(supervisor, 'GET', '/limpiezas?sinControlar=1')).body).toMatchObject([{ id: alta.body.id }])
    const revisada = await p.pedir<Limpieza>(supervisor, 'POST', ruta)
    expect(revisada.body.controladoPor).toBe('usr-supervisor')
    expect(revisada.body.marcas).toContainEqual(expect.objectContaining({ marca: '-' }))
  })

  it('la planilla exige todas las tareas y conserva el control y la anulación en el historial', async () => {
    const p = await nuevaPrueba()
    const cocina = await p.entrar('cocina')
    const supervisor = await p.entrar('supervisor')
    const planilla = await planillaCocina(p, cocina)
    const incompleta = { ...planilla, marcas: planilla.marcas.slice(1) }
    expect((await p.pedir(cocina, 'POST', '/limpiezas', incompleta)).status).toBe(400)
    const hecha = await p.pedir<Limpieza>(cocina, 'POST', '/limpiezas', planilla)
    expect(hecha.body.marcas.find((m) => m.tareaNombre === 'Freezer')).toMatchObject({ marca: 'XX', numero: '2' })
    const ruta = `/limpiezas/${hecha.body.id}`
    const pendientes = async () => (await p.pedir<Limpieza[]>(supervisor, 'GET', '/limpiezas?sinControlar=1')).body
    expect(await pendientes()).toMatchObject([{ id: hecha.body.id }])

    expect((await p.pedir(cocina, 'POST', `${ruta}/control`)).status).toBe(403)
    const control = await p.pedir<Limpieza>(supervisor, 'POST', `${ruta}/control?enGrupo=1`)
    expect(control.body.controladoPor).toBe('usr-supervisor')
    const repetido = await p.pedir(supervisor, 'POST', `${ruta}/control`)
    expect(repetido).toMatchObject({ status: 409, body: { error: { codigo: 'ya_controlada' } } })
    expect(await pendientes()).toEqual([])

    const motivo = 'Era de otro día'
    expect((await p.pedir(cocina, 'POST', `${ruta}/anular`, { motivo })).status).toBe(403)
    expect((await p.pedir(supervisor, 'POST', `${ruta}/anular`, { motivo })).status).toBe(200)
    const tardio = await p.pedir(supervisor, 'POST', `${ruta}/control`)
    expect(tardio).toMatchObject({ status: 409, body: { error: { codigo: 'ya_anulada' } } })
    const historial = await p.pedir<Limpieza[]>(cocina, 'GET', '/limpiezas')
    expect(historial.body).toMatchObject([{
      id: hecha.body.id, controladoPor: 'usr-supervisor', motivoAnulacion: motivo, anuladaEn: expect.any(String),
    }])
  })

  it('los avisos de temperatura y limpieza se cierran por separado y solo se muestran a quien corresponde', async () => {
    const p = await nuevaPrueba()
    const admin = await p.entrar('admin')
    const cocina = await p.entrar('cocina')
    const chiperia = await p.entrar('chiperia')
    const avisos = async (token: string) => {
      const r = await p.pedir<Alerta[]>(token, 'GET', '/alertas')
      expect(r.status).toBe(200)
      return r.body.map((a) => a.tipo).sort()
    }
    const leer = (temperatura: number) => p.pedir<Lectura>(cocina, 'POST', '/lecturas', {
      maquinaId: 'maq-cocina-1', momento: 'otro', estado: 'funciona', temperatura,
    })
    expect((await p.pedir(admin, 'PATCH', '/areas/cocina', { frecuenciaDias: 1 })).status).toBe(200)
    expect((await leer(25)).body.fueraDeRango).toBe(true)
    const abiertas = ['limpieza_atrasada', 'temperatura_fuera_de_rango']
    expect(await avisos(cocina)).toEqual(abiertas)
    expect(await avisos(await p.entrar('supervisor'))).toEqual(abiertas)
    expect(await avisos(chiperia)).toEqual([])
    expect(await avisos(await p.entrar('cajero'))).toEqual([])
    expect((await p.pedir(chiperia, 'GET', '/alertas?sector=cocina')).status).toBe(403)
    expect((await p.pedir(null, 'GET', '/alertas')).status).toBe(401)

    expect((await leer(4)).body.fueraDeRango).toBe(false)
    expect(await avisos(cocina)).toEqual(['limpieza_atrasada'])
    const planilla = await p.pedir<Limpieza>(cocina, 'POST', '/limpiezas', await planillaCocina(p, cocina))
    expect(planilla.status).toBe(200)
    expect(await avisos(cocina)).toEqual([])
    const anulada = await p.pedir(admin, 'POST', `/limpiezas/${planilla.body.id}/anular`, { motivo: 'Área incorrecta' })
    expect(anulada.status).toBe(200)
    expect(await avisos(cocina)).toEqual(['limpieza_atrasada'])
  })
})
