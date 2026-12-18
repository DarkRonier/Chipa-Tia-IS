-- Categorías separadas y un precio para cada caja (Mati, 2026-12-18).
--
-- 1) Las categorías quedan, en este orden: Materia prima, Chipas, Cocina, Minutas, Postres, Buffet, Bebidas,
--    Panificados, Amandau, Chipa Sticks y Otros. «Chipas y bocaditos» se divide en tres:
--      Chipas:  las chipas y las argollas.
--      Cocina:  asadito, croquetes, empanadas, marineras, mbeju, sopa, fugaza…
--      Minutas: lo que tenía la subcategoría «Minutas» (hamburguesa, sándwiches, pollo frito).
--    Postres es nueva: se llevan ahí los postres que estaban en Buffet (flan, tortas, «3 leches»…).
--    Solo se tocan las categorías del sistema (por nombre): si el administrador armó una propia, queda como está.
--
-- 2) Precio por caja: `precio_venta` es el precio de la caja del frente y `precio_comedor` el de la caja del comedor.
--    Vacío = esa caja no lo vende. Cada caja descuenta de su depósito (Venta frente o Venta comedor).

-- «Chipas y bocaditos» pasa a llamarse «Chipas» (mantiene su id, sus sectores y sus depósitos).
UPDATE categorias SET nombre = 'Chipas'
 WHERE lower(nombre) = lower('Chipas y bocaditos')
   AND NOT EXISTS (SELECT 1 FROM categorias WHERE lower(nombre) = lower('Chipas'));

INSERT INTO categorias (id, nombre, activo, orden) SELECT 'cat-chipas', 'Chipas', 1, 0
 WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE lower(nombre) = lower('Chipas'));
INSERT INTO categorias (id, nombre, activo, orden) SELECT 'cat-cocina', 'Cocina', 1, 0
 WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE lower(nombre) = lower('Cocina'));
INSERT INTO categorias (id, nombre, activo, orden) SELECT 'cat-minutas', 'Minutas', 1, 0
 WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE lower(nombre) = lower('Minutas'));
INSERT INTO categorias (id, nombre, activo, orden) SELECT 'cat-postres', 'Postres', 1, 0
 WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE lower(nombre) = lower('Postres'));

UPDATE categorias SET activo = 1, orden = CASE lower(nombre)
  WHEN 'materia prima' THEN 1 WHEN 'chipas' THEN 2 WHEN 'cocina' THEN 3 WHEN 'minutas' THEN 4 WHEN 'postres' THEN 5
  WHEN 'buffet' THEN 6 WHEN 'bebidas' THEN 7 WHEN 'panificados' THEN 8 WHEN 'amandau' THEN 9 WHEN 'chipa sticks' THEN 10
  WHEN 'otros' THEN 11 END
 WHERE lower(nombre) IN ('materia prima', 'chipas', 'cocina', 'minutas', 'postres', 'buffet', 'bebidas', 'panificados',
                         'amandau', 'chipa sticks', 'otros');

-- Los sectores que compraban «Chipas y bocaditos» compran también Cocina y Minutas; los que compraban Buffet, Postres.
INSERT OR IGNORE INTO categorias_sectores (categoria_id, sector)
SELECT n.id, x.sector
  FROM categorias_sectores x
  JOIN categorias v ON v.id = x.categoria_id AND lower(v.nombre) = 'chipas'
  JOIN categorias n ON lower(n.nombre) IN ('cocina', 'minutas');
INSERT OR IGNORE INTO categorias_sectores (categoria_id, sector)
SELECT n.id, x.sector
  FROM categorias_sectores x
  JOIN categorias v ON v.id = x.categoria_id AND lower(v.nombre) = 'buffet'
  JOIN categorias n ON lower(n.nombre) = 'postres';

