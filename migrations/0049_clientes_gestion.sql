-- Las ventas y facturas guardan sus propios datos: no se actualizan al corregir el padrón.
ALTER TABLE clientes ADD COLUMN direccion TEXT NOT NULL DEFAULT '' CHECK (length(direccion) <= 120);

-- Caja también sugiere nombres de ventas anteriores al padrón. Recordamos solo el documento
-- retirado, en la misma operación que el cambio, para no volver a sugerir una ficha vieja.
CREATE TABLE clientes_retirados (documento TEXT PRIMARY KEY NOT NULL);

CREATE TRIGGER clientes_al_borrar AFTER DELETE ON clientes
BEGIN
  INSERT INTO clientes_retirados (documento) VALUES (OLD.documento) ON CONFLICT DO NOTHING;
END;

CREATE TRIGGER clientes_al_corregir AFTER UPDATE OF documento ON clientes
WHEN NEW.documento <> OLD.documento
BEGIN
  INSERT INTO clientes_retirados (documento) VALUES (OLD.documento) ON CONFLICT DO NOTHING;
END;