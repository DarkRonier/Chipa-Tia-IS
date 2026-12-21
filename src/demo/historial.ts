// Historial de ejemplo para la demo: dos semanas de trabajo de los cuatro sectores, cargado a través de la
// misma API que usan las pantallas y después corrido a su día y hora (hora de Paraguay). Así los reportes,
// la trazabilidad y los historiales muestran datos desde el primer ingreso.
import { diaPY, sumarDias, diaDeSemana } from '../shared/hora'
import { puestos } from '../shared/plano-mesas'
import type { AreaLimpieza, Marca, Momento, Produccion, StockFila } from '../shared/tipos'
import { crearApp } from '../server/app'
import type { Env } from '../server/entorno'
import { CLAVE_DEMO } from './base'
// Al cambiar estos datos, subí VERSION_EJEMPLO en ./servidor.ts para que los navegadores con la demo abierta los vean.
import type { D1SqlJs } from './d1-sqljs'

const DIAS = 14

async function cargarMesasDemo(d1: D1SqlJs, existentes: { nombre: string }[] = []) {
  const ahora = new Date().toISOString()
  const usados = new Set(existentes.map((m) => m.nombre.toLowerCase()))
  await d1.batch(puestos.slice(existentes.length).map((_, i) => {
    const n = existentes.length + i + 1
    let nombre = `Mesa ${n}`
    let sufijo = 2
    while (usados.has(nombre.toLowerCase())) nombre = `Mesa ${n} (${sufijo++})`
    usados.add(nombre.toLowerCase())
    return d1.prepare('INSERT INTO mesas (id, nombre, orden, activa, creada_en) VALUES (?, ?, ?, 1, ?)')
      .bind(`mesa-demo-${n}`, nombre, n, ahora)
  }))
}

/** Ampliar solo la demo anterior, sin reiniciar el historial ni repoblar bases vaciadas. */
export async function completarMesasDemo(d1: D1SqlJs) {
  const { results } = await d1.prepare('SELECT id, nombre, orden FROM mesas ORDER BY orden').all<{ id: string; nombre: string; orden: number }>()
  if (results.length !== 8 || results.some((m, i) => m.id !== `mesa-demo-${i + 1}` || m.orden !== i + 1)) return false
  await cargarMesasDemo(d1, results)
  return true
}

