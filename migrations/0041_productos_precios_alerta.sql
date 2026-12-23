-- Precios del catálogo independientes de las cajas de frente y comedor.
ALTER TABLE productos ADD COLUMN precio_mayorista INTEGER
  CHECK (precio_mayorista IS NULL OR (typeof(precio_mayorista) = 'integer' AND precio_mayorista >= 0));
ALTER TABLE productos ADD COLUMN precio_eventos INTEGER
  CHECK (precio_eventos IS NULL OR (typeof(precio_eventos) = 'integer' AND precio_eventos >= 0));
ALTER TABLE productos ADD COLUMN cantidad_alerta REAL NOT NULL DEFAULT 0
  CHECK (typeof(cantidad_alerta) IN ('integer', 'real') AND cantidad_alerta >= 0);
