-- Caja del comedor: mesas y pesaje (acordado con Mati). Buffet por kilo, autoservicio, sin mozos ni comandas: la caja del
-- comedor pesa cada plato (de uno de los tres productos por kilo: Buffet general, Buffet Asados o Ensaladas) y lo carga a la mesa, suma lo que se vende por unidad (gaseosas, jugos, postres) y al cobrar
-- cada uno paga lo suyo o todo junto. Al completar el total queda UNA venta con todos los renglones (cada plato con su
-- peso y su monto) y una factura por mesa. Las mesas las crea el super-administrador.
-- También: motivo del descuento de una venta y motivo al anular un movimiento de caja (revisión 2026-11-30, I10 e I12).

-- 1) Mesas del comedor. Se desactivan, no se borran (quedan en las ventas viejas).
CREATE TABLE mesas (
  id TEXT PRIMARY KEY,
  nombre TEXT NOT NULL,
  orden INTEGER NOT NULL DEFAULT 0,
  activa INTEGER NOT NULL DEFAULT 1 CHECK (activa IN (0, 1)),
  creada_en TEXT NOT NULL
);
CREATE UNIQUE INDEX mesas_nombre ON mesas(lower(nombre));

-- 2) Cuenta de una mesa: se abre con el primer plato y se cierra al cobrar todo (queda la venta) o al liberarla vacía.
-- Como mucho una abierta por mesa. Va atada a la caja del comedor abierta: no se cierra la caja con cuentas abiertas.
CREATE TABLE mesa_cuentas (
  id TEXT PRIMARY KEY,
  mesa_id TEXT NOT NULL REFERENCES mesas(id),
  caja_id TEXT NOT NULL REFERENCES cajas(id),
  abierta_por TEXT NOT NULL REFERENCES usuarios(id),
  abierta_en TEXT NOT NULL,
  cerrada_en TEXT,
  estado TEXT NOT NULL DEFAULT 'abierta' CHECK (estado IN ('abierta', 'cobrada', 'liberada')),
  venta_id TEXT REFERENCES ventas(id)
);
CREATE UNIQUE INDEX mesa_cuentas_una_abierta ON mesa_cuentas(mesa_id) WHERE cerrada_en IS NULL;
CREATE INDEX mesa_cuentas_caja ON mesa_cuentas(caja_id);
CREATE INDEX mesa_cuentas_venta ON mesa_cuentas(venta_id);

-- 3) Renglones de la cuenta: un plato pesado (producto por kilo, peso en gramos, precio del kilo en ese momento y monto)
-- o un producto por unidad (cantidad y precio). El peso es el que escribe la caja: la balanza ya descuenta el plato con
-- su tara (Mati, 10/12), así que el sistema no resta nada. `comensal`: de quién es (vacío = de la mesa, sin asignar).
CREATE TABLE mesa_items (
  id TEXT PRIMARY KEY,
  cuenta_id TEXT NOT NULL REFERENCES mesa_cuentas(id),
  orden INTEGER NOT NULL DEFAULT 0,
  producto_id TEXT NOT NULL REFERENCES productos(id),
  nombre TEXT NOT NULL,
  cantidad INTEGER NOT NULL CHECK (cantidad > 0),
  peso_gramos INTEGER CHECK (peso_gramos IS NULL OR peso_gramos > 0),
  precio_unitario INTEGER NOT NULL CHECK (precio_unitario >= 0),
  subtotal INTEGER NOT NULL CHECK (subtotal >= 0),
  iva INTEGER NOT NULL CHECK (iva IN (0, 5, 10)),
  comensal TEXT NOT NULL DEFAULT '',
  usuario_id TEXT NOT NULL REFERENCES usuarios(id),
  fecha TEXT NOT NULL,
  quitado_por TEXT REFERENCES usuarios(id),
  quitado_en TEXT
);
CREATE INDEX mesa_items_cuenta ON mesa_items(cuenta_id);

