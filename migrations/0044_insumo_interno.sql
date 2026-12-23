-- El CHECK original pertenece solo a la columna tipo (0013). No se toca
-- la tabla padre ni se desactivan las claves foráneas de su historial.
ALTER TABLE productos RENAME COLUMN tipo TO tipo_base;
ALTER TABLE productos ADD COLUMN tipo TEXT NOT NULL DEFAULT 'elaborado'
  CHECK (tipo IN ('elaborado', 'materia_prima', 'reventa', 'insumo_interno'))
  CHECK (tipo <> 'insumo_interno' OR (sin_stock = 0 AND precio_venta IS NULL
    AND precio_comedor IS NULL AND precio_mayorista IS NULL AND precio_eventos IS NULL));
UPDATE productos SET tipo = tipo_base WHERE tipo <> tipo_base;
ALTER TABLE productos DROP COLUMN tipo_base;
