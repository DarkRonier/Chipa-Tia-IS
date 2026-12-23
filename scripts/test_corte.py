import sqlite3
import unittest
from pathlib import Path
import corte


class Corte(unittest.TestCase):
    def setUp(self):
        self.db = sqlite3.connect(':memory:')
        self.db.execute('PRAGMA foreign_keys=ON')
        for f in sorted(Path('migrations').glob('*.sql')):
            self.db.executescript(f.read_text(encoding='utf-8-sig'))
        self.db.execute("INSERT INTO usuarios(id,nombre,usuario,clave_hash,rol,creado_en) VALUES('u','Ejemplo','admin','','admin','2026-01-01')")
        self.db.execute("INSERT INTO movimientos(id,sector,producto_id,deposito_id,tipo,cantidad,usuario_id,fecha,dia) SELECT 'm',sector,id,'venta','stock_inicial',1,'u','2026-01-01','2026-01-01' FROM productos WHERE por_kilo=0 LIMIT 1")
        self.rows = [[str(i), "O'Hara; ejemplo", 'Kiosco', 'und', 2000, None, None, None, 1.25 if i < 253 else 0, 0, 10, 'reventa', 'D1' if i < 705 else None, 'chiperia'] for i in range(733)]

    def test_recambio(self):
        sql = corte.preparar(self.db, self.rows)
        self.db.executescript(sql)
        corte.verificar(self.db, self.rows)
        self.assertEqual(self.db.execute('SELECT count(*) FROM productos WHERE por_kilo=1').fetchone()[0], 3)
        self.assertEqual(self.db.execute('SELECT count(*) FROM movimientos').fetchone()[0], 253)
        with self.assertRaises(sqlite3.Error):
            self.db.executescript(sql)
        self.assertEqual(self.db.execute('SELECT count(*) FROM movimientos').fetchone()[0], 253)

    def test_cambio_concurrente(self):
        sql = corte.preparar(self.db, self.rows)
        self.db.execute("UPDATE movimientos SET cantidad=9 WHERE id='m'")
        with self.assertRaises(sqlite3.Error):
            self.db.executescript(sql)
        self.assertEqual(self.db.execute('SELECT cantidad FROM movimientos').fetchone()[0], 9)

    def test_ajeno(self):
        self.db.execute("INSERT INTO productos(id,nombre,sector) VALUES('ajeno','Ajeno','cocina')")
        with self.assertRaises(ValueError):
            corte.preparar(self.db, self.rows)

    def test_duplicado(self):
        self.rows[1][0] = self.rows[0][0]
        with self.assertRaises(ValueError):
            corte.preparar(self.db, self.rows)


if __name__ == '__main__':
    unittest.main()
