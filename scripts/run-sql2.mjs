// Runner com fallback (direto IPv6 → pooler IPv4). Uso: node scripts/run-sql2.mjs <arquivo.sql>
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import pg from 'pg'
import { promises as dns } from 'node:dns'

const __dirname = dirname(fileURLToPath(import.meta.url))
const env = readFileSync(resolve(__dirname, '.env'), 'utf8')
const direct = env.match(/SUPABASE_DB_URL=(.*)/)[1].trim()
const pass = direct.match(/postgres:([^@]+)@/)[1]
// ref do projeto: extraído da própria SUPABASE_DB_URL (db.<ref>.supabase.co)
const ref = (direct.match(/db\.([a-z0-9]+)\.supabase\.co/) || [])[1] || ''
const host = `db.${ref}.supabase.co`

const file = process.argv[2]
const sql = readFileSync(resolve(process.cwd(), file), 'utf8')

const candidatos = []
// 1) resolve o IPv6 do host direto e conecta por ele (bypass getaddrinfo)
try {
  const v6 = await dns.resolve6(host)
  if (v6[0]) candidatos.push({ label: `direto IPv6 ${v6[0]}`, cfg: { host: v6[0], port: 5432, database: 'postgres', user: 'postgres', password: pass } })
} catch (e) { console.log('· resolve6 falhou:', e.message) }
try {
  const v4 = await dns.resolve4(host)
  if (v4[0]) candidatos.push({ label: `direto IPv4 ${v4[0]}`, cfg: { host: v4[0], port: 5432, database: 'postgres', user: 'postgres', password: pass } })
} catch {}
// 2) connection string direto (caso getaddrinfo volte)
candidatos.push({ label: 'direto (cs)', cfg: { connectionString: direct } })
// 3) poolers por região
const regioes = ['sa-east-1', 'us-east-1', 'us-west-1', 'us-west-2', 'us-east-2', 'eu-west-1', 'eu-central-1', 'ap-southeast-1', 'ap-southeast-2', 'ap-south-1', 'ap-northeast-1', 'ca-central-1']
for (const r of regioes) for (const port of [5432, 6543])
  candidatos.push({ label: `pooler ${r}:${port}`, cfg: { connectionString: `postgresql://postgres.${ref}:${pass}@aws-0-${r}.pooler.supabase.com:${port}/postgres` } })

for (const c of candidatos) {
  const client = new pg.Client({ ...c.cfg, ssl: { rejectUnauthorized: false }, connectionTimeoutMillis: 8000 })
  try {
    await client.connect()
    await client.query(sql)
    console.log(`OK via ${c.label}: ${file} aplicado.`)
    await client.end()
    process.exit(0)
  } catch (e) {
    console.log(`· ${c.label}: ${e.message.slice(0, 70)}`)
    try { await client.end() } catch {}
  }
}
console.error('❌ Nenhuma conexão funcionou.')
process.exit(1)
