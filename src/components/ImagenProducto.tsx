// Foto de un producto (Mati, 2026-12-18): en Producción cada producto se ve con su foto y el nombre abajo. Sin foto, un
// cuadro con las iniciales del nombre (siempre del mismo color para el mismo producto). La foto se pide aparte, una vez.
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

export function SinFoto({ nombre }: { nombre: string }) {
  const h = tono(nombre)
  return (
    <svg className="img-producto" viewBox="0 0 100 100" role="img" aria-label={`Sin foto: ${nombre}`}>
      <rect width="100" height="100" rx="12" fill={`hsl(${h} 70% 92%)`} />
      <text x="50" y="50" dy="0.35em" textAnchor="middle" fontSize="38" fontWeight="700" fill={`hsl(${h} 55% 32%)`}>{iniciales(nombre)}</text>
    </svg>
  )
}

type Imagen = { id: string; nombre: string; imagen: string | null }

export function PortadaCategoria({ categoria }: { categoria: Imagen }) {
  return <ImagenCatalogo {...categoria} tipo="categorias" />
}

export default function ImagenProducto(props: Imagen) {
  return <ImagenCatalogo {...props} tipo="productos" />
}

function ImagenCatalogo({ id, nombre, imagen, tipo }: Imagen & { tipo: 'categorias' | 'productos' }) {
  const { dataUrl } = useFoto(imagen ? `/${tipo}/${id}/imagen?v=${encodeURIComponent(imagen)}` : null)
  if (!imagen || !dataUrl) return <SinFoto nombre={nombre} />
  return <img className="img-producto" src={dataUrl} alt={nombre} loading="lazy" />
}
