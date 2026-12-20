-- Conservar el id de la primera cámara: no se mueven saldos, lotes ni máquinas.
UPDATE depositos SET nombre = 'C1', descripcion = 'Cámara de frío', orden = 14
WHERE id = 'frio' AND nombre = 'Cámara 1' AND borrado_en IS NULL
  AND NOT EXISTS (SELECT 1 FROM depositos WHERE lower(nombre) = 'c1' AND borrado_en IS NULL);

-- Respetar ubicaciones ya configuradas, sin duplicar nombres ni asignar stock histórico.
WITH ubicaciones(codigo, orden) AS (
  VALUES ('D1', 10), ('D2', 11), ('D3', 12), ('D4', 13), ('C1', 14), ('C2', 15)
)
INSERT INTO depositos (id, nombre, descripcion, orden, tipo)
SELECT lower(n.codigo), n.codigo, CASE WHEN n.codigo LIKE 'C%' THEN 'Cámara de frío' ELSE 'Habitación de almacenamiento' END,
       n.orden, 'almacen'
FROM ubicaciones n
WHERE NOT EXISTS (SELECT 1 FROM depositos d WHERE d.id = lower(n.codigo)
  OR (lower(d.nombre) = lower(n.codigo) AND d.borrado_en IS NULL));
