-- Solo ubicaciones físicas originales de 0035, sin reasignar nombres ni saldos.
ALTER TABLE depositos ADD COLUMN codigo TEXT;
CREATE UNIQUE INDEX depositos_codigo_unico ON depositos(codigo COLLATE NOCASE);

UPDATE depositos SET codigo = nombre
WHERE activo = 1 AND borrado_en IS NULL AND tipo = 'almacen'
  AND (id, nombre) IN (('d1', 'D1'), ('d2', 'D2'), ('d3', 'D3'), ('d4', 'D4'), ('frio', 'C1'), ('c2', 'C2'));

ALTER TABLE productos ADD COLUMN deposito_default_id TEXT REFERENCES depositos(id);
CREATE INDEX productos_deposito_default ON productos(deposito_default_id);

-- Comprobar dentro de la escritura para cubrir bajas concurrentes y borrado lógico.
CREATE TRIGGER producto_deposito_al_crear BEFORE INSERT ON productos
WHEN NEW.deposito_default_id IS NOT NULL AND NOT EXISTS (
  SELECT 1 FROM depositos WHERE id = NEW.deposito_default_id AND id <> 'materia_prima' AND activo = 1 AND borrado_en IS NULL
)
BEGIN
  SELECT RAISE(ABORT, 'DEPOSITO_NO_VIGENTE');
END;

CREATE TRIGGER producto_deposito_al_editar BEFORE UPDATE OF deposito_default_id ON productos
WHEN NEW.deposito_default_id IS NOT NULL AND NOT EXISTS (
  SELECT 1 FROM depositos WHERE id = NEW.deposito_default_id AND id <> 'materia_prima' AND activo = 1 AND borrado_en IS NULL
)
BEGIN
  SELECT RAISE(ABORT, 'DEPOSITO_NO_VIGENTE');
END;

CREATE TRIGGER deposito_predeterminado_baja BEFORE UPDATE OF activo, borrado_en ON depositos
WHEN (NEW.activo = 0 OR NEW.borrado_en IS NOT NULL)
  AND EXISTS (SELECT 1 FROM productos WHERE deposito_default_id = OLD.id)
BEGIN
  SELECT RAISE(ABORT, 'DEPOSITO_EN_USO');
END;

CREATE TRIGGER deposito_predeterminado_borrado BEFORE DELETE ON depositos
WHEN EXISTS (SELECT 1 FROM productos WHERE deposito_default_id = OLD.id)
BEGIN
  SELECT RAISE(ABORT, 'DEPOSITO_EN_USO');
END;