/** Números pseudoaleatorios repetibles, para que la demo sea siempre igual. */
function azar(semilla: number) {
  return () => {
    semilla |= 0
    semilla = (semilla + 0x6d2b79f5) | 0
    let t = Math.imul(semilla ^ (semilla >>> 15), 1 | semilla)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** "2026-10-09" + 7.5 h en Paraguay (UTC−3) → ISO en UTC. */
const fechaISO = (dia: string, horas: number) =>
  new Date(Date.parse(`${dia}T00:00:00-03:00`) + Math.round(horas * 3600) * 1000).toISOString()

export async function cargarHistorialDemo(d1: D1SqlJs): Promise<void> {
  const app = crearApp()
  const env: Env = { DB: d1, MODO_DEMO: '1' }
  const r = azar(20261009)
  const entre = (a: number, b: number) => a + Math.floor(r() * (b - a + 1))

  async function pedir<T>(token: string, metodo: string, ruta: string, cuerpo?: unknown): Promise<T> {
    const res = await app.fetch(
      new Request(`http://demo.local/api${ruta}`, {
        method: metodo,
        headers: { Authorization: `Bearer ${token}`, ...(cuerpo === undefined ? {} : { 'Content-Type': 'application/json' }) },
        body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
      }),
      env,
    )
    const datos = await res.json()
    if (!res.ok) throw new Error(`${metodo} ${ruta}: ${JSON.stringify(datos)}`)
    return datos as T
  }

  async function entrar(usuario: string): Promise<string> {
    const res = await app.fetch(
      new Request('http://demo.local/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usuario, clave: CLAVE_DEMO }),
      }),
      env,
    )
    return ((await res.json()) as { token: string }).token
  }

  const sql = (consulta: string, ...params: (string | number | null)[]) => d1.db.run(consulta, params)

  // Solo las cámaras de frío llevan máquinas en los datos de ejemplo.
  sql("UPDATE depositos SET maquina_id = 'maq-cocina-2' WHERE id = 'frio'")
  sql("UPDATE depositos SET maquina_id = 'maq-chiperia-1' WHERE id = 'c2'")

  /**
   * Corre una acción de la API y lleva al día y hora indicados todo lo que creó.
   * Lo nuevo se reconoce porque su fecha es posterior a la marca tomada antes de la acción.
   * Lo de hoy que todavía no pasó (por la hora) no se carga: devuelve null.
   */
  async function el<T>(dia: string, horas: number, accion: () => Promise<T>): Promise<T | null> {
    const fecha = fechaISO(dia, horas)
    if (fecha > new Date(Date.now() - 60_000).toISOString()) return null
    const marca = new Date(Date.now() - 1).toISOString()
    const res = await accion()
    for (const tabla of ['producciones', 'movimientos', 'lecturas', 'limpiezas', 'compras', 'pagos_proveedor']) {
      sql(`UPDATE ${tabla} SET fecha = ?, dia = ? WHERE fecha >= ?`, fecha, dia, marca)
    }
    sql('UPDATE limpiezas SET controlado_en = ? WHERE controlado_en >= ?', fecha, marca)
    sql('UPDATE producciones SET corregido_en = ? WHERE corregido_en >= ?', fecha, marca)
    // La auditoría guarda también fechas dentro del antes/después (por ejemplo, cuándo se controló).
    const nuevas = d1.db.exec('SELECT id, antes, despues FROM auditoria WHERE fecha >= ?', [marca])[0]?.values ?? []
    const correr = (texto: unknown) =>
      typeof texto === 'string' ? texto.replace(/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z/g, (f) => (f >= marca ? fecha : f)) : texto
    for (const [id, antes, despues] of nuevas) {
      sql('UPDATE auditoria SET fecha = ?, antes = ?, despues = ? WHERE id = ?', fecha, correr(antes) as string | null, correr(despues) as string | null, id as string)
    }
    // Lotes de proveedor (PPP-AAMMDD-N): se numeraron con el día de hoy; pasan al día que corresponde.
    const codigos = (d1.db.exec('SELECT DISTINCT codigo FROM lotes_mp WHERE creado_en >= ? AND codigo IS NOT NULL', [marca])[0]?.values ?? [])
      .map((x) => x[0] as string)
    for (const codigo of codigos) renombrarLoteProveedor(codigo, dia)
    sql('UPDATE lotes_mp SET fecha_ingreso = ? WHERE creado_en >= ?', dia, marca)
    sql('UPDATE lotes_mp SET creado_en = ? WHERE creado_en >= ?', fecha, marca)
    return res
  }

  /** El lote de proveedor se numeró con el día de hoy: se renombra con el del día que corresponde. */
  function renombrarLoteProveedor(codigo: string, dia: string) {
    const fila = d1.db.exec('SELECT proveedor_id, numero FROM lotes_proveedor WHERE codigo = ?', [codigo])[0]?.values[0]
    if (!fila) return
    const [proveedorId, numero] = fila as [string, number]
    const prefijo = codigo.slice(0, 3)
    let nuevo: string
    if (numero === 0) {
      nuevo = `${prefijo}-${dia.slice(2).replaceAll('-', '')}`
      if (nuevo !== codigo) {
        sql('DELETE FROM lotes_proveedor WHERE codigo = ?', codigo)
        sql('INSERT OR IGNORE INTO lotes_proveedor (codigo, proveedor_id, dia, numero) VALUES (?, ?, ?, 0)', nuevo, proveedorId, dia)
      }
    } else {
      const n = ((d1.db.exec('SELECT COALESCE(MAX(numero), 0) + 1 FROM lotes_proveedor WHERE proveedor_id = ? AND dia = ? AND codigo <> ?', [proveedorId, dia, codigo])[0]
        ?.values[0][0] as number) ?? 1)
      nuevo = `${prefijo}-${dia.slice(2).replaceAll('-', '')}-${n}`
      sql('UPDATE lotes_proveedor SET codigo = ?, dia = ?, numero = ? WHERE codigo = ?', nuevo, dia, n, codigo)
    }
    sql('UPDATE lotes_mp SET codigo = ? WHERE codigo = ?', nuevo, codigo)
    sql('UPDATE movimientos SET lote = ? WHERE lote = ?', nuevo, codigo)
    sql('UPDATE compra_items SET lote = ? WHERE lote = ?', nuevo, codigo)
  }

  /** El lote se numeró con la fecha de hoy: se renombra con la del día que corresponde (CH, CS o PN). */
  function renombrarLote(p: Produccion | null, dia: string): string | null {
    if (!p?.lote) return null
    const amasada = (d1.db.exec('SELECT COALESCE(MAX(amasada), 0) + 1 FROM lotes_chipa WHERE dia = ? AND sector = ? AND id <> ?', [dia, p.sector, p.lote.id])[0]
      ?.values[0][0] as number) ?? 1
    const codigo = `${p.lote.codigo.slice(0, 2)}-${dia.slice(2).replaceAll('-', '')}-${amasada}`
    sql('UPDATE lotes_chipa SET codigo = ?, dia = ?, amasada = ? WHERE id = ?', codigo, dia, amasada, p.lote.id)
    sql('UPDATE movimientos SET lote = ? WHERE lote = ?', codigo, p.lote.codigo)
    return codigo
  }

  const t = {
    admin: await entrar('admin'),
    supervisor: await entrar('supervisor'),
    chiperia: await entrar('chiperia'),
    chipitas: await entrar('sticks'),
    panaderia: await entrar('panaderia'),
    cocina: await entrar('cocina'),
  }
  const hoy = diaPY()
  const inicio = sumarDias(hoy, -DIAS)

  // ---------- Arranque: configuración, stock inicial (D07) y materia prima (E01) ----------
  const url = typeof location === 'undefined' ? 'https://darkronier.github.io/Chipa-Tia-IS' : location.href.split('#')[0].replace(/\/$/, '')
  await pedir(t.admin, 'PATCH', '/config', { correoReportes: 'administracion@chipatia.com.py', urlPublica: url }).catch(() => undefined)
  await el(inicio, 6, async () => {
    for (const [productoId, cantidad] of [['prod-cocina-10', 24], ['prod-cocina-15', 10], ['prod-cocina-04', 18]] as const) {
      await pedir(t.admin, 'POST', '/ajustes', { sector: 'cocina', productoId, tipo: 'stock_inicial', cantidad, motivo: 'Stock existente al empezar a usar el sistema' })
    }
  })
  // M11: precios de venta, para poder vender en la demo con el usuario cajero. Cada caja tiene su precio (frente,
  // comedor); null = esa caja no lo vende.
  for (const [productoId, precioVenta, precioComedor] of [
    ['prod-chiperia-01', 3000, null], ['prod-chiperia-02', 3500, null], ['prod-chiperia-03', 4000, null], ['prod-chiperia-04', 4500, null],
    ['prod-chiperia-05', 5000, null], ['prod-chipitas-01', 6000, null], ['prod-panaderia-01', 1000, null], ['prod-cocina-04', 5000, null],
    ['prod-cocina-10', 6000, null], ['prod-cocina-15', 7000, null],
    // Cocidos: los venden las dos cajas, el comedor un poco más caro. El menú del buffet, solo el comedor.
    ['prod-cocina-02', 6000, 7000], ['prod-cocina-03', 4000, 5000], ['prod-cocina-25', null, 35000], ['prod-cocina-26', null, 15000],
  ] as const) {
    await pedir(t.admin, 'PATCH', `/productos/${productoId}`, { precioVenta, precioComedor })
  }
  // Productos de compra: materias primas y venta directa (lo elaborado no se compra).
  const deCompra = new Map<string, string>()
  // Sin categoría, la materia prima va sola a «Materia prima».
  for (const [sector, nombre, unidad, tipo, precioVenta, categoriaId, precioComedor = precioVenta] of [
    ['chiperia', 'Queso Paraguay', 'kg', 'materia_prima', null, null], ['chiperia', 'Almidón de mandioca', 'kg', 'materia_prima', null, null],
    ['panaderia', 'Harina 000', 'kg', 'materia_prima', null, null], ['cocina', 'Carne fileteada', 'kg', 'materia_prima', null, null],
    // Materia prima que también se vende en caja (sale del depósito Materia prima).
    ['cocina', 'Leche entera 1 L', 'unidades', 'materia_prima', 9000, null, null],
    ['cocina', 'Gaseosa 500 ml', 'unidades', 'reventa', 8000, 'cat-bebidas'], ['cocina', 'Cerveza 1 L', 'unidades', 'reventa', 15000, 'cat-bebidas'],
    ['cocina', 'Agua 500 ml', 'unidades', 'reventa', 5000, 'cat-bebidas'],
    ['cocina', 'Helado Amandau 1 L', 'unidades', 'reventa', 35000, 'cat-amandau', null], ['cocina', 'Cucurucho Amandau', 'unidades', 'reventa', 8000, 'cat-amandau', null],
    // Postre: 7.000 en el frente y 8.000 en el comedor (cada caja descuenta de su depósito).
    ['cocina', 'Flan casero', 'unidades', 'elaborado', 7000, 'cat-postres', 8000],
  ] as const) {
    const p = await pedir<{ id: string }>(t.admin, 'POST', '/productos', {
      sector, nombre, unidad, tipo, precioVenta, precioComedor, categoriaId,
    })
    deCompra.set(nombre, p.id)
  }
  await cargarMesasDemo(d1)
  // Stock de Venta comedor (buffet y bebidas), para que la caja del comedor pueda vender en la demo. El menú del
  // buffet («plato del día», «guarnición») no lleva stock: solo registra lo vendido.
  await el(inicio, 6.2, async () => {
    for (const [productoId, cantidad] of [
      ['prod-cocina-02', 40], ['prod-cocina-03', 40], [deCompra.get('Flan casero')!, 24],
      [deCompra.get('Gaseosa 500 ml')!, 48], [deCompra.get('Cerveza 1 L')!, 24], [deCompra.get('Agua 500 ml')!, 36],
    ] as const) {
      await pedir(t.admin, 'POST', '/ajustes', {
        sector: 'cocina', productoId, depositoId: 'comedor', tipo: 'stock_inicial', cantidad, motivo: 'Stock existente al empezar a usar el sistema',
      })
    }
  })
  // M10: proveedores. Qué categorías compra cada sector viene de la migración 0021.
  // Cada proveedor con su código de 3 letras para los lotes (Mati, 2026-12-18): LAC-AAMMDD-1.
  const proveedor = async (nombre: string, codigo: string, ruc: string, telefono: string, notas = '') =>
    (await pedir<{ id: string }>(t.admin, 'POST', '/proveedores', { nombre, codigo, ruc, telefono, notas })).id
  const tatiana = await proveedor('Lácteos Tatiana', 'LAC', '80023456-1', '0981 222 333', 'Queso Paraguay fresco y leche. Entrega martes y viernes.')
  const molinos = await proveedor('Molinos del Sur', 'MOL', '80034567-2', '0971 444 555', 'Harina 000 y 0000 en bolsas de 25 y 50 kg.')
  const bebidas = await proveedor('Distribuidora Central', 'DIC', '80045678-3', '021 600 700', 'Gaseosas, agua y jugos. Pedido mínimo: 5 cajones.')
  const codipsa = await proveedor('Codipsa', 'COD', '80056789-4', '0983 111 222', 'Almidón de mandioca en bolsas de 25 kg.')
  const donCayo = await proveedor('Lácteos Don Cayo', 'LDC', '80090123-8', '0976 555 666', 'Leche, manteca y queso Paraguay. Paga a 15 días.')
  const frigorifico = await proveedor('Frigorífico San Lorenzo', 'FRI', '80067890-5', '021 580 900', 'Carne vacuna y de cerdo. Pedido por WhatsApp hasta las 16:00.')
  // Más proveedores de ejemplo (sin compras), para que la lista se vea como en un negocio real.
  for (const [nombre, codigo, ruc, telefono, notas] of [
    ['Granja Avícola Itauguá', 'GRA', '80078901-6', '0985 333 444', 'Huevos por maple de 30 y pollo entero.'],
    ['Cervecería del Este', 'CER', '80089012-7', '061 570 300', 'Cerveza en lata y retornable. Pasa los jueves.'],
    ['Mercado 4 · Puesto Doña Rosa', 'MER', '4567890-1', '0991 777 888', 'Verduras, cebolla y locote. Solo contado.'],
    ['Distribuidora Guaraní', 'DIG', '80001234-9', '021 290 450', 'Aceite, azúcar, sal y descartables.'],
  ] as const) await proveedor(nombre, codigo, ruc, telefono, notas)
  const compra = (token: string, dia: string, horas: number, cuerpo: Record<string, unknown>) =>
    el(dia, horas, () => pedir<{ id: string; total: number }>(token, 'POST', '/compras', { diaCompra: dia, ...cuerpo }))
  // M14: un gasto fijo y un sueldo, para que la pantalla de Finanzas tenga algo.
  await pedir(t.admin, 'POST', '/gastos-fijos', { nombre: 'Alquiler del local', categoria: 'Alquiler', importe: 4_500_000, diaDelMes: 5 })
  await pedir(t.admin, 'POST', '/gastos-fijos', { nombre: 'Sueldo de cajera', importe: 2_800_000, diaDelMes: 30, esSueldo: true })
  // Lotes de materia prima: el lote es del proveedor, PPP-AAMMDD-N (siglas, fecha de carga y número de carga del día,
  // hasta 9); sin proveedor, VAR-AAMMDD. La materia prima entra solo con facturas de compra (Mati, 2026-12-20): no hay
  // stock inicial ni carga a mano, así que la demo arranca con las compras del primer día.
  const loteDe = (c: { id: string } | null, nombre: string) =>
    ({ id: d1.db.exec('SELECT id FROM lotes_mp WHERE compra_id = ? AND producto_id = ?', [c!.id, deCompra.get(nombre)!])[0].values[0][0] as string })
  const compraInicial = async (proveedorId: string, comprobante: string, nombre: string, cantidad: number, precioUnitario: number) =>
    loteDe(await compra(t.supervisor, inicio, 6.5, { proveedorId, comprobante, items: [{ productoId: deCompra.get(nombre), cantidad, precioUnitario }] }), nombre)
  const queso1 = await compraInicial(tatiana, '001-002-0004400', 'Queso Paraguay', 120, 32_000)
  const almidon = await compraInicial(codipsa, '001-001-0007210', 'Almidón de mandioca', 1300, 5_200)
  const harina = await compraInicial(molinos, '001-001-0019850', 'Harina 000', 1200, 4_500)
  await compraInicial(frigorifico, '001-004-0002315', 'Carne fileteada', 300, 38_000)
  // El segundo queso entra con una compra de Chipería: su lote se crea solo (E01). La leche del mismo proveedor, en otra
  // factura del mismo día, es su lote -2.
  const compraQueso = await compra(t.chiperia, sumarDias(inicio, 7), 6.5, {
    proveedorId: tatiana, comprobante: '001-002-0004512', vencimiento: sumarDias(inicio, 22),
    items: [{ productoId: deCompra.get('Queso Paraguay'), cantidad: 120, precioUnitario: 32_000 }],
  })
  const queso2 = loteDe(compraQueso, 'Queso Paraguay')
  await compra(t.supervisor, sumarDias(inicio, 7), 9, {
    proveedorId: tatiana, comprobante: '001-002-0004519',
    items: [{ productoId: deCompra.get('Leche entera 1 L'), cantidad: 60, precioUnitario: 6_500 }],
  })
  const compraHarina = await compra(t.panaderia, sumarDias(inicio, 3), 8, {
    proveedorId: molinos, comprobante: '001-001-0019876',
    items: [{ productoId: deCompra.get('Harina 000'), cantidad: 200, precioUnitario: 4_500 }],
  })
  await compra(t.supervisor, sumarDias(hoy, -2), 10, {
    proveedorId: bebidas, comprobante: '001-003-0000731', vencimiento: sumarDias(hoy, 12),
    items: [
      { productoId: deCompra.get('Gaseosa 500 ml'), cantidad: 48, precioUnitario: 5_200 },
      { productoId: deCompra.get('Agua 500 ml'), cantidad: 24, precioUnitario: 2_800 },
    ],
  })
  // La carne la trae el frigorífico de a poco; un día, también una compra chica sin proveedor (lote VAR).
  await compra(t.supervisor, sumarDias(inicio, 1), 7, {
    proveedorId: null, items: [{ productoId: deCompra.get('Carne fileteada'), cantidad: 15, precioUnitario: 38_000 }],
  })
  // La harina ya se pagó; el queso, la mitad; las bebidas siguen pendientes.
  if (compraHarina) await el(sumarDias(inicio, 5), 11, () => pedir(t.supervisor, 'POST', `/compras/${compraHarina.id}/pagos`, { total: true, medio: 'transferencia', diaPago: sumarDias(inicio, 5) }))
  if (compraQueso) await el(sumarDias(inicio, 10), 11, () => pedir(t.supervisor, 'POST', `/compras/${compraQueso.id}/pagos`, { importe: 1_920_000, medio: 'efectivo', diaPago: sumarDias(inicio, 10) }))
  // Una leche comprada sin proveedor (VAR) y un queso que salió malo: el administrador lo bloquea (E07).
  await compra(t.supervisor, sumarDias(hoy, -2), 6.5, {
    proveedorId: null, items: [{ productoId: deCompra.get('Leche entera 1 L'), cantidad: 24, precioUnitario: 6_500 }],
  })
  const quesoMalo = loteDe(await compra(t.supervisor, sumarDias(inicio, 9), 6.5, {
    proveedorId: donCayo, comprobante: '001-001-0003377', items: [{ productoId: deCompra.get('Queso Paraguay'), cantidad: 40, precioUnitario: 31_000 }],
  }), 'Queso Paraguay')
  await el(sumarDias(inicio, 10), 9, () => pedir(t.admin, 'PATCH', `/lotes-mp/${quesoMalo.id}`, { bloqueado: true }))

  const areas = new Map<string, AreaLimpieza[]>()
  for (const s of ['chiperia', 'chipitas', 'panaderia', 'cocina'] as const) {
    areas.set(s, await pedir<AreaLimpieza[]>(t[s], 'GET', '/areas'))
  }

  // ---------- Cada día ----------
  for (let n = DIAS - 1; n >= 0; n--) {
    const dia = sumarDias(hoy, -n)
    const lunes = diaDeSemana(dia) === 0
    const quesoDelDia = n > 7 ? queso1.id : queso2.id

    // Chipería: dos amasadas (E02–E04), envío por lote (E05) y salida a venta.
    const amasada1 = await el(dia, 5.5, () => pedir<Produccion>(t.chiperia, 'POST', '/producciones', {
      turno: 'dia', lotesMP: [{ id: quesoDelDia, cantidad: 3 }, { id: almidon.id, cantidad: 5 }],
      items: [
        { productoId: 'prod-chiperia-01', cocinado: entre(180, 240), guardado: entre(140, 200) },
        { productoId: 'prod-chiperia-03', cocinado: entre(80, 120), guardado: entre(60, 90) },
        { productoId: 'prod-chiperia-09', cocinado: entre(40, 60), guardado: 0 },
      ],
    }))
    const lote1 = renombrarLote(amasada1, dia)
    const amasada2 = await el(dia, 9, () => pedir<Produccion>(t.chiperia, 'POST', '/producciones', {
      turno: 'dia', lotesMP: [{ id: quesoDelDia, cantidad: 3 }, { id: almidon.id, cantidad: 5 }, { id: harina.id, cantidad: 8 }],
      items: [
        { productoId: 'prod-chiperia-02', cocinado: entre(100, 140), guardado: entre(80, 110) },
        { productoId: 'prod-chiperia-05', cocinado: entre(30, 50), guardado: entre(20, 40) },
      ],
    }))
    const lote2 = renombrarLote(amasada2, dia)
    if (lote1 && lote2) {
      await el(dia, 10.5, () => pedir(t.chiperia, 'POST', '/envios', {
        sucursalId: n % 2 ? 'suc-ruta1' : 'suc-centro',
        items: [
          { productoId: 'prod-chiperia-01', lote: lote1, cantidad: 100 },
          { productoId: 'prod-chiperia-02', lote: lote2, cantidad: 50 },
        ],
      }))
      await el(dia, 14, () => pedir(t.chiperia, 'POST', '/salidas', { productoId: 'prod-chiperia-03', lote: lote1, cantidad: 30 }))
    }

    // Cocina: turno día y noche (C01–C02), salida a venta (D02) y envíos (D03).
    await el(dia, 6, () => pedir(t.cocina, 'POST', '/producciones', {
      turno: 'dia',
      items: [
        { productoId: 'prod-cocina-10', cocinado: entre(28, 40), guardado: entre(8, 14) },
        { productoId: 'prod-cocina-15', cocinado: entre(12, 18), guardado: entre(4, 8) },
        { productoId: 'prod-cocina-16', cocinado: entre(15, 25), guardado: 0 },
        { productoId: 'prod-cocina-19', cocinado: entre(10, 16), guardado: 0 },
        { productoId: 'prod-cocina-25', cocinado: entre(30, 45), guardado: 0 },
      ],
      // Lo usado es obligatorio (Mati, 2026-12-18).
      materiaPrima: [{ productoId: deCompra.get('Carne fileteada'), cantidad: entre(6, 9) }, { productoId: deCompra.get('Harina 000'), cantidad: 4 }],
    }))
    await el(dia, 17, () => pedir(t.cocina, 'POST', '/producciones', {
      turno: 'noche',
      items: [
        { productoId: 'prod-cocina-04', cocinado: entre(20, 30), guardado: entre(6, 10) },
        { productoId: 'prod-cocina-07', cocinado: entre(15, 25), guardado: entre(4, 8) },
      ],
      materiaPrima: [{ productoId: deCompra.get('Carne fileteada'), cantidad: entre(3, 5) }, { productoId: deCompra.get('Harina 000'), cantidad: 3 }],
    }))
    await el(dia, 11, () => pedir(t.cocina, 'POST', '/salidas', { productoId: 'prod-cocina-04', cantidad: entre(3, 6) }))
    await el(dia, 12, () => pedir(t.cocina, 'POST', '/envios', {
      sucursalId: ['suc-centro', 'suc-ruta1', 'suc-encarnacion'][n % 3],
      items: [
        { productoId: 'prod-cocina-10', cantidad: entre(4, 6) },
        { productoId: 'prod-cocina-15', cantidad: entre(2, 4) },
      ],
    }))

    // Chipitas y Panadería.
    const prodChipitas = await el(dia, 7, () => pedir<Produccion>(t.chipitas, 'POST', '/producciones', {
      turno: 'dia',
      items: [
        { productoId: 'prod-chipitas-01', cocinado: entre(150, 250), guardado: entre(250, 350) },
        { productoId: 'prod-chipitas-02', cocinado: entre(40, 80), guardado: entre(80, 120) },
      ],
      materiaPrima: [{ productoId: deCompra.get('Almidón de mandioca'), cantidad: entre(15, 25) }, { productoId: deCompra.get('Harina 000'), cantidad: entre(3, 5) }],
    }))
    // Chipitas (CS) y Panadería (PN) también hacen lotes (Mati, 2026-12-18): los envíos salen de su lote.
    const loteCS = renombrarLote(prodChipitas, dia)
    if (loteCS) {
      await el(dia, 13, () => pedir(t.chipitas, 'POST', '/envios', {
        sucursalId: n % 2 ? 'suc-encarnacion' : 'suc-centro',
        items: [{ productoId: 'prod-chipitas-01', lote: loteCS, cantidad: entre(150, 220) }, { productoId: 'prod-chipitas-02', lote: loteCS, cantidad: entre(40, 70) }],
      }))
    }
    const prodPanaderia = await el(dia, 4.5, () => pedir<Produccion>(t.panaderia, 'POST', '/producciones', {
      turno: 'dia',
      items: [
        { productoId: 'prod-panaderia-01', cocinado: entre(300, 450), guardado: 0 },
        { productoId: 'prod-panaderia-02', cocinado: entre(80, 120), guardado: entre(20, 40) },
        { productoId: 'prod-panaderia-03', cocinado: entre(50, 80), guardado: entre(30, 50) },
      ],
      // Panadería anota cuánto usó (obligatorio): sale del depósito Materia prima.
      materiaPrima: [{ productoId: deCompra.get('Harina 000'), cantidad: 12.5 }],
    }))
    const lotePN = renombrarLote(prodPanaderia, dia)
    if (lotePN) {
      await el(dia, 8, () => pedir(t.panaderia, 'POST', '/envios', {
        sucursalId: 'suc-ruta1',
        items: [{ productoId: 'prod-panaderia-02', lote: lotePN, cantidad: entre(10, 20) }],
      }))
    }

    // Temperaturas: inicio y fin de jornada en los equipos fríos; buffet con T° inicial e intermedia (F01–F04).
    const lecturas: [string, string, Momento, number, number][] = [
      ['cocina', 'maq-cocina-1', 'inicio', 2, 4], ['cocina', 'maq-cocina-2', 'inicio', -21, -18], ['cocina', 'maq-cocina-3', 'inicio', -22, -18],
      ['cocina', 'maq-cocina-4', 'inicio', -24, -19], ['cocina', 'maq-cocina-6', 'inicial', 3, 7], ['cocina', 'maq-cocina-7', 'inicial', 65, 72],
      ['chiperia', 'maq-chiperia-1', 'inicio', -22, -18], ['chiperia', 'maq-chiperia-2', 'inicio', -25, -19],
    ]
    for (const [i, [sector, maquinaId, momento, min, max]] of lecturas.entries()) {
      for (const [k, m] of [[0, momento], [1, momento === 'inicial' ? 'intermedia' : 'fin']] as const) {
        let temperatura = entre(min * 10, max * 10) / 10
        // Algunos días un equipo queda fuera de rango (F04).
        const fuera = (n === 3 && i === 0 && k === 1) || (n === 8 && i === 1 && k === 0) || (n === 5 && i === 5 && k === 1) || (n === 1 && i === 6 && k === 1)
        if (fuera) temperatura = i === 0 ? 9 : i === 5 ? 58 : -14
        await el(dia, k ? 18 : 5.2 + i * 0.05, () => pedir(t[sector as 'cocina'], 'POST', '/lecturas', {
          maquinaId, momento: m, estado: 'funciona', temperatura,
          observacion: fuera ? 'Se avisó al encargado y se revisó la puerta.' : '',
        }))
      }
    }
    if (n === 6) {
      await el(dia, 10, () => pedir(t.cocina, 'POST', '/lecturas', {
        maquinaId: 'maq-cocina-5', momento: 'otro', estado: 'con_fallas', temperatura: null,
        observacion: 'Una resistencia no calienta; tarda el doble en cocinar.',
        mantenimiento: 'Cambio de resistencia', mantenimientoPor: 'Electro Bogado (técnico)',
      }))
    }

    // Limpieza por área (G01–G02), con algunas tareas sin hacer y la profunda de los lunes.
    const porSector: [keyof typeof t, string[]][] = [
      ['chiperia', ['chiperia']], ['chipitas', ['chipitas']], ['panaderia', ['panaderia']],
      ['cocina', n % 2 ? ['cocina', 'lavadero'] : ['cocina', 'buffet']],
    ]
    for (const [sector, ids] of porSector) {
      for (const areaId of ids) {
        const area = areas.get(sector)!.find((a) => a.id === areaId)
        if (!area) continue
        const marcas = area.tareas.filter((x) => x.activo).map((x, j) => {
          const marca: Marca = lunes && j % 3 === 0 ? 'XX' : r() < 0.06 ? '-' : 'X'
          return { tareaId: x.id, marca, numero: x.pideNumero ? String(1 + (j % 2)) : null }
        })
        const lim = await el(dia, 15.5, () => pedir<{ id: string }>(t[sector], 'POST', '/limpiezas', {
          areaId, marcas, comentario: marcas.some((m) => m.marca === '-') ? 'Faltó producto de limpieza.' : '',
        }))
        // El supervisor controla las planillas de días anteriores (G03).
        if (lim && n >= 2) await el(dia, 19, () => pedir(t.admin, 'POST', `/limpiezas/${lim.id}/control`))
      }
    }

    // Administración: una merma y un vencimiento (D06), y una corrección de producción (C04).
    if (n === 4) {
      await el(dia, 16, () => pedir(t.admin, 'POST', '/ajustes', {
        sector: 'cocina', productoId: 'prod-cocina-10', tipo: 'merma', cantidad: 2, motivo: 'Se rompieron al sacarlas del freezer',
      }))
      const stockChipa = await pedir<StockFila[]>(t.admin, 'GET', '/stock?sector=chiperia')
      const viejo = stockChipa.find((s) => s.productoId === 'prod-chiperia-02')?.lotes.find((l) => (l.porDeposito.frio ?? 0) > 0)
      if (viejo) {
        await el(dia, 16.2, () => pedir(t.admin, 'POST', '/ajustes', {
          sector: 'chiperia', productoId: 'prod-chiperia-02', lote: viejo.lote, tipo: 'vencimiento', depositoId: 'frio',
          cantidad: Math.min(10, viejo.porDeposito.frio ?? 0), motivo: 'Pasó la fecha de consumo en el congelador',
        }))
      }
    }
    if (n === 2) {
      const [ultima] = await pedir<Produccion[]>(t.admin, 'GET', `/producciones?sector=cocina&desde=${dia}&hasta=${dia}`)
      const item = ultima?.items[0]
      if (item) {
        await el(dia, 20, () => pedir(t.admin, 'PATCH', `/producciones/${ultima.id}`, {
          items: [{ productoId: item.productoId, cocinado: item.cocinado + 2, guardado: item.guardado }],
        }))
      }
    }
  }

  // Las sesiones abiertas para cargar el historial no se usan más.
  sql('DELETE FROM sesiones')
}
