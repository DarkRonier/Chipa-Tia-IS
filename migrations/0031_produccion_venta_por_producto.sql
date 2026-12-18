-- Producción en dos tablas (Mati, 2026-12-18): en «Sale» cada fila elige su destino, así que lo cocinado de cada
-- producto puede ir a un depósito de venta distinto (la chipa a Venta frente, el postre a Venta comedor). Hasta ahora el
-- depósito de venta era uno por carga (`producciones.deposito_venta_id`), que queda como el de la carga (el del primer
-- producto). Las cargas anteriores toman el de su carga.
ALTER TABLE produccion_items ADD COLUMN deposito_venta_id TEXT REFERENCES depositos(id);
UPDATE produccion_items SET deposito_venta_id = (SELECT p.deposito_venta_id FROM producciones p WHERE p.id = produccion_items.produccion_id);
