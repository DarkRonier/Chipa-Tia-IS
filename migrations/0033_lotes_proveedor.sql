-- Lotes por proveedor y por sector (Mati, 2026-12-18). Borrón y cuenta nueva: los lotes anteriores se borran.
--
-- Materia prima: el lote es el del proveedor, PPP-AAMMDD-N. PPP es el código de 3 letras del proveedor, AAMMDD el día
-- de la carga y N el número de factura de ese proveedor en el día (1 a 9). Todo lo que trae una misma factura lleva el
-- mismo código. Sin proveedor: VAR-AAMMDD, un solo lote compartido por todas las compras sin proveedor del día.
-- La materia prima ya no depende del sector ni de la categoría: cualquier sector usa cualquier lote. Sin vencimiento.
--
-- Producido: CC-AAMMDD-N según el sector que produce: Chipería CH, Chipitas CS, Panadería PN. Cocina y buffet, sin lote.

-- 1) Código de 3 letras de cada proveedor: las 3 primeras letras del nombre (sin acentos), y si dos coinciden, el
--    segundo cambia la última letra. «Sin nombre» es VAR. El administrador los cambia en Proveedores.
ALTER TABLE proveedores ADD COLUMN codigo TEXT;

WITH RECURSIVE
limpio(id, resto, letras, creado_en) AS (
  SELECT id,
         upper(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(nombre,
           'á', 'a'), 'é', 'e'), 'í', 'i'), 'ó', 'o'), 'ú', 'u'), 'ü', 'u'), 'ñ', 'n'), 'Á', 'A'), 'É', 'E'), 'Í', 'I'), 'Ó', 'O'), 'Ú', 'U')),
         '', creado_en
    FROM proveedores WHERE id <> 'prov-sin-nombre'
  UNION ALL
  SELECT id, substr(resto, 2),
         CASE WHEN substr(resto, 1, 1) BETWEEN 'A' AND 'Z' THEN letras || substr(resto, 1, 1)
              WHEN substr(resto, 1, 1) = 'Ñ' THEN letras || 'N' ELSE letras END,
         creado_en
    FROM limpio WHERE resto <> '' AND length(letras) < 3
),
base(id, codigo, creado_en) AS (
  SELECT id, substr(max(letras) || 'XXX', 1, 3), creado_en FROM limpio GROUP BY id
),
numerado(id, codigo, n) AS (
  SELECT id, codigo, ROW_NUMBER() OVER (PARTITION BY codigo ORDER BY creado_en, id) FROM base
)
UPDATE proveedores
   SET codigo = (SELECT CASE WHEN n = 1 THEN codigo ELSE substr(codigo, 1, 2) || char(unicode('A') + ((n - 2) % 26)) END
                   FROM numerado WHERE numerado.id = proveedores.id)
 WHERE id <> 'prov-sin-nombre';
UPDATE proveedores SET codigo = 'VAR' WHERE id = 'prov-sin-nombre';
-- Si aun así se repite alguno (o choca con VAR), queda sin código hasta que el administrador le ponga uno.
UPDATE proveedores SET codigo = NULL
 WHERE id <> 'prov-sin-nombre'
   AND (codigo = 'VAR' OR EXISTS (SELECT 1 FROM proveedores o WHERE o.codigo = proveedores.codigo AND (o.creado_en < proveedores.creado_en
        OR (o.creado_en = proveedores.creado_en AND o.id < proveedores.id))));
CREATE UNIQUE INDEX proveedores_codigo ON proveedores(codigo);

-- 2) Cada lote de proveedor del día: una fila por código. `numero` de 1 a 9 (0 = VAR, sin número).
CREATE TABLE lotes_proveedor (
  codigo TEXT PRIMARY KEY,
  proveedor_id TEXT NOT NULL REFERENCES proveedores(id),
  dia TEXT NOT NULL,
  numero INTEGER NOT NULL CHECK (numero BETWEEN 0 AND 9)
);
CREATE INDEX lotes_proveedor_dia ON lotes_proveedor(proveedor_id, dia);

