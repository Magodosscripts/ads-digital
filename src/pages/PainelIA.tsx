import { BrainCircuit, TrendingUp, AlertTriangle, Lightbulb, CheckCircle2, Sparkles, ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader, Stagger, FadeItem, Section, Progress } from '../components/ui'
import { fmtBRL } from '../data/mock'
import { useProdutos, useEstoque, useOrcamentos, usePedidos, useContasPagar } from '../hooks/data'
import { useClientesList } from '../hooks/useClientes'
import { computeInsights } from '../lib/insights'

const levelConfig = {
  positivo: { dot: '🟢', ring: 'border-emerald-200 bg-emerald-50/50', label: 'Oportunidade', tone: 'text-emerald-700' },
  atencao: { dot: '🟡', ring: 'border-amber-200 bg-amber-50/50', label: 'Atenção', tone: 'text-amber-700' },
  critico: { dot: '🔴', ring: 'border-rose-200 bg-rose-50/50', label: 'Crítico', tone: 'text-rose-700' },
  dica: { dot: '💡', ring: 'border-brand-200 bg-brand-50/50', label: 'Recomendação', tone: 'text-brand-700' },
}

export default function PainelIA() {
  const { data: produtos = [] } = useProdutos()
  const { data: clientes = [] } = useClientesList()
  const { data: estoque = [] } = useEstoque()
  const { data: orcamentos = [] } = useOrcamentos()
  const { data: pedidos = [] } = usePedidos()
  const { data: contasPagar = [] } = useContasPagar()

  const insightsIA = computeInsights({ estoque, orcamentos, pedidos, clientes, produtos, contasPagar })
  const counts = {
    positivo: insightsIA.filter((i) => i.nivel === 'positivo').length,
    atencao: insightsIA.filter((i) => i.nivel === 'atencao').length,
    critico: insightsIA.filter((i) => i.nivel === 'critico').length,
    dica: insightsIA.filter((i) => i.nivel === 'dica').length,
  }
  const topMargem = [...produtos].sort((a: any, b: any) => Number(b.margem) - Number(a.margem)).slice(0, 4)
  const inativos = clientes.filter((c: any) => c.tag === 'Inativo')

  return (
    <div>
      <PageHeader
        title="Painel de Controle"
        subtitle="Inteligência operacional — a IA analisa sua gráfica em tempo real"
        icon={<BrainCircuit className="h-5 w-5" />}
        action={<span className="chip bg-brand-50 text-brand-700"><Sparkles className="h-3.5 w-3.5" /> IA ativa</span>}
      />

      {/* Resumo IA */}
      <div className="relative mb-6 overflow-hidden rounded-3xl gradient-brand p-6 text-white">
        <div className="absolute inset-0 gradient-mesh opacity-50" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white/15 backdrop-blur">
            <BrainCircuit className="h-7 w-7" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-brand-100/80">Resumo inteligente de hoje</p>
            <p className="mt-0.5 text-lg font-bold leading-snug">
              Sua gráfica está com <span className="text-brand-200">desempenho 14% acima</span> da média.
              Há <span className="text-amber-300">2 alertas críticos</span> que pedem ação e
              <span className="text-emerald-300"> 2 oportunidades</span> de venda hoje.
            </p>
          </div>
          <div className="grid grid-cols-4 gap-2 sm:gap-3">
            {([['positivo', counts.positivo], ['atencao', counts.atencao], ['critico', counts.critico], ['dica', counts.dica]] as const).map(([k, v]) => (
              <div key={k} className="rounded-xl bg-white/10 px-3 py-2 text-center backdrop-blur">
                <p className="text-lg font-extrabold">{v}</p>
                <p className="text-[10px] text-brand-100/70">{levelConfig[k].label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Insights grid */}
      <Stagger className="grid gap-3 md:grid-cols-2">
        {insightsIA.map((i, idx) => {
          const cfg = levelConfig[i.nivel]
          return (
            <FadeItem key={idx}>
              <div className={`flex items-start gap-3 rounded-2xl border p-4 ${cfg.ring}`}>
                <span className="text-xl">{cfg.dot}</span>
                <div className="flex-1">
                  <p className={`text-[11px] font-bold uppercase tracking-wide ${cfg.tone}`}>{cfg.label}</p>
                  <p className="mt-0.5 text-sm font-medium leading-snug text-ink">{i.txt}</p>
                </div>
                <button className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-white/70 text-slate-400 hover:text-brand-600">
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
            </FadeItem>
          )
        })}
      </Stagger>

      {/* Análises */}
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Section title="Produtos com maior margem" subtitle="Priorize estes no seu funil" >
          <div className="space-y-3">
            {topMargem.map((p) => (
              <div key={p.id}>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 font-semibold text-ink">{p.emoji} {p.nome}</span>
                  <span className="font-bold text-emerald-600">{p.margem}%</span>
                </div>
                <Progress value={p.margem} max={70} color="#10b981" />
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800">
            <TrendingUp className="h-4 w-4 shrink-0" />
            Fachada ACM é seu produto mais lucrativo. Considere uma campanha focada nele.
          </div>
        </Section>

        <Section title="Ações recomendadas pela IA" subtitle="Toque para executar">
          <div className="space-y-2.5">
            {[
              { icon: AlertTriangle, c: 'text-rose-600 bg-rose-50', t: 'Repor estoque de Lona 440g e Tinta Magenta', sub: 'Risco de parada na produção' },
              { icon: Lightbulb, c: 'text-brand-600 bg-brand-50', t: `Reativar ${inativos.length} cliente(s) sem compra há +60 dias`, sub: inativos.map(c => c.empresa).join(', ') },
              { icon: CheckCircle2, c: 'text-amber-600 bg-amber-50', t: 'Cobrar retorno de 12 orçamentos parados', sub: 'Conversão potencial de R$ 8.400' },
              { icon: TrendingUp, c: 'text-emerald-600 bg-emerald-50', t: 'Acelerar pedido #1024 (vence amanhã)', sub: 'Cliente Sabor da Terra' },
            ].map((a, i) => (
              <button key={i} className="flex w-full items-center gap-3 rounded-xl border border-slate-100 p-3 text-left transition hover:border-brand-200 hover:bg-brand-50/40">
                <div className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${a.c}`}><a.icon className="h-4.5 w-4.5" /></div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-ink">{a.t}</p>
                  <p className="truncate text-[11px] text-slate-400">{a.sub}</p>
                </div>
                <ArrowUpRight className="h-4 w-4 text-slate-300" />
              </button>
            ))}
          </div>
        </Section>
      </div>

      <div className="mt-4 flex items-center justify-center">
        <Link to="/centro-operacoes" className="btn-soft">
          <Sparkles className="h-4 w-4" /> Ver tudo no Centro de Operações
        </Link>
      </div>
    </div>
  )
}
