// Catálogos: las categorías de productos (Materia prima, Chipas, Cocina, Minutas, Postres, Buffet, Bebidas, Panificados, Amandau, Chipa Sticks, Otros), que también dicen qué
// sectores pueden comprar cada una (M10). Los depósitos tienen su pantalla (Depósitos). Productos y Mantenimiento (máquinas y limpieza) tienen su propia
// pantalla (pedido de Mati, 2026-11-21); sucursales y sectores ya no se editan desde acá (sus datos siguen en la base).
// Nada se borra: se desactiva y el historial lo sigue mostrando.
import { useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { api, patch, post, put } from '../../cliente/api'
import { useSectores } from '../../cliente/catalogo'
import { useAccion, useConsulta } from '../../cliente/consultas'
import { achicarFoto } from '../../cliente/foto'
import BotonIcono from '../../components/BotonIcono'
import { Aviso, ConDatos } from '../../components/Estado'
import { PortadaCategoria, SinFoto } from '../../components/ImagenProducto'
import Modal from '../../components/Modal'
import { SECTOR_IDS, type Categoria, type Sector, type SectorId } from '../../shared/tipos'
import { FilaEditable, FormAlta, ListaConInactivos, SectoresCheck } from './piezasCatalogo'
import '../../styles/catalogos.css'
import '../../styles/controles.css'

/** Enlaces viejos (?ver=…) de cuando todo estaba en pestañas de Catálogos: llevan a la pantalla nueva. */
const MUDADAS: Record<string, string> = {
  productos: '/admin/productos',
  maquinas: '/admin/mantenimiento?ver=maquinas',
  limpieza: '/admin/mantenimiento?ver=limpieza',
}

export default function Catalogos() {
  const [params] = useSearchParams()
  const sectores = useSectores()
  const mudada = MUDADAS[params.get('ver') ?? '']
  if (mudada) return <Navigate to={mudada} replace />
  return (
    <>
      <h1>Catálogos</h1>
      <p className="suave">
        Los depósitos (de venta directa, fríos y sucursales) se ven y se editan en{' '}
        <Link className="btn-discreto chico" to="/depositos">Depósitos</Link>. Ahí también se elige qué categorías recibe
        Venta frente y cuáles Venta comedor.
      </p>
      <h2>Categorías de productos</h2>
      <Categorias sectores={sectores.lista} />
    </>
  )
}

// ---------- Categorías de compras (M10) ----------

function Categorias({ sectores }: { sectores: Sector[] }) {
  const c = useConsulta<Categoria[]>('/categorias', { todos: true })
  const [portada, setPortada] = useState<Categoria | null>(null)
  const [nombre, setNombre] = useState('')
  const [elegidos, setElegidos] = useState<SectorId[]>(SECTOR_IDS)
  const [ok, setOk] = useState<string | null>(null)
  const crear = useAccion(() => post<Categoria>('/categorias', { nombre, sectores: elegidos }))
  const agregar = async () => {
    setOk(null)
    const k = await crear.ejecutar()
    if (k) {
      setOk(`«${k.nombre}» agregada. Asignala a los productos en la pantalla Productos.`)
      setNombre('')
      setElegidos(SECTOR_IDS)
    }
  }
  const nombres = (ids: SectorId[]) => ids.map((id) => sectores.find((s) => s.id === id)?.nombre ?? id).join(', ')
  return (
    <>
      <p className="suave">
        Por defecto, los cuatro sectores pueden recibir compras de cualquier categoría. Desmarcá un sector si querés
        restringirlo. Administración y Supervisión pueden registrar compras de todas las categorías.
      </p>
      <ConDatos consulta={c}>
        {(lista) => (
          <ListaConInactivos
            items={lista}
            vacio="Todavía no hay categorías."
            textoInactivos="Categorías desactivadas"
            render={(k) => (
              <FilaEditable
                key={k.id}
                titulo={k.nombre}
                prefijo={<span className="cat-miniatura" aria-hidden="true"><PortadaCategoria categoria={k} /></span>}
                accionExtra={<BotonIcono icono="foto" texto={`Portada de ${k.nombre}`} palabra="Portada" onClick={() => setPortada(k)} />}
                detalle={<>{k.sectores.length ? `Compran: ${nombres(k.sectores)}` : 'Ningún sector la compra (solo supervisor y admin)'}{k.sistema && <span className="etiqueta">Para los que no entran en otra</span>}</>}
                activo={k.activo}
                campos={[{ clave: 'nombre', etiqueta: 'Nombre', valor: k.nombre, max: 60 }]}
                guardar={(cambios) => patch(`/categorias/${k.id}`, cambios)}
                cambiarActivo={k.sistema ? undefined : (activo) => patch(`/categorias/${k.id}`, { activo })}
                debajo={k.activo && <SectoresCategoria k={k} sectores={sectores} />}
              />
            )}
          />
        )}
      </ConDatos>
      {portada && <EditarPortada categoria={portada} alCerrar={() => setPortada(null)} />}
      <FormAlta titulo="Nueva categoría" enviando={crear.enviando} error={crear.error} ok={ok} alEnviar={() => void agregar()}>
        <label className="campo">
          <span>Nombre</span>
          <input value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={60} placeholder="Bebidas" />
        </label>
        <div className="ancho">
          <span className="chico">Sectores que pueden comprarla</span>
          <SectoresCheck elegidos={elegidos} sectores={sectores} alCambiar={setElegidos} permitirVacio />
        </div>
      </FormAlta>
    </>
  )
}

function EditarPortada({ categoria, alCerrar }: { categoria: Categoria; alCerrar: () => void }) {
  const ruta = `/categorias/${categoria.id}/imagen`
  // undefined conserva la portada actual; null vuelve a las iniciales al guardar.
  const [foto, setFoto] = useState<string | null>()
  const [preparando, setPreparando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const guardar = useAccion((nueva: string | null) => nueva ? put(ruta, { foto: nueva }) : api(ruta, { metodo: 'DELETE' }))
  const ocupado = preparando || guardar.enviando
  const conFoto = foto === undefined ? !!categoria.imagen : !!foto
  const elegir = async (archivo: File) => {
    guardar.limpiarError()
    setError(null)
    setPreparando(true)
    try {
      setFoto(await achicarFoto(archivo, { ladoMaximo: 480, calidad: 0.7 }))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo leer la foto. Probá con otra.')
    } finally {
      setPreparando(false)
    }
  }
  const confirmar = async () => {
    if (!ocupado && foto !== undefined && await guardar.ejecutar(foto)) alCerrar()
  }
  return (
    <Modal titulo={`Portada de ${categoria.nombre}`} alCerrar={() => { if (!guardar.enviando) alCerrar() }} mostrarCerrar={!guardar.enviando}>
      <div className="cat-portada">
        <div className="cat-portada-vista">
          {foto === undefined ? <PortadaCategoria categoria={categoria} />
            : foto ? <img className="img-producto" src={foto} alt={`Nueva portada de ${categoria.nombre}`} />
              : <SinFoto nombre={categoria.nombre} />}
          <div className="cat-portada-opciones">
            <label className="btn-secundario ctl-archivo">
              {preparando ? 'Preparando…' : conFoto ? 'Cambiar foto' : 'Elegir foto'}
              <input type="file" className="ctl-oculto" accept="image/*" disabled={ocupado}
                onChange={(e) => { const archivo = e.target.files?.[0]; e.target.value = ''; if (archivo) void elegir(archivo) }} />
            </label>
            {conFoto && <button type="button" className="btn-discreto rojo" disabled={ocupado}
              onClick={() => { setFoto(categoria.imagen ? null : undefined); setError(null); guardar.limpiarError() }}>Quitar foto</button>}
          </div>
        </div>
        <p className="suave">La portada se ve en Caja. Si no elegís una foto, se muestran las iniciales.</p>
        <Aviso>{error ?? guardar.error}</Aviso>
        <div className="botones-par">
          <button type="button" className="btn-secundario" disabled={guardar.enviando} onClick={alCerrar}>Cancelar</button>
          <button type="button" className="btn-primario" disabled={ocupado || foto === undefined || !!error} onClick={() => void confirmar()}>
            {guardar.enviando ? 'Guardando…' : 'Guardar'}
          </button>
        </div>
      </div>
    </Modal>
  )
}

function SectoresCategoria({ k, sectores }: { k: Categoria; sectores: Sector[] }) {
  const cambiar = useAccion((v: SectorId[]) => patch<Categoria>(`/categorias/${k.id}`, { sectores: v }))
  return (
    <>
      <SectoresCheck elegidos={k.sectores} sectores={sectores} alCambiar={(v) => void cambiar.ejecutar(v)} deshabilitado={cambiar.enviando} permitirVacio />
      <Aviso>{cambiar.error}</Aviso>
    </>
  )
}
