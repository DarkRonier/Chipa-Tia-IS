-- El proveedor lo recibe quien esté libre en cualquiera de los cuatro sectores.
-- Se mantienen las categorías configurables y los permisos de caja y de pagos.
INSERT OR IGNORE INTO categorias_sectores (categoria_id, sector)
SELECT c.id, s.id FROM categorias c CROSS JOIN sectores s
 WHERE c.activo = 1 AND s.id IN ('chiperia', 'chipitas', 'panaderia', 'cocina');
