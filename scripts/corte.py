"""Recambio único del catálogo de ejemplo. No acepta SQL del operador."""
import base64
import gzip
import hashlib
import json
import os
import re
import sqlite3
import subprocess
import tempfile
from datetime import datetime, timezone, timedelta
from pathlib import Path

TABLAS = ('mesa_pagos mesa_items mesa_cuentas facturas venta_pagos venta_items ventas '
          'arqueos pagos_proveedor caja_movimientos cajas movimientos lote_mp_usos '
          'lotes_chipa produccion_items producciones lotes_mp lotes_proveedor compra_items compras').split()
CONTROL = TABLAS + ['productos', 'depositos', 'categorias', 'deposito_categorias']
KILOS = {'prod-kilo-buffet', 'prod-kilo-asados', 'prod-kilo-ensaladas'}
HUELLA = '968fd00b39ce499c36235cb0514e8fdebac06bf132f80b3693d5c95da62d3fc5'


def exigir(ok, motivo):
    if not ok:
        raise ValueError(motivo)


def integridad(db):
    exigir(db.execute('PRAGMA integrity_check').fetchall() == [('ok',)] and
           not db.execute('PRAGMA foreign_key_check').fetchall(), 'integridad')


def literal(valor):
    if valor is None:
        return 'NULL'
    if isinstance(valor, str):
        exigir('\0' not in valor, 'texto')
        return "'" + valor.replace("'", "''") + "'"
    exigir(type(valor) in (float, int) and 0 <= valor <= 1e12, 'cantidad')
    return str(valor)


def estado(db):
    # Comparar dentro del propio import, antes de borrar. No registrar el contenido.
    for tabla in CONTROL:
        campos = [c[1] for c in db.execute(f'PRAGMA table_info({tabla})')]
        exigir(campos and all(re.fullmatch('[a-z_0-9]+', c) for c in campos), 'esquema')
        expresion = "||','||".join(f'quote("{c}")' for c in campos)
        consulta = f"SELECT coalesce(group_concat(fila,';'),'') FROM (SELECT {expresion} AS fila FROM {tabla} ORDER BY fila)"
        yield consulta, db.execute(consulta).fetchone()[0]


def huella(db):
    return hashlib.sha256(json.dumps(list(estado(db))).encode()).hexdigest()


# Estado exacto de las pruebas ya confirmadas, incluidas cajas y operaciones.
ORIGEN_CONFIRMADO = '49bdb78d8f0381eeb1a776ad25c299158f7fc3db4d0f624a47a04788aa62edb7'


def destinos(db):
    almacenes = db.execute("""SELECT id,nombre,codigo FROM depositos WHERE activo=1
        AND borrado_en IS NULL AND tipo='almacen' AND id NOT IN ('materia_prima','sucursales')""").fetchall()
    deps = {codigo: id_ for id_, _, codigo in almacenes if codigo}
    cambios = []
    for codigo in ('D1','D2','D3','D4','C1','C2'):
        if codigo in deps:
            continue
        prefijo = 'cámara' if codigo.startswith('C') else 'depósito'
        nombres = {codigo.lower(), prefijo+' '+codigo[1], prefijo+' '+codigo.lower()}
        nombres |= {n.replace('á','a').replace('ó','o') for n in nombres}
        reservados = {'d1','d2','d3','d4','c1','c2','frio'}
        compatibles = {codigo.lower()} | ({'frio'} if codigo=='C1' else set())
        candidatos = [id_ for id_, nombre, actual in almacenes if not actual and
                      nombre.strip().lower() in nombres and id_.lower() not in reservados - compatibles]
        print('Conciliación:', codigo, 'coincidencias:', len(candidatos), flush=True)
        if len(candidatos) != 1:
            print('Sin código: activos, identidad histórica, nombre histórico:',
                  sum(not v for _,_,v in almacenes),
                  sum(not v and i.lower() in compatibles for i,_,v in almacenes),
                  sum(not v and n.strip().lower() in nombres for _,n,v in almacenes), flush=True)
        exigir(len(candidatos)==1, 'ubicación ambigua o ausente')
        deps[codigo] = candidatos[0]
        cambios.append(f"UPDATE depositos SET codigo={literal(codigo)} WHERE id={literal(candidatos[0])} AND coalesce(codigo,'')=''")
    return deps, cambios


