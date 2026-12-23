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
import { Icono } from '../../components/Iconos'
import { Aviso, ConDatos } from '../../components/Estado'
import { PortadaCategoria, SinFoto } from '../../components/ImagenProducto'
import Modal from '../../components/Modal'
import { SECTOR_IDS, type Categoria, type Sector, type SectorId } from '../../shared/tipos'
import { FilaEditable, ListaConInactivos, SectoresCheck } from './piezasCatalogo'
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
      <Categorias sectores={sectores.lista} />
    </>
  )
}

// ---------- Categorías de compras (M10) ----------

function Categorias({ sectores }: { sectores: Sector[] }) {
  const c = useConsulta<Categoria[]>('/categorias', { todos: true })
  const [portada, setPortada] = useState<Categoria | null>(null)
  const [nueva, setNueva] = useState(false)
  const [ok, setOk] = useState<string | null>(null)
  const nombres = (ids: SectorId[]) => ids.map((id) => sectores.find((s) => s.id === id)?.nombre ?? id).join(', ')
  return (
    <>
      <div className="fila-acciones cat-cabecera">
        <h2>Categorías de productos</h2>
        <button type="button" className="btn-primario" onClick={() => { setOk(null); setNueva(true) }}>
          <Icono nombre="mas" /> Nueva categoría
        </button>
      </div>
      {ok && <Aviso tipo="ok">{ok}</Aviso>}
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
                menuAcciones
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
      {nueva && <NuevaCategoria sectores={sectores} alCerrar={() => setNueva(false)}
        alCrear={(k) => { setNueva(false); setOk(`«${k.nombre}» agregada.`) }} />}
    </>
  )
}

function NuevaCategoria({ sectores, alCerrar, alCrear }: {
  sectores: Sector[]; alCerrar: () => void; alCrear: (k: Categoria) => void
}) {
  const [nombre, setNombre] = useState('')
  const [elegidos, setElegidos] = useState<SectorId[]>(SECTOR_IDS)
  const crear = useAccion(() => post<Categoria>('/categorias', { nombre: nombre.trim(), sectores: elegidos }))
  return (
    <Modal titulo="Nueva categoría" alCerrar={() => { if (!crear.enviando) alCerrar() }} mostrarCerrar={!crear.enviando}>
      <form className="cat-alta" onSubmit={async (e) => {
        e.preventDefault()
        if (!nombre.trim() || crear.enviando) return
        const k = await crear.ejecutar()
        if (k) alCrear(k)
      }}>
        <label className="campo">
          <span>Nombre</span>
          <input autoFocus required value={nombre} disabled={crear.enviando} onChange={(e) => setNombre(e.target.value)} maxLength={60} />
        </label>
        <fieldset disabled={crear.enviando}>
          <legend>Sectores que pueden comprarla</legend>
          <SectoresCheck elegidos={elegidos} sectores={sectores} alCambiar={setElegidos} permitirVacio />
        </fieldset>
        <Aviso>{crear.error}</Aviso>
        <div className="botones-cat">
          <button type="button" className="btn-secundario" disabled={crear.enviando} onClick={alCerrar}>Cancelar</button>
          <button type="submit" className="btn-primario" disabled={crear.enviando || !nombre.trim()}>{crear.enviando ? 'Guardando…' : 'Guardar'}</button>
        </div>
      </form>
    </Modal>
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
