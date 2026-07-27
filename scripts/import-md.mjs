// Importa o markdown "Dados Deleprint para Importação.md" para o Supabase.
// Mapeia: Trabalhos → clientes + orcamentos + contas_receber (+ receita se pago);
//         Gastos → contas_pagar + financeiro_lancamentos (despesa).
// Idempotente por codigo (ON CONFLICT DO UPDATE).
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import pg from 'pg'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = resolve(__dirname, '..')
const env = readFileSync(resolve(__dirname, '.env'), 'utf8')
const url = env.match(/SUPABASE_DB_URL=(.*)/)[1].trim()
const c = new pg.Client({ connectionString: url, ssl: { rejectUnauthorized: false } })

const MD = resolve(root, 'import', 'Dados Deleprint para Importação.md')
const text = readFileSync(MD, 'utf8')

// ---- helpers ----
const parseBRL = (s) => {
  if (!s) return null
  const m = String(s).match(/[\d.]+,\d{2}|\d[\d.]*/)
  if (!m) return null
  const n = Number(m[0].replace(/\./g, '').replace(',', '.'))
  return Number.isFinite(n) ? n : null
}
const parseDate = (s) => {
  const m = String(s || '').match(/(\d{2})\/(\d{2})\/(\d{4})/)
  return m ? `${m[3]}-${m[2]}-${m[1]}` : null
}
const slug = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 20)
const avatarOf = (s) => s.split(' ').map((x) => x[0]).slice(0, 2).join('').toUpperCase()

