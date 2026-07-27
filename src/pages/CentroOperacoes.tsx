import { Link } from 'react-router-dom'
import {
  Grid3x3, Factory, Wallet, Boxes, Users, MessageCircle, FileText,
  ClipboardList, Target, BrainCircuit, TrendingUp, AlertTriangle,
  ArrowUpRight, Activity, CircleDollarSign,
} from 'lucide-react'
import {
  AreaChart, Area, ResponsiveContainer, Tooltip,
  RadialBarChart, RadialBar, PolarAngleAxis,
} from 'recharts'
import { Avatar, Badge, Progress } from '../components/ui'
import { fmtBRL } from '../data/mock'
import {
  usePedidos, useOrcamentos, useEstoque, useContasReceber, useContasPagar,
  useFinanceiroLancamentos, useProdutos, useMetas,
} from '../hooks/data'
import { useClientesList } from '../hooks/useClientes'
import { computeInsights } from '../lib/insights'

function Panel({ title, icon, to, children, accent = 'brand' }: {
  title: string; icon: React.ReactNode; to: string; children: React.ReactNode; accent?: string
}) {
  return (
    <div className="flex flex-col rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur transition hover:bg-white/[0.07]">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="grid h-8 w-8 place-items-center rounded-lg bg-white/10 text-brand-200">{icon}</div>
          <h3 className="text-sm font-bold text-white">{title}</h3>
        </div>
        <Link to={to} className="grid h-7 w-7 place-items-center rounded-lg bg-white/5 text-brand-200 hover:bg-white/15"><ArrowUpRight className="h-4 w-4" /></Link>
      </div>
      <div className="flex-1">{children}</div>
    </div>
  )
}

const DIAS_CO = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

