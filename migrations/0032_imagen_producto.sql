-- Foto de cada producto (Mati, 2026-12-18): en Producción cada producto se muestra con su foto y el nombre abajo; sin
-- foto, con sus iniciales. Clave del archivo en R2 o en `archivos`, como las fotos de limpieza; NULL = sin foto.
-- La clave cambia en cada foto nueva, así la app sabe que tiene que volver a pedirla.
ALTER TABLE productos ADD COLUMN imagen_clave TEXT;
