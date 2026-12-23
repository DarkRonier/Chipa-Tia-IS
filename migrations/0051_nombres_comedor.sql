-- Conservar los identificadores de las cajas y los nombres personalizados.
UPDATE puntos_venta SET nombre = 'Comedor Caja ' || substr(nombre, 9)
 WHERE tipo = 'comedor' AND nombre GLOB 'Comedor [0-9]*' AND substr(nombre, 9) NOT GLOB '*[^0-9]*'
   AND NOT EXISTS (SELECT 1 FROM puntos_venta otro WHERE lower(otro.nombre) = 'comedor caja ' || substr(puntos_venta.nombre, 9));
