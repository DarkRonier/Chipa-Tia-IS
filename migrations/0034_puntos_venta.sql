-- Varios puntos de venta de cada tipo (Mati, 2026-12-18). Hasta ahora había dos cajas fijas: la del frente y la del
-- comedor. Ahora los puntos de venta son una lista que crea, renombra y desactiva el usuario Dev. Cada punto es de un tipo:
--   - frente:  mostrador, vende por unidad. Precio frente, depósito Venta frente, talonario del frente.
--   - comedor: lo mismo, más mesas y pesaje. Precio comedor, depósito Venta comedor, talonario del comedor.
-- El precio, el depósito y el talonario van por tipo: las cajas del comedor están una al lado de la otra, cobran lo
-- mismo y descuentan del mismo depósito. Cada punto tiene su propia caja (apertura, arqueos y cierre).
-- El id del punto empieza con su tipo: «frente», «comedor», «comedor-2»… Los de siempre conservan su id, así las cajas,
-- las ventas y los vendedores que ya existen siguen iguales.
-- Amandau NO es un punto de venta del sistema (Mati: mostrador propio, fuera del presupuesto).

CREATE TABLE puntos_venta (
  id TEXT PRIMARY KEY,
  nombre TEXT NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('frente', 'comedor')),
  activo INTEGER NOT NULL DEFAULT 1 CHECK (activo IN (0, 1)),
  orden INTEGER NOT NULL DEFAULT 0,
  creado_en TEXT NOT NULL,
  CHECK (id = tipo OR id LIKE tipo || '-%')
);
CREATE UNIQUE INDEX puntos_venta_nombre ON puntos_venta(lower(nombre));

INSERT INTO puntos_venta (id, nombre, tipo, orden, creado_en) VALUES
  ('frente', 'Frente', 'frente', 1, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('comedor', 'Comedor 1', 'comedor', 2, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('comedor-2', 'Comedor 2', 'comedor', 3, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'));

-- Las cajas guardan el id del punto (antes solo 'frente' o 'comedor'). SQLite no deja cambiar un CHECK: se rehace la
-- tabla con las mismas columnas (ver 0029 por qué en este orden).
PRAGMA defer_foreign_keys = true;

CREATE TABLE cajas_copia AS SELECT rowid AS fila, * FROM cajas;

DROP TABLE cajas;

CREATE TABLE cajas (
  id TEXT PRIMARY KEY,
  abierta_por TEXT NOT NULL REFERENCES usuarios(id),
  abierta_en TEXT NOT NULL,
  dia TEXT NOT NULL,
  fondo_inicial INTEGER NOT NULL CHECK (fondo_inicial >= 0),
  cerrada_por TEXT REFERENCES usuarios(id),
  cerrada_en TEXT,
  -- Al cerrar: efectivo esperado y contado, y el resumen completo (por medio de pago) en JSON.
  esperado_efectivo INTEGER,
  contado_efectivo INTEGER,
  diferencia INTEGER,
  resumen_cierre TEXT,
  nota_cierre TEXT NOT NULL DEFAULT '',
  -- Punto de venta (puntos_venta.id). Como mucho una caja abierta por punto.
  punto TEXT NOT NULL DEFAULT 'frente' REFERENCES puntos_venta(id)
);

INSERT INTO cajas (id, abierta_por, abierta_en, dia, fondo_inicial, cerrada_por, cerrada_en, esperado_efectivo, contado_efectivo,
                   diferencia, resumen_cierre, nota_cierre, punto)
SELECT id, abierta_por, abierta_en, dia, fondo_inicial, cerrada_por, cerrada_en, esperado_efectivo, contado_efectivo,
       diferencia, resumen_cierre, nota_cierre, punto
  FROM cajas_copia ORDER BY fila;

DROP TABLE cajas_copia;

CREATE INDEX cajas_dia ON cajas(dia);
CREATE UNIQUE INDEX cajas_una_abierta_por_punto ON cajas(punto) WHERE cerrada_en IS NULL;

-- Vendedores: su alcance son puntos de venta (cualquier id de puntos_venta), además de los sectores del productor.
CREATE TABLE usuarios_alcance_nueva (
  usuario_id TEXT NOT NULL REFERENCES usuarios(id),
  alcance TEXT NOT NULL,
  PRIMARY KEY (usuario_id, alcance)
);
INSERT INTO usuarios_alcance_nueva (usuario_id, alcance) SELECT usuario_id, alcance FROM usuarios_alcance;
DROP TABLE usuarios_alcance;
ALTER TABLE usuarios_alcance_nueva RENAME TO usuarios_alcance;

-- Mesas: las cobra cualquier caja del comedor. Cada pago parcial queda en la caja que lo recibió (su plata está en ese
-- cajón), y una mesa con pagos parciales se termina de cobrar en esa misma caja.
ALTER TABLE mesa_pagos ADD COLUMN caja_id TEXT REFERENCES cajas(id);
UPDATE mesa_pagos SET caja_id = (SELECT caja_id FROM mesa_cuentas WHERE id = mesa_pagos.cuenta_id);
