-- Altas desde Facturación, aun cuando no se concrete la venta. Las ventas conservan su propia copia.
CREATE TABLE clientes (
  documento TEXT PRIMARY KEY NOT NULL,
  nombre TEXT NOT NULL CHECK (length(trim(nombre)) BETWEEN 1 AND 120),
  ruc TEXT NOT NULL CHECK (length(ruc) BETWEEN 1 AND 30),
  punto TEXT NOT NULL REFERENCES puntos_venta(id),
  usuario_id TEXT NOT NULL REFERENCES usuarios(id),
  creado_en TEXT NOT NULL,
  CHECK (documento = replace(replace(replace(ruc, '-', ''), '.', ''), ' ', '')),
  CHECK (documento NOT IN ('', '1') AND documento NOT GLOB '*[^0-9]*')
);
