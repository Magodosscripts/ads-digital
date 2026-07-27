import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Factory, Printer, Cog, Clock, AlertTriangle, CheckCircle2, Gauge,
  Timer, Layers, Users, CalendarClock, ShieldCheck, X, Play, Pause,
  ChevronRight, Wrench, Droplet, TrendingUp, CircleDot, ArrowRight,
  Boxes, Activity, UserPlus, Star, Briefcase, BadgeCheck, Trash2,
  Wallet, CalendarDays, RefreshCcw, RotateCcw, TrendingDown, Repeat,
} from 'lucide-react'
import {
  ResponsiveContainer, RadialBarChart, RadialBar, PolarAngleAxis,
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend,
} from 'recharts'
import { PageHeader, Section, Badge, Progress, Avatar, useFakeToast } from '../components/ui'
import {
  producaoKPIs, ordensProducao, equipamentos, operadores, capacidadeProducao,
  controleQualidade, qualidadeResumo, cronograma, cronogramaHoras,
  freelancersPool, funcoesFreela, fmtBRL,
  causasRetrabalho, retrabalhoKPIs, causasOpcoes,
  type OrdemProducao, type StatusEtapaOP, type Freelancer,
  type Retrabalho, type StatusRetrabalho,
} from '../data/mock'
import {
  useFreelancers, useCreateFreelancer, useRemoveFreelancer,
  useRetrabalhos, useCreateRetrabalho, useUpdateRetrabalho, useRemoveRetrabalho,
} from '../hooks/data'
import DateFilter, { emptyRange, inRange, type Range } from '../components/DateFilter'

type Tab = 'ordens' | 'maquinas' | 'equipe' | 'qualidade' | 'retrabalho'

const tabs: { id: Tab; label: string; icon: typeof Factory }[] = [
  { id: 'ordens', label: 'Ordens de Produção', icon: Layers },
  { id: 'maquinas', label: 'Máquinas & OEE', icon: Printer },
  { id: 'equipe', label: 'Equipe & Capacidade', icon: Users },
  { id: 'qualidade', label: 'Qualidade & Cronograma', icon: ShieldCheck },
  { id: 'retrabalho', label: 'Retrabalho', icon: RotateCcw },
]

