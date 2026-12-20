-- El aspecto (claro / oscuro / seguir el sistema) se guarda en la cuenta de cada usuario (Mati, 2026-12-20):
-- antes vivía solo en el navegador y se perdía al entrar desde otro aparato o al borrar los datos del navegador.
ALTER TABLE usuarios ADD COLUMN tema TEXT NOT NULL DEFAULT 'claro' CHECK (tema IN ('claro', 'oscuro', 'sistema'));
