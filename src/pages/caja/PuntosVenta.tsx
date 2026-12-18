// Puntos de venta (Mati, 2026-12-18): las cajas del local. Hoy Frente, Comedor 1 y Comedor 2; el usuario Dev agrega más
// de cada tipo, les cambia el nombre o las desactiva. En Configuración → Herramientas de Dev.
// El tipo decide qué hace la caja: las del frente venden por unidad al precio frente y descuentan de Venta frente; las del
// comedor, al precio comedor y de Venta comedor, y además cobran las mesas. El tipo no se cambia después de creada.
import { useState } from 'react'
import { patch, post } from '../../cliente/api'
import { usePuntos } from '../../cliente/catalogo'
import { useAccion } from '../../cliente/consultas'
import { Aviso, ConDatos } from '../../components/Estado'
import { NOMBRE_TIPO_PUNTO, TIPOS_PUNTO, type PuntoVenta, type TipoPunto } from '../../shared/tipos'

const QUE_HACE: Record<TipoPunto, string> = {
  frente: 'vende por unidad, al precio frente, de Venta frente',
  comedor: 'vende al precio comedor, de Venta comedor, y cobra las mesas y el pesaje',
}

export function GestionPuntos() {
  const puntos = usePuntos()
  const [nombre, setNombre] = useState('')
  const [tipo, setTipo] = useState<TipoPunto>('comedor')
  const [editando, setEditando] = useState<string | null>(null)
  const [nuevoNombre, setNuevoNombre] = useState('')
  const [desactivando, setDesactivando] = useState<string | null>(null)
  const recargar = puntos.recargar
  const crear = useAccion(() => post<PuntoVenta>('/puntos-venta', { nombre, tipo }).then((r) => { recargar(); return r }))
  const cambiar = useAccion((id: string, cambio: { nombre?: string; activo?: boolean }) =>
    patch<PuntoVenta>(`/puntos-venta/${id}`, cambio).then((r) => { recargar(); return r }))
  const delTipo = puntos.lista.filter((p) => p.tipo === tipo).length
  const sugerido = `${NOMBRE_TIPO_PUNTO[tipo]} ${delTipo + 1}`
  return (
    <div className="gestion-mesas">
      <h3>Cajas (puntos de venta)</h3>
      <p className="suave chico">
        Cada caja se abre y se cierra por separado. Las del mismo tipo cobran el mismo precio y descuentan del mismo depósito.
        A cada vendedor se le marcan sus cajas en Usuarios.
      </p>
      <form className="filtros" onSubmit={(e) => { e.preventDefault(); void crear.ejecutar().then((r) => r && setNombre('')) }}>
        <label className="campo">
          <span>Tipo</span>
          <select value={tipo} onChange={(e) => setTipo(e.target.value as TipoPunto)}>
            {TIPOS_PUNTO.map((t) => <option key={t} value={t}>{NOMBRE_TIPO_PUNTO[t]}</option>)}
          </select>
        </label>
        <label className="campo">
          <span>Caja nueva</span>
          <input value={nombre} maxLength={40} placeholder={sugerido} onChange={(e) => setNombre(e.target.value)} />
        </label>
        <button type="submit" className="btn-primario" disabled={crear.enviando || !nombre.trim()}>Agregar caja</button>
      </form>
      <p className="suave chico">Una caja del {NOMBRE_TIPO_PUNTO[tipo].toLowerCase()} {QUE_HACE[tipo]}.</p>
      <Aviso>{crear.error ?? cambiar.error}</Aviso>
      <ConDatos consulta={puntos}>
        {() => (
          <ul className="lista-mesas">
            {puntos.lista.map((p) => (
              <li key={p.id} className={p.activo ? '' : 'apagado'}>
                {editando === p.id ? (
                  <form className="filtros" onSubmit={(e) => { e.preventDefault(); void cambiar.ejecutar(p.id, { nombre: nuevoNombre }).then((r) => r && setEditando(null)) }}>
                    <label className="campo"><span>Nombre</span><input value={nuevoNombre} maxLength={40} autoFocus onChange={(e) => setNuevoNombre(e.target.value)} /></label>
                    <button type="submit" className="btn-primario" disabled={cambiar.enviando || !nuevoNombre.trim()}>Guardar</button>
                    <button type="button" className="btn-secundario" onClick={() => setEditando(null)}>Cancelar</button>
                  </form>
                ) : desactivando === p.id ? (
                  <div className="filtros anular">
                    <span>¿Desactivar «{p.nombre}»? No se puede abrir hasta que la actives de nuevo; sus ventas viejas no cambian.</span>
                    <button type="button" className="btn-primario" disabled={cambiar.enviando}
                      onClick={() => void cambiar.ejecutar(p.id, { activo: false }).then(() => setDesactivando(null))}>Sí, desactivar</button>
                    <button type="button" className="btn-secundario" onClick={() => setDesactivando(null)}>No</button>
                  </div>
                ) : (
                  <>
                    <span>
                      <strong>{p.nombre}</strong>
                      <span className="suave chico"> · {NOMBRE_TIPO_PUNTO[p.tipo]}{!p.activo && ' · desactivada'}{p.cajaAbierta && ' · abierta ahora'}</span>
                    </span>
                    <span className="acciones-mesa">
                      <button type="button" className="btn-discreto" onClick={() => { setEditando(p.id); setNuevoNombre(p.nombre) }}>Renombrar</button>
                      <button type="button" className={`btn-discreto${p.activo ? ' rojo' : ''}`} disabled={cambiar.enviando || (p.activo && p.cajaAbierta)}
                        title={p.activo && p.cajaAbierta ? 'Está abierta: cerrala antes de desactivarla' : undefined}
                        onClick={() => (p.activo ? setDesactivando(p.id) : void cambiar.ejecutar(p.id, { activo: true }))}>{p.activo ? 'Desactivar' : 'Activar'}</button>
                    </span>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </ConDatos>
    </div>
  )
}
