import { describe, expect, it } from 'vitest'
import { ensayarMigraciones } from '../scripts/ensayar-migraciones'

const copia = `
  CREATE TABLE usuarios(id TEXT PRIMARY KEY);
  CREATE TABLE movimientos(producto_id TEXT, deposito_id TEXT, cantidad INTEGER);
  INSERT INTO movimientos VALUES ('p','uno',3), ('p','dos',7);
  CREATE TABLE cajas(id TEXT);
  CREATE TABLE ventas(id TEXT);
  CREATE TABLE compras(id TEXT);
  CREATE TABLE producciones(id TEXT);
  CREATE TABLE lotes_mp(id TEXT);
  INSERT INTO lotes_mp VALUES ('viejo');
`

describe('Ensayo de migraciones antes de publicar', () => {
  it('acepta el cambio de esquema y de lotes sin alterar saldos', async () => {
    await expect(ensayarMigraciones(copia, ['ALTER TABLE usuarios ADD COLUMN tema TEXT;', 'DELETE FROM lotes_mp;'])).resolves.toBeUndefined()
  })
  it('detiene el pase si el respaldo no abre o hay referencias inválidas', async () => {
    await expect(ensayarMigraciones('incompleta', [])).rejects.toThrow()
    await expect(ensayarMigraciones(copia + `CREATE TABLE hijos(id TEXT REFERENCES usuarios(id)); INSERT INTO hijos VALUES ('sin-padre');`, [])).rejects.toThrow()
  })
  it('rechaza una migración que cambia las existencias de un depósito aunque el total sea igual', async () => {
    await expect(ensayarMigraciones(copia, ['UPDATE movimientos SET cantidad=10-cantidad;'])).rejects.toThrow(/saldos/)
  })
})
