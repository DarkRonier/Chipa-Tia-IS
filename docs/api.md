# API del sistema de producción

Todo vive bajo `/api` y responde JSON. Los tipos de cada cuerpo y respuesta están en
[`src/shared/tipos.ts`](../src/shared/tipos.ts). La misma app de Hono (`src/server/app.ts`) corre en
Cloudflare Workers (D1 + R2), dentro del navegador en la demo de GitHub Pages (sql.js) y en las pruebas.
Las [pruebas de la API](../tests/) se agrupan por módulo. Los flujos entre módulos y los reintentos simultáneos se prueban en [`flujo-y-concurrencia.test.ts`](../tests/flujo-y-concurrencia.test.ts).

## Reglas generales

- **Sesión.** Todo salvo `POST /auth/login` y `GET /salud` (`{ ok: true }`) exige `Authorization: Bearer <token>`.
  El token dura 30 días y en la base solo se guarda su hash. Sin sesión válida (falta, venció, se cerró o el
  usuario se desactivó): `401 no_autorizado`. Una ruta desconocida, con sesión, da `404 no_encontrado`.
- **Contraseñas.** Solo el administrador cambia contraseñas: las de los operadores las pone y las restablece él
  (`/usuarios`), y los operadores no pueden cambiar la suya (`POST /auth/clave` da `403`). Un administrador con la
  contraseña inicial o una restablecida (`debeCambiarClave: true`) solo tiene las rutas de `/auth`; el resto da
  `403 debe_cambiar_clave` hasta que la cambie con `POST /auth/clave` (`conClavePropia` en `src/server/sesion.ts`).
  A los operadores nunca se les pide.
- **Roles y permisos.** Hay 5 roles (Mati, 2026-12-18; migración 0029): `dev`, `admin` y `supervisor`, con alcance
  global, y `vendedor` y `productor`, con alcance limitado a lo que tienen permitido en `usuarios_alcance` (uno o varios):
  las cajas (puntos de venta: `frente`, `comedor`, `comedor-2`…) del vendedor y los sectores del productor. `Usuario` trae `sectores` y `puntos`.
  Qué puede hacer cada uno está en una sola tabla, `src/shared/permisos.ts` (`puede({ rol, sectores, puntos }, permiso)`),
  que usan la API (`requiere(permiso)` en `src/server/sesion.ts`) y las pantallas. Sin el permiso: `403 prohibido`.
  - **Dev**: lo mismo que el administrador y, además, lo que antes era el modo super-administrador (`soloDev`): crear y
    borrar depósitos fríos y sucursales, agregar, desactivar y reactivar máquinas, crear mesas. Solo otro Dev lo ve en
    `/usuarios` y lo puede asignar.
  - **Productor con varios sectores**: cada pedido dice en cuál trabaja con la cabecera `X-Sector` (la manda la app con
    el sector elegido en el menú); si falta o no es suyo, se usa el primero de los suyos. `?sector=` acepta cualquiera de
    los suyos. Lotes si tiene Chipería, Chipitas o Panadería; sin trazabilidad.
  - **Vendedor con varias cajas**: elige con `?punto=<id del punto de venta>` (sin `punto`, la primera activa de las
    suyas; una ajena da `403`). Con alguna caja del comedor, también `mesas.operar`.
  - **Administrador**: todo menos registrar ventas: opera la caja, ve y anula ventas y factura, pero las ventas las
    registran solo el cajero y la caja del comedor.
  - **Supervisor**: ve producción, stock, salidas, máquinas, limpieza, lotes, trazabilidad y reportes de todos los
    sectores (indica `?sector` como el administrador). Reporta fallas o incidencias de máquinas
    (`/incidencias`) y da el visto bueno de la limpieza. Registra mermas y vencimientos en cualquier depósito
    (`stock.merma`, Mati 10/12). No carga producción ni lecturas, no mueve stock ni hace ajustes libres o stock inicial,
    no corrige y no entra a catálogos, usuarios, datos ni a la configuración del correo.
  - **Vendedor** (antes Cajero y Caja Comedor): caja del frente, ventas y facturas; `/alertas` le devuelve `[]`. Puede leer los catálogos.
    Anula solo SU última venta durante 5 minutos (en el frente, solo mientras sea la última de la caja; `ventas.anular_propia`; cualquier otra, `ventas.anular`, es del
    administrador) y ve en solo lectura el stock de Venta frente (`stock.ver_caja`, `GET /stock/caja`). Mati (20/12): abre y cierra la caja, pero no ve cuánto dinero debería haber ni la arquea (`caja.arquear` es de administración). No ve Depósitos
    completo (`stock.ver`): `/stock`, `/stock/vendido`, `/envios` y `/movimientos` le dan `403`, igual que mover o ajustar.
  - **Caja Comedor** (`caja_comedor`, migración 0022): lo mismo que el cajero, en la caja del comedor; lo que vende sale
    de «Venta comedor» (y es el depósito que ve en `GET /stock/caja`). Además maneja las mesas y el pesaje de los productos por kilo (`mesas.operar`, migración 0028).
  - **Sectores**: lo de su sector; lotes según el sector, sin trazabilidad. Reportan fallas de sus máquinas y corrigen su
    propia producción el mismo día (dentro de los 30 minutos); la merma es del administrador y del supervisor.
  - Revisión 2026-11-30 (I6): el historial (`/movimientos`, permiso `historial.ver`) no es de las cajas.
- **Errores.** `{ "error": { "codigo": "...", "mensaje": "..." } }`. El `mensaje` se muestra tal cual al usuario,
  en castellano rioplatense/paraguayo y sin jerga ("No hay stock suficiente para esa salida.").

| Estado | Código | Cuándo |
|---|---|---|
| 400 | `datos_invalidos` | Falta un dato o no es válido (el mensaje dice cuál); cuerpo que no es JSON; `desde` posterior a `hasta` |
| 401 | `no_autorizado` | Sin sesión, sesión vencida o cerrada |
| 401 | `credenciales` | Usuario o contraseña incorrectos (el mismo mensaje en los dos casos) |
| 403 | `prohibido` | Otro sector (A03), algo que el rol no tiene permitido, lotes fuera de Chipería |
| 403 | `usuario_inactivo` | Login de un usuario desactivado |
| 403 | `debe_cambiar_clave` | Un administrador todavía no cambió su contraseña inicial o restablecida |
| 404 | `no_encontrado` | El registro no existe; ruta desconocida |
| 409 | `stock_insuficiente` | Salida, envío, transferencia, merma o corrección que dejaría negativo el producto o el lote en su depósito (D04). Las ventas de caja nunca lo dan |
| 409 | `usuario_repetido` | Ya existe ese nombre de usuario |
| 409 | `nombre_repetido` | Producto (en su sector), área, tarea (en su área), sucursal o sector con el mismo nombre, sin distinguir mayúsculas ni tildes; si el otro está desactivado, el mensaje propone activarlo |
| 409 | `numero_repetido` | Otra máquina activa del sector tiene ese N° |
| 409 | `lote_mp_usado` | Anular una compra cuyo lote de materia prima ya usó una amasada |
| 409 | `lote_mp_no_disponible` | Producción de Chipería con un lote de materia prima bloqueado, vencido o que ya no existe |
| 409 | `ya_controlada` | La limpieza ya tiene «Controlado por» |
| 413 | `demasiado_grande` | Cuerpo de más de 3 MB |
| 500 | `error_interno` | Error inesperado ("Ocurrió un error inesperado. Probá de nuevo.") |

- **Sector (A03).** Un operador (rol = su sector) solo ve y carga su sector: el servidor fuerza
  `sector = rol` y responde `403` si pide otro (`sectorPara` en `src/server/sesion.ts`); sin `sector`, los
  listados le traen solo lo suyo. Cargar con un producto de otro sector da `400`; con una máquina o un área de
  limpieza de otro sector, `403`. El administrador indica el `sector` al cargar (`400 Indicá el sector.` si falta
  donde hace falta); en los listados, sin `sector` ve todos.
- **Solo administrador** (`soloAdmin`): usuarios, edición de catálogos y sectores, ajustes de stock,
  correcciones de producción, bloqueo de lotes, control de limpieza, reportes, configuración, exportación,
  copias y auditoría.