export default function CentroOperacoes() {
  const { data: pedidos = [] } = usePedidos()
  const { data: orcamentos = [] } = useOrcamentos()
  const { data: clientes = [] } = useClientesList()
  const { data: estoque = [] } = useEstoque()
  const { data: contasReceber = [] } = useContasReceber()
  const { data: contasPagar = [] } = useContasPagar()
  const { data: lancamentos = [] } = useFinanceiroLancamentos()
  const { data: produtos = [] } = useProdutos()
  const { data: metas = [] } = useMetas()

  const num = (v: any) => Number(v) || 0
  const emProd = pedidos.filter((p: any) => ['Em Produção', 'Impressão', 'Acabamento'].includes(p.etapa))
  const receber = contasReceber.filter((c: any) => c.status !== 'Pago').reduce((s: number, c: any) => s + num(c.valor), 0)
  const pagar = contasPagar.filter((c: any) => c.status !== 'Pago').reduce((s: number, c: any) => s + num(c.valor), 0)
  const lowStock = estoque.filter((e: any) => num(e.atual) < num(e.minimo))
  const receitaMes = lancamentos.filter((l: any) => l.tipo === 'receita').reduce((s: number, l: any) => s + num(l.valor), 0)
  const metaReceita = { atual: receitaMes, meta: num(metas[0]?.meta) || 95000 }
  const metaPct = metaReceita.meta ? Math.round((metaReceita.atual / metaReceita.meta) * 100) : 0
  const novos = clientes.filter((c: any) => c.tag === 'Novo')
  const insightsIA = computeInsights({ estoque, orcamentos, pedidos, clientes, produtos, contasPagar })
  const etapaProg: Record<string, number> = { 'Recebido': 10, 'Em Produção': 40, 'Impressão': 60, 'Acabamento': 80, 'Pronto': 95, 'Entregue': 100 }
  const filaImpressao = emProd.map((p: any) => ({ op: p.codigo, produto: p.produto, prog: etapaProg[p.etapa] ?? 30 }))
  const vendasSemana = DIAS_CO.slice(1).concat('Dom').map((dia) => {
    const idx = DIAS_CO.indexOf(dia)
    const valor = lancamentos.filter((l: any) => l.tipo === 'receita' && new Date((l.data || '') + 'T00:00:00').getDay() === idx).reduce((s: number, l: any) => s + num(l.valor), 0)
    return { dia, valor }
  })

  return (
    <div className="-mx-4 -mt-6 min-h-screen gradient-brand px-4 pb-28 pt-6 sm:-mx-6 sm:px-6 lg:pb-10">
      <div className="gradient-mesh absolute inset-0 -z-0 opacity-40" />
      {/* Header */}
      <div className="relative mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-white/10 text-white backdrop-blur"><Grid3x3 className="h-6 w-6" /></div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white">Centro de Operações DelePrint</h1>
            <p className="text-sm text-brand-100/70">Toda a sua gráfica em uma única visão · atualizado agora</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="chip bg-emerald-400/20 text-emerald-200"><Activity className="h-3.5 w-3.5" /> Operação ativa</span>
          <span className="chip bg-white/10 text-white">16 jun · 14:32</span>
        </div>
      </div>

      {/* Top metrics */}
      <div className="relative mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { l: 'Receita do dia', v: 'R$ 3.840', i: CircleDollarSign, d: '+22%' },
          { l: 'Em produção', v: String(emProd.length), i: Factory, d: 'pedidos' },
          { l: 'A receber', v: fmtBRL(receber), i: TrendingUp, d: 'em aberto' },
          { l: 'Alertas', v: String(lowStock.length + 2), i: AlertTriangle, d: 'pendentes' },
        ].map((m) => (
          <div key={m.l} className="rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-brand-100/60">{m.l}</p>
              <m.i className="h-4 w-4 text-brand-200" />
            </div>
            <p className="mt-1.5 text-2xl font-extrabold text-white">{m.v}</p>
            <p className="text-[11px] text-brand-100/60">{m.d}</p>
          </div>
        ))}
      </div>

      {/* Grid de painéis */}
      <div className="relative grid gap-3 lg:grid-cols-3">
        {/* Produção */}
        <Panel title="Produção" icon={<Factory className="h-4 w-4" />} to="/producao">
          <div className="space-y-2">
            {filaImpressao.slice(0, 3).map((f) => (
              <div key={f.op}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="font-medium text-brand-100">#{f.op} {f.produto}</span>
                  <span className="text-brand-200">{f.prog}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-brand-300" style={{ width: `${f.prog}%` }} />
                </div>
              </div>
            ))}
          </div>
        </Panel>

        {/* Pedidos */}
        <Panel title="Pedidos" icon={<ClipboardList className="h-4 w-4" />} to="/pedidos">
          <div className="space-y-2">
            {emProd.slice(0, 4).map((p) => (
              <div key={p.id} className="flex items-center gap-2 text-xs">
                <Avatar initials={p.avatar} size="sm" />
                <span className="min-w-0 flex-1 truncate font-medium text-brand-100">#{p.id} {p.empresa}</span>
                <span className="shrink-0 rounded-md bg-white/10 px-1.5 py-0.5 text-[10px] text-brand-200">{p.etapa}</span>
              </div>
            ))}
          </div>
        </Panel>

        {/* Financeiro */}
        <Panel title="Financeiro" icon={<Wallet className="h-4 w-4" />} to="/financeiro">
          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between rounded-xl bg-white/5 px-3 py-2">
              <span className="text-xs text-brand-100/70">A receber</span>
              <span className="font-bold text-emerald-300">{fmtBRL(receber)}</span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-white/5 px-3 py-2">
              <span className="text-xs text-brand-100/70">A pagar</span>
              <span className="font-bold text-rose-300">{fmtBRL(pagar)}</span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-white/5 px-3 py-2">
              <span className="text-xs text-brand-100/70">Saldo projetado</span>
              <span className="font-bold text-white">{fmtBRL(receber - pagar)}</span>
            </div>
          </div>
        </Panel>

        {/* Estoque */}
        <Panel title="Estoque" icon={<Boxes className="h-4 w-4" />} to="/estoque">
          <div className="space-y-1.5">
            {estoque.slice(0, 4).map((e) => {
              const low = e.atual < e.minimo
              return (
                <div key={e.id} className="flex items-center justify-between text-xs">
                  <span className="min-w-0 flex-1 truncate text-brand-100">{e.nome}</span>
                  <span className={`shrink-0 font-bold ${low ? 'text-rose-300' : 'text-brand-200'}`}>{e.atual}{e.unidade}</span>
                </div>
              )
            })}
            {lowStock.length > 0 && <p className="pt-1 text-[10px] text-amber-300">⚠ {lowStock.length} itens abaixo do mínimo</p>}
          </div>
        </Panel>

        {/* Orçamentos */}
        <Panel title="Orçamentos" icon={<FileText className="h-4 w-4" />} to="/orcamentos">
          <div className="space-y-2">
            {orcamentos.slice(0, 4).map((o) => (
              <div key={o.id} className="flex items-center justify-between text-xs">
                <span className="min-w-0 flex-1 truncate text-brand-100">{o.id} · {o.empresa}</span>
                <span className="shrink-0 font-bold text-brand-200">{fmtBRL(o.valor)}</span>
              </div>
            ))}
          </div>
        </Panel>

        {/* Clientes */}
        <Panel title="Clientes" icon={<Users className="h-4 w-4" />} to="/clientes">
          <div className="grid grid-cols-2 gap-2 text-center">
            <div className="rounded-xl bg-white/5 p-3"><p className="text-xl font-extrabold text-white">{clientes.length}</p><p className="text-[10px] text-brand-100/60">Ativos</p></div>
            <div className="rounded-xl bg-white/5 p-3"><p className="text-xl font-extrabold text-emerald-300">{novos.length}</p><p className="text-[10px] text-brand-100/60">Novos</p></div>
          </div>
          <div className="mt-2 space-y-1">
            {clientes.filter(c => c.tag === 'VIP').slice(0, 2).map((c) => (
              <div key={c.id} className="flex items-center gap-2 text-xs"><Avatar initials={c.avatar} size="sm" /><span className="truncate text-brand-100">{c.empresa}</span></div>
            ))}
          </div>
        </Panel>

        {/* Meta + receita */}
        <Panel title="Metas" icon={<Target className="h-4 w-4" />} to="/">
          <div className="flex items-center gap-3">
            <ResponsiveContainer width="45%" height={90}>
              <RadialBarChart innerRadius="70%" outerRadius="100%" data={[{ v: metaPct, fill: '#8eb6ff' }]} startAngle={90} endAngle={-270}>
                <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
                <RadialBar dataKey="v" cornerRadius={20} background={{ fill: 'rgba(255,255,255,0.1)' }} />
              </RadialBarChart>
            </ResponsiveContainer>
            <div>
              <p className="text-2xl font-extrabold text-white">{metaPct}%</p>
              <p className="text-[11px] text-brand-100/60">da meta de receita</p>
              <p className="mt-1 text-[11px] text-brand-200">{fmtBRL(metaReceita.atual)} / {fmtBRL(metaReceita.meta)}</p>
            </div>
          </div>
        </Panel>

        {/* Alertas IA */}
        <Panel title="Alertas IA" icon={<BrainCircuit className="h-4 w-4" />} to="/painel-ia">
          <div className="space-y-1.5">
            {insightsIA.filter(i => i.nivel === 'critico' || i.nivel === 'atencao').slice(0, 4).map((i, idx) => (
              <div key={idx} className="flex items-start gap-1.5 text-[11px] text-brand-100">
                <span>{i.nivel === 'critico' ? '🔴' : '🟡'}</span>
                <span className="leading-snug">{i.txt}</span>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      {/* Receita strip */}
      <div className="relative mt-3 rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-sm font-bold text-white">Receita da Semana</h3>
          <span className="text-xs text-brand-200">+14% vs. semana anterior</span>
        </div>
        <ResponsiveContainer width="100%" height={120}>
          <AreaChart data={vendasSemana} margin={{ left: 0, right: 0, top: 4 }}>
            <defs>
              <linearGradient id="coRev" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#8eb6ff" stopOpacity={0.5} />
                <stop offset="100%" stopColor="#8eb6ff" stopOpacity={0} />
              </linearGradient>
            </defs>
            <Tooltip formatter={(v: any) => fmtBRL(v)} contentStyle={{ borderRadius: 12, border: 'none', background: '#0f2a6b', color: '#fff' }} />
            <Area type="monotone" dataKey="valor" stroke="#bcd3ff" strokeWidth={3} fill="url(#coRev)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