-- Depósitos de venta: Cocina y Minutas entran donde entraba «Chipas y bocaditos» (Venta frente). Postres y Bebidas
-- entran en los dos (Mati: el frente y el comedor venden postres y bebidas).
INSERT OR IGNORE INTO deposito_categorias (deposito_id, categoria_id)
SELECT x.deposito_id, n.id
  FROM deposito_categorias x
  JOIN categorias v ON v.id = x.categoria_id AND lower(v.nombre) = 'chipas'
  JOIN categorias n ON lower(n.nombre) IN ('cocina', 'minutas');
INSERT OR IGNORE INTO deposito_categorias (deposito_id, categoria_id)
SELECT d.id, c.id FROM depositos d JOIN categorias c ON lower(c.nombre) IN ('postres', 'bebidas')
 WHERE d.id IN ('venta', 'comedor');

-- Productos: de «Chipas» salen las minutas y lo de cocina (lo que no es chipa ni argolla).
-- Minutas: las que tenían esa subcategoría y, por nombre, las del catálogo (la base de la entrega no la tenía).
UPDATE productos SET categoria_id = (SELECT id FROM categorias WHERE lower(nombre) = 'minutas'),
       subcategoria = CASE WHEN lower(subcategoria) = 'minutas' THEN '' ELSE subcategoria END
 WHERE categoria_id = (SELECT id FROM categorias WHERE lower(nombre) = 'chipas')
   AND (lower(subcategoria) = 'minutas' OR lower(nombre) LIKE 'hamburguesa%' OR lower(nombre) LIKE 'sándwich%'
        OR lower(nombre) LIKE 'sandwich%' OR lower(nombre) LIKE 'pollo muslo%' OR lower(nombre) LIKE 'lomito%'
        OR lower(nombre) LIKE 'milanesa%');
UPDATE productos SET categoria_id = (SELECT id FROM categorias WHERE lower(nombre) = 'cocina')
 WHERE categoria_id = (SELECT id FROM categorias WHERE lower(nombre) = 'chipas')
   AND lower(nombre) NOT LIKE 'chipa%' AND lower(nombre) NOT LIKE 'argolla%';
-- Los postres que estaban en Buffet.
UPDATE productos SET categoria_id = (SELECT id FROM categorias WHERE lower(nombre) = 'postres'),
       subcategoria = CASE WHEN lower(subcategoria) = 'postres' THEN '' ELSE subcategoria END
 WHERE categoria_id = (SELECT id FROM categorias WHERE lower(nombre) = 'buffet')
   AND por_kilo = 0
   AND (lower(subcategoria) = 'postres' OR lower(nombre) LIKE '%postre%' OR lower(nombre) LIKE '%flan%'
        OR lower(nombre) LIKE '%torta%' OR lower(nombre) LIKE '%leches%' OR lower(nombre) LIKE '%budin%'
        OR lower(nombre) LIKE '%budín%' OR lower(nombre) LIKE '%pudin%' OR lower(nombre) LIKE '%pudín%'
        OR lower(nombre) LIKE '%mousse%' OR lower(nombre) LIKE '%gelatina%' OR lower(nombre) LIKE '%dulce%'
        OR lower(nombre) LIKE '%mamón%' OR lower(nombre) LIKE '%pastel%' OR lower(nombre) LIKE '%tarta%');

-- Precio de la caja del comedor. Lo que el comedor ya vendía (las categorías que recibe Venta comedor, más lo que se
-- cobra por kilo) sigue a su mismo precio. Lo que se cobra por kilo es solo del comedor: deja de tener precio frente.
ALTER TABLE productos ADD COLUMN precio_comedor INTEGER CHECK (precio_comedor IS NULL OR precio_comedor >= 0);
UPDATE productos SET precio_comedor = precio_venta
 WHERE precio_venta IS NOT NULL
   AND (por_kilo = 1 OR categoria_id IN (SELECT categoria_id FROM deposito_categorias WHERE deposito_id = 'comedor'));
UPDATE productos SET precio_venta = NULL WHERE por_kilo = 1;
