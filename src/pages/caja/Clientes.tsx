import { useState } from 'react'
import { patch, post } from '../../cliente/api'
import { useAccion } from '../../cliente/consultas'
import { Aviso } from '../../components/Estado'
import type { ClientePadron } from '../../shared/tipos'

export default function Clientes() {
  const [buscar, setBuscar] = useState('')
  const [lista, setLista] = useState<ClientePadron[] | null>(null)
  const consulta = useAccion(() => post<ClientePadron[]>('/clientes/buscar', { buscar }))
  const cambio = useAccion((ruc: string, mayorista: boolean) =>
    patch<{ mayorista: boolean }>('/clientes/mayorista', { ruc, mayorista }))
  const ocupado = consulta.enviando || cambio.enviando
  async function cambiar(ruc: string, valor: boolean) {
    const respuesta = await cambio.ejecutar(ruc, valor)
    if (respuesta) setLista((actual) => actual?.map((c) => c.ruc === ruc ? { ...c, ...respuesta } : c) ?? null)
  }
  return (
    <section className="tarjeta">
      <h2>Clientes registrados</h2>
      <form className="fila-acciones" onSubmit={async (e) => {
        e.preventDefault()
        if (ocupado || buscar.trim().length < 2) return
        cambio.limpiarError()
        setLista((await consulta.ejecutar()) ?? null)
      }}>
        <label className="campo"><span>Nombre, RUC o CI</span>
          <input type="search" maxLength={150} autoComplete="off" disabled={ocupado} value={buscar}
            onChange={(e) => { setBuscar(e.target.value); setLista(null) }} />
        </label>
        <button className="btn-primario" disabled={ocupado || buscar.trim().length < 2}>Buscar</button>
      </form>
      <Aviso>{consulta.error || cambio.error}</Aviso>
      {lista && !lista.length && <p>Sin coincidencias en el padrón.</p>}
      {lista?.map((c) => (
        <div className="fila-acciones" key={c.ruc}>
          <span><strong>{c.nombre}</strong> · {c.ruc}</span>
          <label className="check">
            <input type="checkbox" checked={c.mayorista} disabled={ocupado} aria-label={`Mayorista: ${c.nombre}, ${c.ruc}`}
              onChange={(e) => void cambiar(c.ruc, e.target.checked)} /> Mayorista
          </label>
        </div>
      ))}
      {lista?.length === 25 && <p>Primeros 25 resultados. Afiná la búsqueda para ver otros clientes.</p>}
    </section>
  )
}
