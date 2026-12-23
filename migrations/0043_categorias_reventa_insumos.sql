-- Categorías del catálogo. Respetar las existentes y no ampliar permisos de compra.
WITH nuevas(id, nombre, posicion) AS (VALUES
  ('cat-kiosco', 'Kiosco', 1),
  ('cat-almacen', 'Almacén', 2),
  ('cat-tabaco', 'Tabaco y vapeadores', 3),
  ('cat-bazar', 'Bazar y recuerdos', 4),
  ('cat-insumos-internos', 'Insumos internos', 5)
)
INSERT INTO categorias (id, nombre, activo, orden, sistema)
SELECT n.id, n.nombre, 1, (SELECT COALESCE(MAX(orden), 0) FROM categorias WHERE sistema = 0) + n.posicion, 0
  FROM nuevas n
 WHERE NOT EXISTS (
   SELECT 1 FROM categorias c
    WHERE lower(replace(replace(trim(c.nombre), 'É', 'e'), 'é', 'e')) = lower(replace(n.nombre, 'é', 'e'))
 );

-- Como en el alta manual, las comerciales entran en Venta frente. Los insumos no se venden.
INSERT OR IGNORE INTO deposito_categorias (deposito_id, categoria_id)
SELECT d.id, c.id FROM depositos d CROSS JOIN categorias c
 WHERE d.id = 'venta' AND c.activo = 1
   AND c.id IN ('cat-kiosco', 'cat-almacen', 'cat-tabaco', 'cat-bazar');
