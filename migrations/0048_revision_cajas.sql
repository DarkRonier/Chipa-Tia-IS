-- Las cajas ya cerradas quedan pendientes hasta que administración las revise.
ALTER TABLE cajas ADD COLUMN revisada_por TEXT REFERENCES usuarios(id);
ALTER TABLE cajas ADD COLUMN revisada_en TEXT
  CHECK ((revisada_en IS NULL) = (revisada_por IS NULL) AND (revisada_en IS NULL OR cerrada_en IS NOT NULL));