- **Trazabilidad (E06)** solo para admin, supervisor y dev. Productores y vendedores reciben `403` en todas las rutas `/trazabilidad/*`.
- **Fechas.** `fecha` es ISO en UTC y la pone el servidor (el cliente nunca la manda); `dia` es el día
  calendario en Paraguay (`AAAA-MM-DD`), calculado al guardar. Los filtros `desde`/`hasta` son días inclusivos
  que comparan contra `dia`. Listados: el más nuevo primero, con tope (producciones y limpiezas 1000,
  movimientos sin paginar y lecturas 2000, auditoría sin paginar 500).
- **Consultas.** Los filtros sí/no aceptan `1` o `true` (`?disponibles=1`, `?todos=true`).
- **Cantidades.** Enteros: producción ≥ 0, stock > 0 (el servidor pone el signo), hasta 1.000.000.
- **Nada se borra.** Productos, máquinas, áreas, tareas, sucursales, usuarios y lotes de materia prima se
  desactivan o bloquean; el historial los sigue mostrando por nombre. El stock es un libro de movimientos: las
  correcciones son movimientos compensatorios (`ajuste`).
- **Auditoría.** Cada cambio del administrador deja una fila en `auditoria` (con antes/después y quién): altas
  y ediciones de catálogos y usuarios, contraseñas restablecidas, correcciones de producción, ajustes de stock,
  bloqueos de lotes, controles de limpieza, configuración y copias manuales.
