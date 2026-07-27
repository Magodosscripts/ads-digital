import { useState, useMemo, useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  FileText, Plus, X, Search, Download, Send, Zap, Calculator,
  CheckCircle2, FileCheck2, Clock, Sparkles, LayoutGrid, List,
  Trash2, ArrowRight, Truck, Percent, CreditCard, User,
  ChevronRight, History, ThumbsUp, Package, Image as ImageIcon,
} from 'lucide-react'
import { PageHeader, Badge, Avatar, useFakeToast, Section } from '../components/ui'
import {
  orcStatusFlow, catalogoRapido, produtos,
  condicoesPagamento, canaisOrigem, fmtBRL,
  type StatusOrc, type Orcamento, type OrcItem,
} from '../data/mock'
import { useOrcamentos, useSalvarOrcamento, useAprovarOrcamento, useEmpresa, useProdutos, useRemoveOrcamento } from '../hooks/data'
import { useClientesList } from '../hooks/useClientes'
import DateFilter, { emptyRange, inRange, type Range } from '../components/DateFilter'
import { gerarOrcamentoPDF } from '../lib/pdf'

// Sintetiza itens para orçamentos que ainda não têm lista detalhada carregada
function getItens(o: any): OrcItem[] {
  if (o.itens && o.itens.length) return o.itens
  const qtd = Number(o.qtd) || 1
  return [{
    produto: o.produto ?? '—', qtd, medidas: o.medidas ?? '', material: o.material ?? '',
    acabamento: o.acabamento ?? '', valorUnit: Math.round((Number(o.valor) || 0) / qtd), subtotal: Number(o.valor) || 0,
  }]
}

