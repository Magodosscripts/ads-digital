// Executa um arquivo .sql contra o banco Supabase (uso local apenas).
// Uso: node scripts/run-sql.mjs supabase/migrations/0001_schema.sql
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import pg from 'pg'

const __dirname = dirname(fileURLToPath(import.meta.url))
// carrega scripts/.env de forma simples
try {
  const env = readFileSync(resolve(__dirname, '.env'), 'utf8')
  for (const line of env.split('\n')) {
    const m = line.match(/^([A-Z_]+)=(.*)$/)
    if (m) process.env[m[1]] = m[2].trim()
  }
} catch {}

const url = process.env.SUPABASE_DB_URL
if (!url) { console.error('SUPABASE_DB_URL ausente em scripts/.env'); process.exit(1) }

const file = process.argv[2]
if (!file) { console.error('Informe o arquivo .sql'); process.exit(1) }
const sql = readFileSync(resolve(process.cwd(), file), 'utf8')

const client = new pg.Client({ connectionString: url, ssl: { rejectUnauthorized: false } })

try {
  await client.connect()
  await client.query(sql)
  console.log(`OK: ${file} aplicado.`)
} catch (e) {
  console.error(`ERRO em ${file}:\n`, e.message)
  process.exitCode = 1
} finally {
  await client.end()
}
