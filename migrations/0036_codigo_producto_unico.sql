-- Los códigos vacíos no se reservan. Las bases antiguas pueden tener duplicados:
-- no reasignarlos ni impedir que abra la base; se corrigen desde Productos.
CREATE INDEX productos_codigo_busqueda ON productos(trim(codigo) COLLATE NOCASE);

CREATE TRIGGER productos_codigo_al_crear BEFORE INSERT ON productos
WHEN trim(NEW.codigo) <> '' AND EXISTS (
  SELECT 1 FROM productos WHERE trim(codigo) = trim(NEW.codigo) COLLATE NOCASE
)
BEGIN
  SELECT RAISE(ABORT, 'CODIGO_PRODUCTO_REPETIDO');
END;

CREATE TRIGGER productos_codigo_al_editar BEFORE UPDATE OF codigo ON productos
WHEN trim(NEW.codigo) <> '' AND EXISTS (
  SELECT 1 FROM productos WHERE trim(codigo) = trim(NEW.codigo) COLLATE NOCASE AND id <> OLD.id
)
BEGIN
  SELECT RAISE(ABORT, 'CODIGO_PRODUCTO_REPETIDO');
END;
