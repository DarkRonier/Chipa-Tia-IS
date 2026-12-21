import { expect, it, vi } from 'vitest'
import { cuandoSePierdaLaSesion, fijarSectorPedido, fijarToken } from '../src/cliente/api'
import { consultar, invalidar } from '../src/cliente/consultas'
import { pedirFoto } from '../src/cliente/foto'

it('al cambiar de sector cancela las fotos pendientes y libera la cola para la nueva pantalla', async () => {
  const antiguas: Request[] = []
  const terminar: (() => void)[] = []
  vi.stubGlobal('location', { origin: 'http://prueba' })
  vi.stubGlobal('fetch', (req: Request) => {
    if (req.headers.get('X-Sector') === 'cocina') return Response.json({ dataUrl: 'nueva' })
    antiguas.push(req)
    return new Promise<Response>((resolver) => terminar.push(() => resolver(Response.json({ dataUrl: 'anterior' }))))
  })
  const previas = Promise.allSettled(Array.from({ length: 5 }, (_, i) => pedirFoto(`/lecturas/${i}/foto`, false)))
  try {
    expect(antiguas).toHaveLength(4)
    fijarSectorPedido('cocina')
    expect(antiguas.every((r) => r.signal.aborted)).toBe(true)
    await expect(pedirFoto('/lecturas/0/foto', false)).resolves.toBe('nueva')
    for (const fin of terminar) fin()
    expect((await previas).every((r) => r.status === 'rejected')).toBe(true)
    await expect(pedirFoto('/lecturas/0/foto', false)).resolves.toBe('nueva')
    expect(antiguas).toHaveLength(4)
  } finally {
    for (const fin of terminar) fin()
    await previas
    fijarSectorPedido(null)
    vi.unstubAllGlobals()
  }
})

it('comparte lecturas sin cruzar filtros, ventas, cambios de sector ni guardar errores', async () => {
  let numero = 0
  const enviar = vi.fn(async () => Response.json({ numero: ++numero }))
  vi.stubGlobal('location', { origin: 'http://prueba' })
  vi.stubGlobal('fetch', enviar)
  try {
    const ventas = () => consultar('/ventas?punto=frente')
    const primera = ventas()
    expect(ventas()).toBe(primera)
    const otra = consultar('/ventas?punto=comedor')
    expect(otra).not.toBe(primera)
    const puntos = consultar('/puntos-venta')
    invalidar('venta')
    const nueva = ventas()
    expect(nueva).not.toBe(primera)
    await Promise.all([primera, otra, nueva, puntos])
    expect(consultar('/puntos-venta')).toBe(puntos)
    const siguientes = ventas()
    expect(siguientes).not.toBe(nueva)
    await siguientes
    fijarSectorPedido('cocina')
    const otrosPuntos = consultar('/puntos-venta')
    expect(otrosPuntos).not.toBe(puntos)
    await otrosPuntos
    enviar.mockResolvedValueOnce(Response.json({}, { status: 500 }))
    await expect(consultar('/categorias')).rejects.toMatchObject({ estado: 500 })
    await expect(consultar('/categorias')).resolves.toHaveProperty('numero')
    const salir = vi.fn()
    cuandoSePierdaLaSesion(salir)
    enviar.mockResolvedValueOnce(Response.json({}, { status: 401 }))
    const vieja = consultar('/ventas')
    fijarToken(crypto.randomUUID())
    await expect(vieja).rejects.toMatchObject({ estado: 401 })
    expect(salir).not.toHaveBeenCalled()
    const nuevaSesion = consultar('/puntos-venta')
    expect(nuevaSesion).not.toBe(otrosPuntos)
    await nuevaSesion
    enviar.mockResolvedValueOnce(Response.json({}, { status: 401 }))
    await expect(consultar('/ventas')).rejects.toMatchObject({ estado: 401 })
    expect(salir).toHaveBeenCalledOnce()
  } finally {
    cuandoSePierdaLaSesion(null)
    fijarToken(null)
    fijarSectorPedido(null)
    invalidar()
    vi.unstubAllGlobals()
  }
})