export default function Producao() {
  const [tab, setTab] = useState<Tab>('ordens')
  const [op, setOp] = useState<OrdemProducao | null>(null)
  const toast = useFakeToast()

  return (
    <div>
      <PageHeader
        title="Produção"
        subtitle="Chão de fábrica — ordens, máquinas, equipe e qualidade em tempo real"
        icon={<Factory className="h-5 w-5" />}
        action={
          <>
            <span className="chip bg-emerald-50 text-emerald-700"><Activity className="h-3.5 w-3.5" /> Turno ativo</span>
            <button onClick={() => toast('Nova ordem de produção criada ✓')} className="btn-primary"><Cog className="h-4 w-4" /> <span className="hidden sm:inline">Nova OP</span></button>
          </>
        }
      />

      {/* KPI row — sempre visível */}
      <KpiRow />

      {/* Tabs */}
      <div className="mb-4 mt-6 flex gap-1.5 overflow-x-auto no-scrollbar">
        {tabs.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${tab === t.id ? 'bg-brand-600 text-white shadow-glow' : 'bg-white text-slate-500 hover:bg-surface-muted'}`}>
            <t.icon className="h-4 w-4" /> {t.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={tab}
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
          {tab === 'ordens' && <TabOrdens onOpen={setOp} />}
          {tab === 'maquinas' && <TabMaquinas toast={toast} />}
          {tab === 'equipe' && <TabEquipe toast={toast} />}
          {tab === 'qualidade' && <TabQualidade />}
          {tab === 'retrabalho' && <TabRetrabalho toast={toast} />}
        </motion.div>
      </AnimatePresence>

      <AnimatePresence>
        {op && <OPDrawer op={op} onClose={() => setOp(null)} toast={toast} />}
      </AnimatePresence>
    </div>
  )
}

// ============================================================
// KPI ROW
// ============================================================
function KpiRow() {
  const k = producaoKPIs
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {/* OEE gauge destacado */}
      <div className="card relative col-span-2 flex items-center gap-4 overflow-hidden p-4 lg:col-span-1">
        <ResponsiveContainer width={88} height={88}>
          <RadialBarChart innerRadius="72%" outerRadius="100%" data={[{ v: k.oeeMedio, fill: '#2f66f6' }]} startAngle={90} endAngle={-270}>
            <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
            <RadialBar dataKey="v" cornerRadius={20} background={{ fill: '#eef1f7' }} />
          </RadialBarChart>
        </ResponsiveContainer>
        <div className="absolute left-[44px] top-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
          <p className="text-lg font-extrabold text-brand-700">{k.oeeMedio}%</p>
        </div>
        <div className="ml-2">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-400">OEE Médio</p>
          <p className="text-[11px] text-slate-400">Eficiência global</p>
          <span className="chip mt-1 bg-emerald-50 text-emerald-700">▲ 4% mês</span>
        </div>
      </div>

      <MiniKpi icon={Timer} label="Lead time médio" value={`${k.leadTimeMedio} dias`} sub="pedido → entrega" tone="indigo" />
      <MiniKpi icon={Gauge} label="Throughput hoje" value={`${k.throughputHoje} m²`} sub={`meta ${k.metaThroughput} m²`} tone="blue" progress={(k.throughputHoje / k.metaThroughput) * 100} />
      <MiniKpi icon={CheckCircle2} label="Entregas no prazo" value={`${k.onTime}%`} sub="on-time delivery" tone="emerald" />
      <MiniKpi icon={Cog} label="OPs ativas" value={String(k.opsAtivas)} sub={`${k.opsFila} na fila`} tone="blue" />
      <MiniKpi icon={Gauge} label="Capacidade usada" value={`${k.capacidadeUtil}%`} sub="da capacidade diária" tone="indigo" progress={k.capacidadeUtil} />
      <MiniKpi icon={AlertTriangle} label="Taxa de retrabalho" value={`${k.retrabalho}%`} sub="meta < 5%" tone="amber" />
      <MiniKpi icon={CheckCircle2} label="Concluídas hoje" value={String(k.opsConcluidasHoje)} sub="ordens finalizadas" tone="emerald" />
    </div>
  )
}

function MiniKpi({ icon: Icon, label, value, sub, tone, progress }: {
  icon: typeof Factory; label: string; value: string; sub: string
  tone: 'blue' | 'indigo' | 'emerald' | 'amber'; progress?: number
}) {
  const tones = {
    blue: 'bg-brand-50 text-brand-600', indigo: 'bg-indigo-50 text-indigo-600',
    emerald: 'bg-emerald-50 text-emerald-600', amber: 'bg-amber-50 text-amber-600',
  }
  const bar = { blue: '#2f66f6', indigo: '#6366f1', emerald: '#10b981', amber: '#f59e0b' }
  return (
    <div className="card p-4">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">{label}</p>
        <div className={`grid h-8 w-8 place-items-center rounded-lg ${tones[tone]}`}><Icon className="h-4 w-4" /></div>
      </div>
      <p className="mt-1.5 text-xl font-extrabold text-ink">{value}</p>
      {progress !== undefined ? (
        <div className="mt-1.5"><Progress value={progress} color={bar[tone]} /></div>
      ) : (
        <p className="text-[11px] text-slate-400">{sub}</p>
      )}
      {progress !== undefined && <p className="mt-1 text-[11px] text-slate-400">{sub}</p>}
    </div>
  )
}

// ============================================================
// TAB: ORDENS DE PRODUÇÃO
// ============================================================
const prioRank = { Urgente: 0, Alta: 1, Média: 2, Baixa: 3 }

function TabOrdens({ onOpen }: { onOpen: (op: OrdemProducao) => void }) {
  const [filtro, setFiltro] = useState<'Todas' | 'Urgente' | 'Em andamento' | 'Na fila'>('Todas')

  const lista = [...ordensProducao]
    .filter((o) => {
      if (filtro === 'Urgente') return o.prioridade === 'Urgente'
      if (filtro === 'Na fila') return o.status === 'Na fila'
      if (filtro === 'Em andamento') return o.progresso > 0 && o.progresso < 100
      return true
    })
    .sort((a, b) => prioRank[a.prioridade] - prioRank[b.prioridade])

  return (
    <div>
      <div className="mb-4 flex gap-1.5 overflow-x-auto no-scrollbar">
        {(['Todas', 'Urgente', 'Em andamento', 'Na fila'] as const).map((f) => (
          <button key={f} onClick={() => setFiltro(f)}
            className={`chip shrink-0 border ${filtro === f ? 'border-brand-200 bg-brand-50 text-brand-700' : 'border-slate-200 bg-white text-slate-500'}`}>{f}</button>
        ))}
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        {lista.map((o) => {
          const etapaAtual = o.etapas.find((e) => e.status === 'andamento')
          return (
            <motion.button key={o.id} layout onClick={() => onOpen(o)}
              whileHover={{ y: -2 }}
              className={`card group p-4 text-left transition hover:shadow-card ${o.atrasada ? 'ring-1 ring-rose-200' : ''}`}>
              <div className="mb-3 flex items-start justify-between">
                <div className="flex items-center gap-2.5">
                  <Avatar initials={o.avatar} />
                  <div>
                    <p className="flex items-center gap-2 font-bold text-ink">{o.id} <span className="text-[11px] font-normal text-slate-400">{o.pedido}</span></p>
                    <p className="text-[11px] text-slate-400">{o.empresa}</p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <Badge>{o.prioridade}</Badge>
                  {o.atrasada && <span className="chip bg-rose-50 text-rose-700"><AlertTriangle className="h-3 w-3" /> Atrasada</span>}
                </div>
              </div>

              <p className="mb-1 text-sm font-semibold text-ink">{o.produto}</p>
              <p className="mb-3 text-[11px] text-slate-400">{o.qtd} · {o.material}</p>

              <div className="mb-2 flex items-center gap-3">
                <Progress value={o.progresso} color={o.progresso === 100 ? '#10b981' : o.atrasada ? '#f43f5e' : '#2f66f6'} />
                <span className="w-9 text-right text-xs font-bold text-slate-500">{o.progresso}%</span>
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-400">
                <span className="flex items-center gap-1"><Printer className="h-3 w-3" /> {o.maquina.split(' ').slice(0, 2).join(' ')}</span>
                <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {o.operador.split(' ')[0]}</span>
                <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {o.tempoReal}/{o.tempoEst}</span>
                <span className={`flex items-center gap-1 ${o.atrasada ? 'font-bold text-rose-500' : ''}`}><CalendarClock className="h-3 w-3" /> {o.prazo}</span>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-slate-50 pt-2.5">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-brand-600">
                  <CircleDot className="h-3.5 w-3.5" /> {etapaAtual ? etapaAtual.nome : o.status === 'Pronto' ? 'Finalizada' : o.status}
                </span>
                <span className="flex items-center gap-1 text-xs font-bold text-slate-400 group-hover:text-brand-600">Detalhes <ChevronRight className="h-3.5 w-3.5" /></span>
              </div>
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}

// ============================================================
// OP DRAWER (detalhe completo)
// ============================================================
const etapaIcon: Record<StatusEtapaOP, React.ReactNode> = {
  concluido: <CheckCircle2 className="h-4 w-4 text-emerald-500" />,
  andamento: <Play className="h-4 w-4 text-brand-600" />,
  pendente: <CircleDot className="h-4 w-4 text-slate-300" />,
}

function OPDrawer({ op, onClose, toast }: { op: OrdemProducao; onClose: () => void; toast: (m: string) => void }) {
  return (
    <>
      <motion.div className="fixed inset-0 z-50 bg-ink/50 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
      <motion.aside className="fixed inset-y-0 right-0 z-50 w-full max-w-md overflow-y-auto bg-surface no-scrollbar sm:max-w-lg"
        initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 30, stiffness: 280 }}>
        {/* Header */}
        <div className="gradient-brand sticky top-0 z-10 p-5 text-white">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <Avatar initials={op.avatar} size="lg" />
              <div>
                <p className="flex items-center gap-2 text-lg font-extrabold">{op.id} <span className="rounded-md bg-white/15 px-1.5 py-0.5 text-[11px] font-medium">{op.pedido}</span></p>
                <p className="text-sm text-brand-100/80">{op.empresa} · {op.cliente}</p>
              </div>
            </div>
            <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-lg bg-white/10 hover:bg-white/20"><X className="h-4 w-4" /></button>
          </div>
          <div className="mt-4 flex items-center gap-3">
            <div className="flex-1">
              <div className="mb-1 flex items-center justify-between text-xs"><span className="text-brand-100/80">Progresso</span><span className="font-bold">{op.progresso}%</span></div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/15"><div className="h-full rounded-full bg-white" style={{ width: `${op.progresso}%` }} /></div>
            </div>
            <Badge>{op.prioridade}</Badge>
          </div>
        </div>

        <div className="space-y-4 p-5">
          {op.atrasada && (
            <div className="flex items-center gap-2 rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-700">
              <AlertTriangle className="h-4 w-4" /> Esta OP está atrasada — priorize a conclusão.
            </div>
          )}

          {/* Resumo */}
          <div className="card p-4">
            <p className="mb-1 text-sm font-bold text-ink">{op.produto}</p>
            <p className="text-xs text-slate-400">{op.qtd} · {op.material}</p>
            <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
              <Info icon={Printer} label="Máquina" value={op.maquina} />
              <Info icon={Users} label="Operador" value={op.operador} />
              <Info icon={Clock} label="Tempo real / est." value={`${op.tempoReal} / ${op.tempoEst}`} />
              <Info icon={CalendarClock} label="Prazo" value={op.prazo} />
              <Info icon={Play} label="Entrada" value={op.entrada} />
              <Info icon={CircleDot} label="Status" value={op.status} />
            </div>
          </div>

          {/* Etapas / Timeline */}
          <Section title="Roteiro de produção" subtitle="Checklist de etapas">
            <div className="relative space-y-1 pl-2">
              {op.etapas.map((e, i) => (
                <div key={e.nome} className="relative flex items-start gap-3 pb-3">
                  {i < op.etapas.length - 1 && <span className={`absolute left-[7px] top-6 h-full w-0.5 ${e.status === 'concluido' ? 'bg-emerald-200' : 'bg-slate-100'}`} />}
                  <span className="relative z-10 mt-0.5">{etapaIcon[e.status]}</span>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <p className={`text-sm font-semibold ${e.status === 'pendente' ? 'text-slate-400' : 'text-ink'}`}>{e.nome}</p>
                      {e.tempo && <span className="text-[11px] font-medium text-slate-400">{e.tempo}</span>}
                    </div>
                    {e.operador && <p className="text-[11px] text-slate-400">{e.status === 'andamento' ? 'Em execução por' : 'Por'} {e.operador}</p>}
                    {e.status === 'andamento' && <span className="chip mt-1 bg-brand-50 text-brand-700"><Play className="h-3 w-3" /> Em andamento</span>}
                  </div>
                </div>
              ))}
            </div>
          </Section>

          {/* Consumo de materiais */}
          <Section title="Consumo de materiais" subtitle="Baixa automática no estoque">
            <div className="space-y-2">
              {op.consumo.map((c) => (
                <div key={c.material} className="flex items-center justify-between rounded-xl border border-slate-100 p-2.5">
                  <span className="flex items-center gap-2 text-sm text-ink"><Boxes className="h-4 w-4 text-slate-400" /> {c.material}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-ink">{c.qtd}</span>
                    {c.ok ? <span className="chip bg-emerald-50 text-emerald-700">Disponível</span> : <span className="chip bg-amber-50 text-amber-700">Repor</span>}
                  </div>
                </div>
              ))}
            </div>
          </Section>

          {/* Observações */}
          <Section title="Observações da OP">
            <p className="text-sm leading-relaxed text-slate-600">{op.obs}</p>
          </Section>

          {/* Ações */}
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => { toast('Etapa avançada ✓'); onClose() }} className="btn-primary"><ArrowRight className="h-4 w-4" /> Avançar etapa</button>
            <button onClick={() => { toast('Produção pausada'); onClose() }} className="btn-ghost"><Pause className="h-4 w-4" /> Pausar</button>
          </div>
        </div>
      </motion.aside>
    </>
  )
}

function Info({ icon: Icon, label, value }: { icon: typeof Factory; label: string; value: string }) {
  return (
    <div>
      <p className="flex items-center gap-1 text-[11px] text-slate-400"><Icon className="h-3 w-3" /> {label}</p>
      <p className="text-sm font-semibold text-ink">{value}</p>
    </div>
  )
}

// ============================================================
// TAB: MÁQUINAS & OEE
// ============================================================
function TabMaquinas({ toast }: { toast: (m: string) => void }) {
  return (
    <div className="grid gap-3 lg:grid-cols-2">
      {equipamentos.map((e) => {
        const op = e.status === 'Operando'
        const manut = e.status === 'Manutenção'
        return (
          <div key={e.nome} className="card p-5">
            <div className="mb-3 flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className={`grid h-11 w-11 place-items-center rounded-xl ${op ? 'bg-brand-50 text-brand-600' : manut ? 'bg-rose-50 text-rose-600' : 'bg-slate-100 text-slate-400'}`}>
                  {manut ? <Wrench className="h-5 w-5" /> : <Printer className="h-5 w-5" />}
                </div>
                <div>
                  <p className="font-bold text-ink">{e.nome}</p>
                  <p className="text-[11px] text-slate-400">{e.tipo}</p>
                </div>
              </div>
              <Badge>{e.status}</Badge>
            </div>

            <p className="mb-3 truncate text-xs text-slate-500">{op ? `▶ ${e.op}` : manut ? 'Manutenção preventiva em curso' : 'Disponível — aguardando OP'}</p>

            {/* OEE breakdown */}
            <div className="mb-3 grid grid-cols-4 gap-2">
              {[['OEE', e.oee, '#2f66f6'], ['Disp.', e.disponibilidade, '#6366f1'], ['Perf.', e.performance, '#0ea5e9'], ['Qual.', e.qualidade, '#10b981']].map(([l, v, c]) => (
                <div key={l as string} className="rounded-xl bg-surface-muted/50 p-2 text-center">
                  <p className="text-base font-extrabold" style={{ color: v ? (c as string) : '#cbd5e1' }}>{v as number}%</p>
                  <p className="text-[10px] text-slate-400">{l as string}</p>
                </div>
              ))}
            </div>

            {/* Tinta + manutenção + horas */}
            <div className="space-y-2 border-t border-slate-50 pt-3 text-xs">
              {e.tintaPct > 0 && (
                <div className="flex items-center gap-2">
                  <Droplet className="h-3.5 w-3.5 text-slate-400" />
                  <span className="w-20 text-slate-400">Nível tinta</span>
                  <Progress value={e.tintaPct} color={e.tintaPct < 40 ? '#f59e0b' : '#2f66f6'} />
                  <span className="w-8 text-right font-bold text-slate-500">{e.tintaPct}%</span>
                </div>
              )}
              <div className="flex items-center justify-between text-slate-400">
                <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" /> {e.horasHoje}h hoje · {e.horasMes}h mês</span>
                <span className="flex items-center gap-1.5"><Wrench className="h-3.5 w-3.5" /> Manut. {e.proxManut}</span>
              </div>
            </div>

            <button onClick={() => toast(manut ? 'Manutenção registrada ✓' : 'OP atribuída à máquina ✓')}
              className="btn-ghost mt-3 w-full py-2 text-xs">{manut ? 'Concluir manutenção' : op ? 'Ver ordem em execução' : 'Atribuir OP'}</button>
          </div>
        )
      })}
    </div>
  )
}

// ============================================================
// TAB: EQUIPE & CAPACIDADE
// ============================================================
const freelaStatusTone: Record<Freelancer['status'], string> = {
  Ativo: 'bg-emerald-50 text-emerald-700',
  Agendado: 'bg-amber-50 text-amber-700',
  Concluído: 'bg-slate-100 text-slate-500',
}

function TabEquipe({ toast }: { toast: (m: string) => void }) {
  const { data: freelancers = [] } = useFreelancers()
  const createFreela = useCreateFreelancer()
  const removeFreela = useRemoveFreelancer()
  const [modal, setModal] = useState(false)

  const custoFixoMes = operadores.reduce((s, o) => s + o.custoMes, 0)
  const freelaAtivos = freelancers.filter((f: any) => f.status !== 'Concluído')
  const custoFreela = freelancers.reduce((s: number, f: any) => s + Number(f.diaria) * Number(f.dias || 0), 0)

  const addFreelancer = (f: any) => {
    createFreela.mutate({
      codigo: f.id, nome: f.nome, avatar: f.avatar, funcao: f.funcao, projeto: f.projeto,
      diaria: f.diaria, dias: f.dias, inicio: f.inicio, status: f.status, avaliacao: f.avaliacao, contato: f.contato, pool: false,
    }, { onSuccess: () => { setModal(false); toast(`${f.nome} alocado ao projeto ✓`) } })
  }
  const removeFreelancer = (id: string) => removeFreela.mutate(id, { onSuccess: () => toast('Freelancer removido do projeto') })

  return (
    <div className="space-y-4">
      {/* KPIs de equipe */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <MiniTeamKpi icon={BadgeCheck} label="Equipe fixa (CLT)" value={String(operadores.length)} sub={`${fmtBRL(custoFixoMes)}/mês`} tone="blue" />
        <MiniTeamKpi icon={Briefcase} label="Freelancers ativos" value={String(freelaAtivos.length)} sub={`${freelancers.length} no total`} tone="indigo" />
        <MiniTeamKpi icon={Wallet} label="Custo freelancers" value={fmtBRL(custoFreela)} sub="período atual" tone="amber" />
        <MiniTeamKpi icon={Users} label="Força de trabalho" value={String(operadores.length + freelaAtivos.length)} sub="pessoas alocadas" tone="emerald" />
      </div>

      {/* Equipe Fixa */}
      <Section
        title="Equipe Fixa (CLT)"
        subtitle="Quadro permanente — carga vs. capacidade do turno"
        action={<span className="chip bg-brand-50 text-brand-700"><BadgeCheck className="h-3.5 w-3.5" /> Contrato fixo</span>}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          {operadores.map((o) => {
            const pct = Math.round((o.horas / o.capacidade) * 100)
            const over = pct > 90
            return (
              <div key={o.nome} className="rounded-2xl border border-slate-100 p-3.5">
                <div className="mb-2 flex items-center gap-3">
                  <div className="relative"><Avatar initials={o.avatar} />{o.status === 'Operando' && <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-white" />}</div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-ink">{o.nome}</p>
                    <p className="text-[11px] text-slate-400">{o.funcao}</p>
                  </div>
                  <span className={`chip ${o.status === 'Operando' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>{o.status}</span>
                </div>
                <div className="mb-1.5 flex items-center gap-3">
                  <Progress value={pct} color={over ? '#f59e0b' : '#2f66f6'} />
                  <span className={`w-12 text-right text-xs font-bold ${over ? 'text-amber-600' : 'text-slate-500'}`}>{o.horas}/{o.capacidade}h</span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>{o.ops} OP(s) · {fmtBRL(o.custoMes)}/mês</span>
                  <span className="flex items-center gap-1"><TrendingUp className="h-3 w-3 text-emerald-500" /> {o.eficiencia}% eficiência</span>
                </div>
              </div>
            )
          })}
        </div>
      </Section>

      {/* Freelancers por projeto */}
      <Section
        title="Freelancers por Projeto"
        subtitle="Reforço sob demanda — alocado e custeado por OP"
        action={<button onClick={() => setModal(true)} className="btn-primary px-3 py-2 text-sm"><UserPlus className="h-4 w-4" /> Adicionar freelancer</button>}
      >
        {freelancers.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-400">Nenhum freelancer alocado. Clique em "Adicionar freelancer".</div>
        ) : (
          <div className="grid gap-3 lg:grid-cols-2">
            {freelancers.map((f) => (
              <motion.div key={f.id} layout className="rounded-2xl border border-slate-100 p-3.5">
                <div className="mb-2 flex items-start gap-3">
                  <Avatar initials={f.avatar} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-bold text-ink">{f.nome}</p>
                      <span className="flex items-center gap-0.5 text-[11px] font-semibold text-amber-500"><Star className="h-3 w-3 fill-amber-400" /> {f.avaliacao}</span>
                    </div>
                    <p className="text-[11px] text-slate-400">{f.funcao}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className={`chip ${freelaStatusTone[f.status as Freelancer['status']]}`}>{f.status}</span>
                    <button onClick={() => removeFreelancer(f.id)} className="grid h-7 w-7 place-items-center rounded-lg text-slate-300 hover:bg-rose-50 hover:text-rose-500" title="Remover"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                </div>
                <div className="mb-2 flex items-center gap-1.5 rounded-lg bg-brand-50/60 px-2.5 py-1.5 text-[11px] font-medium text-brand-700">
                  <Briefcase className="h-3.5 w-3.5 shrink-0" /> <span className="truncate">{f.projeto}</span>
                </div>
                <div className="flex items-center justify-between border-t border-slate-50 pt-2 text-[11px] text-slate-400">
                  <span className="flex items-center gap-1"><CalendarDays className="h-3 w-3" /> {f.inicio} · {f.dias} {f.dias > 1 ? 'diárias' : 'diária'}</span>
                  <span className="text-sm font-extrabold text-ink">{fmtBRL(f.diaria * f.dias)}</span>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </Section>

      {/* Capacidade vs Demanda */}
      <Section title="Capacidade vs. Demanda" subtitle="Metros quadrados por dia (semana) — o freelancer cobre os picos">
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={capacidadeProducao} margin={{ left: -18, right: 6, top: 6 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#eef1f7" vertical={false} />
            <XAxis dataKey="dia" tickLine={false} axisLine={false} fontSize={11} stroke="#94a3b8" />
            <YAxis tickLine={false} axisLine={false} fontSize={11} stroke="#94a3b8" />
            <Tooltip formatter={(v: any) => `${v} m²`} contentStyle={{ borderRadius: 12, border: '1px solid #eef1f7' }} />
            <Legend iconType="circle" wrapperStyle={{ fontSize: 11 }} />
            <Bar dataKey="capacidade" fill="#dbe4f5" radius={[6, 6, 0, 0]} name="Capacidade fixa" />
            <Bar dataKey="demanda" fill="#2f66f6" radius={[6, 6, 0, 0]} name="Demanda" />
          </BarChart>
        </ResponsiveContainer>
        <div className="mt-2 flex items-center gap-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-800">
          <AlertTriangle className="h-4 w-4 shrink-0" /> Qua e Sex a demanda supera a capacidade fixa — aloque freelancers nesses dias para não atrasar entregas.
        </div>
      </Section>

      <AnimatePresence>
        {modal && <FreelancerModal onClose={() => setModal(false)} onAdd={addFreelancer} count={freelancers.length} />}
      </AnimatePresence>
    </div>
  )
}

function MiniTeamKpi({ icon: Icon, label, value, sub, tone }: {
  icon: typeof Factory; label: string; value: string; sub: string; tone: 'blue' | 'indigo' | 'emerald' | 'amber'
}) {
  const tones = {
    blue: 'bg-brand-50 text-brand-600', indigo: 'bg-indigo-50 text-indigo-600',
    emerald: 'bg-emerald-50 text-emerald-600', amber: 'bg-amber-50 text-amber-600',
  }
  return (
    <div className="card flex items-center gap-3 p-4">
      <div className={`grid h-10 w-10 place-items-center rounded-xl ${tones[tone]}`}><Icon className="h-5 w-5" /></div>
      <div><p className="text-lg font-extrabold text-ink">{value}</p><p className="text-[11px] text-slate-400">{label} · {sub}</p></div>
    </div>
  )
}

function FreelancerModal({ onClose, onAdd, count }: {
  onClose: () => void; onAdd: (f: Freelancer) => void; count: number
}) {
  const [poolIdx, setPoolIdx] = useState(0)
  const pool = freelancersPool[poolIdx]
  const [nome, setNome] = useState(pool.nome)
  const [funcao, setFuncao] = useState(pool.funcao)
  const [diaria, setDiaria] = useState(pool.diaria)
  const [dias, setDias] = useState(1)
  const [projeto, setProjeto] = useState(`${ordensProducao[0].id} — ${ordensProducao[0].empresa}`)
  const [inicio, setInicio] = useState('16/06')

  const pickPool = (i: number) => {
    setPoolIdx(i); setNome(freelancersPool[i].nome); setFuncao(freelancersPool[i].funcao); setDiaria(freelancersPool[i].diaria)
  }

  const salvar = () => {
    const avatar = nome.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase() || 'FR'
    onAdd({
      id: `FR-${String(count + 1).padStart(2, '0')}-${Date.now().toString().slice(-3)}`,
      nome, avatar, funcao, projeto, diaria, dias, inicio,
      status: 'Agendado', avaliacao: pool?.avaliacao ?? 4.5, contato: '(11) 9____-____',
    })
  }

  return (
    <>
      <motion.div className="fixed inset-0 z-[60] bg-ink/50 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
      <motion.div className="fixed inset-x-0 bottom-0 z-[60] mx-auto sm:inset-0 sm:flex sm:items-center sm:justify-center sm:p-4"
        initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 40 }}>
        <div className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white p-6 shadow-card no-scrollbar sm:max-w-lg sm:rounded-3xl">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="grid h-9 w-9 place-items-center rounded-xl bg-brand-50 text-brand-600"><UserPlus className="h-4.5 w-4.5" /></div>
              <div>
                <h3 className="text-lg font-bold">Adicionar Freelancer</h3>
                <p className="text-xs text-slate-400">Alocado e custeado por projeto</p>
              </div>
            </div>
            <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-surface-muted"><X className="h-4 w-4" /></button>
          </div>

          {/* Pool */}
          <p className="label">Escolher do cadastro (opcional)</p>
          <div className="mb-4 flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {freelancersPool.map((p, i) => (
              <button key={p.nome} onClick={() => pickPool(i)}
                className={`flex shrink-0 items-center gap-2 rounded-xl border-2 px-3 py-2 text-left transition ${poolIdx === i ? 'border-brand-500 bg-brand-50' : 'border-slate-100 hover:border-brand-200'}`}>
                <Avatar initials={p.nome.split(' ').map((n) => n[0]).slice(0, 2).join('')} size="sm" />
                <div>
                  <p className="text-xs font-bold text-ink">{p.nome.split(' ')[0]}</p>
                  <p className="flex items-center gap-0.5 text-[10px] text-amber-500"><Star className="h-2.5 w-2.5 fill-amber-400" /> {p.avaliacao}</p>
                </div>
              </button>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2"><label className="label">Nome do freelancer</label><input className="input" value={nome} onChange={(e) => setNome(e.target.value)} /></div>
            <div className="sm:col-span-2">
              <label className="label">Função</label>
              <select className="input" value={funcao} onChange={(e) => setFuncao(e.target.value)}>
                {funcoesFreela.map((f) => <option key={f}>{f}</option>)}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="label">Projeto / Ordem de produção</label>
              <select className="input" value={projeto} onChange={(e) => setProjeto(e.target.value)}>
                {ordensProducao.map((o) => <option key={o.id}>{`${o.id} — ${o.empresa}`}</option>)}
              </select>
            </div>
            <div><label className="label">Diária (R$)</label><input type="number" className="input" value={diaria} onChange={(e) => setDiaria(+e.target.value)} /></div>
            <div><label className="label">Nº de diárias</label><input type="number" className="input" value={dias} onChange={(e) => setDias(Math.max(1, +e.target.value))} /></div>
            <div className="sm:col-span-2"><label className="label">Início</label><input className="input" value={inicio} onChange={(e) => setInicio(e.target.value)} placeholder="dd/mm" /></div>
          </div>

          <div className="mt-4 flex items-center justify-between rounded-2xl bg-gradient-to-br from-brand-900 to-brand-700 p-4 text-white">
            <div>
              <p className="text-xs text-brand-100/80">Custo total do freelancer</p>
              <p className="text-[11px] text-brand-100/60">{fmtBRL(diaria)} × {dias} {dias > 1 ? 'diárias' : 'diária'}</p>
            </div>
            <p className="text-2xl font-extrabold">{fmtBRL(diaria * dias)}</p>
          </div>

          <div className="mt-4 flex gap-2">
            <button onClick={onClose} className="btn-ghost flex-1">Cancelar</button>
            <button onClick={salvar} className="btn-primary flex-1"><UserPlus className="h-4 w-4" /> Alocar ao projeto</button>
          </div>
        </div>
      </motion.div>
    </>
  )
}

// ============================================================
// TAB: QUALIDADE & CRONOGRAMA
// ============================================================
function TabQualidade() {
  return (
    <div className="space-y-4">
      {/* Resumo qualidade */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { l: 'Aprovadas', v: qualidadeResumo.aprovadas, i: CheckCircle2, c: 'text-emerald-600 bg-emerald-50' },
          { l: 'Refações', v: qualidadeResumo.refacoes, i: AlertTriangle, c: 'text-rose-600 bg-rose-50' },
          { l: 'Pendentes', v: qualidadeResumo.pendentes, i: Clock, c: 'text-amber-600 bg-amber-50' },
          { l: 'Taxa aprovação', v: `${qualidadeResumo.taxaAprovacao}%`, i: ShieldCheck, c: 'text-brand-600 bg-brand-50' },
        ].map((k) => (
          <div key={k.l} className="card flex items-center gap-3 p-4">
            <div className={`grid h-10 w-10 place-items-center rounded-xl ${k.c}`}><k.i className="h-5 w-5" /></div>
            <div><p className="text-lg font-extrabold text-ink">{k.v}</p><p className="text-[11px] text-slate-400">{k.l}</p></div>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Controle de qualidade */}
        <Section title="Controle de Qualidade" subtitle="Conferências do dia">
          <div className="space-y-2">
            {controleQualidade.map((q) => {
              const tone = q.resultado === 'Aprovado' ? 'bg-emerald-50 text-emerald-700' : q.resultado === 'Refação' ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-700'
              return (
                <div key={q.op} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-ink">{q.op} · {q.item}</p>
                    <p className="text-[11px] text-slate-400">{q.motivo} · {q.inspetor !== '—' ? `Insp. ${q.inspetor}` : 'sem inspeção'} {q.hora !== '—' ? `· ${q.hora}` : ''}</p>
                  </div>
                  <span className={`chip ${tone}`}>{q.resultado}</span>
                </div>
              )
            })}
          </div>
        </Section>

        {/* Cronograma de máquinas */}
        <Section title="Cronograma do Turno" subtitle="Agenda das máquinas — hoje (08h às 18h)">
          <div className="space-y-3">
            {cronograma.map((m) => (
              <div key={m.maquina}>
                <p className="mb-1 text-xs font-bold text-ink">{m.maquina}</p>
                <div className="relative flex h-7 overflow-hidden rounded-lg bg-slate-50">
                  {m.blocos.map((b, i) => {
                    const total = cronogramaHoras.length - 1
                    const left = ((b.ini - cronogramaHoras[0]) / total) * 100
                    const width = ((b.fim - b.ini) / total) * 100
                    return (
                      <div key={i} className={`absolute top-0 flex h-full items-center justify-center ${b.cor}`}
                        style={{ left: `${left}%`, width: `${width}%` }}>
                        <span className="truncate px-1 text-[9px] font-bold text-white/90">{b.op}</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
            <div className="flex justify-between px-0.5 pt-1 text-[9px] text-slate-300">
              {cronogramaHoras.map((h) => <span key={h}>{h}h</span>)}
            </div>
          </div>
        </Section>
      </div>
    </div>
  )
}

// ============================================================
// TAB: RETRABALHO
// ============================================================
const rtTone: Record<StatusRetrabalho, string> = {
  'Aberto': 'bg-rose-50 text-rose-700',
  'Em retrabalho': 'bg-amber-50 text-amber-700',
  'Resolvido': 'bg-emerald-50 text-emerald-700',
}

function TabRetrabalho({ toast }: { toast: (m: string) => void }) {
  const { data: listaRaw = [] } = useRetrabalhos()
  const createRetrab = useCreateRetrabalho()
  const updateRetrab = useUpdateRetrabalho()
  const removeRetrab = useRemoveRetrabalho()
  const excluir = (r: any) => { if (confirm(`Excluir o retrabalho ${r.id || r.codigo || ''}?`)) removeRetrab.mutate(r.id, { onSuccess: () => toast('Retrabalho excluído') }) }
  const [filtro, setFiltro] = useState<'Todos' | StatusRetrabalho>('Todos')
  const [range, setRange] = useState<Range>(emptyRange)
  const [modal, setModal] = useState(false)
  const lista = listaRaw.filter((r: any) => inRange(r.data, range))

  const custoMesLive = lista.reduce((s: number, r: any) => s + Number(r.custo || 0), 0)
  const k = { ...retrabalhoKPIs, custoMes: custoMesLive || retrabalhoKPIs.custoMes, totalMes: lista.length || retrabalhoKPIs.totalMes }
  const reducaoCusto = Math.round(((k.custoMesAnterior - k.custoMes) / k.custoMesAnterior) * 100)
  const maxCausa = Math.max(...causasRetrabalho.map((c) => c.qtd))
  const visiveis = filtro === 'Todos' ? lista : lista.filter((r: any) => r.status === filtro)

  const avancar = (r: any) => {
    const next: StatusRetrabalho = r.status === 'Aberto' ? 'Em retrabalho' : 'Resolvido'
    updateRetrab.mutate({ id: r.id, status: next }, { onSuccess: () => toast('Status do retrabalho atualizado ✓') })
  }
  const registrar = (r: any) => {
    createRetrab.mutate({
      codigo: r.id, op_codigo: r.op, cliente_nome: r.cliente, empresa: r.empresa, avatar: r.avatar, produto: r.produto,
      causa: r.causa, detalhe: r.detalhe, responsavel: r.responsavel, detectado_em: r.detectadoEm,
      custo: r.custo, material_perdido: r.materialPerdido, horas: r.horas, status: r.status,
    }, { onSuccess: () => { setModal(false); toast('Retrabalho registrado ✓') } })
  }

  return (
    <div className="space-y-4">
      {/* KPIs */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="card flex items-center gap-3 p-4">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-rose-50 text-rose-600"><Wallet className="h-5 w-5" /></div>
          <div><p className="text-lg font-extrabold text-ink">{fmtBRL(k.custoMes)}</p><p className="text-[11px] text-slate-400">Custo de retrabalho (mês)</p></div>
        </div>
        <div className="card flex items-center gap-3 p-4">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-amber-50 text-amber-600"><RotateCcw className="h-5 w-5" /></div>
          <div><p className="text-lg font-extrabold text-ink">{k.totalMes}</p><p className="text-[11px] text-slate-400">Retrabalhos no mês</p></div>
        </div>
        <div className="card flex items-center gap-3 p-4">
          <div className={`grid h-10 w-10 place-items-center rounded-xl ${k.taxa <= k.metaTaxa ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}><Gauge className="h-5 w-5" /></div>
          <div><p className="text-lg font-extrabold text-ink">{k.taxa}%</p><p className="text-[11px] text-slate-400">Taxa · meta &lt; {k.metaTaxa}%</p></div>
        </div>
        <div className="card flex items-center gap-3 p-4">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-50 text-indigo-600"><Repeat className="h-5 w-5" /></div>
          <div><p className="text-lg font-extrabold text-ink">{k.reincidencia}%</p><p className="text-[11px] text-slate-400">Reincidência de causas</p></div>
        </div>
      </div>

      {/* Comparativo de custo */}
      <div className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className={`grid h-11 w-11 place-items-center rounded-xl ${reducaoCusto >= 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
            {reducaoCusto >= 0 ? <TrendingDown className="h-5 w-5" /> : <TrendingUp className="h-5 w-5" />}
          </div>
          <div>
            <p className="text-sm font-bold text-ink">Custo de retrabalho {reducaoCusto >= 0 ? 'caiu' : 'subiu'} {Math.abs(reducaoCusto)}% vs. mês anterior</p>
            <p className="text-[11px] text-slate-400">De {fmtBRL(k.custoMesAnterior)} para {fmtBRL(k.custoMes)} · tempo médio de resolução {k.tempoMedio}h</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2"><DateFilter value={range} onChange={setRange} /><button onClick={() => setModal(true)} className="btn-primary"><RefreshCcw className="h-4 w-4" /> Registrar retrabalho</button></div>
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        {/* Pareto de causas */}
        <Section title="Principais causas (Pareto)" subtitle="Onde atacar para reduzir retrabalho" className="lg:col-span-2">
          <div className="space-y-3">
            {causasRetrabalho.map((c) => (
              <div key={c.causa}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="font-semibold text-ink">{c.causa}</span>
                  <span className="text-[11px] text-slate-400">{c.qtd}x · {fmtBRL(c.custo)}</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full" style={{ width: `${(c.qtd / maxCausa) * 100}%`, backgroundColor: c.cor }} />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-start gap-2 rounded-xl bg-brand-50 p-3 text-xs text-brand-800">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> Erro de arte e cor divergente respondem pela maior parte do custo — reforçar checklist de pré-impressão e prova de cor.
          </div>
        </Section>

        {/* Lista de retrabalhos */}
        <Section title="Retrabalhos registrados" subtitle={`${visiveis.length} ocorrência(s)`} className="lg:col-span-3"
          action={
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
              {(['Todos', 'Aberto', 'Em retrabalho', 'Resolvido'] as const).map((f) => (
                <button key={f} onClick={() => setFiltro(f)}
                  className={`chip shrink-0 border ${filtro === f ? 'border-brand-200 bg-brand-50 text-brand-700' : 'border-slate-200 bg-white text-slate-500'}`}>{f}</button>
              ))}
            </div>
          }>
          <div className="space-y-2.5">
            {visiveis.map((r) => (
              <motion.div key={r.id} layout className="rounded-2xl border border-slate-100 p-3.5">
                <div className="mb-2 flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <Avatar initials={r.avatar} size="sm" />
                    <div>
                      <p className="flex items-center gap-2 text-sm font-bold text-ink">
                        {r.id} <span className="text-[11px] font-normal text-slate-400">{r.op}</span>
                        {r.reincidente && <span className="chip bg-rose-50 text-rose-700"><Repeat className="h-3 w-3" /> Reincidente</span>}
                      </p>
                      <p className="text-[11px] text-slate-400">{r.empresa} · {r.produto}</p>
                    </div>
                  </div>
                  <span className={`chip ${rtTone[r.status as StatusRetrabalho]}`}>{r.status}</span>
                </div>

                <div className="mb-2 flex flex-wrap items-center gap-1.5">
                  <span className="chip bg-slate-100 text-slate-600">{r.causa}</span>
                  <span className="chip bg-slate-100 text-slate-500">Detectado: {r.detectadoEm}</span>
                </div>
                <p className="mb-2 text-xs text-slate-500">{r.detalhe}</p>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-50 pt-2.5 text-[11px] text-slate-400">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {r.responsavel}</span>
                    <span className="flex items-center gap-1"><Boxes className="h-3 w-3" /> {r.materialPerdido}</span>
                    <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {r.horas}h</span>
                    <span className="font-bold text-rose-600">{fmtBRL(r.custo)}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    {r.status !== 'Resolvido' && (
                      <button onClick={() => avancar(r)} className="btn-soft px-3 py-1.5 text-xs">
                        {r.status === 'Aberto' ? <><Play className="h-3.5 w-3.5" /> Iniciar</> : <><CheckCircle2 className="h-3.5 w-3.5" /> Resolver</>}
                      </button>
                    )}
                    <button onClick={() => excluir(r)} className="grid h-7 w-7 place-items-center rounded-lg text-slate-300 hover:bg-rose-50 hover:text-rose-500" title="Excluir"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                </div>
              </motion.div>
            ))}
            {visiveis.length === 0 && <div className="py-10 text-center text-sm text-slate-400">Nenhum retrabalho neste filtro. 🎉</div>}
          </div>
        </Section>
      </div>

      <AnimatePresence>
        {modal && <RetrabalhoModal onClose={() => setModal(false)} onSave={registrar} count={lista.length} />}
      </AnimatePresence>
    </div>
  )
}

function RetrabalhoModal({ onClose, onSave, count }: { onClose: () => void; onSave: (r: Retrabalho) => void; count: number }) {
  const [op, setOpId] = useState(ordensProducao[0].id)
  const [causa, setCausa] = useState(causasOpcoes[0])
  const [detalhe, setDetalhe] = useState('')
  const [responsavel, setResponsavel] = useState(operadores[0].nome)
  const [detectadoEm, setDetectadoEm] = useState<Retrabalho['detectadoEm']>('Conferência (QC)')
  const [custo, setCusto] = useState(80)
  const [horas, setHoras] = useState(1)
  const [materialPerdido, setMaterialPerdido] = useState('')

  const salvar = () => {
    const ord = ordensProducao.find((o) => o.id === op)
    onSave({
      id: `RT-${count + 119}`, op,
      cliente: ord?.cliente ?? '—', empresa: ord?.empresa ?? '—', avatar: ord?.avatar ?? 'RT',
      produto: ord?.produto ?? '—', causa, detalhe: detalhe || 'Sem detalhes informados.',
      responsavel, detectadoEm, custo, materialPerdido: materialPerdido || '—', horas,
      status: 'Aberto', data: 'agora',
    })
  }

  return (
    <>
      <motion.div className="fixed inset-0 z-[60] bg-ink/50 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
      <motion.div className="fixed inset-x-0 bottom-0 z-[60] mx-auto sm:inset-0 sm:flex sm:items-center sm:justify-center sm:p-4"
        initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 40 }}>
        <div className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white p-6 shadow-card no-scrollbar sm:max-w-lg sm:rounded-3xl">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="grid h-9 w-9 place-items-center rounded-xl bg-rose-50 text-rose-600"><RotateCcw className="h-4.5 w-4.5" /></div>
              <div><h3 className="text-lg font-bold">Registrar Retrabalho</h3><p className="text-xs text-slate-400">Documente a causa para reduzir reincidência</p></div>
            </div>
            <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-surface-muted"><X className="h-4 w-4" /></button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2"><label className="label">Ordem de produção</label><select className="input" value={op} onChange={(e) => setOpId(e.target.value)}>{ordensProducao.map((o) => <option key={o.id}>{`${o.id} — ${o.empresa}`}</option>)}</select></div>
            <div><label className="label">Causa</label><select className="input" value={causa} onChange={(e) => setCausa(e.target.value)}>{causasOpcoes.map((c) => <option key={c}>{c}</option>)}</select></div>
            <div><label className="label">Detectado em</label><select className="input" value={detectadoEm} onChange={(e) => setDetectadoEm(e.target.value as Retrabalho['detectadoEm'])}>{['Conferência (QC)', 'Impressão', 'Acabamento', 'Cliente'].map((c) => <option key={c}>{c}</option>)}</select></div>
            <div><label className="label">Responsável</label><select className="input" value={responsavel} onChange={(e) => setResponsavel(e.target.value)}>{operadores.map((o) => <option key={o.nome}>{o.nome}</option>)}</select></div>
            <div><label className="label">Material perdido</label><input className="input" value={materialPerdido} onChange={(e) => setMaterialPerdido(e.target.value)} placeholder="Ex.: 3 m² lona" /></div>
            <div><label className="label">Custo (R$)</label><input type="number" className="input" value={custo} onChange={(e) => setCusto(+e.target.value)} /></div>
            <div><label className="label">Horas gastas</label><input type="number" step="0.5" className="input" value={horas} onChange={(e) => setHoras(+e.target.value)} /></div>
            <div className="sm:col-span-2"><label className="label">Descrição do problema</label><textarea className="input min-h-[64px]" value={detalhe} onChange={(e) => setDetalhe(e.target.value)} placeholder="O que aconteceu e como corrigir..." /></div>
          </div>

          <div className="mt-4 flex items-center justify-between rounded-2xl bg-rose-50 p-3.5">
            <span className="text-sm font-semibold text-rose-700">Impacto estimado</span>
            <span className="text-lg font-extrabold text-rose-700">{fmtBRL(custo)} · {horas}h</span>
          </div>

          <div className="mt-4 flex gap-2">
            <button onClick={onClose} className="btn-ghost flex-1">Cancelar</button>
            <button onClick={salvar} className="btn-primary flex-1"><RefreshCcw className="h-4 w-4" /> Registrar</button>
          </div>
        </div>
      </motion.div>
    </>
  )
}

