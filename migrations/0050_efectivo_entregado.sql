-- El recuento del cierre es inmutable. La entrega se registra al revisar, no al cerrar.
-- Una revisión anterior sin importe no equivale a una entrega de cero.
ALTER TABLE cajas ADD COLUMN entregado_efectivo INTEGER
  CHECK (entregado_efectivo IS NULL OR (revisada_en IS NOT NULL AND entregado_efectivo >= 0));
