import initSqlJs from 'sql.js'

/** Restaura el SQL de D1 en memoria y prueba cada migración en su propia transacción. */
export async function ensayarMigraciones(copia: string, pendientes: string[]) {
  const SQL = await initSqlJs()
  const db = new SQL.Database()
  const verificar = () => {
    if (db.exec('PRAGMA integrity_check')[0]?.values[0][0] !== 'ok' || db.exec('PRAGMA foreign_key_check').length) {
      throw new Error('La copia no supera el control de integridad.')
    }
  }
  const estado = () => JSON.stringify(db.exec(`
    SELECT (SELECT count(*) FROM usuarios), (SELECT count(*) FROM cajas), (SELECT count(*) FROM ventas),
           (SELECT count(*) FROM compras), (SELECT count(*) FROM producciones), (SELECT count(*) FROM movimientos);
    SELECT producto_id, deposito_id, sum(cantidad) FROM movimientos GROUP BY producto_id, deposito_id ORDER BY 1, 2;
  `))
  try {
    db.exec(copia)
    db.exec('PRAGMA foreign_keys = ON')
    verificar()
    const antes = estado()
    for (const sql of pendientes) db.exec(`BEGIN;\n${sql}\nCOMMIT;`)
    verificar()
    if (estado() !== antes) throw new Error('El ensayo cambia los registros o los saldos por depósito.')
  } finally {
    db.close()
  }
}
