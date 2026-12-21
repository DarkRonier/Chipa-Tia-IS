// Foto de un producto (Mati, 2026-12-18): en Producción cada producto se ve con su foto y el nombre abajo. Sin foto, un
// cuadro con las iniciales del nombre (siempre del mismo color para el mismo producto). La foto se pide aparte, una vez.
import { useEffect, useRef, useState, type Ref } from 'react'
import { useFoto } from '../cliente/foto'

/** «Chipa so'o» → «CS»; «Pan» → «PA». */
export function iniciales(nombre: string): string {
  const palabras = nombre.replace(/\(.*?\)/g, ' ').split(/[^\p{L}\p{N}]+/u).filter((x) => x.length > 0)
  if (!palabras.length) return '?'
  if (palabras.length === 1) return palabras[0].slice(0, 2).toUpperCase()
  return (palabras[0][0] + palabras[1][0]).toUpperCase()
}

const TONOS = [24, 36, 150, 200, 340, 10, 270, 120]
const tono = (texto: string) => TONOS[[...texto].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7) % TONOS.length]

export function SinFoto({ nombre, referencia }: { nombre: string; referencia?: Ref<SVGSVGElement> }) {
  const h = tono(nombre)
  return (
    <svg ref={referencia} className="img-producto" viewBox="0 0 100 100" role="img" aria-label={`Sin foto: ${nombre}`}>
      <rect width="100" height="100" rx="12" fill={`hsl(${h} 70% 92%)`} />
      <text x="50" y="50" dy="0.35em" textAnchor="middle" fontSize="38" fontWeight="700" fill={`hsl(${h} 55% 32%)`}>{iniciales(nombre)}</text>
    </svg>
  )
}

type Imagen = { id: string; nombre: string; imagen: string | null; tarjeta?: boolean }

export function PortadaCategoria({ categoria, tarjeta }: { categoria: Imagen; tarjeta?: boolean }) {
  return <ImagenCatalogo {...categoria} tarjeta={tarjeta} tipo="categorias" />
}

export default function ImagenProducto(props: Imagen) {
  return <ImagenCatalogo {...props} tipo="productos" />
}

function ImagenCatalogo({ id, nombre, imagen, tipo, tarjeta }: Imagen & { tipo: 'categorias' | 'productos' }) {
  const referencia = useRef<SVGSVGElement>(null)
  const [cerca, setCerca] = useState(false)
  useEffect(() => {
    if (!tarjeta || !imagen || !referencia.current) return
    const boton = referencia.current.closest('button')
    if (!boton || typeof IntersectionObserver === 'undefined') { setCerca(true); return }
    // El selector tiene su propio desplazamiento. Observar el botón, que permanece al cambiar SVG por foto.
    const observador = new IntersectionObserver(([entrada]) => setCerca(entrada.isIntersecting), {
      root: boton.closest('.prod-selector-cuerpo'), rootMargin: '160px 0px',
    })
    observador.observe(boton)
    return () => observador.disconnect()
  }, [tarjeta, !!imagen])
  if (!imagen || (tarjeta && !cerca)) return <SinFoto nombre={nombre} referencia={referencia} />
  const ruta = `/${tipo}/${id}/imagen?v=${encodeURIComponent(imagen)}`
  return <FotoVisible key={ruta} ruta={ruta} nombre={nombre} tarjeta={tarjeta} />
}

function FotoVisible({ ruta, nombre, tarjeta }: { ruta: string; nombre: string; tarjeta?: boolean }) {
  const { dataUrl } = useFoto(ruta, tarjeta)
  if (!dataUrl) return <SinFoto nombre={nombre} />
  return <img className="img-producto" src={dataUrl} alt={nombre} decoding="async" loading="lazy" />
}
