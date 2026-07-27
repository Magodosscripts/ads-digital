// Smoke test com a anon key (igual ao app). Prova CRUD + RPCs end-to-end.
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { createClient } from '@supabase/supabase-js'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const env = readFileSync(resolve(root, '.env.local'), 'utf8')
const url = env.match(/VITE_SUPABASE_URL=(.*)/)[1].trim()
const anon = env.match(/VITE_SUPABASE_ANON_KEY=(.*)/)[1].trim()
const sb = createClient(url, anon)

const log = (...a) => console.log(...a)
let fail = false
const ok = (cond, msg) => { log(cond ? '✅' : '❌', msg); if (!cond) fail = true }

// 1) CRUD cliente
const { data: cli, error: e1 } = await sb.from('clientes')
  .insert({ codigo: 'SMOKE-'+Date.now(), nome: 'Cliente Smoke', empresa: 'Teste ATOS', tag: 'Novo' }).select().single()
ok(!e1 && cli?.id, 'INSERT cliente '+(e1?.message||''))
const { data: back } = await sb.from('clientes').select('*').eq('id', cli.id).single()
ok(back?.nome === 'Cliente Smoke', 'READ cliente de volta')

// 2) salvar_orcamento -> aprovar_orcamento (cria pedido)
const { data: orcId, error: e2 } = await sb.rpc('salvar_orcamento', { payload: {
  cliente_id: cli.id, cliente_nome: cli.nome, empresa: cli.empresa, produto: 'Banner', responsavel: 'Smoke',
  itens: [{ produto_nome: 'Banner 2x1', qtd: 2, valor_unit: 130, area: 2, subtotal: 260 }],
} })
ok(!e2 && orcId, 'RPC salvar_orcamento '+(e2?.message||''))
const { data: orc } = await sb.from('orcamentos').select('valor').eq('id', orcId).single()
ok(Number(orc?.valor) === 260, 'orçamento valor calculado = 260 (deu '+orc?.valor+')')
const { data: pedId, error: e3 } = await sb.rpc('aprovar_orcamento', { p_orc: orcId })
ok(!e3 && pedId, 'RPC aprovar_orcamento cria pedido '+(e3?.message||''))
const { data: ped2 } = await sb.rpc('aprovar_orcamento', { p_orc: orcId })
ok(ped2 === pedId, 'aprovar_orcamento idempotente (não duplica pedido)')

// 3) finalizar_venda -> baixa estoque + conta a receber + lançamento
const { data: est } = await sb.from('estoque').select('id,atual').eq('codigo','E-01').single()
const saldoAntes = Number(est.atual)
const { data: vId, error: e4 } = await sb.rpc('finalizar_venda', { payload: {
  cliente_nome: 'Avulso', operador: 'Smoke', total: 130, subtotal: 130, forma_pagamento: 'PIX',
  itens: [{ produto_nome: 'Banner', qtd: 3, preco_unit: 43.33, subtotal: 130, estoque_id: est.id }],
} })
ok(!e4 && vId, 'RPC finalizar_venda '+(e4?.message||''))
const { data: est2 } = await sb.from('estoque').select('atual').eq('id', est.id).single()
ok(Number(est2.atual) === saldoAntes - 3, `estoque baixou 3 (${saldoAntes} -> ${est2.atual})`)
const { count: crCount } = await sb.from('contas_receber').select('*', { count:'exact', head:true }).eq('origem_id', vId)
ok(crCount === 1, 'conta a receber criada pela venda')
const { count: lcCount } = await sb.from('financeiro_lancamentos').select('*', { count:'exact', head:true }).eq('origem_id', vId)
ok(lcCount === 1, 'lançamento de receita criado pela venda')

// 4) cleanup (mantém estoque como estava)
await sb.from('estoque_movimentacoes').insert({ estoque_id: est.id, tipo:'Entrada', qtd:3, motivo:'Estorno smoke', ref_tipo:'ajuste' })
await sb.from('vendas').delete().eq('id', vId)
await sb.from('pedidos').delete().eq('id', pedId)
await sb.from('orcamentos').delete().eq('id', orcId)
await sb.from('clientes').delete().eq('id', cli.id)
log('\n' + (fail ? '⚠️  Houve falhas.' : '🎉 Todos os testes passaram.'))
process.exit(fail ? 1 : 0)
