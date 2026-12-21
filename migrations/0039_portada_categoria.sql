-- Portada opcional de la categoría. Sin clave se muestran las iniciales, también en las categorías existentes.
ALTER TABLE categorias ADD COLUMN imagen_clave TEXT;