def preparar(db, rows):
    integridad(db)
    exigir(len(rows) == 733 and len({r[0].strip().lower() for r in rows}) == 733, 'códigos')
    exigir(sum(r[8] > 0 for r in rows) == 253 and sum(bool(r[12]) for r in rows) == 705, 'saldos')
    base = sqlite3.connect(':memory:')
    for archivo in sorted(Path('migrations').glob('*.sql')):
        base.executescript(archivo.read_text(encoding='utf-8-sig'))
    originales = dict(base.execute('SELECT id,nombre FROM productos'))
    anteriores = dict(db.execute('SELECT id,nombre FROM productos'))
    exigir(anteriores == originales or (len(anteriores)==53 and huella(db)==ORIGEN_CONFIRMADO), 'catálogo distinto del confirmado')
    exigir({x[0] for x in db.execute('SELECT id FROM productos WHERE por_kilo=1')} == KILOS, 'pesaje')
    exigir(not db.execute('SELECT 1 FROM ie_movimientos WHERE caja_movimiento_id IS NOT NULL LIMIT 1').fetchone(), 'caja con ingresos o egresos independientes')
    exigir(not db.execute("SELECT 1 FROM caja_movimientos WHERE origen <> 'proveedor' LIMIT 1").fetchone(), 'movimientos de caja independientes')
    usuario = db.execute("SELECT id FROM usuarios WHERE activo=1 AND borrado_en IS NULL AND rol='admin' ORDER BY usuario='admin' DESC,id LIMIT 1").fetchone()
    exigir(usuario, 'sin administrador')
    cats = dict(db.execute('SELECT nombre,id FROM categorias WHERE activo=1'))
    deps, cambios = destinos(db)
    exigir(all(r[2] in cats and (r[12] in deps or r[12] is None and not r[8]) for r in rows), 'asignación')
    sql = ['CREATE TABLE control_corte (ok INTEGER NOT NULL CHECK(ok=1))']
    def guard(cond):
        sql.append(f'INSERT INTO control_corte VALUES(({cond}))')
    for consulta, valor in estado(db):
        guard(f'({consulta})={literal(valor)}')
    guard('NOT EXISTS (SELECT 1 FROM ie_movimientos WHERE caja_movimiento_id IS NOT NULL)')
    guard(f"EXISTS (SELECT 1 FROM usuarios WHERE id={literal(usuario[0])} AND activo=1 AND borrado_en IS NULL AND rol='admin')")
    sql.extend(cambios)
    guard("(SELECT count(*) FROM depositos WHERE activo=1 AND borrado_en IS NULL AND tipo='almacen' AND codigo IN ('D1','D2','D3','D4','C1','C2'))=6")
    sql.extend('DELETE FROM ' + t for t in TABLAS)
    # Los tres servicios de balanza son tarifas del comedor, no existencias del XLS.
    sql.append('DELETE FROM productos WHERE por_kilo=0')
    hoy = datetime.now(timezone.utc)
    fecha = hoy.isoformat(timespec='milliseconds').replace('+00:00','Z')
    dia = hoy.astimezone(timezone(timedelta(hours=-3))).date().isoformat()
    for i, (k,n,c,u,f,m,h,e,q,a,iva,t,d,sector) in enumerate(rows, 1):
        pid = f'catalogo-{i:04d}'
        producto = [pid,k,n,cats[c],u,f,m,h,e,a,iva,t,deps.get(d),sector,int(d is None),i]
        sql.append('INSERT INTO productos(id,codigo,nombre,categoria_id,unidad,precio_venta,precio_comedor,precio_mayorista,precio_eventos,cantidad_alerta,iva,tipo,deposito_default_id,sector,sin_stock,orden) VALUES('+','.join(map(literal,producto))+')')
        if q:
            mov = ['apertura-'+pid,sector,pid,deps[d],'stock_inicial',q,usuario[0],fecha,dia,'Saldo inicial del catálogo']
            sql.append('INSERT INTO movimientos(id,sector,producto_id,deposito_id,tipo,cantidad,usuario_id,fecha,dia,motivo) VALUES('+','.join(map(literal,mov))+')')
    guard('(SELECT count(*) FROM productos WHERE por_kilo=0)=733')
    guard('(SELECT count(*) FROM movimientos)=253')
    sql.append('DROP TABLE control_corte')
    exigir(max(len(s.encode()) for s in sql)<95000, 'estado demasiado grande')
    return ';\n'.join(sql)+';\n'


def pesaje(db):
    return db.execute('SELECT id,nombre,precio_comedor,iva,activo FROM productos WHERE por_kilo=1 ORDER BY id').fetchall()


def verificar(db, rows, tarifas=None):
    integridad(db)
    exigir({x[0] for x in pesaje(db)} == KILOS, 'faltan tarifas de balanza')
    if tarifas is not None:
        exigir(pesaje(db) == tarifas, 'cambios de balanza')
    datos = db.execute('''SELECT p.codigo,p.nombre,c.nombre,p.unidad,p.precio_venta,p.precio_comedor,
        p.precio_mayorista,p.precio_eventos,coalesce(m.cantidad,0),p.cantidad_alerta,p.iva,p.tipo,d.codigo,p.sector
        FROM productos p JOIN categorias c ON c.id=p.categoria_id LEFT JOIN depositos d ON d.id=p.deposito_default_id
        LEFT JOIN movimientos m ON m.producto_id=p.id AND m.deposito_id=d.id AND m.tipo='stock_inicial'
        WHERE p.por_kilo=0 AND p.activo=1 AND p.sin_stock=(p.deposito_default_id IS NULL) ORDER BY p.orden''')
    exigir([list(x) for x in datos] == rows, 'lectura del catálogo')
    exigir(db.execute('SELECT count(*) FROM productos').fetchone()[0] == len(rows)+3, 'productos')
    for tabla in TABLAS:
        exigir(db.execute(f'SELECT count(*) FROM {tabla}').fetchone()[0] == (253 if tabla=='movimientos' else 0), 'operaciones')


