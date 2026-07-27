import {
  FileText, Factory, PackageCheck, CircleDollarSign, TrendingUp,
  PiggyBank, UserPlus, AlertTriangle, ArrowRight, Sparkles,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid,
  PieChart, Pie, Cell,
} from 'recharts'
import { PageHeader, Stagger, FadeItem, StatCard, Badge, Avatar, Progress, Section } from '../components/ui'
import { fmtBRL } from '../data/mock'
import {
  usePedidos, useOrcamentos, useEstoque, useContasReceber, useContasPagar,
  useFinanceiroLancamentos, useProdutos, useMetas,
} from '../hooks/data'
import { useClientesList } from '../hooks/useClientes'
import { computeInsights } from '../lib/insights'

const iconMap: Record<string, typeof FileText> = {
  FileText, Factory, PackageCheck, CircleDollarSign, TrendingUp, PiggyBank, UserPlus, AlertTriangle,
}
const accentMap: Record<string, 'blue' | 'indigo' | 'emerald' | 'amber'> = {
  blue: 'blue', indigo: 'indigo', emerald: 'emerald', amber: 'amber',
}
const DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

export default function Dashboard() {
  const { data: pedidos = [] } = usePedidos()
  const { data: orcamentos = [] } = useOrcamentos()
  const { data: clientes = [] } = useClientesList()
  const { data: estoque = [] } = useEstoque()
  const { data: contasReceber = [] } = useContasReceber()
  const { data: contasPagar = [] } = useContasPagar()
  const { data: lancamentos = [] } = useFinanceiroLancamentos()
  const { data: produtos = [] } = useProdutos()
  const { data: metasRaw = [] } = useMetas()

  const num = (v: any) => Number(v) || 0
  const emProducao = pedidos.filter((p: any) => ['Em Produção', 'Impressão', 'Acabamento'].includes(p.etapa)).slice(0, 5)
  const entregues = pedidos.filter((p: any) => p.etapa === 'Entregue').length
  const atrasados = pedidos.filter((p: any) => p.atrasado).length
  const receber = contasReceber.filter((c: any) => c.status !== 'Pago').reduce((s: number, c: any) => s + num(c.valor), 0)
  const receitaMes = lancamentos.filter((l: any) => l.tipo === 'receita').reduce((s: number, l: any) => s + num(l.valor), 0)
  const despesaMes = lancamentos.filter((l: any) => l.tipo === 'despesa').reduce((s: number, l: any) => s + num(l.valor), 0)
  const lucro = receitaMes - despesaMes
  const novos = clientes.filter((c: any) => c.tag === 'Novo').length

  const dashboardCards = [
    { label: 'Orçamentos', valor: String(orcamentos.length), delta: 0, icon: 'FileText', cor: 'blue' },
    { label: 'Em Produção', valor: String(pedidos.filter((p: any) => p.etapa !== 'Entregue').length), delta: 0, icon: 'Factory', cor: 'indigo' },
    { label: 'Pedidos Entregues', valor: String(entregues), delta: 0, icon: 'PackageCheck', cor: 'emerald' },
    { label: 'A Receber', valor: fmtBRL(receber), delta: 0, icon: 'CircleDollarSign', cor: 'blue' },
    { label: 'Receita (lançada)', valor: fmtBRL(receitaMes), delta: 0, icon: 'TrendingUp', cor: 'indigo' },
    { label: 'Lucro Estimado', valor: fmtBRL(lucro), delta: 0, icon: 'PiggyBank', cor: lucro >= 0 ? 'emerald' : 'amber' },
    { label: 'Clientes', valor: String(clientes.length), sufixo: `${novos} novos`, delta: 0, icon: 'UserPlus', cor: 'blue' },
    { label: 'Pedidos Atrasados', valor: String(atrasados), delta: 0, icon: 'AlertTriangle', cor: 'amber' },
  ]

  const metasAtual: Record<string, number> = {
    'Receita do mês': receitaMes, 'Novos clientes': novos,
    'Conversão de orçamentos': orcamentos.length ? Math.round((orcamentos.filter((o: any) => ['Aprovado', 'Produção', 'Finalizado', 'Entregue'].includes(o.status)).length / orcamentos.length) * 100) : 0,
    'Pedidos entregues': entregues,
  }
  const metas = metasRaw.map((m: any) => ({ nome: m.nome, atual: metasAtual[m.nome] ?? 0, meta: num(m.meta), cor: m.cor }))

  const vendasSemana = DIAS.slice(1).concat('Dom').map((dia) => {
    const idx = DIAS.indexOf(dia)
    const valor = lancamentos.filter((l: any) => l.tipo === 'receita' && new Date((l.data || '') + 'T00:00:00').getDay() === idx).reduce((s: number, l: any) => s + num(l.valor), 0)
    return { dia, valor }
  })

  const catCount: Record<string, number> = {}
  produtos.forEach((p: any) => { const c = p.categoria || 'Outros'; catCount[c] = (catCount[c] || 0) + 1 })
  const totalCat = Object.values(catCount).reduce((s, n) => s + n, 0) || 1
  const coresMix = ['#2f66f6', '#163dba', '#598fff', '#8eb6ff']
  const mixProdutos = Object.entries(catCount).slice(0, 4).map(([nome, n], i) => ({ nome, valor: Math.round((n / totalCat) * 100), cor: coresMix[i % 4] }))

  const insightsIA = computeInsights({ estoque, orcamentos, pedidos, clientes, produtos, contasPagar })

  return (
    <div>
      {/* Hero */}
      <div className="relative mb-6 overflow-hidden rounded-3xl gradient-brand p-6 text-white sm:p-8">
        <div className="absolute inset-0 gradient-mesh opacity-60" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold backdrop-blur">
              <Sparkles className="h-3.5 w-3.5 text-brand-200" /> Terça, 16 de junho de 2026
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Central Operacional DelePrint</h1>
            <p className="mt-1 max-w-md text-sm text-brand-100/80">Tudo que sua gráfica precisa em um único lugar.</p>
          </div>
          <div className="flex gap-3">
            <Link to="/orcamentos" className="btn bg-white px-5 py-3 text-sm font-bold text-brand-700 hover:bg-brand-50">
              Novo Orçamento
            </Link>
            <Link to="/centro-operacoes" className="btn bg-white/10 px-5 py-3 text-sm font-bold text-white backdrop-blur hover:bg-white/20">
              Centro de Operações
            </Link>
          </div>
        </div>
      </div>

      {/* Cards */}
      <Stagger className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {dashboardCards.map((c) => (
          <FadeItem key={c.label}>
            <StatCard
              label={c.label} value={c.valor} sufixo={c.sufixo} delta={c.delta}
              icon={(() => { const I = iconMap[c.icon]; return <I className="h-5 w-5" /> })()}
              accent={accentMap[c.cor]}
            />
          </FadeItem>
        ))}
      </Stagger>

      {/* Charts + Metas */}
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Section title="Receita da Semana" subtitle="Últimos 7 dias" className="lg:col-span-2">
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={vendasSemana} margin={{ left: -18, right: 6, top: 6 }}>
              <defs>
                <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2f66f6" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#2f66f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#eef1f7" vertical={false} />
              <XAxis dataKey="dia" tickLine={false} axisLine={false} fontSize={12} stroke="#94a3b8" />
              <YAxis tickLine={false} axisLine={false} fontSize={12} stroke="#94a3b8"
                tickFormatter={(v) => `${v / 1000}k`} />
              <Tooltip formatter={(v: any) => fmtBRL(v)} contentStyle={{ borderRadius: 12, border: '1px solid #eef1f7' }} />
              <Area type="monotone" dataKey="valor" stroke="#2f66f6" strokeWidth={3} fill="url(#rev)" />
            </AreaChart>
          </ResponsiveContainer>
        </Section>

        <Section title="Mix de Produtos" subtitle="Participação nas vendas">
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={mixProdutos} dataKey="valor" innerRadius={48} outerRadius={72} paddingAngle={3}>
                {mixProdutos.map((m) => <Cell key={m.nome} fill={m.cor} />)}
              </Pie>
              <Tooltip formatter={(v: any) => `${v}%`} contentStyle={{ borderRadius: 12, border: '1px solid #eef1f7' }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-2 space-y-1.5">
            {mixProdutos.map((m) => (
              <div key={m.nome} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-slate-600">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: m.cor }} /> {m.nome}
                </span>
                <span className="font-bold text-ink">{m.valor}%</span>
              </div>
            ))}
          </div>
        </Section>
      </div>

      {/* Metas + Produção + IA */}
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Section title="Painel de Metas" subtitle="Objetivos de junho" className="lg:col-span-1">
          <div className="space-y-4">
            {metas.map((m) => {
              const pct = Math.round((m.atual / m.meta) * 100)
              const isMoney = m.nome.includes('Receita')
              return (
                <div key={m.nome}>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-600">{m.nome}</span>
                    <span className="font-bold text-ink">{pct}%</span>
                  </div>
                  <Progress value={m.atual} max={m.meta} color={m.cor} />
                  <p className="mt-1 text-[11px] text-slate-400">
                    {isMoney ? fmtBRL(m.atual) : m.atual} de {isMoney ? fmtBRL(m.meta) : m.meta}
                    {m.nome.includes('Conversão') ? '%' : ''}
                  </p>
                </div>
              )
            })}
          </div>
        </Section>

        <Section title="Em Produção Agora" subtitle="Pedidos em andamento"
          action={<Link to="/pedidos" className="text-xs font-bold text-brand-600 hover:underline">Ver Kanban</Link>}>
          <div className="space-y-2.5">
            {emProducao.map((p) => (
              <div key={p.id} className="flex items-center gap-3 rounded-xl border border-slate-100 p-2.5">
                <Avatar initials={p.avatar} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-ink">#{p.id} · {p.empresa}</p>
                  <p className="truncate text-[11px] text-slate-400">{p.produto}</p>
                </div>
                <Badge>{p.etapa}</Badge>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Inteligência DelePrint" subtitle="Insights do dia"
          action={<Link to="/painel-ia" className="text-xs font-bold text-brand-600 hover:underline">Abrir painel</Link>}>
          <div className="space-y-2.5">
            {insightsIA.slice(0, 5).map((i, idx) => {
              const dot = { positivo: '🟢', atencao: '🟡', critico: '🔴', dica: '💡' }[i.nivel]
              return (
                <div key={idx} className="flex gap-2.5 rounded-xl bg-surface-muted/60 p-2.5">
                  <span className="text-sm">{dot}</span>
                  <p className="text-xs leading-snug text-slate-600">{i.txt}</p>
                </div>
              )
            })}
          </div>
          <Link to="/painel-ia" className="mt-3 flex items-center justify-center gap-1.5 rounded-xl bg-brand-50 py-2.5 text-xs font-bold text-brand-700 hover:bg-brand-100">
            Ver todos os insights <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Section>
      </div>
    </div>
  )
}
