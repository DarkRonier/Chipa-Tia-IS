// F03, G06: la foto de la cámara o de la galería se achica en el navegador antes de subirla
// (lado mayor de 1024 px, JPEG calidad 0,6). Así pesa unas decenas de KB aunque el celular saque 12 MP
// y no gasta espacio ni datos: sirve para ver el estado de una máquina o de un área, no para imprimir.
// Las fotos se piden aparte y solo cuando se quieren ver; no se borran automáticamente por antigüedad.
import { useEffect, useState } from 'react'
import { alCambiarContexto, api } from './api'
import { mensajeDe } from './consultas'

/** Lo que acepta el servidor una vez decodificada la imagen. */
const MAXIMO_BYTES = 1.5 * 1024 * 1024

const bytesDeDataUrl = (d: string) => Math.floor(((d.length - d.indexOf(',') - 1) * 3) / 4)

function cargarImagen(archivo: Blob): Promise<HTMLImageElement> {
  return new Promise((ok, mal) => {
    const url = URL.createObjectURL(archivo)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      ok(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      mal(new Error('No se pudo leer la foto. Probá con otra.'))
    }
    img.src = url
  })
}

function dibujar(img: HTMLImageElement, ladoMaximo: number, calidad: number): string {
  const ancho = img.naturalWidth || img.width
  const alto = img.naturalHeight || img.height
  const escala = Math.min(1, ladoMaximo / Math.max(ancho, alto))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(ancho * escala))
  canvas.height = Math.max(1, Math.round(alto * escala))
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Este navegador no puede preparar la foto.')
  // Fondo blanco: un PNG con transparencia no queda negro al pasarlo a JPEG.
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  // Los navegadores actuales ya respetan la orientación EXIF al dibujar (foto vertical del celular).
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', calidad)
}

/**
 * Achica una imagen elegida o sacada con la cámara y la devuelve como data URL JPEG.
 * Si todavía pesa demasiado, prueba con menos resolución y calidad.
 */
export async function achicarFoto(archivo: Blob, { ladoMaximo = 1024, calidad = 0.6 } = {}): Promise<string> {
  if (archivo.type && !archivo.type.startsWith('image/')) throw new Error('Ese archivo no es una foto.')
  const img = await cargarImagen(archivo)
  let lado = ladoMaximo
  let q = calidad
  let dataUrl = dibujar(img, lado, q)
  while (bytesDeDataUrl(dataUrl) > MAXIMO_BYTES && lado > 480) {
    lado = Math.round(lado * 0.75)
    q = Math.max(0.5, q - 0.1)
    dataUrl = dibujar(img, lado, q)
  }
  if (!dataUrl.startsWith('data:image/jpeg')) throw new Error('Este navegador no puede preparar la foto.')
  return dataUrl
}

// Solo se guardan respuestas completas. El límite cuenta hasta dos bytes por carácter de la data URL.
const MAX_CACHE = 12 * 1024 * 1024
const cache = new Map<string, string>()
let bytes = 0
const pendientes = new Map<string, Promise<string>>()
const cola: (() => void)[] = []
let activas = 0
let descargas = new AbortController()

alCambiarContexto(() => {
  descargas.abort()
  descargas = new AbortController()
  activas = 0
  cache.clear()
  bytes = 0
  pendientes.clear()
  // Despertar los turnos viejos: se descartan sin enviar nada con la nueva sesión.
  for (const turno of cola.splice(0)) turno()
})

function guardar(clave: string, foto: string) {
  cache.set(clave, foto)
  bytes += foto.length * 2
  for (const [id, anterior] of cache) {
    if (bytes <= MAX_CACHE && cache.size <= 80) break
    cache.delete(id)
    bytes -= anterior.length * 2
  }
}

async function miniatura(foto: string): Promise<string> {
  const imagen = new Image()
  imagen.src = foto
  try {
    await imagen.decode()
    // Las tarjetas miden hasta 160 px. Reservar el doble para pantallas de alta densidad.
    return Math.max(imagen.naturalWidth, imagen.naturalHeight) > 320 ? dibujar(imagen, 320, 0.85) : foto
  } catch {
    return foto
  }
}

export function pedirFoto(ruta: string, tarjeta: boolean): Promise<string> {
  const clave = tarjeta ? `mini:${ruta}` : ruta
  const foto = cache.get(clave)
  if (foto) {
    cache.delete(clave)
    cache.set(clave, foto)
    return Promise.resolve(foto)
  }
  const pendiente = pendientes.get(clave)
  if (pendiente) return pendiente
  const { signal } = descargas
  const pedido = (async () => {
    while (activas >= 4 && !signal.aborted) await new Promise<void>((resolver) => cola.push(resolver))
    signal.throwIfAborted()
    activas++
    try {
      const { dataUrl } = await api<{ dataUrl: string }>(ruta, { signal })
      signal.throwIfAborted()
      const resultado = tarjeta ? await miniatura(dataUrl) : dataUrl
      signal.throwIfAborted()
      guardar(clave, resultado)
      return resultado
    } finally {
      // El cambio de contexto ya liberó los cupos anteriores, incluso si la demo siguió leyendo.
      if (!signal.aborted) {
        activas--
        pendientes.delete(clave)
        cola.shift()?.()
      }
    }
  })()
  pendientes.set(clave, pedido)
  return pedido
}

/**
 * Foto de una lectura o de una limpieza (`GET /lecturas/:id/foto`, `GET /limpiezas/:id/foto`), con caché.
 * Con `ruta` null no pide nada: así la foto se baja recién cuando la persona toca «Ver foto».
 */
export function useFoto(ruta: string | null, tarjeta = false): { dataUrl: string | null; error: string | null } {
  const [estado, setEstado] = useState<{ ruta: string | null; dataUrl: string | null; error: string | null }>({ ruta: null, dataUrl: null, error: null })
  useEffect(() => {
    if (!ruta) return
    let vigente = true
    pedirFoto(ruta, tarjeta).then(
      (dataUrl) => vigente && setEstado({ ruta, dataUrl, error: null }),
      (e: unknown) => vigente && setEstado({ ruta, dataUrl: null, error: mensajeDe(e) }),
    )
    return () => {
      vigente = false
    }
  }, [ruta, tarjeta])
  return estado.ruta === ruta ? { dataUrl: estado.dataUrl, error: estado.error } : { dataUrl: null, error: null }
}
