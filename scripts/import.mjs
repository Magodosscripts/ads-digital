// Importa CSVs da pasta import/ para o Supabase (upsert por codigo). Idempotente.
// Uso: node scripts/import.mjs
import { readFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import pg from 'pg'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = resolve(__dirname, '..')
const env = readFileSync(resolve(__dirname, '.env'), 'utf8')
const url = env.match(/SUPABASE_DB_URL=(.*)/)[1].trim()
const c = new pg.Client({ connectionString: url, ssl: { rejectUnauthorized: false } })

// CSV parser simples (aspas, vírgula, quebra de linha)
function parseCSV(text) {
  const rows = []; let row = [], field = '', q = false
  text = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n')
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (q) {
      if (ch === '"' && text[i + 1] === '"') { field += '"'; i++ }
      else if (ch === '"') q = false
      else field += ch
    } else if (ch === '"') q = true
    else if (ch === ',') { row.push(field); field = '' }
    else if (ch === '\n') { row.push(field); rows.push(row); row = []; field = '' }
    else field += ch
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row) }
  return rows.filter((r) => r.some((v) => v.trim() !== ''))
}

function readTable(name) {
  const p = resolve(root, 'import', name + '.csv')
  if (!existsSync(p)) return []
  const rows = parseCSV(readFileSync(p, 'utf8'))
  if (rows.length < 2) return []
  const headers = rows[0].map((h) => h.trim())
  return rows.slice(1).map((r) => Object.fromEntries(headers.map((h, i) => [h, (r[i] ?? '').trim()])))
}

const num = (v) => (v === '' || v == null ? null : Number(String(v).replace(',', '.')))

async function upsert(table, cols, records, transform) {
  if (!records.length) { console.log(`· ${table}: nenhum registro`); return }
  let n = 0
  for (const rec of records) {
    const r = transform ? transform(rec) : rec
    if (!r.codigo) continue
    const keys = cols.filter((k) => r[k] !== undefined)
    const vals = keys.map((k) => r[k] === '' ? null : r[k])
    const ph = keys.map((_, i) => `$${i + 1}`)
    const upd = keys.filter((k) => k !== 'codigo').map((k) => `${k}=excluded.${k}`).join(', ')
    await c.query(
      `insert into ${table} (${keys.join(',')}) values (${ph.join(',')})
       on conflict (codigo) do update set ${upd}`, vals)
    n++
  }
  console.log(`✓ ${table}: ${n} registro(s)`)
}

await c.connect()
try {
  // ordem de dependência
  await upsert('produtos', ['codigo','nome','categoria','preco_base','unidade','custo','emoji'],
    readTable('produtos'), (r) => ({ ...r, preco_base: num(r.preco_base), custo: num(r.custo) }))

  await upsert('clientes', ['codigo','nome','empresa','doc','whatsapp','email','cidade','tag'],
    readTable('clientes'), (r) => ({ ...r, tag: r.tag || 'Novo' }))

  await upsert('fornecedores', ['codigo','nome','categoria','contato','whatsapp','email','cidade','cnpj','cond_pagamento'],
    readTable('fornecedores'), (r) => ({ ...r, avatar: (r.nome || '').split(' ').map((x) => x[0]).slice(0, 2).join('').toUpperCase(), status: 'Ativo' }))

  const est = readTable('estoque')
  await upsert('estoque', ['codigo','nome','categoria','unidade','minimo','custo_unit','fornecedor_nome'],
    est, (r) => ({ ...r, minimo: num(r.minimo), custo_unit: num(r.custo_unit) }))

  // saldo inicial de estoque (só se ainda não houver movimentação)
  for (const r of est) {
    const saldo = num(r.saldo_inicial)
    if (!r.codigo || !saldo) continue
    const { rows } = await c.query('select id from estoque where codigo=$1', [r.codigo])
    if (!rows[0]) continue
    const mov = await c.query('select 1 from estoque_movimentacoes where estoque_id=$1 limit 1', [rows[0].id])
    if (mov.rowCount === 0) {
      await c.query(`insert into estoque_movimentacoes(estoque_id,tipo,qtd,qtd_label,motivo,ref_tipo)
        values ($1,'Entrada',$2,$3,'Saldo inicial (import)','ajuste')`, [rows[0].id, saldo, '+' + saldo])
    }
  }
  console.log('\n🎉 Importação concluída.')
} catch (e) {
  console.error('ERRO:', e.message); process.exitCode = 1
} finally {
  await c.end()
}
