-- Un solo número para la materia prima (revisión 2026-11-30, C2). Los lotes de materia prima cargados a mano en Lotes
-- no sumaban al stock de materia prima (solo los que entraban con una compra), así que Lotes, Depósitos y Reportes
-- daban números distintos. Desde ahora un lote cargado a mano cuyo insumo es un producto de materia prima suma al
-- stock (como una compra) y lo que usa la amasada sale de ahí. Acá se hace lo mismo con los lotes que ya estaban.

-- 1) Lo que entró con cada lote cargado a mano (insumo con el mismo nombre que un producto de materia prima).
INSERT INTO movimientos (id, sector, producto_id, lote, tipo, cantidad, deposito_id, motivo, usuario_id, fecha, dia)
SELECT 'mig27-' || lower(hex(randomblob(8))), p.sector, p.id, NULLIF(l.numero_lote, ''), 'stock_inicial', l.cantidad,
       'materia_prima', 'Lote de materia prima de ' || l.proveedor, l.usuario_id, l.creado_en, l.fecha_ingreso
  FROM lotes_mp l
  JOIN productos p ON p.id = (SELECT x.id FROM productos x
                               WHERE x.tipo = 'materia_prima' AND lower(trim(x.nombre)) = lower(trim(l.insumo))
                               ORDER BY x.activo DESC, x.orden, x.nombre LIMIT 1)
 WHERE l.producto_id IS NULL AND l.compra_id IS NULL;

-- 2) Lo que ya usaron las amasadas de esos lotes.
INSERT INTO movimientos (id, sector, producto_id, lote, tipo, cantidad, deposito_id, motivo, produccion_id, usuario_id, fecha, dia)
SELECT 'mig27-' || lower(hex(randomblob(8))), p.sector, p.id, NULLIF(l.numero_lote, ''), 'produccion', -r.cantidad,
       'materia_prima', 'Usado en la amasada ' || lc.codigo, lc.produccion_id,
       COALESCE(pr.usuario_id, l.usuario_id), COALESCE(pr.fecha, l.creado_en), COALESCE(pr.dia, lc.dia)
  FROM lote_chipa_mp r
  JOIN lotes_mp l ON l.id = r.lote_mp_id
  JOIN lotes_chipa lc ON lc.id = r.lote_chipa_id
  LEFT JOIN producciones pr ON pr.id = lc.produccion_id
  JOIN productos p ON p.id = (SELECT x.id FROM productos x
                               WHERE x.tipo = 'materia_prima' AND lower(trim(x.nombre)) = lower(trim(l.insumo))
                               ORDER BY x.activo DESC, x.orden, x.nombre LIMIT 1)
 WHERE l.producto_id IS NULL AND l.compra_id IS NULL AND r.cantidad > 0;

-- 3) Los lotes quedan atados a su producto (así sus próximos usos también salen del stock).
UPDATE lotes_mp
   SET producto_id = (SELECT x.id FROM productos x
                       WHERE x.tipo = 'materia_prima' AND lower(trim(x.nombre)) = lower(trim(lotes_mp.insumo))
                       ORDER BY x.activo DESC, x.orden, x.nombre LIMIT 1)
 WHERE producto_id IS NULL AND compra_id IS NULL;

-- 4) No es un depósito: en el historial y en Reportes se ve simplemente como «Materia prima».
UPDATE depositos SET nombre = 'Materia prima' WHERE id = 'materia_prima';
