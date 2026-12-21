-- Si los medios no efectivos superan la venta, la diferencia sale del cajón.
-- El importe sigue siendo positivo; solo el servidor genera la parte con signo negativo.
ALTER TABLE venta_pagos ADD COLUMN signo INTEGER NOT NULL DEFAULT 1
  CHECK (signo = 1 OR (signo = -1 AND medio = 'efectivo'));
ALTER TABLE mesa_pagos ADD COLUMN signo INTEGER NOT NULL DEFAULT 1
  CHECK (signo = 1 OR (signo = -1 AND medio = 'efectivo'));
