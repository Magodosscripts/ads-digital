import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { createClient } from '@supabase/supabase-js'
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const env = readFileSync(resolve(root, '.env.local'), 'utf8')
const url = env.match(/VITE_SUPABASE_URL=(.*)/)[1].trim()
const anon = env.match(/VITE_SUPABASE_ANON_KEY=(.*)/)[1].trim()
const sb = createClient(url, anon)
const tabelas = ['mkt_canais','mkt_campanhas','automacao_planilhas','conversas','mensagens','orcamentos','contas_pagar','contas_receber','financeiro_lancamentos','v_financeiro_mensal','v_clientes','metas','estoque']
let bad = 0
for (const t of tabelas) {
  const { count, error } = await sb.from(t).select('*', { count: 'exact', head: true })
  console.log((error ? '❌' : '✅'), t, error ? error.message : count + ' linhas')
  if (error) bad++
}
console.log(bad ? `\n⚠️ ${bad} com erro` : '\n🎉 Todas as tabelas/views legíveis via anon')
process.exit(bad ? 1 : 0)
