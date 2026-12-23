-- En sectores trazables puede haber compras sin lote. Su saldo no incluye los lotes identificados.
CREATE TRIGGER ajustes_saldo_sin_lote
BEFORE INSERT ON movimientos
WHEN NEW.ajuste_id IS NOT NULL AND NEW.cantidad < 0 AND NEW.lote IS NULL
  AND EXISTS (SELECT 1 FROM sectores WHERE id = NEW.sector AND con_lotes = 1)
  AND (SELECT COALESCE(SUM(cantidad), 0) FROM movimientos
       WHERE sector = NEW.sector AND producto_id = NEW.producto_id
         AND deposito_id = NEW.deposito_id AND lote IS NULL) + NEW.cantidad < 0
BEGIN
  SELECT RAISE(ABORT, 'STOCK_INSUFICIENTE');
END;