-- 3) Cada lote de materia prima (un producto dentro del lote del proveedor) lleva el código de su lote.
ALTER TABLE lotes_mp ADD COLUMN codigo TEXT;
ALTER TABLE lotes_mp ADD COLUMN proveedor_id TEXT REFERENCES proveedores(id);
CREATE INDEX lotes_mp_codigo ON lotes_mp(codigo);

-- 4) Lo que cada producción usó de cada lote de materia prima (todos los sectores; antes solo las amasadas de Chipería).
DROP TRIGGER IF EXISTS lote_chipa_mp_sin_saldo_negativo;
DROP TABLE lote_chipa_mp;
CREATE TABLE lote_mp_usos (
  produccion_id TEXT NOT NULL REFERENCES producciones(id),
  lote_mp_id TEXT NOT NULL REFERENCES lotes_mp(id),
  cantidad REAL NOT NULL CHECK (cantidad > 0),
  PRIMARY KEY (produccion_id, lote_mp_id)
);
CREATE INDEX lote_mp_usos_lote ON lote_mp_usos(lote_mp_id);
CREATE TRIGGER lote_mp_usos_sin_saldo_negativo
BEFORE INSERT ON lote_mp_usos
WHEN (
  (SELECT cantidad FROM lotes_mp WHERE id = NEW.lote_mp_id)
  - (SELECT COALESCE(SUM(cantidad), 0) FROM lote_mp_usos WHERE lote_mp_id = NEW.lote_mp_id)
  - NEW.cantidad
) < -0.0005
BEGIN
  SELECT RAISE(ABORT, 'SALDO_LOTE_INSUFICIENTE');
END;

-- 5) Prefijo del lote de lo producido en cada sector. Sin prefijo = el sector no hace lotes.
ALTER TABLE sectores ADD COLUMN prefijo_lote TEXT;
UPDATE sectores SET prefijo_lote = 'CH', con_lotes = 1 WHERE id = 'chiperia';
UPDATE sectores SET prefijo_lote = 'CS', con_lotes = 1 WHERE id = 'chipitas';
UPDATE sectores SET prefijo_lote = 'PN', con_lotes = 1 WHERE id = 'panaderia';
UPDATE sectores SET prefijo_lote = NULL, con_lotes = 0 WHERE id = 'cocina';
ALTER TABLE lotes_chipa ADD COLUMN sector TEXT REFERENCES sectores(id);

-- 6) Borrón y cuenta nueva (Mati, 2026-12-18): se borran los lotes anteriores.
DELETE FROM lotes_chipa;
DELETE FROM lotes_mp;
-- Lo elaborado que ya está en stock en Chipería, Chipitas y Panadería queda en un lote inicial de su sector (CH-INICIAL,
-- CS-INICIAL, PN-INICIAL), así se puede seguir sacando, enviando o ajustando (en esos sectores el lote es obligatorio).
-- Todo lo demás (materia prima, venta directa, Cocina) queda sin lote.
UPDATE movimientos
   SET lote = (SELECT s.prefijo_lote || '-INICIAL' FROM sectores s WHERE s.id = movimientos.sector)
 WHERE sector IN (SELECT id FROM sectores WHERE prefijo_lote IS NOT NULL)
   AND producto_id IN (SELECT id FROM productos WHERE tipo = 'elaborado');
UPDATE movimientos SET lote = NULL
 WHERE lote IS NOT NULL
   AND NOT (sector IN (SELECT id FROM sectores WHERE prefijo_lote IS NOT NULL) AND producto_id IN (SELECT id FROM productos WHERE tipo = 'elaborado'));
UPDATE compra_items SET lote = NULL, vencimiento = NULL WHERE lote IS NOT NULL OR vencimiento IS NOT NULL;
