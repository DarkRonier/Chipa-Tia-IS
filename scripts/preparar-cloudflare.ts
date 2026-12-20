/// <reference types="node" />
// Prepara la cuenta de Cloudflare para publicar: crea la base D1 `chipa-tia` y el bucket R2 `chipa-tia-archivos`
// si todavía no existen, y escribe el id de la base en wrangler.jsonc (solo en esta copia, para el deploy).
// Lo usa el workflow .github/workflows/cloudflare.yml; necesita CLOUDFLARE_API_TOKEN y CLOUDFLARE_ACCOUNT_ID.
// Uso: node scripts/preparar-cloudflare.ts
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { ensayarMigraciones } from './ensayar-migraciones.ts'

const BASE = 'chipa-tia'
const BUCKET = 'chipa-tia-archivos'

const wrangler = (...args: string[]) =>
  execFileSync('npx', ['wrangler', ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] })

function idDeLaBase(): string | null {
  const salida = wrangler('d1', 'list', '--json')
  const lista = JSON.parse(salida.slice(salida.indexOf('['))) as { name: string; uuid: string }[]
  return lista.find((b) => b.name === BASE)?.uuid ?? null
}

let id = idDeLaBase()
if (!id) {
  console.log(`Creando la base D1 ${BASE}…`)
  wrangler('d1', 'create', BASE)
  id = idDeLaBase()
  if (!id) throw new Error(`No se pudo crear la base ${BASE}.`)
}
console.log(`Base D1 ${BASE}: ${id}`)

try {
  wrangler('r2', 'bucket', 'create', BUCKET)
  console.log(`Bucket R2 ${BUCKET} creado.`)
} catch {
  // Ya existe (o R2 todavía no está activado en la cuenta: el deploy lo va a decir).
  console.log(`Bucket R2 ${BUCKET}: ya existe.`)
}

const config = readFileSync('wrangler.jsonc', 'utf8')
writeFileSync('wrangler.jsonc', config.replace(/"database_id": "[^"]*"/, `"database_id": "${id}"`))

// Antes de migrar una base existente, guardar la copia fuera del repositorio y de los artefactos públicos.
async function respaldar() {
  const consulta = (sql: string) => {
    const datos = JSON.parse(wrangler('d1', 'execute', BASE, '--remote', '--json', '--command', sql))
    if (!datos[0]?.success || !Array.isArray(datos[0].results)) throw new Error('No se pudo revisar D1.')
    return datos[0].results as { name: string }[]
  }
  const tablas = consulta("SELECT name FROM sqlite_master WHERE type='table' AND name IN ('d1_migrations','usuarios')")
  const aplicadas = new Set(tablas.some((t) => t.name === 'd1_migrations')
    ? consulta('SELECT name FROM d1_migrations').map((r) => r.name) : [])
  if (!aplicadas.size) {
    if (tablas.some((t) => t.name === 'usuarios')) {
      throw new Error('Base existente sin historial de migraciones.')
    }
    return
  }
  const pendientes = readdirSync('migrations').filter((n) => n.endsWith('.sql') && !aplicadas.has(n)).sort()
  if (!pendientes.length) return

  if (!wrangler('r2', 'bucket', 'dev-url', 'get', BUCKET).includes('Public access via the r2.dev URL is disabled.') ||
      !wrangler('r2', 'bucket', 'domain', 'list', BUCKET).includes('There are no custom domains connected to this bucket.')) {
    throw new Error('No se verificó que el bucket de copias sea privado.')
  }
  const dir = mkdtempSync(join(tmpdir(), 'respaldo-d1-'))
  const archivo = join(dir, 'base.sql')
  const control = join(dir, 'control.sql')
  const objeto = `${BUCKET}/respaldos-d1/${new Date().toISOString().replaceAll(':', '-')}.sql`
  wrangler('d1', 'export', BASE, '--remote', '--output', archivo, '--skip-confirmation')
  wrangler('r2', 'object', 'put', objeto, '--remote', '--file', archivo)
  wrangler('r2', 'object', 'get', objeto, '--remote', '--file', control)
  const copia = readFileSync(control)
  if (!copia.length || !copia.equals(readFileSync(archivo))) throw new Error('Falló la verificación del respaldo de D1.')
  console.log(`Respaldo verificado: ${objeto}`)
  try {
    await ensayarMigraciones(copia.toString('utf8'), pendientes.map((n) => readFileSync(join('migrations', n), 'utf8')))
  } catch {
    // Los errores de SQLite pueden incluir datos de la copia. No volcarlos en Actions.
    throw new Error('No se pudo restaurar la copia o falló el ensayo. No se aplicaron migraciones en D1.')
  }
  console.log(`Ensayo correcto: ${pendientes.length} migraciones. Integridad, registros y saldos verificados.`)
}

await respaldar()
