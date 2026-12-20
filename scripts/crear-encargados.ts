// Crea los usuarios de cada rol en la base de Cloudflare D1, todos con la misma contraseña: cuatro productores (uno por
// sector), supervisor, tres vendedores (Frente, Comedor 1 y Comedor 2) y el usuario Dev (Mati, 2026-12-18: reemplaza al
// modo super-administrador). Después el administrador le pone a cada uno la suya desde Usuarios (al Dev, el propio Dev).
// Uso: npm run crear-encargados -- <contraseña> [--remoto]
// Si un usuario ya existe (por id o por nombre de usuario) no se toca. Las contraseñas se cambian desde Usuarios.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { hashClave } from '../src/server/clave.ts'

// [id, nombre, usuario, rol, alcance (sectores del productor o cajas del vendedor)]
const ENCARGADOS = [
  ['usr-chiperia', 'Encargado Chipería', 'chiperia', 'productor', ['chiperia']],
  ['usr-chipitas', 'Encargado Chipitas', 'sticks', 'productor', ['chipitas']],
  ['usr-panaderia', 'Encargado Panadería', 'panaderia', 'productor', ['panaderia']],
  ['usr-cocina', 'Encargado Cocina', 'cocina', 'productor', ['cocina']],
  ['usr-supervisor', 'Supervisión', 'supervisor', 'supervisor', []],
  ['usr-cajero', 'Caja', 'cajero', 'vendedor', ['frente']],
  ['usr-comedor', 'Caja Comedor 1', 'comedor', 'vendedor', ['comedor']],
  ['usr-comedor2', 'Caja Comedor 2', 'comedor2', 'vendedor', ['comedor-2']],
  ['usr-dev', 'Dev', 'dev', 'dev', []],
] as const

const [clave, ...resto] = process.argv.slice(2)
if (!clave || clave.length < 4 || /^\s|\s$/.test(clave)) {
  console.error('Uso: npm run crear-encargados -- <contraseña de al menos 4 caracteres, sin espacios en los bordes> [--remoto]')
  process.exit(1)
}
const hash = await hashClave(clave)
const creado = new Date().toISOString()
// El alcance se carga solo si el usuario se acaba de crear (si ya existía, no se toca: lo maneja Usuarios).
const sql = ENCARGADOS.map(([id, nombre, usuario, rol, alcance]) =>
  [`INSERT OR IGNORE INTO usuarios (id, nombre, usuario, clave_hash, rol, activo, debe_cambiar_clave, creado_en)
VALUES ('${id}', '${nombre}', '${usuario}', '${hash}', '${rol}', 1, 0, '${creado}');`,
  ...alcance.map((a) => `INSERT OR IGNORE INTO usuarios_alcance (usuario_id, alcance)
SELECT '${id}', '${a}' WHERE NOT EXISTS (SELECT 1 FROM usuarios_alcance WHERE usuario_id = '${id}');`)].join('\n')).join('\n')
const archivo = join(mkdtempSync(join(tmpdir(), 'chipa-')), 'encargados.sql')
writeFileSync(archivo, sql + '\n')
execFileSync('npx', ['wrangler', 'd1', 'execute', 'chipa-tia', resto.includes('--remoto') ? '--remote' : '--local', `--file=${archivo}`], {
  stdio: 'inherit',
})
console.log('Listo: productores de Chipería, Chipitas, Panadería y Cocina, supervisor, vendedores de Frente, Comedor 1 y Comedor 2 y Dev (los que ya existían quedaron igual).')
