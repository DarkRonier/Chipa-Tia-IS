import { expect, it } from 'vitest'
import { filtrarClientes } from '../src/pages/caja/Clientes'

it('busca en todo el padrón antes de paginar, sin tildes ni separadores del documento', () => {
  const lista = Array.from({ length: 30 }, (_, i) => ({ nombre: `Cliente ${i}`, ruc: `888${i}`, direccion: '', punto: 'frente' }))
  const ultimo = { nombre: 'María Díaz', ruc: '001.234-5', direccion: '', punto: 'comedor' }
  lista.push(ultimo)
  expect(filtrarClientes(lista, '')).toEqual(lista)
  expect(filtrarClientes(lista, 'DIAZ 0012345')).toEqual([ultimo])
  expect(filtrarClientes(lista, '001.234-5')).toEqual([ultimo])
  expect(filtrarClientes(lista, 'diaz 888')).toEqual([])
})