-- 4) Pagos parciales de la cuenta («cada uno lo suyo»). Cada fila es una parte (medio e importe); las partes de un
-- mismo pago comparten `registro`. `comensal` vacío = lo que falta de la mesa (todo junto). Al completar el total pasan
-- a ser las partes de cobro de la venta (venta_pagos).
CREATE TABLE mesa_pagos (
  id TEXT PRIMARY KEY,
  cuenta_id TEXT NOT NULL REFERENCES mesa_cuentas(id),
  registro TEXT NOT NULL,
  orden INTEGER NOT NULL DEFAULT 0,
  comensal TEXT NOT NULL DEFAULT '',
  medio TEXT NOT NULL CHECK (medio IN ('efectivo', 'transferencia', 'tarjeta', 'qr', 'cheque')),
  importe INTEGER NOT NULL CHECK (importe > 0),
  banco TEXT NOT NULL DEFAULT '',
  cheque_numero TEXT NOT NULL DEFAULT '',
  recibido INTEGER,
  usuario_id TEXT NOT NULL REFERENCES usuarios(id),
  fecha TEXT NOT NULL,
  anulado_por TEXT REFERENCES usuarios(id),
  anulado_en TEXT,
  motivo_anulacion TEXT
);
CREATE INDEX mesa_pagos_cuenta ON mesa_pagos(cuenta_id);

-- Nada se carga en una cuenta ya cerrada (dos cobros a la vez: el segundo se frena entero).
CREATE TRIGGER mesa_items_cuenta_abierta BEFORE INSERT ON mesa_items
WHEN (SELECT cerrada_en FROM mesa_cuentas WHERE id = NEW.cuenta_id) IS NOT NULL
BEGIN SELECT RAISE(ABORT, 'MESA_CERRADA'); END;

CREATE TRIGGER mesa_pagos_cuenta_abierta BEFORE INSERT ON mesa_pagos
WHEN (SELECT cerrada_en FROM mesa_cuentas WHERE id = NEW.cuenta_id) IS NOT NULL
BEGIN SELECT RAISE(ABORT, 'MESA_CERRADA'); END;

-- 5) La venta guarda el peso de cada plato y de quién era; el descuento, su motivo.
ALTER TABLE venta_items ADD COLUMN peso_gramos INTEGER;
ALTER TABLE venta_items ADD COLUMN comensal TEXT NOT NULL DEFAULT '';
ALTER TABLE ventas ADD COLUMN motivo_descuento TEXT NOT NULL DEFAULT '';

-- 6) Anular un movimiento de caja pide motivo.
ALTER TABLE caja_movimientos ADD COLUMN motivo_anulacion TEXT;

-- 7) Productos por kilo del comedor (Mati, 10/12): se pesan tres cosas, cada una con su precio del kilo, que es su
-- precio de venta (se cambia en Productos). La marca `por_kilo` es la que usa el sistema para saber que se cobran
-- pesando el plato (y no por unidad): no alcanza con «kg + Buffet + sin stock», porque puede haber un producto del
-- buffet en kg que se vende por unidad. Sin stock (solo registran lo vendido), categoría Buffet, de Cocina y buffet.
ALTER TABLE productos ADD COLUMN por_kilo INTEGER NOT NULL DEFAULT 0 CHECK (por_kilo IN (0, 1));
INSERT OR IGNORE INTO productos (id, sector, nombre, unidad, activo, orden, categoria_id, sin_stock, precio_venta, iva, codigo, tipo, subcategoria, por_kilo)
SELECT x.id, 'cocina', x.nombre, 'kg', 1, x.orden, (SELECT id FROM categorias WHERE lower(nombre) = 'buffet' ORDER BY orden LIMIT 1), 1, x.precio, 10, '', 'elaborado', '', 1
  FROM (SELECT 'prod-kilo-buffet' AS id, 'Buffet general' AS nombre, 75000 AS precio, 1 AS orden
        UNION ALL SELECT 'prod-kilo-asados', 'Buffet Asados', 110000, 2
        UNION ALL SELECT 'prod-kilo-ensaladas', 'Ensaladas', 40000, 3) x;