- **D04.** El trigger `movimientos_sin_stock_negativo` rechaza cualquier salida que deje negativo el producto
  o el lote en su depósito (menos las ventas de caja). Las rutas lo traducen a `409 stock_insuficiente` diciendo qué falta ("de Empanada frita (carne)
  hay 3 y querés sacar 10"). Varias líneas en un `batch` son atómicas: si una no alcanza, no se guarda ninguna.

## Autenticación (A01)

| Método | Ruta | Cuerpo | Respuesta |
|---|---|---|---|
| POST | `/auth/login` | `PedidoLogin` | `RespuestaLogin` (`401 credenciales`, `403 usuario_inactivo`) |
| GET | `/auth/yo` | | `Usuario` |
| PUT | `/auth/tema` | `{ tema }` (`claro`, `oscuro` o `sistema`) | `{ tema }` (el aspecto queda en la cuenta; viene en `Usuario.tema`) |
| POST | `/auth/logout` | | `{ ok }` (cierra esta sesión) |
| POST | `/auth/clave` | `{ actual, nueva }` | `{ token }` |

- El usuario se compara en minúsculas. Si no existe, el login tarda lo mismo que con la contraseña equivocada.
- `/auth/clave`: solo administradores (un operador recibe `403 prohibido`). `nueva` de al menos 6 caracteres y distinta de la actual; si `actual` no es la correcta,
  `400`. Deja `debeCambiarClave: false`, cierra todas las sesiones del usuario y devuelve un token nuevo.

## Usuarios (A01–A04) · solo admin

| Método | Ruta | Cuerpo | Respuesta |
|---|---|---|---|
| GET | `/usuarios` | | `Usuario[]` (incluye inactivos; activos primero, por rol y nombre) |
| POST | `/usuarios` | `{ nombre, usuario, rol, clave }` | `Usuario` (`debeCambiarClave: true` solo si es administrador; `409 usuario_repetido`) |
| PATCH | `/usuarios/:id` | `{ nombre?, rol?, activo? }` | `Usuario` |
| POST | `/usuarios/:id/clave` | `{ clave }` | `{ ok }` |

- `usuario`: de 2 a 40 letras minúsculas, números, punto, guion o guion bajo, sin espacios (se guarda en
  minúsculas). `clave`: al menos 6 caracteres. `rol`: un sector o `admin`.
- `PATCH`: desactivarlo o cambiarle el rol cierra sus sesiones. El administrador no puede desactivarse ni
  quitarse el rol a sí mismo (`403`).
- `/clave` restablece y cierra sus sesiones; a un administrador le deja `debeCambiarClave: true`. Para la propia, `400` (se usa
  `POST /auth/clave`).

## Catálogos (B01–B04)

Lectura para cualquier usuario con sesión: el operador ve solo lo activo de su sector (las sucursales y los
sectores son de todos). Escritura solo admin, salvo productos: `POST`/`PATCH /productos` también el supervisor
(permiso `productos.editar`), pero los precios, IVA, activación, desactivación y «Sin stock» se reservan a `catalogos.editar` (`403`). El supervisor crea productos activos con control de stock, sin precios y con IVA predeterminado. `todos=1` incluye inactivos (para el administrador y el supervisor).
Los `PATCH` sin ningún campo editable dan `400`.

| Método | Ruta | Cuerpo / consulta | Respuesta |
|---|---|---|---|
| GET | `/sectores` | | `Sector[]` (los cuatro, en orden) |
| PATCH | `/sectores/:id` | `{ nombre }` | `Sector` |
| GET | `/productos` | `?sector&todos` | `Producto[]` (con `sector`: lo que elabora y lo comprado de sus categorías habilitadas) |
| POST | `/productos` | `{ sector, nombre, unidad? }` (más lo de compras y venta: `tipo`, `categoriaId`, `codigo`, `precioVenta` (caja del frente), `precioComedor` (caja del comedor), `iva`) | `Producto` (`unidad` por defecto `unidades`; queda al final de su sector). En lo elaborado, `sector` es el que lo elabora; en la materia prima, un sector con lotes (Chipería) si lleva lote de materia prima. El nombre no se repite en lo elaborado del sector ni entre todo lo comprado (`409`) |
| PATCH | `/productos/:id` | `{ nombre?, unidad?, activo? }` (y los mismos campos opcionales) | `Producto` |
| GET | `/maquinas` | `?sector&todos` | `Maquina[]` (por sector y N°) |
| POST | `/maquinas` | `{ sector, numero?, nombre, tipo, tempMin?, tempMax? }` · dev | `Maquina` |
| PATCH | `/maquinas/:id` | `{ numero?, nombre?, tipo?, tempMin?, tempMax?, activo? }` · admin (cambiar `activo`: dev) | `Maquina` |
| GET | `/areas` | `?sector&todos` | `AreaLimpieza[]` con sus tareas (sin `todos`, solo las activas) |
| POST | `/areas` | `{ nombre, codigo?, sectores }` | `AreaLimpieza` |
| PATCH | `/areas/:id` | `{ nombre?, codigo?, sectores?, activo? }` | `AreaLimpieza` (`sectores` reemplaza la lista) |
| POST | `/areas/:id/tareas` | `{ nombre, pideNumero? }` | `TareaLimpieza` (queda al final de la planilla) |
| PATCH | `/tareas/:id` | `{ nombre?, pideNumero?, activo? }` | `TareaLimpieza` |
| GET | `/sucursales` | `?todos` | `Sucursal[]` (por nombre) |
| POST | `/sucursales` | `{ nombre }` · dev | `Sucursal` |
| PATCH | `/sucursales/:id` | `{ nombre?, activo? }` · admin (cambiar `activo`: dev) | `Sucursal` |
| DELETE | `/sucursales/:id` | · dev | `{ ok }` (con envíos queda dada de baja; sin envíos se borra) |
| GET | `/depositos` | | `Deposito[]` (venta directa, después los fríos y Materia prima; con `maquina` y su última medición, y `categorias` en los de venta) |
| POST | `/depositos` | `{ nombre, descripcion?, maquinaId? }` · dev | `Deposito` (un depósito frío; va antes de Materia prima) |
| PATCH | `/depositos/:id` | `{ nombre?, descripcion?, maquinaId? (solo fríos; null desvincula), categorias? (solo venta directa) }` · admin | `Deposito` |
| DELETE | `/depositos/:id` | · dev | `{ ok }` |

La máquina de un depósito frío (`maquinaId` al crear o editar) tiene que ser una heladera o un freezer/cámara
(`TIPOS_MAQUINA_DEPOSITO_FRIO`); otra da `400` («Hornos no guarda mercadería en frío…»). La que ya tenía vinculada se
acepta igual al editar.

- Nombres repetidos: `409 nombre_repetido` (ver arriba).
- Máquinas: sin `numero` toma el siguiente al más alto del sector; dos máquinas activas del mismo sector no
  comparten N° (`409 numero_repetido`). `otra` = sin control de temperatura (el rango queda vacío); los demás
  tipos necesitan al menos un límite: un lado puede faltar (freezer ≤ −18 °C, bufetera ≥ 63 °C).
  `tempMin ≤ tempMax`, entre −60 °C y 300 °C, con un decimal. El `PATCH` valida el rango con lo que llega y lo
  que ya tenía.
- Los productos no tienen campos de stock (stock mínimo, stock obligatorio y «la venta descuenta stock» se quitaron
  en la migración 0014): el stock se lleva por depósito (ver Stock).
- Depósitos (migración 0015): `tipo` `venta` (`venta` «Venta frente», la caja del cajero; `comedor` «Venta comedor»)
  o `almacen` (`frio` «Frío» y los que cree el super-administrador; `materia_prima` «Materia prima»). Los de venta y
  Materia prima son fijos: se renombran pero no se borran (`409 deposito_del_sistema`). Un almacén se borra si está
  vacío (`409 deposito_con_stock`) y queda otro (`409 ultimo_almacen`); si tuvo movimientos queda oculto
  (`borrado_en`) por el historial. Crear y borrar exige el modo super-administrador (`403` sin él). Las sucursales
  no son un depósito: solo se registra lo enviado (`GET /envios`).
- Productos: `categoriaId` (sin elegir, «Otros», la categoría `sistema` que no se desactiva), `subcategoria` (texto
  libre), `unidad` y `sinStock` (solo se registran las ventas, como el buffet por kilo: no tiene movimientos; `409
  producto_con_stock` si se marca con stock).
- Áreas: `sectores` = qué sectores la cargan (al menos uno; las comunes, como Sanitario, tienen varios).

## Producción (C01–C04, E02–E04)

| Método | Ruta | Cuerpo / consulta | Respuesta |
|---|---|---|---|
| GET | `/producciones` | `?sector&desde&hasta` · sin sector, administración y supervisión ven todos los sectores | `Produccion[]` (hasta 1000) |
| GET | `/producciones?pagina=1` | Mismos filtros; páginas de 50 registros, desde 1 | `{ registros: Produccion[], total, paginas }` |
| POST | `/producciones` | `PedidoProduccion` · solo sectores (el admin no) | `Produccion` |
| PATCH | `/producciones/:id` | `{ items: [{ productoId, cocinado, guardado }] }` · admin; cada sector solo lo que cargó él, el mismo día y dentro de los 30 minutos (`403` si no) | `Produccion` |

- `POST`: `turno` (`dia` o `noche`) obligatorio. Cada producto una sola vez (hasta 300), enteros ≥ 0; las líneas
  en 0 y 0 no se guardan y tiene que quedar al menos una. Productos activos del sector.
- Lo `cocinado` entra en el depósito de venta `depositoVentaId` (por defecto «Venta frente»; `400` si no es de
  venta) y lo `guardado` en el almacén de la línea (`depositoId`, por defecto Frío o el primer almacén; `400` si no es
  un almacén o ya no existe), los dos como movimiento `produccion`. Los productos «sin stock» no generan movimientos. Al corregir,
  lo guardado sigue en su depósito.
- El depósito de venta tiene que recibir la categoría de cada producto con `cocinado` > 0 (los «sin stock» no se
  controlan): si no, `400` «Venta comedor no recibe Chipas. Elegí Venta frente.» (o, si ningún otro depósito
  de venta la recibe, pide sumar la categoría).
- **Chipería**: exige `lotesMP` (de 1 a 50 objetos `{ id, cantidad }`; `400` si falta) disponibles (`409
  lote_mp_no_disponible` si alguno está bloqueado, vencido, sin saldo o no existe). `cantidad` es lo usado de ese
  lote en su unidad (E03): obligatoria, número > 0 y no más que el saldo del lote (`400`); cada lote va una sola
  vez; se guarda en `lote_chipa_mp.cantidad` (NULL = registro anterior, «sin dato»). Un trigger de la base
  rechaza (`409 lote_mp_sin_saldo`) dos cargas simultáneas que pasarían del saldo. Crea el lote de chipa `CH-AAMMDD-N` (N = número de amasada del
  día, desde 1), con `amasada = N`; los movimientos de stock llevan ese código en `lote`. En los otros sectores
  `lotesMP` se ignora.
  Si el lote de materia prima entró con una compra (`LoteMP.productoId`), lo usado sale del depósito Materia prima
  (movimiento `produccion` negativo con el número de lote de la compra y motivo "Usado en la amasada CH-…"); ese
  movimiento no se frena aunque el depósito no alcance, porque el saldo del lote ya se controló (migración 0016).
- **Otros sectores**: `materiaPrima` opcional (hasta 50 `{ productoId, cantidad }`, materia prima cuya categoría tiene habilitada el sector (`403` si no),
  cantidad > 0 con hasta 3 decimales): sale del depósito Materia prima (movimiento `produccion` negativo, motivo
  "Usado en la producción"), sin frenarse si no alcanza. `Produccion.materiaPrima` lista lo usado (también lo de los
  lotes de Chipería que entraron con una compra).
- Corrección (C04): **mezcla**, no reemplaza: los productos que no vienen en `items` quedan como estaban; los
  que vienen toman los valores nuevos (0 y 0 deja el producto en cero) y se pueden agregar productos activos
  del sector. Sin cambios, `400`; el registro tiene que quedar con al menos una cantidad. Por cada producto, la
  diferencia de `cocinado` (en su depósito de venta) y la de `guardado` (en su depósito) se registran como movimientos
  `ajuste` (con `produccionId`, el lote si es de Chipería y motivo "Corrección de producción"); si dejaría negativo,
  `409 stock_insuficiente`. Estos ajustes no cuentan como salidas en los reportes. Lo que pasa a tener `cocinado` (un
  producto agregado o uno que solo tenía `guardado`) tiene que entrar en el depósito de venta de la carga, que no se
  cambia: si no, `400` «Venta comedor no recibe Cocina: cargalo como guardado o hacé una carga nueva a Venta
  frente.» (`textoNoRecibeEnCorreccion` en `shared/tipos.ts`; Chipería dice «en el congelador»). Guarda
  `corregidoPor`/`corregidoEn` y una fila de `auditoria` (`corregir`, ítems antes y después). El turno y los
  lotes de materia prima no se corrigen.

## Stock por depósitos (D01–D07)

| Método | Ruta | Cuerpo / consulta | Respuesta |
|---|---|---|---|
| GET | `/stock` | `?sector` (sin sector o con `todos=1`: todos los productos) | `StockFila[]` (con `sector`, `categoriaId`, `subcategoria`, `unidad`) |
| GET | `/stock/caja` | `?punto=frente\|comedor` (solo el admin elige; el cajero siempre ve Venta frente y la caja del comedor, Venta comedor) · `stock.ver_caja`: cajas y admin | `StockCaja`: `{ deposito: { id, nombre }, filas: [{ productoId, productoNombre, categoria, unidad, cantidad }] }`, solo lectura: los productos con cantidad ≠ 0 en ese depósito y los activos de las categorías que recibe (en 0); sin los «sin stock», la materia prima, lotes ni otros depósitos |
| GET | `/stock/vendido` | `?desde&hasta` (por defecto hoy) | `VendidoFila[]` por producto y depósito: lo de la caja del frente en `venta`, lo de la caja del comedor en `comedor` (incluye los «sin stock») |
| GET | `/envios` | `?desde&hasta` | `EnvioResumen[]` (lo enviado por sucursal y producto) |
| POST | `/salidas` | `PedidoSalida` (`desde?` almacén, por defecto Frío; `hacia?` depósito de venta, por defecto Venta frente; `seguir?`) | `RespuestaSalida`: el `Movimiento` (`salida_venta`, la mitad que sale, del primer lote) con `partes: [{ lote, cantidad }]` |
| POST | `/envios` | `PedidoEnvio` (`desde?` almacén, por defecto Frío) | `RespuestaEnvio` (una línea por ítem, mismo `envioId`, todo o nada) |
| POST | `/ajustes` | `PedidoAjuste` (`depositoId?`, por defecto `frio`) · `merma` y `vencimiento`: admin y supervisor (`stock.merma`); `ajuste` y `stock_inicial`: solo admin (`stock.ajustar`; el supervisor recibe `403`) | `Movimiento` |
| POST | `/transferencias` | `PedidoTransferencia`: `{ sector?, productoId, lote?, cantidad, desde, hacia }` | `Movimiento[]` (par `transferencia`: −N en `desde`, +N en `hacia`) |
| GET | `/movimientos` | `?sector&desde&hasta&sucursal&producto&tipo&lote&deposito&todos&pagina` · admin, supervisor, dev y sectores (las cajas no: `403`) | `Movimiento[]` o `PaginaMovimientos` si se indica `pagina` (totales `porUnidad` del filtro completo; las transferencias internas no se suman) |

- **Depósitos.** Cada movimiento lleva `depositoId` (y `depositoNombre` al leerlo). `StockFila` trae `total` (todos
  los depósitos), `porDeposito` (`{ venta: 3, frio: 8 }`, sin los que están en 0) y, en Chipería, `lotes` con
  `cantidad` y `porDeposito`. Las ventas de caja descuentan de «Venta frente» (la materia prima
  con precio, como la leche, de «Materia prima»); las compras de venta directa
  (`tipo: reventa`) entran ahí y las de materia prima en «Materia prima»; lo cocinado entra en el depósito de venta
  elegido. El sector de cada movimiento sale del producto. Un operador solo mueve los productos de su sector (`403`):
  lo elaborado, si lo elabora su sector; lo comprado (materia prima y venta directa), si su sector tiene habilitada la
  categoría. El administrador no necesita indicar el sector.
- `/salidas` («Sacar para la venta») pasa del almacén `desde` al depósito de venta `hacia` con dos movimientos
  `salida_venta` (motivo «De «Frío» a «Venta frente»»). `/transferencias` pasa entre dos depósitos cualesquiera
  (distintos, el destino activo) con dos movimientos `transferencia`, que no cuentan como salida en los reportes.
  `/movimientos` muestra solo la mitad que sale de esos pares.
- El trigger de D04 controla por producto, depósito y lote; el `409` dice cuánto hay en los otros depósitos y sugiere
  «Transferir». Las ventas de caja (tipo `venta`) son la excepción: nunca se frenan y «Venta frente» puede quedar en
  negativo (la pantalla de Depósitos lo marca: «faltan N por cargar»).
- `/stock`: los productos activos (los del sector pedido, con la misma regla que para mover, o todos) aunque estén en 0 y los inactivos con stock ≠ 0. En Chipería,
  `lotes` trae los lotes con cantidad > 0, el más viejo primero; en los demás sectores viene vacío.
- **Chipería exige `lote`** en salidas, envíos (en cada línea) y ajustes (`400` si falta); en los otros
  sectores se ignora. En los ajustes el lote se guarda en mayúsculas.
- **`seguir: true`** (M1, solo con lotes, en `/salidas` y en cada línea de `/envios`): si el lote no alcanza, sigue con
  los siguientes del mismo almacén, el más viejo primero, en la misma operación (un par de movimientos por lote en las
  salidas, una línea por lote en los envíos). Con `seguir` el `lote` es opcional (arranca del más viejo). En un envío,
  las líneas con lote fijo se apartan primero y las que siguen reparten lo que queda; no se puede repetir el mismo
  producto con `seguir` en dos líneas. Si entre todos los lotes no alcanza, `409 stock_insuficiente` («hay 15 sumando
  todos los lotes y querés sacar 100») y no se mueve nada.
- Salidas y envíos aceptan productos desactivados del sector (puede quedarles stock).
- `/envios`: sucursal activa (`400` si no existe o está desactivada), de 1 a 100 líneas, sin repetir el mismo
  producto y lote (`400`: hay que juntar las cantidades).
- `/ajustes`: `sector` obligatorio; `tipo` `merma` o `vencimiento` (restan), `stock_inicial` (suma) o `ajuste`
  (suma o resta según `sentido`, obligatorio: `1` o `-1`); `motivo` obligatorio (hasta 300 caracteres). Deja una
  fila de `auditoria` (`ajustar`) con el stock antes y después.
- Envíos a sucursal: producción solo puede consultar hoy y los seis días anteriores (hora de Paraguay).
  Se aplica en `/envios` antes de sumar, en `/movimientos` solo a `envio` (incluso en consultas mixtas) y al
  consultar o imprimir su factura. Admin, supervisor y dev no tienen límite de fechas para consultar el historial.
- `/movimientos?pagina=1` devuelve 50 filas por página con total, páginas, entradas y salidas de toda la selección
  autorizada. Sin `pagina` se mantiene el contrato anterior.
- `/movimientos`: `tipo` acepta varios separados por coma (`?tipo=salida_venta,envio`); `lote` es el código
  exacto. Con `sector`: de lo que el sector elabora, todo; de lo comprado (materia prima y venta directa), solo lo
  que movió el mismo sector (sus compras, lo usado en producción…), no las ventas en caja ni las mermas del
  administrador. `todos=1` (todos los sectores) vale solo para administrador y supervisor: un sector ve lo suyo.

## Lotes y trazabilidad (E01, E05–E07)

| Método | Ruta | Cuerpo / consulta | Respuesta |
|---|---|---|---|
| GET | `/lotes-mp` | `?disponibles` | `LoteMP[]` (el ingreso más nuevo primero) |
| PATCH | `/lotes-mp/:id` | `{ bloqueado }` · admin | `LoteMP` |
| GET | `/lotes/alertas` | | `Alerta[]` (E10) |
| GET | `/lotes-chipa` | `?desde&hasta` | `LoteChipa[]` (horno, congelador, lo que queda y sus lotes de materia prima con la cantidad usada) |
| GET | `/trazabilidad/lotes` | | `LoteParaTrazar[]` (código, día, sector y autor original; solo admin, supervisor y dev) |
| GET | `/trazabilidad/mp/:id` | | `TrazabilidadMP` |
| GET | `/trazabilidad/lote/:codigo` | | `TrazabilidadLote` |
| GET | `/trazabilidad/sucursal/:id` | `?desde&hasta` | `TrazabilidadSucursal` |

- `consumido` = suma de lo usado por las amasadas (E03); `saldo = cantidad − consumido` (nunca negativo);
  `agotado = saldo = 0`. Los usos sin cantidad (anteriores) no descuentan.
- `GET /lotes/alertas`: `lote_vencido` (vencido, sin bloquear y con saldo) y `lote_por_vencer` (vence en los
  próximos `DIAS_AVISO_VENCIMIENTO` = 7 días, sin bloquear y con saldo); sector `chiperia`, enlace `/lotes`.
  La función `alertasLotes(db)` está en `src/server/alertasLotes.ts`.
- `disponible = !bloqueado && vencimiento ≥ hoy (Paraguay) && saldo > 0`; `?disponibles=1` trae solo esos (E07).
  `descripcion` = "Harina · Molinos del Sur · lote 123" (o "ingreso 02/10/2026" si no hay número), como en la planilla.
- No hay `POST /lotes-mp` (2026-12-20): la materia prima entra solo con una factura de compra (`POST /compras`), que
  crea el lote `PPP-AAMMDD-N` (siglas del proveedor, fecha de carga, número de carga del día; sin proveedor,
  `VAR-AAMMDD`). `POST /ajustes` tampoco suma materia prima (ni `stock_inicial` ni `ajuste` con `sentido: 1`): solo resta.
- `PATCH /lotes-mp/:id`: bloquea o desbloquea con auditoría (`bloquear`/`desbloquear`); si no cambia nada,
  devuelve el lote como está.
- `/trazabilidad/mp/:id` (hacia adelante): los lotes de chipa que usaron ese lote y sus envíos.
- `/trazabilidad/lote/:codigo`: el código sin distinguir mayúsculas; trae la producción y la materia prima,
  los envíos y en `otrosMovimientos` las salidas, mermas, vencimientos y ajustes del lote. Un lote que solo
  existe en el stock (cargado como stock inicial) viene sin producción ni materia prima (`id` vacío,
  `amasada` 0); sin lote ni movimientos, `404`.
- `/trazabilidad/sucursal/:id` (hacia atrás): **solo los envíos de Chipería** a esa sucursal, sus lotes de chipa
  y los lotes de materia prima de esos lotes.

## Máquinas y temperaturas (F01–F05)

| Método | Ruta | Cuerpo / consulta | Respuesta |
|---|---|---|---|
| GET | `/lecturas` | `?sector&maquina&desde&hasta&fueraDeRango&conFallas` | `Lectura[]` |
| POST | `/lecturas` | `PedidoLectura` | `Lectura` |
| GET | `/lecturas/:id/foto` | | `{ dataUrl }` |

- `conFallas` = estado `con_fallas` o `fuera_de_servicio`.
- `POST`: la máquina tiene que existir (`404`), ser del sector del operador (`403`) y estar activa (`400`).
  Temperatura entre −60 °C y 300 °C (con un decimal), obligatoria si la máquina tiene rango, salvo
  `fuera_de_servicio` (F02). `fueraDeRango` lo calcula el servidor con `tempMin`/`tempMax` (un lado puede ser
  null). `observacion` y `mantenimiento` hasta 500 caracteres; `mantenimientoPor` exige `mantenimiento`.
- Foto opcional: data URL de un JPEG, PNG o WEBP de verdad (se revisa la firma del archivo), ya achicada en el
  navegador, hasta 1,5 MB. Se guarda en R2 (o en la tabla `archivos` en la demo y las pruebas) como
  `fotos/<id>.<ext>`. `/foto`: el operador solo ve las de su sector (`403`); sin foto, `404`.

### Fallas e incidencias de máquinas · supervisor, admin y el sector de la máquina reportan

| Método | Ruta | Cuerpo / consulta | Respuesta |
|---|---|---|---|
| GET | `/incidencias` | `?sector&maquina&desde&hasta&abiertas` | `Incidencia[]` (la más nueva primero) |
| POST | `/incidencias` | `{ maquinaId, tipo: 'falla' \| 'incidencia', descripcion }` · un sector, solo de sus máquinas (`403`) | `Incidencia` |
| POST | `/incidencias/:id/resolver` | `{ resolucion? }` · supervisor y admin | `Incidencia` (`409 ya_resuelta`) |

- Temperatura fuera de rango: mientras la **última** lectura de una máquina activa esté fuera de rango, `/alertas` devuelve un
  aviso `temperatura_fuera_de_rango` para el sector, el supervisor y el administrador (y va en el correo de cada mañana). Se
  cierra solo cuando se carga una lectura nueva que no esté fuera de rango.
- No es una lectura: no lleva estado ni temperatura. Queda abierta (aviso `incidencia_maquina` en `/alertas`) hasta
  que el supervisor o el administrador la marca como resuelta. Los sectores ven las de sus máquinas.

## Limpieza (G01–G03)

| Método | Ruta | Cuerpo / consulta | Respuesta |
|---|---|---|---|
| GET | `/limpiezas` | `?sector&area&desde&hasta&sinControlar` | `Limpieza[]` (marcas en el orden de la planilla) |
| POST | `/limpiezas` | `PedidoLimpieza` | `Limpieza` |
| POST | `/limpiezas/:id/control` | admin o supervisor · `?enGrupo=1` solo para planillas sin tareas marcadas «No se hizo» (`409 requiere_revision`); las demás se controlan individualmente | `Limpieza` (`409 ya_controlada`) |

- `POST`: el área tiene que existir (`404`), estar activa (`400`) y ser del sector del operador (`403`). El
  administrador indica `sector` cuando el área la cargan varios sectores (`400` si falta).
- Como en la planilla en papel no se dejan cuadros en blanco: **todas** las tareas activas del área se marcan
  una sola vez con `X` (diaria), `XX` (profunda) o `-` (no se hizo); si falta alguna, `400` nombrándola.
  `numero` (hasta 30 caracteres) solo en tareas con `pideNumero` (`400` en las otras) y no se guarda con `-`.
  `comentario` opcional, hasta 500 caracteres.
- `/control` firma el «Controlado por» con auditoría (`controlar`).

## Compras, proveedores y pagos (M10)

Roles: los **sectores** cargan compras de los productos cuya categoría el administrador habilitó para ese sector (solo
cuenta la categoría: la harina es una sola y la compra cualquier sector con «Materia prima»), y ven solo las compras que cargaron (sin pagos ni saldos). **Supervisor y administrador** compran
cualquier producto (y renglones de texto libre, como un flete, que no tocan el stock), gestionan proveedores,
anulan compras sin pagos y consultan saldos y reportes. Solo Administración registra y anula pagos. El cajero no entra.

Cada renglón con producto suma a su stock (movimiento `compra`, en el sector del producto): los de venta directa en
«Venta frente» y la materia prima en «Materia prima». Anular una compra (sin pagos) descuenta ese stock del mismo
depósito; si ya salió de ahí, `409 stock_insuficiente`.
Lo pagado nunca supera el total (trigger `pagos_proveedor_sin_exceso`). Importes en guaraníes enteros.

Sin `reportes.compras`, la creación, el listado y el detalle devuelven `CompraOperativa`: no incluyen `estado`,
`pagado`, `saldo`, `vencida`, `vencimiento` del pago ni `pagos`. El filtro `estado` devuelve 403. Se conservan
los importes de la compra, las anulaciones de stock y los vencimientos de los lotes de cada renglón.

| Método | Ruta | Cuerpo / consulta | Respuesta |
|---|---|---|---|
| GET | `/categorias` | `?todos` (admin/supervisor) | `Categoria[]` con `imagen` (clave de la portada o `null` para usar iniciales) |
| GET | `/categorias/:id/imagen` | con sesión | `{ dataUrl }` o 404 si no hay portada |
| PUT | `/categorias/:id/imagen` | `{ foto }` (data URL JPEG, PNG o WebP, hasta 1,5 MB) · admin y dev | `{ imagen }` con la nueva clave |
| DELETE | `/categorias/:id/imagen` | admin y dev | `{ imagen: null }` |
| POST | `/categorias` | `{ nombre, sectores?: SectorId[] }` · admin | `Categoria` |
| PATCH | `/categorias/:id` | `{ nombre?, activo?, sectores? }` · admin | `Categoria` |
| PATCH | `/productos/:id` | `{ categoriaId: string \| null, codigo?: string }` (además de lo de B01; `codigo` opcional, para buscar) · admin | `Producto` |
| GET | `/proveedores` | `?todos` (quien gestiona) | `Proveedor[]` (`saldo` solo para quien marca pagos) |
| POST | `/proveedores` | `{ nombre, ruc?, telefono?, notas? }` · supervisor y admin | `Proveedor` |
| PATCH | `/proveedores/:id` | `{ nombre?, ruc?, telefono?, notas?, activo? }` · supervisor y admin | `Proveedor` |
| GET | `/proveedores/:id/cuenta` | — · supervisor y admin | `CuentaProveedor` (compras y pagos con el saldo después de cada uno) |
| GET | `/compras/productos` | — | `ProductoCompra[]` (lo que ese usuario puede comprar; la venta directa trae `depositosVenta`: los depósitos de venta que reciben su categoría, Venta frente primero) |
| GET | `/compras` | `?desde&hasta&proveedor&estado=pendiente,parcial,pagada,anulada&sector` | `Compra[]` |
| GET | `/compras/:id` | — | `Compra` con `pagos` (si puede verlos) |
| POST | `/compras` | `PedidoCompra`: `{ proveedorId?, comprobante?, diaCompra?, vencimiento?, nota?, items: [{ productoId? \| detalle?, cantidad, precioUnitario, lote?, vencimiento?, depositoId? }] }`. La venta directa entra en `depositoId` (uno de `depositosVenta`; si no viene, Venta frente o el único que la recibe; otro da 400; la materia prima no lleva `depositoId`); el renglón devuelve `depositoVenta` (su nombre). El mismo producto puede ir en dos renglones si entra en depósitos de venta distintos (repartir entre frente y comedor) o, la materia prima, con lotes distintos; al mismo depósito y lote da 400 «… está dos veces para Venta comedor: juntá las cantidades…». La materia prima de Chipería (`ProductoCompra.loteMP`) exige `vencimiento` (no anterior a la compra ni a hoy) y crea su lote de materia prima (`LoteMP.compraId`) con el lote, la cantidad y el proveedor del renglón. Sin `proveedorId` queda el proveedor fijo «Sin nombre» (`prov-sin-nombre`, no se lista ni se edita). Se guarda siempre pendiente: con `pago` da 400 | `Compra` |
| POST | `/compras/:id/pagos` | Solo `compras.pagar` (Administración). `{ partes: [{ medio, importe, banco? }], diaPago?, nota? }` o `{ importe \| total: true, medio, banco? }`. No se permiten retiros (`desdeCaja: true` → 400) | `Compra` (cada parte es un `PagoProveedor` con el mismo `registro`) |
| POST | `/compras/:id/anular` | `{ motivo }` · supervisor y admin | `Compra` (`409 compra_con_pagos`; `409 lote_mp_usado` si una amasada ya usó su lote de materia prima; si no, ese lote se borra con la compra). Sale lo mismo que entró: un movimiento `compra` negativo por cada entrada, del mismo depósito y lote |
| POST | `/pagos-proveedor/:id/anular` | `{ motivo }` · solo Administración. Ya anulado (también si llegan dos pedidos a la vez): 409 `pago_anulado`, sin otra línea de auditoría | `Compra` |
| GET | `/reportes/compras` | `?desde&hasta` (por defecto, el mes actual) · supervisor y admin | `ReporteCompras` |

Pagos nuevos: `transferencia` de la empresa o `efectivo` de Administración. No se mide el saldo de Administración ni se modifica una caja. Los medios históricos siguen visibles. Avisos en `/alertas` (supervisor y
admin): `compra_por_vencer` (vence en 3 días o menos) y `compra_vencida`.

## Puntos de venta (cajas) · todos ven, solo Dev crea y cambia

Mati, 2026-12-18, migración 0034. Hay varios de cada tipo (hoy Frente, Comedor 1 y Comedor 2). Cada punto es una caja
con su apertura, arqueos y cierre (como mucho una abierta por punto). El **tipo** (`frente` o `comedor`) decide el precio
(`precioVenta` o `precioComedor`), el depósito del que descuenta (Venta frente o Venta comedor) y el talonario; el
comedor tiene además mesas y pesaje. El id empieza con el tipo (`frente`, `comedor`, `comedor-2`…): `tipoDePunto(id)`.
Amandau no es un punto de venta del sistema.

| Método | Ruta | Qué hace |
|---|---|---|
| GET | `/puntos-venta` | `PuntoVenta[]`: `{ id, nombre, tipo, activo, orden, cajaAbierta }`, también los desactivados. |
| POST | `/puntos-venta` | Dev. `{ nombre, tipo }` → id `tipo` o `tipo-N` (el número que sigue). Nombre repetido: `409`. |
| PATCH | `/puntos-venta/:id` | Dev. `{ nombre?, activo? }`. El tipo no cambia. No se desactiva con la caja abierta ni la última activa (`409`). |

Las rutas de caja, ventas y `/stock/caja` eligen la caja con `?punto=<id>`. `Caja` trae `punto`, `puntoNombre` y `tipo`.
Mesas (`/mesas/:id/items` y `/mesas/:id/pagos`): con `?punto=` (una caja del comedor) o, sin él, la primera caja del
comedor abierta de quien pide. Cada pago parcial queda en la caja que lo cobró (`mesa_pagos.caja_id`) y la mesa se
termina de cobrar en esa misma caja (`409 mesa_en_otra_caja`). Al cerrar una caja del comedor, sus mesas sin pagos pasan a
otra caja del comedor abierta; con pagos parciales en su cajón, no cierra.

## Caja, ventas y facturas (M11–M13) · cajero, caja comedor (y admin, que no vende)

Cada punto (`Caja.punto`) tiene como máximo una apertura vigente. El vendedor opera los puntos que tiene asignados;
el administrador elige con `?punto=<id>`. Sin caja abierta no se vende. Los pagos a proveedores, sueldos y demás
gastos no salen de las cajas. Administración puede consultar los importes esperados por medio de pago, incluso
si cerró el vendedor sin contar. Solo el efectivo suma el fondo inicial al cobro neto. Los movimientos históricos
se conservan en el desglose de su caja. Una caja cerrada no se toca (trigger
`CAJA_CERRADA`). Cada producto tiene un precio por caja: `precioVenta` (caja del frente) y `precioComedor` (caja del comedor; migración 0030).
Sin precio en una caja, esa caja no lo vende; cualquier tipo con precio se vende, también la materia
prima como la leche. También lleva `iva` (0, 5 o 10). Toda venta descuenta del depósito «Venta frente», o de «Venta comedor» en la caja del comedor (la materia prima, de
«Materia prima»; movimiento `venta`), sin frenarse nunca; en Chipería, por lote, el más viejo primero
(lo que no alcanza sale sin lote). Solo el **cajero** y la **caja del comedor** registran ventas (`ventas.registrar`); el administrador opera la
caja, ve las ventas, anula cualquiera (`ventas.anular`, solo él) y factura, pero no vende. Las cajas anulan solo su
última venta durante 5 minutos (`ventas.anular_propia`); en el frente, como máximo hasta la venta siguiente. El supervisor no entra. Cuánto dinero debería haber en una caja lo sabe solo administración (`caja.arquear`): el vendedor la recibe sin importes, no la arquea y la cierra marcando la hora. Nadie carga ingresos ni retiros a mano en la caja.

Anular un movimiento histórico pide `motivo` (queda en `MovimientoCaja.motivoAnulacion`) y un arqueo o cierre de Administración sin `contado`
responde `400` «Cargá cuánto efectivo contaste.» (I10); un descuento o una venta de Gs. 0 piden `motivoDescuento` y el
descuento no puede pasar el total (I12). `Caja.cantidadVentas` cuenta las ventas cobradas (sin anuladas ni de Gs. 0, que
van en `ventasSinCobro`), igual que `ventas.cantidad` del reporte detallado. Una caja del comedor no se cierra con pagos
parciales de esa caja sin resolver. Las mesas abiertas sin pagos pueden pasar a otra caja del comedor abierta.

| Método | Ruta | Cuerpo / consulta | Respuesta |
|---|---|---|---|
| GET | `/caja` | — | `Caja \| null` (la abierta; `deOtroDia: true` si se abrió un día anterior). Con `caja.arquear` (administración) trae totales por medio, lo esperado, movimientos y arqueos; el vendedor recibe `CajaSinImportes`: quién la abrió y cuándo, sin ningún importe |
| POST | `/caja/abrir` | `{ fondoInicial }` | `Caja` o `CajaSinImportes`, según quién pide (`409` si ya hay una abierta) |
| POST | `/caja/movimientos` | — | `403` siempre: en la caja no se cargan ingresos ni retiros a mano (los pagos van desde y hacia administración) |
| POST | `/caja/movimientos/:id/anular` | `{ motivo }` (solo los cargados a mano que hayan quedado) · `caja.arquear` | `Caja` |
| POST | `/caja/arqueos` | `{ contado, nota? }` (arqueo parcial, sin cerrar) · `caja.arquear` | `Caja` |
| POST | `/caja/cerrar` | Vendedor: `{ contado }`; no ve el esperado. Administración: `{ contado, nota?, cajaId?, esperadoEfectivo? }`. No confirma la recepción. | `Caja` cerrada con `diferencia`, o `CajaSinImportes` |
| GET | `/cajas` | `?desde&hasta` · admin | `Caja[]` |
| GET | `/cajas/:id` | — · `caja.arquear` | `Caja` |
| PATCH | `/cajas/:id/revision` | Admin y Dev (`caja.revisar`). Para confirmar recepción: `{ revisada: true, confirmada: true, entregado }`. Para volver a pendientes: `{ revisada: false }`. | `Caja`; una recepción no cambia el efectivo declarado al cierre. |
| GET | `/ventas/productos` | `?punto` | `ProductoVenta[]` activos con precio de esa caja, `categoriaId`, referencia `imagen` y `stock` de su depósito. El frente excluye los productos por kilo. |
| POST | `/ventas/clientes` | `?punto` · `{ buscar }` | Vendedor de Frente o Comedor: hasta 12 coincidencias por nombre y/o RUC del padrón y de ventas no anuladas de ese punto. Desde dos caracteres; devuelve nombre, RUC y dirección, sin el historial. |
| POST | `/ventas/clientes/nuevo` | `?punto` · `{ nombre, ruc }` | Alta independiente del cobro en un punto autorizado y activo. RUC/CI único sin puntos, espacios ni guiones. `409` para duplicados o el documento `1` (Varios). |
| GET | `/ventas` | Administración: `?caja&cajaDe&usuario&desde&hasta`. Vendedor: solo las últimas 5 de la caja abierta de su punto (no elige otra) | `Venta[]`; a las cajas, `anulableHasta` (ISO) en la venta que pueden anular ellas y `null` en las demás |
| GET | `/ventas/:id` | — | `Venta` |
| POST | `/ventas` | `PedidoVenta`: `{ items: [{ productoId, cantidad } \| { productoId: <producto por kilo>, pesoGramos }], descuento?, motivoDescuento?, medio \| pagos: [{ medio, importe, banco?, chequeNumero? }], recibido?, vuelto?, clienteNombre?, clienteRuc? }` (`pagos`: partes positivas, con el efectivo neto solo si es positivo; `recibido`: efectivo entregado; `vuelto`: cambio total en efectivo, obligatorio si los otros medios superan la venta. El servidor valida el vuelto y registra el exceso como efectivo negativo, sin reducir el cheque o la transferencia; `pesoGramos`: lo que marca la balanza, que ya descuenta el plato (el sistema no resta tara); queda un renglón por plato con `pesoGramos`, cantidad 1 y el precio del kilo de ese producto; solo en la caja del comedor y solo para productos por kilo: `400` «… se vende por unidad, no por peso» si no lo es) | `Venta` · solo cajero y caja comedor (`409 caja_de_otro_dia` si la caja abierta es de un día anterior: «Esta caja se abrió el 09/12. Cerrala (contá el efectivo) y abrí una nueva para vender hoy.») |
| POST | `/ventas/:id/anular` | `{ motivo }` (solo con la caja abierta, si no `409 caja_cerrada`; devuelve el stock al mismo depósito y lote y anula la factura; ya anulada: `409 venta_anulada`, el stock vuelve una sola vez aunque lleguen dos pedidos a la vez) · admin, cualquier venta; cajero y caja comedor (`ventas.anular_propia`), solo la última venta que registraron ellos en su caja (contando las anuladas: anulada la última, la anterior no pasa a ser anulable) y dentro de los 5 minutos; si no, `403` «Solo podés anular tu última venta durante 5 minutos. Pedile al administrador que la anule.». En el frente además tiene que ser la última venta de la caja: cualquier venta nueva en esa caja termina la oportunidad (`403` «Solo podés anular la última venta de la caja durante 5 minutos. Pedile al administrador que la anule.»). Una venta de mesa se anula entera y la mesa no se reabre. Los demás roles: `403` «…la anula el administrador: pedíselo.» | `Venta` |
| GET | `/factura/config?talonario=` | — (`frente`, `comedor` o `chipasticks`; sin decir, `comedor`) | `ConfigFactura` del talonario (timbrado, vigencia, prefijo, primer y último número y posiciones en mm; la hoja es siempre oficio 216 × 330 mm con original y duplicado) |
| GET | `/factura/proxima?talonario=` | — · admin | `{ numero, numeroCompleto }`: la próxima factura que va a salir de ese talonario |
| PUT | `/factura/config?talonario=` | `ConfigFactura` · admin | `ConfigFactura` |
| GET | `/factura/usos` | — | `UsosFactura`: qué talonario usa la caja del frente, la del comedor, Chipitas (sus envíos) y los envíos de los demás sectores |
| PUT | `/factura/usos` | `{ frente?, comedor?, chipitas?, envios? }` · admin | `UsosFactura` |
| GET | `/ventas/:id/factura` | — | `{ venta, config }` para mostrar e imprimir, sin registrar nada (M8: la venta queda «facturada» recién con el POST, al confirmar «Imprimir») |
| POST | `/ventas/:id/factura` | — | `{ venta, config }`: la primera vez la registra con el talonario de su caja (número solo interno: no se controla la numeración de las hojas); después cuenta reimpresiones (mismo talonario) |
| GET | `/envios/hoy` | `?sector` · `stock.mover` | `EnvioHoy[]` · una fila por envío del día en Paraguay, con número de factura si ya se emitió |
| GET | `/envios/:id/factura` | — · quien mueve stock o factura | `{ venta, config }` sin registrar (como `GET /ventas/:id/factura`) |
| POST | `/envios/:id/factura` | — · quien mueve stock o factura | `{ venta, config }`: factura del envío a sucursal (a nombre de la sucursal, precio de venta de cada producto), de Chipitas con su talonario (ChipaSticks), de los demás con el de envíos (Chipa Tía) |

### Mesas y pesaje de la caja del comedor (migración 0028) · caja comedor (el admin mira)

Buffet por kilo, autoservicio, sin mozos ni comandas. Se pesan tres productos por kilo (Mati, 10/12), que la migración
0028 crea con la marca `productos.por_kilo = 1` (Cocina y buffet, categoría Buffet, unidad kg, sin stock):
`prod-kilo-buffet` «Buffet general» (Gs. 75.000 el kilo), `prod-kilo-asados` «Buffet Asados» (Gs. 110.000) y
`prod-kilo-ensaladas` «Ensaladas» (Gs. 40.000). El precio del kilo es el `precioComedor` de cada uno (se cambia en
Productos). No hay tara en el sistema: la balanza ya descuenta el plato (el cajero la pone antes de pesar) y el peso
que se escribe es el final (no hay conexión con la balanza). Cada renglón de una mesa puede ser de un `comensal` (texto; vacío = de la mesa). Los
pagos parciales quedan en la cuenta; al completar el total se registra **una** venta con todos los renglones (cada
plato con `pesoGramos`, `comensal`) y todas las partes de cobro (`Venta.mesa` = nombre de la mesa), se descuenta de
«Venta comedor» lo que va por unidad y la mesa queda libre. Todo pide la caja del comedor abierta (`409 caja_cerrada`).
Si la caja del comedor quedó abierta de un día anterior, `POST /mesas/:id/items` responde `409 caja_de_otro_dia`; las
mesas que quedaron abiertas se corrigen, se liberan y se cobran igual (para poder cerrar), y esa venta lleva el `dia` de
la caja.
Ver: `mesas.operar` (caja comedor) o el administrador; cargar y cobrar: solo `mesas.operar`.

| Método | Ruta | Cuerpo / consulta | Respuesta |
|---|---|---|---|
| GET | `/comedor/config` | — | `ConfigComedor`: `{ productos: [{ id, nombre, precioKilo, iva, activo }] }` (los productos por kilo, en su orden) |
| GET | `/mesas` | `?todas=1` (también las desactivadas) | `Mesa[]` (con `cuenta` abierta: total, pagado, renglones, comensales, o `null` si está libre) |
| POST | `/mesas` | `{ nombre }` · dev | `Mesa` (`409 nombre_repetido`) |
| PATCH | `/mesas/:id` | `{ nombre?, activa? }` · dev | `Mesa` (`409 mesa_ocupada` si se desactiva con la cuenta abierta) |
| GET | `/mesas/:id/cuenta` | — | `CuentaMesa \| null` (renglones, pagos, `porComensal` con lo que debe cada uno, `sinAsignar`, `falta`) |
| POST | `/mesas/:id/items` | `{ productoId, pesoGramos, comensal? }` (plato: un producto por kilo y lo que marca la balanza, ya sin el plato; sin `productoId`: `400` «Elegí qué se pesa…») o `{ productoId, cantidad?, comensal? }` (por unidad; un producto por kilo sin peso: `400`) | `CuentaMesa` (abre la cuenta si la mesa estaba libre) |
| POST | `/mesas/:id/items?punto=…` | Desde Caja: `{ items, cuentaId, subtotal }`, de 1 a 100 renglones como arriba, `cuentaId` es `null` para mesa libre | `CuentaMesa`; agrega todo junto sin cobrar. Si cambia la cuenta o el importe, `409` sin agregar nada. |
| PATCH | `/mesas/:id/items/:item` | `{ comensal }` | `CuentaMesa` (`409 ya_pagado` si ese comensal ya pagó lo suyo) |
| POST | `/mesas/:id/items/:item/quitar` | — | `CuentaMesa` (queda en el registro de cambios; `409 ya_pagado` como arriba) |
| POST | `/mesas/:id/liberar` | — (solo sin renglones ni pagos) | `Mesa` |
| POST | `/mesas/:id/pagos` | `{ cuentaId, itemIds?, comensal?, descuento?, motivoDescuento?, medio \| pagos, recibido?, vuelto?, clienteNombre?, clienteRuc?, clienteDireccion? }`. Al facturar, descuento en Gs. con motivo sobre el saldo o los ítems elegidos. Los pagos parciales por comensal no admiten descuento. Vuelto como en `/ventas`. | `ResultadoPagoMesa`: `{ cuenta, venta }`. La cuenta queda abierta si hay consumos pendientes. Un pago parcial no genera venta. |
| POST | `/mesas/:id/pagos/:registro/anular` | `{ motivo }` (pago parcial, con la mesa abierta) | `CuentaMesa` |

## Ingresos y egresos, gastos fijos y sueldos (M14) · admin (el supervisor ve solo pagos a proveedores)

El resultado y sus series por día, categoría y medio solo incluyen ventas netas de todas las cajas menos pagos a proveedores.
Se excluyen anulaciones y fondos iniciales. Los registros manuales, gastos fijos y sueldos se consultan por separado,
sin afectar los totales ni las cajas (`desdeCaja: true` → 400). Los pagos de sueldos se atribuyen a la fecha del pago;
los pendientes se calculan por mes hasta la fecha de corte, nunca antes del alta. Sin cierres arqueados, `diferenciasCaja` es `null`.

| Método | Ruta | Cuerpo / consulta | Respuesta |
|---|---|---|---|
| GET | `/ie` | `?desde&hasta` | `ResumenIE` (supervisor: `soloProveedores`) |
| GET | `/ie/categorias` | — | `{ ingreso: string[], egreso: string[] }` |
| POST | `/ie` | `{ tipo, dia?, concepto, categoria, importe, medio? }` · admin | movimiento |
| POST | `/ie/:id/anular` | `{ motivo }` · admin | movimiento |
| GET | `/gastos-fijos` | `?periodo=AAAA-MM` · admin | `GastoFijoMes[]` (con pagado o no ese mes) |
| POST | `/gastos-fijos` | `{ nombre, categoria?, importe, diaDelMes, esSueldo? }` · admin | `GastoFijo` |
| PATCH | `/gastos-fijos/:id` | `{ nombre?, categoria?, importe?, diaDelMes?, activo? }` · admin | `GastoFijo` |
| POST | `/gastos-fijos/:id/pagar` | `{ periodo, importe?, medio, dia? }` · admin | movimiento (`409 ya_pagado`) |
| GET | `/reportes/detallado` | `?desde&hasta` · admin · hasta 10 años | `ReporteDetallado` (ventas, cajas, I/E, sueldos, gastos fijos, compras) |

Avisos nuevos en `/alertas`: `caja_sin_cerrar` (caja abierta de un día anterior) y `gasto_fijo_pendiente` (vencido sin pagar, admin).
Con `?sector` (la vista de un sector, también para el administrador) `/alertas` trae solo los avisos de ese sector: sin
gastos fijos, caja ni pagos a proveedores (revisión 2026-11-30, M3). `POST /ie` sin categoría: `400` con la lista de
categorías («Elegí una categoría: Servicios (luz, agua, internet), Alquiler, …»).

## Reportes (H01–H04) · admin y supervisor (el correo, solo admin)

| Método | Ruta | Cuerpo / consulta | Respuesta |
|---|---|---|---|
| GET | `/reportes` | `?desde&hasta&sector` | `Reporte`. En `salidas` no cuentan las reversas: ni las compras anuladas (movimientos `compra`), ni las ventas anuladas, ni las correcciones de producción, ni las transferencias |
| GET | `/reportes/serie` | `?desde&hasta` | `SerieReporte` |
| POST | `/reportes/enviar` | `{ periodo? }` | `ResumenCorreo` |

- `/reportes`: sin fechas, el día de hoy; con solo `desde`, ese día. Hasta 1100 días por pedido (unos tres años;
  `400` si es más). `stock` es el stock actual, no el del período; `salidas` es lo que salió del frío en el
  período por sector y tipo, en unidades positivas; `lotesChipa` viene solo sin `sector` o con Chipería.
  Revisión 2026-11-30: las ventas anuladas no cuentan en `salidas` (I1). Cada fila de `stock` y de `salidas` trae
  `unidad` y `materiaPrima`: la materia prima (kg, l…) se muestra aparte y nunca se suma con los productos; su
  salida por producción es «Materia prima usada (kg)» (`nombreSalida` en `src/shared/tipos.ts`, I2). `incidencias`:
  las fallas e incidencias reportadas en el período y las de antes que siguen sin resolver (I3); van en «Máquinas con
  fallas» junto con `maquinasConFallas` (lecturas), también en el Excel y el correo. Sin montos de plata: lo ve
  también el supervisor.
- `/reportes/serie`: para los gráficos de historial y comparación del Resumen. Mismas reglas de fechas que
  `/reportes` (sin fechas, hoy; hasta 1100 días; `400` si el rango es inválido). Devuelve `dias`, un elemento por
  cada día del rango (también los que no tuvieron nada, en cero) con, por cada sector, `cocinado`, `guardado`
  (unidades guardadas en frío), `enviado` (a sucursales) y `vendido` (sacado a la venta, `salida_venta`), todo en
  unidades positivas. Usa las definiciones de `/reportes`, así que la suma de un rango coincide con
  `totales.unidadesCocinadas`, `unidadesGuardadas`, `unidadesEnviadas` y con la salida `salida_venta` de `salidas`.
  Son dos consultas agrupadas por día y sector, sin importar el largo del rango (`src/server/serie.ts`).
- `/reportes/enviar`: `periodo` `diario` (por defecto), `semanal`, `mensual` u `hoy`. Arma el resumen del período
  que corresponde a hoy, como el envío automático: **diario = ayer**, semanal = de lunes a domingo de la semana
  pasada, mensual = el mes pasado (`rangoResumen` en `src/shared/hora.ts`). `hoy` es solo para la prueba manual
  (el envío automático no lo usa): resumen parcial del día de hoy en hora de Paraguay, con lo cargado hasta ese
  momento; el asunto es `Chipa Tía · Resumen de hoy hasta las HH:MM` y el enlace abre `desde=<hoy>&hasta=<hoy>`. Lo manda con Resend a
  `correoReportes`, con el enlace `<urlPublica>/#/admin/reportes?desde=…&hasta=…`. Nunca falla por el envío:
  devuelve `enviado: false` y el `motivo` (demo, falta el correo, falta `RESEND_API_KEY` o `CORREO_REMITENTE`,
  Resend no lo aceptó o no hubo conexión), con el `asunto` y el `html` para la vista previa.

El Excel (H03, I03) se arma en el navegador con `write-excel-file` a partir de estas respuestas.

## Datos (I01–I05) · solo admin

| Método | Ruta | Cuerpo / consulta | Respuesta |
|---|---|---|---|
| GET | `/config` | | `Configuracion` |
| PATCH | `/config` | `Partial<Configuracion>` | `Configuracion` |
| GET | `/exportar` | | `Exportacion` |
| GET | `/copias` | | `Copia[]` (la más nueva primero, hasta 500) |
| POST | `/copias` | | `Copia` (copia manual ahora) |
| GET | `/copias/:clave` | | el JSON de la copia, como descarga |
| GET | `/auditoria` | `?tabla&desde&hasta&pagina` | `PaginaAuditoria` (`registros`, `total`, `paginas`: 50 por página). Sin `pagina`, `Auditoria[]` hasta 500 por compatibilidad. |

- `/config`: `correoReportes` acepta hasta 5 correos separados por coma (se guardan en minúsculas y sin
  repetir); `urlPublica` tiene que ser `http(s)://`, sin usuario ni contraseña, y se guarda sin `?…`, `#…` ni la
  barra final. Vacío o `null` lo borra. Auditoría por cada valor que cambia.
- `/exportar`: todas las tablas (también las que agregue una migración nueva) salvo `sesiones`; `usuarios`
  sale sin `clave_hash` y `archivos` sin `datos` (el contenido de fotos y copias).
- Copias (I05): la misma exportación guardada aparte (R2, o la tabla `archivos` en la demo) con la clave
  `copias/AAAA-MM-DDTHHMMSS.json` (día y hora de Paraguay; `-2`, `-3`… si coinciden en el segundo). La manual
  deja auditoría. `/copias/:clave` acepta la clave con o sin `copias/` y codificada o no; responde con
  `Content-Disposition: attachment`.
- `/auditoria`: `desde`/`hasta` se comparan con el día de Paraguay de cada cambio.

La vuelta atrás a cualquier minuto de los últimos 7 días (I02) es D1 Time Travel de Cloudflare
(ver `docs/despliegue.md`): no pasa por esta API.

Tareas automáticas (`src/server/programado.ts`, dos disparadores en `wrangler.jsonc`): `0 9 * * *` (06:00 Paraguay)
manda los resúmenes (diario; semanal los lunes; mensual el día 1), y `30 9 * * 1` (lunes 06:30 Paraguay) hace la
copia semanal (I05) y borra las sesiones vencidas.