def ejecutar():
    exigir(os.environ.get('GITHUB_REF') == 'refs/heads/main', 'rama')
    confirmar = os.environ.get('CONFIRMAR', '')
    contenido = gzip.decompress(base64.b64decode(os.environ.pop('CATALOGO_B64'), validate=True))
    exigir(hashlib.sha256(contenido).hexdigest() == HUELLA, 'archivo')
    rows = json.loads(contenido)
    def wr(*args):
        return subprocess.run(['node_modules/.bin/wrangler', *args], capture_output=True, check=True).stdout
    base = 'chipa-tia'
    bucket = 'chipa-tia-archivos'
    ids = [b['uuid'] for b in json.loads(wr('d1','list','--json')) if b['name']==base]
    exigir(len(ids)==1, 'base')
    config = Path('wrangler.jsonc')
    config.write_text(config.read_text().replace('00000000-0000-0000-0000-000000000000', ids[0]))
    exigir(b'Public access via the r2.dev URL is disabled.' in wr('r2','bucket','dev-url','get',bucket)
           and b'There are no custom domains connected to this bucket.' in wr('r2','bucket','domain','list',bucket), 'R2 no privado')
    with tempfile.TemporaryDirectory() as carpeta:
        def exportar(nombre):
            path = str(Path(carpeta)/nombre)
            wr('d1','export',base,'--remote','--output',path,'--skip-confirmation')
            db = sqlite3.connect(':memory:')
            db.executescript(Path(path).read_text())
            db.execute('PRAGMA foreign_keys=ON')
            integridad(db)
            return db, path
        db, archivo = exportar('antes.sql')
        firma = huella(db)
        print('Control:', firma, flush=True)
        print('Conteos:', {t:db.execute(f'SELECT count(*) FROM {t}').fetchone()[0] for t in TABLAS+['productos']}, flush=True)
        print('Controles:', [db.execute('SELECT count(*) FROM '+cond).fetchone()[0] for cond in (
            'productos WHERE por_kilo=1', "productos WHERE codigo<>''", 'cajas WHERE cerrada_en IS NULL',
            'ie_movimientos WHERE caja_movimiento_id IS NOT NULL', "caja_movimientos WHERE origen <> 'proveedor'",
            "depositos WHERE codigo IN ('D1','D2','D3','D4','C1','C2') AND activo=1")], flush=True)
        if confirmar == 'verificar':
            verificar(db, rows)
            print('Lectura remota correcta')
            return
        tarifas = pesaje(db)
        sql = preparar(db, rows)
        db.executescript('BEGIN;\n'+sql+'COMMIT;')
        verificar(db, rows, tarifas)
        print('Ensayo correcto: catálogo, tarifas, depósitos, saldos e integridad.', flush=True)
        if not confirmar:
            return
        exigir(confirmar == firma == ORIGEN_CONFIRMADO, 'cambió la base')
        objeto = f"{bucket}/respaldos-d1/corte-{os.environ['GITHUB_RUN_ID']}-{os.environ['GITHUB_RUN_ATTEMPT']}.sql"
        control = str(Path(carpeta)/'control.sql')
        wr('r2','object','put',objeto,'--remote','--file',archivo)
        wr('r2','object','get',objeto,'--remote','--file',control)
        exigir(Path(control).stat().st_size and Path(control).read_bytes()==Path(archivo).read_bytes(), 'respaldo')
        print('Respaldo privado verificado:', objeto, flush=True)
        carga = Path(carpeta)/'corte.sql'
        carga.write_text(sql)
        # Una importación de archivo D1: si falla, vuelve al estado previo.
        wr('d1','execute',base,'--remote','--file',str(carga),'--yes')
        print('Archivo aplicado; verificando exportación independiente.', flush=True)
        final, _ = exportar('despues.sql')
        verificar(final, rows, tarifas)
        print('Lectura remota correcta: catálogo y stock coinciden íntegramente.')


if __name__ == '__main__':
    try:
        ejecutar()
    except Exception as exc:
        # No mostrar SQL, errores con datos del cliente ni respuestas del proveedor en el log público.
        import traceback
        print('Control fallido:', type(exc).__name__, [t.lineno for t in traceback.extract_tb(exc.__traceback__) if t.filename==__file__])
        raise SystemExit(1) from None
