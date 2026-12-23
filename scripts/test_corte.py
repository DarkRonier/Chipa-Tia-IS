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

    def test_ensayo_autorizado_y_camara_preexistente(self):
        from unittest.mock import patch
        self.db.executemany("INSERT INTO productos(id,nombre,sector) VALUES(?,?,'cocina')",
                            [(str(i), 'Prueba '+str(i)) for i in range(7)])
        self.db.execute("UPDATE depositos SET id='c1',codigo=NULL WHERE id='frio'")
        self.rows[0][12] = 'C1'
        with patch.object(corte, 'ORIGEN_CONFIRMADO', corte.huella(self.db), create=True):
            sql = corte.preparar(self.db, self.rows)
            self.db.execute("UPDATE productos SET nombre='Cambio' WHERE id='0'")
            with self.assertRaises(ValueError):
                corte.preparar(self.db, self.rows)
            self.db.execute("UPDATE productos SET nombre='Prueba 0' WHERE id='0'")
            self.db.executescript(sql)
            corte.verificar(self.db, self.rows)
            self.assertEqual(self.db.execute("SELECT id FROM depositos WHERE codigo='C1'").fetchall(), [('c1',)])

    def test_ubicacion_ambigua(self):
        self.db.execute("UPDATE depositos SET codigo=NULL WHERE id='frio'")
        self.db.execute("INSERT INTO depositos(id,nombre) VALUES('otro','Cámara 1')")
        with self.assertRaises(ValueError):
            corte.preparar(self.db, self.rows)

    def test_duplicado(self):
        self.rows[1][0] = self.rows[0][0]
        with self.assertRaises(ValueError):
            corte.preparar(self.db, self.rows)


if __name__ == '__main__':
    unittest.main()