const CLIENTES_CONHECIDOS = ['Rio Trade', 'Set Imagem', 'Sit Trade', 'Resulante Marcos', 'Sérgio', 'Sergio']
const normCliente = (raw) => {
  const found = CLIENTES_CONHECIDOS.find((n) => raw.toLowerCase().startsWith(n.toLowerCase()))
  return found ? (found === 'Sergio' ? 'Sérgio' : found) : raw.replace(/\s*\(.*$/, '').trim()
}
const catGasto = (item) => {
  const s = item.toLowerCase()
  if (/freela|kleber|kelson|planta|douglas/.test(s)) return 'Pessoal'
  if (/gasolina|almo|pu\b|extras|led|mosca|oxxo|banco|campinas/.test(s)) return 'Operacional'
  if (/maquina|impress|nobreak/.test(s)) return 'Investimento'
  if (/cart[aã]o/.test(s)) return 'Financeiro'
  return 'Insumos'
}

// extrai linhas de tabela de uma seção
function tableRows(section) {
  return section.split('\n')
    .filter((l) => l.trim().startsWith('|') && !/^\|[-\s|]+\|$/.test(l.trim()))
    .map((l) => l.split('|').slice(1, -1).map((x) => x.trim()))
    .filter((cells) => cells.length && !/^cliente|^data\b|^cliente \/|^cliente -/i.test(cells[0]))
}

const sec = (n) => {
  const parts = text.split(/^## /m)
  const found = parts.find((p) => p.startsWith(n))
  return found || ''
}

async function ensureCliente(nome) {
  const codigo = 'CLI-' + slug(nome)
  const { rows } = await c.query(
    `insert into clientes(codigo,nome,empresa,tag,avatar) values ($1,$2,$2,'Recorrente',$3)
     on conflict (codigo) do update set nome=excluded.nome returning id`, [codigo, nome, avatarOf(nome)])
  return rows[0].id
}

await c.connect()
try {
  let nOrc = 0, nCR = 0, nCP = 0, nLc = 0
  const clientesCache = {}

  // ---- Trabalhos (Junho=1, Julho=2) ----
  for (const [tag, secName] of [['J06', '1. Trabalhos Junho 2026'], ['J07', '2. Trabalhos Julho 2026']]) {
    const rows = tableRows(sec(secName))
    let idx = 0
    for (const cells of rows) {
      idx++
      const rawCliente = cells[0]; const servico = cells[1]; const valor = parseBRL(cells[2])
      if (!valor) continue
      const data = parseDate(cells[3]) || `2026-${tag === 'J06' ? '06' : '07'}-01`
      const pago = /PAGO/i.test(cells.join(' '))
      const nome = normCliente(rawCliente)
      if (!clientesCache[nome]) clientesCache[nome] = await ensureCliente(nome)
      const cliId = clientesCache[nome]

      const orcCod = `IMP-${tag}-${String(idx).padStart(3, '0')}`
      const { rows: orc } = await c.query(
        `insert into orcamentos(codigo,cliente_id,cliente_nome,empresa,avatar,produto,qtd,valor,status,criado,responsavel,canal,observacoes)
         values ($1,$2,$3,$3,$4,$5,1,$6,$7,$8,'Importado','Importação',$9)
         on conflict (codigo) do update set valor=excluded.valor,status=excluded.status returning id`,
        [orcCod, cliId, nome, avatarOf(nome), servico, valor, pago ? 'Entregue' : 'Aprovado', data, rawCliente])
      await c.query('delete from orcamento_itens where orcamento_id=$1', [orc[0].id])
      await c.query(`insert into orcamento_itens(orcamento_id,produto_nome,qtd,valor_unit,subtotal,ordem)
        values ($1,$2,1,$3,$3,0)`, [orc[0].id, servico, valor])
      nOrc++

      const crCod = `CR-${orcCod}`
      await c.query(
        `insert into contas_receber(codigo,cliente_id,cliente_nome,valor,venc,status,metodo,origem_tipo,origem_id,pago_em)
         values ($1,$2,$3,$4,$5,$6,'—','import',$7,$8)
         on conflict (codigo) do update set valor=excluded.valor,status=excluded.status`,
        [crCod, cliId, nome, valor, data, pago ? 'Pago' : 'Em aberto', orc[0].id, pago ? data : null])
      nCR++

      if (pago) {
        await c.query(
          `insert into financeiro_lancamentos(codigo,data,tipo,categoria,descricao,valor,origem_tipo,origem_id)
           values ($1,$2,'receita','Serviços',$3,$4,'import',$5)
           on conflict (codigo) do update set valor=excluded.valor`,
          [`LC-R-${orcCod}`, data, `${nome} — ${servico}`.slice(0, 120), valor, orc[0].id])
        nLc++
      }
    }
  }

  // ---- Gastos Julho ----
  const gastos = tableRows(sec('3. Gastos Julho 2026'))
  let gi = 0
  for (const cells of gastos) {
    gi++
    const data = parseDate(cells[0]) || '2026-07-01'
    const item = cells[1]; const valor = parseBRL(cells[2])
    if (!valor) continue
    const cod = `IMP-G07-${String(gi).padStart(3, '0')}`
    const cat = catGasto(item)
    await c.query(
      `insert into contas_pagar(codigo,descricao,valor,venc,status,categoria,origem_tipo,pago_em)
       values ($1,$2,$3,$4,'Pago',$5,'import',$4)
       on conflict (codigo) do update set valor=excluded.valor`, [cod, item, valor, data, cat])
    nCP++
    await c.query(
      `insert into financeiro_lancamentos(codigo,data,tipo,categoria,descricao,valor,origem_tipo)
       values ($1,$2,'despesa',$3,$4,$5,'import')
       on conflict (codigo) do update set valor=excluded.valor`, [`LC-D-${cod}`, data, cat, item, valor])
    nLc++
  }

  console.log(`✓ Clientes: ${Object.keys(clientesCache).length}`)
  console.log(`✓ Orçamentos: ${nOrc}  ✓ Contas a receber: ${nCR}`)
  console.log(`✓ Contas a pagar: ${nCP}  ✓ Lançamentos financeiros: ${nLc}`)
  console.log('\n🎉 Importação concluída.')
} catch (e) {
  console.error('ERRO:', e.message); process.exitCode = 1
} finally {
  await c.end()
}