export default function Orcamentos() {
  const [filter, setFilter] = useState<StatusOrc | 'Todos'>('Todos')
  const [query, setQuery] = useState('')
  const [view, setView] = useState<'lista' | 'funil'>('lista')
  const [modal, setModal] = useState<null | 'novo' | 'rapido'>(null)
  const [sel, setSel] = useState<Orcamento | null>(null)
  const [range, setRange] = useState<Range>(emptyRange)
  const toast = useFakeToast()
  const { data: orcData = [] } = useOrcamentos()

  const dateFiltered = useMemo(() => orcData.filter((o: any) => inRange(o.criado, range)), [orcData, range])
  const filtered = useMemo(() =>
    dateFiltered.filter((o: any) =>
      (filter === 'Todos' || o.status === filter) &&
      ((o.cliente ?? '').toLowerCase().includes(query.toLowerCase()) ||
        (o.empresa ?? '').toLowerCase().includes(query.toLowerCase()) ||
        String(o.codigo ?? '').toLowerCase().includes(query.toLowerCase()))
    ), [filter, query, dateFiltered])

  const emNegociacao = dateFiltered.filter((o: any) => ['Orçamento', 'Enviado', 'Aguardando Cliente'].includes(o.status))
  const valorNeg = emNegociacao.reduce((s: number, o: any) => s + Number(o.valor), 0)
  const aprovados = dateFiltered.filter((o: any) => ['Aprovado', 'Produção', 'Finalizado', 'Entregue'].includes(o.status)).length
  const taxa = dateFiltered.length ? Math.round((aprovados / dateFiltered.length) * 100) : 0
  const ticket = dateFiltered.length ? Math.round(dateFiltered.reduce((s: number, o: any) => s + Number(o.valor), 0) / dateFiltered.length) : 0

  return (
    <div>
      <PageHeader
        title="Orçamentos"
        subtitle="Monte, precifique, envie e converta — do pedido à entrega"
        icon={<FileText className="h-5 w-5" />}
        action={
          <>
            <button onClick={() => setModal('rapido')} className="btn-ghost"><Zap className="h-4 w-4 text-brand-600" /> <span className="hidden sm:inline">Gerador Rápido</span></button>
            <button onClick={() => setModal('novo')} className="btn-primary"><Plus className="h-4 w-4" /> Novo Orçamento</button>
          </>
        }
      />

      {/* KPIs */}
      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-5">
        {[
          { l: 'Total de orçamentos', v: String(orcData.length), i: FileText, c: 'text-brand-600 bg-brand-50' },
          { l: 'Em negociação', v: String(emNegociacao.length), i: Clock, c: 'text-amber-600 bg-amber-50' },
          { l: 'Valor em aberto', v: fmtBRL(valorNeg), i: Package, c: 'text-indigo-600 bg-indigo-50' },
          { l: 'Taxa de conversão', v: `${taxa}%`, i: CheckCircle2, c: 'text-emerald-600 bg-emerald-50' },
          { l: 'Ticket médio', v: fmtBRL(ticket), i: Calculator, c: 'text-brand-600 bg-brand-50' },
        ].map((k) => (
          <div key={k.l} className="card flex items-center gap-3 p-4">
            <div className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${k.c}`}><k.i className="h-5 w-5" /></div>
            <div className="min-w-0"><p className="truncate text-lg font-extrabold text-ink">{k.v}</p><p className="text-[11px] text-slate-400">{k.l}</p></div>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} className="input pl-10" placeholder="Buscar por cliente, empresa ou nº..." />
        </div>
        <div className="flex items-center gap-2">
          {view === 'lista' && (
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
              {(['Todos', ...orcStatusFlow] as const).map((s) => (
                <button key={s} onClick={() => setFilter(s as StatusOrc | 'Todos')}
                  className={`chip shrink-0 whitespace-nowrap border ${filter === s ? 'border-brand-200 bg-brand-50 text-brand-700' : 'border-slate-200 bg-white text-slate-500'}`}>{s}</button>
              ))}
            </div>
          )}
          <div className="flex shrink-0 rounded-xl border border-slate-200 bg-white p-1">
            <button onClick={() => setView('lista')} className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${view === 'lista' ? 'bg-brand-50 text-brand-700' : 'text-slate-400'}`}><List className="h-3.5 w-3.5" /> Lista</button>
            <button onClick={() => setView('funil')} className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${view === 'funil' ? 'bg-brand-50 text-brand-700' : 'text-slate-400'}`}><LayoutGrid className="h-3.5 w-3.5" /> Funil</button>
          </div>
        </div>
      </div>

      <div className="mb-4"><DateFilter value={range} onChange={setRange} /></div>

      {view === 'lista' ? (
        <ListaView data={filtered} onOpen={setSel} toast={toast} />
      ) : (
        <FunilView data={dateFiltered} onOpen={setSel} />
      )}

      <AnimatePresence>
        {sel && <OrcDrawer orc={sel} onClose={() => setSel(null)} toast={toast} />}
        {modal === 'novo' && <NovoOrcamentoModal onClose={() => setModal(null)} onSave={() => { setModal(null); toast('Orçamento criado e PDF gerado ✓') }} />}
        {modal === 'rapido' && <GeradorRapidoModal onClose={() => setModal(null)} onSave={() => { setModal(null); toast('Orçamento rápido salvo ✓') }} />}
      </AnimatePresence>
    </div>
  )
}

// ============================================================
// LISTA
// ============================================================
function ListaView({ data, onOpen, toast }: { data: any[]; onOpen: (o: any) => void; toast: (m: string) => void }) {
  const { data: emp = [] } = useEmpresa()
  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-surface-muted/40 text-left text-[11px] uppercase tracking-wide text-slate-400">
              <th className="px-4 py-3 font-bold">Nº / Cliente</th>
              <th className="hidden px-4 py-3 font-bold md:table-cell">Itens</th>
              <th className="hidden px-4 py-3 font-bold lg:table-cell">Validade</th>
              <th className="px-4 py-3 font-bold">Valor</th>
              <th className="px-4 py-3 font-bold">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {data.map((o) => {
              const itens = getItens(o)
              return (
                <tr key={o.id} onClick={() => onOpen(o)} className="cursor-pointer border-b border-slate-50 transition hover:bg-surface-muted/40">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <Avatar initials={o.avatar} size="sm" />
                      <div>
                        <p className="font-semibold text-ink">{o.empresa}</p>
                        <p className="text-[11px] text-slate-400">{o.codigo} · {o.cliente}</p>
                      </div>
                    </div>
                  </td>
                  <td className="hidden px-4 py-3 text-slate-600 md:table-cell">
                    {itens.length > 1 ? <span className="chip bg-brand-50 text-brand-700">{itens.length} itens</span> : `${itens[0].qtd}x ${itens[0].produto}`}
                  </td>
                  <td className="hidden px-4 py-3 text-slate-500 lg:table-cell">{o.validade}</td>
                  <td className="px-4 py-3 font-bold text-ink">{fmtBRL(o.valor)}</td>
                  <td className="px-4 py-3"><Badge>{o.status}</Badge></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
                      <button onClick={() => { gerarOrcamentoPDF(o, getItens(o), emp[0]); toast('PDF gerado ✓') }} className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-brand-50 hover:text-brand-600" title="Baixar PDF"><Download className="h-4 w-4" /></button>
                      <button onClick={() => toast('Orçamento enviado no WhatsApp ✓')} className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-emerald-50 hover:text-emerald-600" title="Enviar"><Send className="h-4 w-4" /></button>
                      <button onClick={() => onOpen(o)} className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-surface-muted" title="Detalhes"><ChevronRight className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {data.length === 0 && <div className="py-12 text-center text-sm text-slate-400">Nenhum orçamento encontrado.</div>}
    </div>
  )
}

// ============================================================
// FUNIL / PIPELINE
// ============================================================
function FunilView({ data, onOpen }: { data: any[]; onOpen: (o: Orcamento) => void }) {
  const cores: Record<StatusOrc, string> = {
    'Orçamento': 'bg-slate-400', 'Enviado': 'bg-blue-500', 'Aguardando Cliente': 'bg-amber-500',
    'Aprovado': 'bg-emerald-500', 'Produção': 'bg-indigo-500', 'Finalizado': 'bg-teal-500', 'Entregue': 'bg-brand-900',
  }
  return (
    <div className="flex gap-3 overflow-x-auto pb-4 no-scrollbar">
      {orcStatusFlow.map((st) => {
        const items = data.filter((o: any) => o.status === st)
        const total = items.reduce((s: number, o: any) => s + Number(o.valor), 0)
        return (
          <div key={st} className="w-[270px] shrink-0">
            <div className="mb-3 flex items-center justify-between rounded-xl bg-white px-3 py-2.5 shadow-soft">
              <div className="flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-full ${cores[st]}`} />
                <span className="text-sm font-bold text-ink">{st}</span>
                <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-500">{items.length}</span>
              </div>
              <span className="text-[11px] font-semibold text-slate-400">{fmtBRL(total)}</span>
            </div>
            <div className="space-y-2.5">
              {items.map((o) => (
                <motion.button key={o.id} layout onClick={() => onOpen(o)} whileHover={{ y: -2 }} className="card w-full p-3 text-left">
                  <div className="mb-2 flex items-center gap-2">
                    <Avatar initials={o.avatar} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-ink">{o.empresa}</p>
                      <p className="text-[11px] text-slate-400">{o.codigo}</p>
                    </div>
                  </div>
                  <p className="mb-2 truncate text-xs text-slate-500">{o.produto}</p>
                  <div className="flex items-center justify-between border-t border-slate-50 pt-2">
                    <span className="text-sm font-extrabold text-brand-600">{fmtBRL(o.valor)}</span>
                    <span className="text-[10px] text-slate-400">val. {o.validade.slice(0, 5)}</span>
                  </div>
                </motion.button>
              ))}
              {items.length === 0 && <div className="rounded-xl border border-dashed border-slate-200 py-6 text-center text-xs text-slate-300">Vazio</div>}
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ============================================================
// DRAWER DE DETALHE
// ============================================================
function OrcDrawer({ orc, onClose, toast }: { orc: Orcamento; onClose: () => void; toast: (m: string) => void }) {
  const itens = getItens(orc)
  const subtotal = itens.reduce((s, i) => s + i.subtotal, 0)
  const desconto = orc.desconto ?? 0
  const entrega = orc.entrega ?? 0
  const total = subtotal - desconto + entrega
  const stepIdx = orcStatusFlow.indexOf(orc.status)
  const aprovar = useAprovarOrcamento()
  const remove = useRemoveOrcamento()
  const { data: emp = [] } = useEmpresa()

  const act = (m: string) => { toast(m); onClose() }
  const aprovarOrc = () => aprovar.mutate({ p_orc: (orc as any).id }, { onSuccess: () => act('Orçamento aprovado — pedido gerado ✓') })
  const excluir = () => { if (confirm(`Excluir o orçamento ${(orc as any).codigo}?`)) remove.mutate((orc as any).id, { onSuccess: () => act('Orçamento excluído') }) }

  return (
    <>
      <motion.div className="fixed inset-0 z-50 bg-ink/50 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
      <motion.aside className="fixed inset-y-0 right-0 z-50 w-full max-w-md overflow-y-auto bg-surface no-scrollbar sm:max-w-lg"
        initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 30, stiffness: 280 }}>
        {/* Header */}
        <div className="gradient-brand sticky top-0 z-10 p-5 text-white">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <Avatar initials={orc.avatar} size="lg" />
              <div>
                <p className="text-lg font-extrabold">{orc.id}</p>
                <p className="text-sm text-brand-100/80">{orc.empresa} · {orc.cliente}</p>
              </div>
            </div>
            <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-lg bg-white/10 hover:bg-white/20"><X className="h-4 w-4" /></button>
          </div>
          <div className="mt-4 flex items-center justify-between">
            <Badge>{orc.status}</Badge>
            <p className="text-2xl font-extrabold">{fmtBRL(total)}</p>
          </div>
        </div>

        <div className="space-y-4 p-5">
          {/* Status timeline */}
          <div className="card p-4">
            <p className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-400">Etapa do orçamento</p>
            <div className="flex items-center">
              {orcStatusFlow.map((st, i) => (
                <div key={st} className="flex flex-1 flex-col items-center last:flex-none">
                  <div className="flex w-full items-center">
                    <span className={`mx-auto grid h-7 w-7 place-items-center rounded-full text-[11px] font-bold ${i <= stepIdx ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-400'}`}>
                      {i < stepIdx ? <CheckCircle2 className="h-4 w-4" /> : i + 1}
                    </span>
                    {i < orcStatusFlow.length - 1 && <span className={`h-0.5 flex-1 ${i < stepIdx ? 'bg-brand-500' : 'bg-slate-100'}`} />}
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-2 text-center text-xs font-semibold text-brand-700">{orc.status}</p>
          </div>

          {/* Itens */}
          <Section title={`Itens do orçamento (${itens.length})`}>
            <div className="space-y-2">
              {itens.map((it, i) => {
                const grade = ((it as any).grade ?? []) as { largura?: any; altura?: any; qtd: any; tamanho?: any }[]
                const imagem = (it as any).imagem_url ?? (it as any).imagem
                return (
                <div key={i} className="rounded-xl border border-slate-100 p-3">
                  <div className="flex items-start gap-3">
                    {imagem && <img src={imagem} alt="" className="h-14 w-14 shrink-0 rounded-lg border border-slate-100 object-cover" />}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-semibold text-ink">{it.qtd}x {it.produto}</p>
                        <p className="shrink-0 text-sm font-bold text-ink">{fmtBRL(it.subtotal)}</p>
                      </div>
                      <p className="text-[11px] text-slate-400">{it.medidas}{it.material && it.material !== it.produto ? ` · ${it.material}` : ''}</p>
                      <p className="mt-0.5 text-[11px] text-slate-400">{fmtBRL(it.valorUnit)} {it.area ? '/m²' : '/un'} {it.area ? `· ${it.area} m²` : ''}</p>
                      {grade.length > 0 && (
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {grade.map((g, gi) => <span key={gi} className="chip bg-brand-50 text-[10px] text-brand-700">{g.tamanho != null && g.tamanho !== '' ? `${g.tamanho}` : `${g.largura}×${g.altura}m`} · {g.qtd}un</span>)}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )})}
            </div>
            {/* Totais */}
            <div className="mt-3 space-y-1.5 rounded-xl bg-surface-muted/50 p-3 text-sm">
              <Row l="Subtotal" v={fmtBRL(subtotal)} />
              {desconto > 0 && <Row l="Desconto" v={`- ${fmtBRL(desconto)}`} tone="text-emerald-600" />}
              {entrega > 0 && <Row l="Entrega / instalação" v={`+ ${fmtBRL(entrega)}`} />}
              <div className="flex items-center justify-between border-t border-slate-200 pt-1.5"><span className="font-bold text-ink">Total</span><span className="text-lg font-extrabold text-brand-600">{fmtBRL(total)}</span></div>
            </div>
          </Section>

          {/* Condições */}
          <Section title="Condições comerciais">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <Info icon={CreditCard} label="Pagamento" value={orc.condPagamento ?? '50% entrada + 50% entrega'} />
              <Info icon={Clock} label="Prazo de produção" value={orc.prazo} />
              <Info icon={Calculator} label="Validade" value={orc.validade} />
              <Info icon={User} label="Responsável" value={orc.responsavel ?? 'Aline'} />
              <Info icon={Send} label="Origem" value={orc.canal ?? 'WhatsApp'} />
              <Info icon={FileText} label="Criado em" value={orc.criado} />
            </div>
          </Section>

          {/* Histórico */}
          {orc.historico && orc.historico.length > 0 && (
            <Section title="Histórico" subtitle="Linha do tempo do orçamento">
              <div className="space-y-2">
                {orc.historico.map((h, i) => (
                  <div key={i} className="flex items-start gap-2.5 text-sm">
                    <History className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
                    <div><p className="text-ink">{h.evento}</p><p className="text-[11px] text-slate-400">{h.quando}</p></div>
                  </div>
                ))}
              </div>
            </Section>
          )}

          {/* Ações */}
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => { gerarOrcamentoPDF(orc, itens, emp[0]); toast('PDF gerado ✓') }} className="btn-ghost"><Download className="h-4 w-4" /> Baixar PDF</button>
            <button onClick={() => act('Enviado no WhatsApp ✓')} className="btn-ghost"><Send className="h-4 w-4" /> WhatsApp</button>
            <button onClick={excluir} className="btn bg-rose-50 text-rose-600 hover:bg-rose-100"><Trash2 className="h-4 w-4" /> Excluir</button>
            {['Aprovado', 'Produção', 'Finalizado', 'Entregue'].includes(orc.status)
              ? <button onClick={aprovarOrc} className="btn-primary"><ArrowRight className="h-4 w-4" /> Gerar pedido</button>
              : <button onClick={aprovarOrc} className="btn-primary"><ThumbsUp className="h-4 w-4" /> Aprovar</button>}
          </div>
        </div>
      </motion.aside>
    </>
  )
}

function Row({ l, v, tone }: { l: string; v: string; tone?: string }) {
  return <div className="flex items-center justify-between text-slate-500"><span>{l}</span><span className={tone ?? 'text-ink'}>{v}</span></div>
}
function Info({ icon: Icon, label, value }: { icon: typeof FileText; label: string; value: string }) {
  return (
    <div>
      <p className="flex items-center gap-1 text-[11px] text-slate-400"><Icon className="h-3 w-3" /> {label}</p>
      <p className="text-sm font-semibold text-ink">{value}</p>
    </div>
  )
}

// ============================================================
// SHELL (modais)
// ============================================================
function Shell({ children, onClose, wide }: { children: React.ReactNode; onClose: () => void; wide?: boolean }) {
  return (
    <>
      <motion.div className="fixed inset-0 z-50 bg-ink/50 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
      <motion.div className="fixed inset-x-0 bottom-0 z-50 mx-auto sm:inset-0 sm:flex sm:items-center sm:justify-center sm:p-4"
        initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 40 }}>
        <div className={`max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white p-6 shadow-card no-scrollbar sm:rounded-3xl ${wide ? 'sm:max-w-3xl' : 'sm:max-w-lg'}`}>
          {children}
        </div>
      </motion.div>
    </>
  )
}

// ============================================================
// NOVO ORÇAMENTO — construtor multi-itens com precificação
// ============================================================
// Cada linha da grade de um item.
// Modo área: usa largura/altura. Modo tamanho (camisa etc.): usa `tamanho` (P/M/G…). Sempre tem `qtd`.
type GradeRow = { largura: number; altura: number; qtd: number; tamanho?: string }

// Tamanhos de vestuário disponíveis
const TAMANHOS = ['PP', 'P', 'M', 'G', 'GG', 'XG', 'Infantil'] as const

// Detecta se o produto é vestuário (camisa, camiseta, uniforme…) → grade por P/M/G
function isVestuario(p: any): boolean {
  const t = `${p?.nome ?? ''} ${p?.categoria ?? ''}`.toLowerCase()
  return /camis|camiset|blusa|regata|moletom|uniforme|vestu|jaleco|avental|boné|bone/.test(t)
}

type BuilderItem = {
  produtoId: string
  produtoNome: string
  grade: GradeRow[]      // grade (área OU tamanhos)
  precoM2: number        // valor do m² / por unidade — SEMPRE editável
  imagem: string | null  // mockup do serviço (data URL, simulado/local por enquanto)
}

const emptyGradeRow = (): GradeRow => ({ largura: 2, altura: 1, qtd: 1 })
const emptyTamRow = (): GradeRow => ({ largura: 0, altura: 0, qtd: 1, tamanho: 'M' })

// modo do item: 'area' (m²), 'tamanho' (vestuário) ou 'un' (unidade simples)
function itemMode(p: any): 'area' | 'tamanho' | 'un' {
  if (p ? p.unidade === 'm²' : true) return 'area'
  return isVestuario(p) ? 'tamanho' : 'un'
}

function calcItem(it: BuilderItem, produtos: any[]) {
  const p = produtos.find((x) => x.id === it.produtoId)
  const mode = itemMode(p)
  const isArea = mode === 'area'
  const preco = Number(it.precoM2) || 0
  const grade = it.grade.length ? it.grade : [isArea ? emptyGradeRow() : emptyTamRow()]
  // área total = soma de (larg×alt × qtd); qtd total = soma das qtds
  const area = grade.reduce((s, g) => s + (isArea ? g.largura * g.altura * g.qtd : 0), 0)
  const qtd = grade.reduce((s, g) => s + (Number(g.qtd) || 0), 0)
  const subtotal = isArea ? area * preco : qtd * preco
  const unit = qtd > 0 ? subtotal / qtd : subtotal
  return { p, mode, isArea, area, qtd, unit, subtotal, grade }
}

function NovoOrcamentoModal({ onClose, onSave }: { onClose: () => void; onSave: () => void }) {
  const salvar = useSalvarOrcamento()
  const { data: clientes = [] } = useClientesList()
  const { data: produtos = [] } = useProdutos()
  const { data: emp = [] } = useEmpresa()
  const [clienteId, setClienteId] = useState('')
  const [obs, setObs] = useState('')
  const emptyItem = (): BuilderItem => ({ produtoId: '', produtoNome: '', grade: [emptyGradeRow()], precoM2: 0, imagem: null })
  const [itens, setItens] = useState<BuilderItem[]>([emptyItem()])
  const [desconto, setDesconto] = useState(0)
  const [entrega, setEntrega] = useState(0)
  const [cond, setCond] = useState(condicoesPagamento[1])
  const [canal, setCanal] = useState(canaisOrigem[0])

  // quando o catálogo carrega, sugere o 1º produto/preço no item vazio (mas o preço fica editável)
  useEffect(() => {
    if (produtos.length && itens.length === 1 && !itens[0].produtoId) {
      const p = produtos[0]
      setItens([{ ...emptyItem(), produtoId: p.id, produtoNome: p.nome, precoM2: Number(p.precoBase) || 0 }])
    }
  }, [produtos.length])

  const addItem = () => {
    const p = produtos[0]
    setItens((l) => [...l, { ...emptyItem(), produtoId: p?.id ?? '', produtoNome: p?.nome ?? '', precoM2: Number(p?.precoBase) || 0 }])
  }
  const rmItem = (i: number) => setItens((l) => l.filter((_, idx) => idx !== i))
  const upd = (i: number, patch: Partial<BuilderItem>) => setItens((l) => l.map((it, idx) => idx === i ? { ...it, ...patch } : it))
  // ao trocar de produto: sugere o preço da tabela + ajusta o tipo de grade (área ↔ tamanho)
  const trocarProduto = (i: number, id: string) => {
    const p = produtos.find((x: any) => x.id === id)
    const mode = itemMode(p)
    upd(i, { produtoId: id, produtoNome: p?.nome ?? '', precoM2: Number(p?.precoBase) || 0,
      grade: [mode === 'area' ? emptyGradeRow() : emptyTamRow()] })
  }
  // adiciona linha na grade (respeita o tipo do produto atual)
  const addGrade = (i: number) => setItens((l) => l.map((it, idx) => {
    if (idx !== i) return it
    const p = produtos.find((x: any) => x.id === it.produtoId)
    return { ...it, grade: [...it.grade, itemMode(p) === 'area' ? emptyGradeRow() : emptyTamRow()] }
  }))
  const rmGrade = (i: number, g: number) => setItens((l) => l.map((it, idx) => idx === i ? { ...it, grade: it.grade.filter((_, gi) => gi !== g) } : it))
  const updGrade = (i: number, g: number, patch: Partial<GradeRow>) =>
    setItens((l) => l.map((it, idx) => idx === i ? { ...it, grade: it.grade.map((row, gi) => gi === g ? { ...row, ...patch } : row) } : it))
  // upload do mockup → data URL local (simulado, sem storage por enquanto)
  const setImagem = (i: number, file?: File) => {
    if (!file) return upd(i, { imagem: null })
    const reader = new FileReader()
    reader.onload = () => upd(i, { imagem: String(reader.result) })
    reader.readAsDataURL(file)
  }

  const subtotal = itens.reduce((s, it) => s + calcItem(it, produtos).subtotal, 0)
  const total = Math.max(0, subtotal - desconto + entrega)
  const margem = total * 0.55

  // monta os itens no formato do PDF/payload (com grade + imagem)
  const buildPdfItens = () => itens.map((it) => {
    const { p, mode, isArea, area, qtd, unit, subtotal, grade } = calcItem(it, produtos)
    const nome = it.produtoNome || p?.nome || 'Item'
    const un = p?.unidade || 'm²'
    return {
      produto: nome, qtd, valorUnit: it.precoM2 || unit, subtotal, imagem: it.imagem,
      medidas: isArea ? `${area.toFixed(2)} m²` : mode === 'tamanho' ? `${qtd} peças` : `${qtd} ${un}`,
      grade: isArea
        ? grade.map((g) => ({ largura: g.largura, altura: g.altura, qtd: g.qtd }))
        : mode === 'tamanho'
          ? grade.map((g) => ({ tamanho: g.tamanho, qtd: g.qtd }))
          : [],
    }
  })

  const baixarPDF = () => {
    const cli = clientes.find((c: any) => c.id === clienteId)
    gerarOrcamentoPDF(
      { codigo: 'ORÇAMENTO (rascunho)', empresa: cli?.empresa ?? cli?.nome ?? 'Cliente', cliente: cli?.nome ?? '',
        desconto, entrega, condPagamento: cond, observacoes: obs, criado: 'hoje', validade: '7 dias' },
      buildPdfItens(), emp[0],
    )
  }

  const handleSave = () => {
    const cli = clientes.find((c: any) => c.id === clienteId)
    const payloadItens = itens.map((it, idx) => {
      const { p, mode, isArea, area, qtd, unit, subtotal, grade } = calcItem(it, produtos)
      const nome = it.produtoNome || p?.nome || 'Item'
      const un = p?.unidade || 'm²'
      const medidas = isArea
        ? grade.map((g) => `${g.largura}x${g.altura}m (${g.qtd})`).join(', ')
        : mode === 'tamanho'
          ? grade.map((g) => `${g.tamanho}: ${g.qtd}`).join(', ')
          : `${qtd} ${un}`
      return { produto_id: it.produtoId || null, produto_nome: nome, qtd,
        medidas, material: nome, acabamento: '', valor_unit: unit, area: isArea ? area : null, subtotal, ordem: idx,
        imagem_url: it.imagem, grade: mode === 'un' ? [] : grade }  // enviados p/ o RPC; ignorados até a migração 0011
    })
    // gera o PDF na hora (com imagem + grade), depois persiste
    baixarPDF()
    salvar.mutate({ payload: {
      cliente_id: clienteId || null, cliente_nome: cli?.empresa ?? cli?.nome ?? null, empresa: cli?.empresa ?? null,
      avatar: cli?.avatar ?? null, produto: itens.length > 1 ? `${itens.length} itens` : payloadItens[0]?.produto_nome,
      desconto, entrega, cond_pagamento: cond, canal, responsavel: 'Atendimento', observacoes: obs, itens: payloadItens,
    } }, { onSuccess: onSave })
  }

  return (
    <Shell onClose={onClose} wide>
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-brand-50 text-brand-600"><FileText className="h-4.5 w-4.5" /></div>
          <div>
            <h3 className="text-lg font-bold">Novo Orçamento</h3>
            <p className="text-xs text-slate-400">Adicione vários itens — o sistema precifica automaticamente</p>
          </div>
        </div>
        <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-surface-muted"><X className="h-4 w-4" /></button>
      </div>

      {/* Cliente + canal */}
      <div className="mb-4 grid gap-3 sm:grid-cols-2">
        <div><label className="label">Cliente</label><select className="input" value={clienteId} onChange={(e) => setClienteId(e.target.value)}><option value="">Selecionar…</option>{clientes.map((c: any) => <option key={c.id} value={c.id}>{c.empresa || c.nome}</option>)}</select></div>
        <div><label className="label">Origem do contato</label><select className="input" value={canal} onChange={(e) => setCanal(e.target.value)}>{canaisOrigem.map((c) => <option key={c}>{c}</option>)}</select></div>
      </div>

      {/* Itens */}
      <div className="mb-2 flex items-center justify-between">
        <label className="label mb-0">Itens do orçamento</label>
        <button onClick={addItem} className="btn-soft px-3 py-1.5 text-xs"><Plus className="h-3.5 w-3.5" /> Adicionar item</button>
      </div>
      <div className="space-y-2.5">
        {itens.map((it, i) => {
          const { p, mode, isArea, area, qtd, subtotal } = calcItem(it, produtos)
          const un = p?.unidade || 'm²'
          return (
            <div key={i} className="rounded-2xl border border-slate-100 p-3">
              <div className="grid gap-2 sm:grid-cols-12">
                <div className="sm:col-span-8">
                  <label className="label">Produto</label>
                  <select className="input" value={it.produtoId} onChange={(e) => trocarProduto(i, e.target.value)}>
                    {produtos.length === 0 && <option value="">Sem produtos — cadastre no catálogo</option>}
                    {produtos.map((p: any) => <option key={p.id} value={p.id}>{p.emoji} {p.nome}</option>)}
                  </select>
                </div>
                <div className="sm:col-span-4">
                  <label className="label">Valor por {un} (R$)</label>
                  <input type="number" step="0.01" className="input font-semibold" value={it.precoM2 || ''} onChange={(e) => upd(i, { precoM2: +e.target.value })} placeholder="Digite o valor" />
                </div>
              </div>

              {/* Mockup + grade de tamanhos */}
              <div className="mt-3 grid gap-3 sm:grid-cols-12">
                {/* Mockup do serviço */}
                <div className="sm:col-span-4">
                  <label className="label">Mockup / imagem</label>
                  <div className="relative aspect-video overflow-hidden rounded-xl border border-dashed border-slate-200 bg-surface-muted/40">
                    {it.imagem ? (
                      <>
                        <img src={it.imagem} alt="mockup" className="h-full w-full object-cover" />
                        <button onClick={() => setImagem(i)} className="absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-lg bg-white/90 text-rose-500 shadow-soft hover:bg-white" title="Remover imagem"><X className="h-3.5 w-3.5" /></button>
                      </>
                    ) : (
                      <label className="flex h-full w-full cursor-pointer flex-col items-center justify-center gap-1 text-slate-400 transition hover:text-brand-500">
                        <ImageIcon className="h-5 w-5" />
                        <span className="text-[11px] font-semibold">Enviar imagem</span>
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => setImagem(i, e.target.files?.[0])} />
                      </label>
                    )}
                  </div>
                </div>

                {/* Grade de tamanhos */}
                <div className="sm:col-span-8">
                  <div className="mb-1 flex items-center justify-between">
                    <label className="label mb-0">{mode === 'tamanho' ? 'Grade de tamanhos (P/M/G)' : 'Grade de tamanhos'}</label>
                    {mode !== 'un' && <button onClick={() => addGrade(i)} className="btn-soft px-2 py-1 text-[11px]"><Plus className="h-3 w-3" /> Tamanho</button>}
                  </div>

                  {mode === 'area' && (
                    <div className="space-y-1.5">
                      <div className="grid grid-cols-12 gap-1.5 px-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                        <span className="col-span-4">Largura (m)</span><span className="col-span-4">Altura (m)</span><span className="col-span-3">Qtd</span><span className="col-span-1" />
                      </div>
                      {it.grade.map((g, gi) => (
                        <div key={gi} className="grid grid-cols-12 items-center gap-1.5">
                          <input type="number" step="0.1" className="input col-span-4 py-1.5" value={g.largura} onChange={(e) => updGrade(i, gi, { largura: +e.target.value })} />
                          <input type="number" step="0.1" className="input col-span-4 py-1.5" value={g.altura} onChange={(e) => updGrade(i, gi, { altura: +e.target.value })} />
                          <input type="number" className="input col-span-3 py-1.5" value={g.qtd} onChange={(e) => updGrade(i, gi, { qtd: Math.max(1, +e.target.value) })} />
                          {it.grade.length > 1
                            ? <button onClick={() => rmGrade(i, gi)} className="col-span-1 grid h-8 place-items-center rounded-lg text-rose-400 hover:bg-rose-50"><Trash2 className="h-3.5 w-3.5" /></button>
                            : <span className="col-span-1" />}
                        </div>
                      ))}
                    </div>
                  )}

                  {mode === 'tamanho' && (
                    <div className="space-y-1.5">
                      <div className="grid grid-cols-12 gap-1.5 px-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                        <span className="col-span-7">Tamanho</span><span className="col-span-4">Qtd</span><span className="col-span-1" />
                      </div>
                      {it.grade.map((g, gi) => (
                        <div key={gi} className="grid grid-cols-12 items-center gap-1.5">
                          <select className="input col-span-7 py-1.5" value={g.tamanho ?? 'M'} onChange={(e) => updGrade(i, gi, { tamanho: e.target.value })}>
                            {TAMANHOS.map((t) => <option key={t} value={t}>{t}</option>)}
                          </select>
                          <input type="number" className="input col-span-4 py-1.5" value={g.qtd} onChange={(e) => updGrade(i, gi, { qtd: Math.max(1, +e.target.value) })} />
                          {it.grade.length > 1
                            ? <button onClick={() => rmGrade(i, gi)} className="col-span-1 grid h-8 place-items-center rounded-lg text-rose-400 hover:bg-rose-50"><Trash2 className="h-3.5 w-3.5" /></button>
                            : <span className="col-span-1" />}
                        </div>
                      ))}
                    </div>
                  )}

                  {mode === 'un' && (
                    <div className="flex items-center gap-2">
                      <p className="rounded-lg bg-surface-muted/60 px-2.5 py-2 text-[11px] text-slate-500">Cobrado por {un}</p>
                      <input type="number" className="input w-24 py-1.5" value={it.grade[0]?.qtd ?? 1} onChange={(e) => updGrade(i, 0, { qtd: Math.max(1, +e.target.value) })} placeholder="Qtd" />
                    </div>
                  )}
                </div>
              </div>

              {/* Rodapé do item */}
              <div className="mt-3 flex items-end justify-between border-t border-slate-50 pt-2">
                <p className="text-[11px] text-slate-400">{isArea ? `${area.toFixed(2)} m² · ${qtd} un` : mode === 'tamanho' ? `${qtd} peças` : `${qtd} ${un}`}</p>
                <div className="flex items-end gap-3">
                  <div className="text-right">
                    <p className="text-[10px] text-slate-400">Subtotal</p>
                    <p className="text-base font-extrabold text-ink">{fmtBRL(subtotal)}</p>
                  </div>
                  {itens.length > 1 && <button onClick={() => rmItem(i)} className="mb-1 grid h-8 w-8 place-items-center rounded-lg text-rose-400 hover:bg-rose-50" title="Remover item"><Trash2 className="h-4 w-4" /></button>}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Ajustes + resumo */}
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Desconto (R$)</label><div className="relative"><Percent className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" /><input type="number" className="input pl-8" value={desconto || ''} onChange={(e) => setDesconto(+e.target.value)} placeholder="0" /></div></div>
            <div><label className="label">Entrega (R$)</label><div className="relative"><Truck className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" /><input type="number" className="input pl-8" value={entrega || ''} onChange={(e) => setEntrega(+e.target.value)} placeholder="0" /></div></div>
          </div>
          <div><label className="label">Condição de pagamento</label><select className="input" value={cond} onChange={(e) => setCond(e.target.value)}>{condicoesPagamento.map((c) => <option key={c}>{c}</option>)}</select></div>
          <div><label className="label">Observações</label><textarea className="input min-h-[60px]" value={obs} onChange={(e) => setObs(e.target.value)} placeholder="Detalhes adicionais..." /></div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl bg-gradient-to-br from-brand-900 to-brand-700 p-5 text-white">
          <div>
            <div className="flex items-center gap-2 text-brand-200"><Calculator className="h-4 w-4" /><span className="text-xs font-semibold uppercase tracking-wide">Resumo automático</span></div>
            <div className="mt-3 space-y-1.5 text-sm">
              <div className="flex justify-between text-brand-100/80"><span>{itens.length} {itens.length > 1 ? 'itens' : 'item'}</span><span>{fmtBRL(subtotal)}</span></div>
              {desconto > 0 && <div className="flex justify-between text-emerald-300"><span>Desconto</span><span>- {fmtBRL(desconto)}</span></div>}
              {entrega > 0 && <div className="flex justify-between text-brand-100/80"><span>Entrega</span><span>+ {fmtBRL(entrega)}</span></div>}
              <div className="my-2 h-px bg-white/15" />
              <div className="flex items-end justify-between"><span className="text-brand-100/80">Total</span><span className="text-3xl font-extrabold">{fmtBRL(total)}</span></div>
              <div className="flex justify-between text-xs text-emerald-300"><span>Margem estimada</span><span>{fmtBRL(margem)} (55%)</span></div>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-1.5 text-center text-[10px] text-brand-100/70">
            <div className="rounded-lg bg-white/10 py-1.5"><FileCheck2 className="mx-auto h-3.5 w-3.5" /> PDF auto</div>
            <div className="rounded-lg bg-white/10 py-1.5"><Clock className="mx-auto h-3.5 w-3.5" /> Validade 7d</div>
            <div className="rounded-lg bg-white/10 py-1.5"><Send className="mx-auto h-3.5 w-3.5" /> Envio 1-clique</div>
          </div>
        </div>
      </div>

      <div className="mt-5 flex gap-2">
        <button onClick={onClose} className="btn-ghost flex-1">Cancelar</button>
        <button onClick={baixarPDF} className="btn-soft flex-1"><Download className="h-4 w-4" /> Prévia PDF</button>
        <button onClick={handleSave} disabled={salvar.isPending} className="btn-primary flex-1"><Sparkles className="h-4 w-4" /> {salvar.isPending ? 'Salvando…' : 'Gerar Orçamento'}</button>
      </div>
    </Shell>
  )
}

// ============================================================
// GERADOR RÁPIDO
// ============================================================
function GeradorRapidoModal({ onClose, onSave }: { onClose: () => void; onSave: () => void }) {
  const salvar = useSalvarOrcamento()
  const { data: gclientes = [] } = useClientesList()
  const [sel, setSel] = useState(catalogoRapido[0])
  const [largura, setLargura] = useState(2)
  const [altura, setAltura] = useState(1)
  const [qtd, setQtd] = useState(1)
  const [preco, setPreco] = useState<number>(catalogoRapido[0].base) // valor por m² editável

  const escolher = (c: typeof catalogoRapido[0]) => { setSel(c); setPreco(c.base) }
  const isArea = sel.unidade === 'm²'
  const base = isArea ? largura * altura * preco : preco
  const total = base * qtd
  const margem = total * 0.55

  const handleSave = () => {
    salvar.mutate({ payload: {
      produto: sel.nome, responsavel: 'Balcão',
      itens: [{ produto_nome: sel.nome, qtd, medidas: isArea ? `${largura} x ${altura} m` : `${qtd} ${sel.unidade}`,
        material: sel.nome, valor_unit: base, area: isArea ? largura * altura : null, subtotal: total, ordem: 0 }],
    } }, { onSuccess: onSave })
  }

  return (
    <Shell onClose={onClose} wide>
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white"><Zap className="h-4.5 w-4.5" /></div>
          <div>
            <h3 className="text-lg font-bold">Gerador de Orçamento Rápido</h3>
            <p className="text-xs text-slate-400">Para um item só — cálculo instantâneo no balcão</p>
          </div>
        </div>
        <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-surface-muted"><X className="h-4 w-4" /></button>
      </div>

      <p className="label">Escolha o produto</p>
      <div className="mb-5 grid grid-cols-3 gap-2 sm:grid-cols-5">
        {catalogoRapido.map((c) => (
          <button key={c.nome} onClick={() => escolher(c)}
            className={`flex flex-col items-center gap-1.5 rounded-2xl border-2 p-3 transition ${sel.nome === c.nome ? 'border-brand-500 bg-brand-50' : 'border-slate-100 bg-white hover:border-brand-200'}`}>
            <span className={`grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br text-xl ${c.cor}`}>{c.emoji}</span>
            <span className="text-[11px] font-bold text-ink">{c.nome}</span>
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-3">
          {isArea ? (
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label">Largura (m)</label><input type="number" step="0.1" className="input" value={largura} onChange={(e) => setLargura(+e.target.value)} /></div>
              <div><label className="label">Altura (m)</label><input type="number" step="0.1" className="input" value={altura} onChange={(e) => setAltura(+e.target.value)} /></div>
            </div>
          ) : (
            <div className="rounded-xl bg-surface-muted/60 p-3 text-xs text-slate-500">Produto cobrado por <b>{sel.unidade}</b>.</div>
          )}
          <div><label className="label">Valor por {sel.unidade} (R$)</label><input type="number" step="0.01" className="input font-semibold" value={preco || ''} onChange={(e) => setPreco(+e.target.value)} placeholder="Digite o valor" /></div>
          <div><label className="label">Quantidade</label><input type="number" className="input" value={qtd} onChange={(e) => setQtd(Math.max(1, +e.target.value))} /></div>
          <div><label className="label">Cliente (opcional)</label><select className="input"><option>Selecionar cliente...</option>{gclientes.map((c: any) => <option key={c.id}>{c.empresa || c.nome}</option>)}</select></div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl bg-gradient-to-br from-brand-900 to-brand-700 p-5 text-white">
          <div>
            <div className="flex items-center gap-2 text-brand-200"><Calculator className="h-4 w-4" /><span className="text-xs font-semibold uppercase tracking-wide">Cálculo automático</span></div>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between text-brand-100/80"><span>{sel.emoji} {sel.nome}</span><span>{isArea ? `${(largura * altura).toFixed(2)} m²` : `${qtd} ${sel.unidade}`}</span></div>
              <div className="flex justify-between text-brand-100/80"><span>Valor unitário</span><span>{fmtBRL(base)}</span></div>
              <div className="flex justify-between text-brand-100/80"><span>Quantidade</span><span>{qtd}x</span></div>
              <div className="my-2 h-px bg-white/15" />
              <div className="flex items-end justify-between"><span className="text-brand-100/80">Total</span><span className="text-3xl font-extrabold">{fmtBRL(total)}</span></div>
              <div className="flex justify-between text-xs text-emerald-300"><span>Margem estimada</span><span>{fmtBRL(margem)} (55%)</span></div>
            </div>
          </div>
          <button onClick={handleSave} disabled={salvar.isPending} className="btn mt-4 bg-white py-2.5 font-bold text-brand-700 hover:bg-brand-50"><FileCheck2 className="h-4 w-4" /> {salvar.isPending ? 'Salvando…' : 'Salvar orçamento'}</button>
        </div>
      </div>
    </Shell>
  )
}
