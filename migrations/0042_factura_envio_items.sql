-- Los precios de una factura emitida no cambian al editar el catálogo.
-- Las facturas anteriores no guardaban el detalle: mantienen la lectura del frente.
ALTER TABLE facturas ADD COLUMN items_envio TEXT;
