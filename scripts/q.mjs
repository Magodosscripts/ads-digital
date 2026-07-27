// Roda uma query e imprime as linhas. Uso: node scripts/q.mjs "select ..."
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import pg from 'pg'
const __dirname = dirname(fileURLToPath(import.meta.url))
const env = readFileSync(resolve(__dirname, '.env'), 'utf8')
const url = env.match(/SUPABASE_DB_URL=(.*)/)[1].trim()
const c = new pg.Client({ connectionString: url, ssl: { rejectUnauthorized: false } })
await c.connect()
const r = await c.query(process.argv[2])
console.table(r.rows)
await c.end()
