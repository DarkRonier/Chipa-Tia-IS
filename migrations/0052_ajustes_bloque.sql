-- Una operación de ajuste puede incluir varios productos y lotes del mismo depósito.
ALTER TABLE movimientos ADD COLUMN ajuste_id TEXT;
CREATE INDEX movimientos_ajustes_deposito ON movimientos(deposito_id, fecha DESC, ajuste_id)
  WHERE tipo IN ('ajuste', 'merma', 'vencimiento', 'stock_inicial');
