import type { SqlJsStatic } from 'sql.js'
import type { ValorSQL } from '../server/entorno'
import { diaPY } from '../shared/hora'
import { crearBaseDemo } from './base'
import { cargarMesasDemo } from './historial'

// Misma carga revisada que en el corte. Pages solo contiene su huella, nunca las filas.
const HUELLA = '968fd00b39ce499c36235cb0514e8fdebac06bf132f80b3693d5c95da62d3fc5'
export async function validarArchivo(archivo: Blob): Promise<ValorSQL[][]> {
  if (archivo.size > 500000) throw new Error('Archivo demasiado grande')
  const bytes = await archivo.arrayBuffer()
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))
  if (Array.from(hash, b => b.toString(16).padStart(2, '0')).join('') !== HUELLA) throw new Error('No es el catálogo aprobado')
  return JSON.parse(new TextDecoder().decode(bytes))
}

/** Siempre sobre una base nueva: nunca toca operaciones del navegador ni de D1. */
export async function crearBaseCatalogo(sql: SqlJsStatic, filas: ValorSQL[][]) {
  const base = await crearBaseDemo(sql)
  const fecha = new Date().toISOString()
  const dia = diaPY(fecha)
  const altas = [base.prepare('DELETE FROM productos WHERE por_kilo=0')]
  filas.forEach(([codigo, nombre, categoria, unidad, frente, comedor, mayorista, eventos, saldo, alerta, iva, tipo, deposito, sector], i) => {
    const id = `catalogo-${String(i + 1).padStart(4, '0')}`
    altas.push(base.prepare(`INSERT INTO productos(id,codigo,nombre,categoria_id,unidad,precio_venta,precio_comedor,
      precio_mayorista,precio_eventos,cantidad_alerta,iva,tipo,deposito_default_id,sector,sin_stock,orden)
      VALUES(?,?,?,(SELECT id FROM categorias WHERE nombre=? AND activo=1),?,?,?,?,?,?,?,?,
      (SELECT id FROM depositos WHERE codigo=? AND activo=1),?,?,?)`)
      .bind(id, codigo, nombre, categoria, unidad, frente, comedor, mayorista, eventos, alerta, iva, tipo, deposito, sector, Number(deposito === null), i + 1))
    if (saldo) altas.push(base.prepare(`INSERT INTO movimientos(id,sector,producto_id,deposito_id,tipo,cantidad,usuario_id,fecha,dia,motivo)
      SELECT ?,sector,id,deposito_default_id,'stock_inicial',?,'usr-admin',?,?,'Saldo inicial del catálogo' FROM productos WHERE id=?`)
      .bind('apertura-' + id, saldo, fecha, dia, id))
  })
  await base.batch(altas)
  await cargarMesasDemo(base)
  if (base.db.exec('PRAGMA foreign_key_check').length || base.db.exec('SELECT 1 FROM productos WHERE por_kilo=0 AND sin_stock != (deposito_default_id IS NULL)').length) {
    throw new Error('Revisá las referencias del catálogo')
  }
  return base
}
