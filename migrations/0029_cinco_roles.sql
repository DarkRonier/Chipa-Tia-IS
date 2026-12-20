-- Cinco roles (Mati, 2026-12-18): Dev, Admin, Supervisor, Vendedor y Productor. Los tres primeros tienen alcance global;
-- Vendedor y Productor, un alcance limitado a lo que tienen permitido (uno o varios):
-- - Vendedor: las cajas en las que vende (frente, comedor). Con el comedor maneja también mesas y pesaje.
-- - Productor: los sectores en los que trabaja (chiperia, chipitas, panaderia, cocina).
-- Dev reemplaza al modo super-administrador: tiene siempre lo que antes el administrador activaba por 30 minutos.
-- Los usuarios que ya existen pasan solos: cada sector a Productor de ese sector, cajero a Vendedor del frente y caja del
-- comedor a Vendedor del comedor.

-- 1) Roles nuevos. SQLite no deja cambiar un CHECK: `usuarios` se rehace igual que en 0009 (ver ahí por qué en este orden).
PRAGMA defer_foreign_keys = true;

CREATE TABLE usuarios_copia AS SELECT rowid AS fila, * FROM usuarios;

DROP TABLE usuarios;

CREATE TABLE usuarios (
  id TEXT PRIMARY KEY,
  nombre TEXT NOT NULL,
  usuario TEXT NOT NULL UNIQUE,
  clave_hash TEXT NOT NULL,
  rol TEXT NOT NULL CHECK (rol IN ('dev', 'admin', 'supervisor', 'vendedor', 'productor')),
  activo INTEGER NOT NULL DEFAULT 1,
  debe_cambiar_clave INTEGER NOT NULL DEFAULT 0,
  creado_en TEXT NOT NULL,
  borrado_en TEXT
);

INSERT INTO usuarios (id, nombre, usuario, clave_hash, rol, activo, debe_cambiar_clave, creado_en, borrado_en)
SELECT id, nombre, usuario, clave_hash,
       CASE
         WHEN rol IN ('chiperia', 'chipitas', 'panaderia', 'cocina') THEN 'productor'
         WHEN rol IN ('cajero', 'caja_comedor') THEN 'vendedor'
         ELSE rol
       END,
       activo, debe_cambiar_clave, creado_en, borrado_en
  FROM usuarios_copia ORDER BY fila;

-- 2) Alcance de cada vendedor (cajas) y productor (sectores). Dev, admin y supervisor no tienen filas: ven todo.
CREATE TABLE usuarios_alcance (
  usuario_id TEXT NOT NULL REFERENCES usuarios(id),
  alcance TEXT NOT NULL CHECK (alcance IN ('chiperia', 'chipitas', 'panaderia', 'cocina', 'frente', 'comedor')),
  PRIMARY KEY (usuario_id, alcance)
);

INSERT INTO usuarios_alcance (usuario_id, alcance)
SELECT id, CASE rol WHEN 'cajero' THEN 'frente' WHEN 'caja_comedor' THEN 'comedor' ELSE rol END
  FROM usuarios_copia
 WHERE rol IN ('chiperia', 'chipitas', 'panaderia', 'cocina', 'cajero', 'caja_comedor');

DROP TABLE usuarios_copia;

-- 3) El modo super-administrador ya no existe: lo que habilitaba es del rol Dev.
UPDATE sesiones SET super_hasta = NULL;
