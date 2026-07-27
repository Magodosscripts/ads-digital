import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Truck, Plus, Search, Star, Phone, Mail, MapPin, X, ShoppingBag,
  Building2, BadgeCheck, Clock, ShieldCheck, TrendingUp, Scale,
  PackageCheck, Wallet, ChevronRight, Crown, Send, CheckCircle2, Trash2,
} from 'lucide-react'
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts'
import { PageHeader, Section, Badge, Avatar, Progress, useFakeToast } from '../components/ui'
import {
  fornCategorias, comparativoPrecos, gastoFornecedores, fmtBRL,
  type Fornecedor, type StatusCompra,
} from '../data/mock'
import { useFornecedores, useCreateFornecedor, useRemoveFornecedor, usePedidosCompra, useReceberCompra } from '../hooks/data'
import DateFilter, { emptyRange, inRange, type Range } from '../components/DateFilter'

type Tab = 'fornecedores' | 'compras' | 'analise'

const tabs: { id: Tab; label: string; icon: typeof Truck }[] = [
  { id: 'fornecedores', label: 'Fornecedores', icon: Building2 },
  { id: 'compras', label: 'Pedidos de Compra', icon: ShoppingBag },
  { id: 'analise', label: 'Análise & Cotações', icon: Scale },
]

const compraTone: Record<StatusCompra, string> = {
  'Cotação': 'bg-slate-100 text-slate-600',
  'Pedido enviado': 'bg-blue-50 text-blue-700',
  'Em trânsito': 'bg-indigo-50 text-indigo-700',
  'Recebido': 'bg-emerald-50 text-emerald-700',
  'Atrasado': 'bg-rose-50 text-rose-700',
}

export default function Fornecedores() {
  const [tab, setTab] = useState<Tab>('fornecedores')
  const [sel, setSel] = useState<Fornecedor | null>(null)
  const [novo, setNovo] = useState(false)
  const toast = useFakeToast()

  const { data: forn = [] } = useFornecedores()
  const { data: compras = [] } = usePedidosCompra()
  const ativos = forn.filter((f: any) => f.status === 'Ativo').length
  const gastoMes = compras.filter((p: any) => p.status === 'Recebido').reduce((s: number, p: any) => s + Number(p.valor), 0)
  const abertos = compras.filter((p: any) => p.status !== 'Recebido').length
  const onTimeMedio = forn.length ? Math.round(forn.reduce((s: number, f: any) => s + Number(f.onTime || 0), 0) / forn.length) : 0
  const fornKPIs = { ativos, total: forn.length, gastoMes, pedidosAbertos: abertos, onTimeMedio, economiaCotacao: 1280 }

  return (
    <div>
      <PageHeader
        title="Fornecedores"
        subtitle="Gestão de compras, cotações e desempenho de fornecedores"
        icon={<Truck className="h-5 w-5" />}
        action={<button onClick={() => setNovo(true)} className="btn-primary"><Plus className="h-4 w-4" /> <span className="hidden sm:inline">Novo Fornecedor</span></button>}
      />

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { l: 'Fornecedores ativos', v: `${fornKPIs.ativos}/${fornKPIs.total}`, i: BadgeCheck, c: 'text-brand-600 bg-brand-50' },
          { l: 'Gasto no mês', v: fmtBRL(fornKPIs.gastoMes), i: Wallet, c: 'text-indigo-600 bg-indigo-50' },
          { l: 'Pedidos em aberto', v: String(fornKPIs.pedidosAbertos), i: ShoppingBag, c: 'text-amber-600 bg-amber-50' },
          { l: 'Entrega no prazo', v: `${fornKPIs.onTimeMedio}%`, i: PackageCheck, c: 'text-emerald-600 bg-emerald-50' },
        ].map((k) => (
          <div key={k.l} className="card flex items-center gap-3 p-4">
            <div className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${k.c}`}><k.i className="h-5 w-5" /></div>
            <div className="min-w-0"><p className="truncate text-lg font-extrabold text-ink">{k.v}</p><p className="text-[11px] text-slate-400">{k.l}</p></div>
          </div>
        ))}
      </div>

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
        <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
          {tab === 'fornecedores' && <TabFornecedores onOpen={setSel} />}
          {tab === 'compras' && <TabCompras toast={toast} />}
          {tab === 'analise' && <TabAnalise />}
        </motion.div>
      </AnimatePresence>

      <AnimatePresence>
        {sel && <FornDrawer forn={sel} onClose={() => setSel(null)} toast={toast} />}
        {novo && <NovoFornecedorModal onClose={() => setNovo(false)} onSaved={() => { setNovo(false); toast('Fornecedor cadastrado ✓') }} />}
      </AnimatePresence>
    </div>
  )
}

function NovoFornecedorModal({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const create = useCreateFornecedor()
  const [f, setF] = useState({ nome: '', categoria: 'Lonas & Mídias', contato: '', whatsapp: '', email: '', cidade: '', cnpj: '', cond_pagamento: '28 dias' })
  const set = (k: string, v: string) => setF((s) => ({ ...s, [k]: v }))
  const salvar = () => {
    if (!f.nome.trim()) return
    const avatar = f.nome.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()
    create.mutate({ codigo: 'FORN-' + Date.now().toString().slice(-6), ...f, avatar, status: 'Ativo', avaliacao: 5, on_time: 100, qualidade: 100, lead_time: 5, materiais: [] }, { onSuccess: onSaved })
  }
  return (
    <>
      <motion.div className="fixed inset-0 z-50 bg-ink/50 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
      <motion.div className="fixed inset-x-0 bottom-0 z-50 sm:inset-0 sm:flex sm:items-center sm:justify-center sm:p-4" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 40 }}>
        <div className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white p-6 shadow-card sm:max-w-md sm:rounded-3xl">
          <div className="mb-4 flex items-center justify-between"><h3 className="text-lg font-bold">Novo Fornecedor</h3><button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-surface-muted"><X className="h-4 w-4" /></button></div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2"><label className="label">Nome *</label><input className="input" value={f.nome} onChange={(e) => set('nome', e.target.value)} /></div>
            <div><label className="label">Categoria</label><select className="input" value={f.categoria} onChange={(e) => set('categoria', e.target.value)}>{fornCategorias.filter((c) => c !== 'Todas').map((c) => <option key={c}>{c}</option>)}</select></div>
            <div><label className="label">CNPJ</label><input className="input" value={f.cnpj} onChange={(e) => set('cnpj', e.target.value)} /></div>
            <div><label className="label">Contato</label><input className="input" value={f.contato} onChange={(e) => set('contato', e.target.value)} /></div>
            <div><label className="label">WhatsApp</label><input className="input" value={f.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} /></div>
            <div><label className="label">E-mail</label><input className="input" value={f.email} onChange={(e) => set('email', e.target.value)} /></div>
            <div><label className="label">Cidade</label><input className="input" value={f.cidade} onChange={(e) => set('cidade', e.target.value)} /></div>
          </div>
          <div className="mt-5 flex gap-2"><button onClick={onClose} className="btn-ghost flex-1">Cancelar</button><button onClick={salvar} disabled={create.isPending} className="btn-primary flex-1">{create.isPending ? 'Salvando…' : 'Cadastrar'}</button></div>
        </div>
      </motion.div>
    </>
  )
}

// ---------------- Fornecedores ----------------
function TabFornecedores({ onOpen }: { onOpen: (f: Fornecedor) => void }) {
  const [cat, setCat] = useState('Todas')
  const [query, setQuery] = useState('')
  const { data: fornecedores = [] } = useFornecedores()
  const lista = fornecedores.filter((f: any) =>
    (cat === 'Todas' || f.categoria === cat) &&
    ((f.nome ?? '').toLowerCase().includes(query.toLowerCase()) || (f.materiais ?? []).join(' ').toLowerCase().includes(query.toLowerCase()))
  )

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} className="input pl-10" placeholder="Buscar fornecedor ou material..." />
        </div>
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
          {fornCategorias.map((c) => (
            <button key={c} onClick={() => setCat(c)} className={`chip shrink-0 whitespace-nowrap border ${cat === c ? 'border-brand-200 bg-brand-50 text-brand-700' : 'border-slate-200 bg-white text-slate-500'}`}>{c}</button>
          ))}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {lista.map((f) => (
          <motion.button key={f.id} layout onClick={() => onOpen(f)} whileHover={{ y: -2 }} className="card p-4 text-left transition hover:shadow-card">
            <div className="mb-3 flex items-start justify-between">
              <div className="flex items-center gap-3">
                <Avatar initials={f.avatar} size="lg" />
                <div>
                  <p className="flex items-center gap-1.5 font-bold text-ink">{f.nome} {f.preferido && <Crown className="h-3.5 w-3.5 text-amber-500" />}</p>
                  <p className="text-[11px] text-slate-400">{f.categoria}</p>
                </div>
              </div>
              <Badge>{f.status}</Badge>
            </div>
            <div className="mb-3 flex flex-wrap gap-1">
              {(f.materiais ?? []).slice(0, 3).map((m: string) => <span key={m} className="chip bg-slate-100 text-slate-500">{m}</span>)}
            </div>
            <div className="grid grid-cols-3 gap-2 border-t border-slate-50 pt-3 text-center">
              <div><p className="flex items-center justify-center gap-0.5 text-sm font-extrabold text-ink"><Star className="h-3 w-3 fill-amber-400 text-amber-400" />{f.avaliacao}</p><p className="text-[10px] text-slate-400">Avaliação</p></div>
              <div><p className="text-sm font-extrabold text-ink">{f.onTime}%</p><p className="text-[10px] text-slate-400">No prazo</p></div>
              <div><p className="text-sm font-extrabold text-ink">{f.leadTime}d</p><p className="text-[10px] text-slate-400">Lead time</p></div>
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  )
}

function FornDrawer({ forn, onClose, toast }: { forn: Fornecedor; onClose: () => void; toast: (m: string) => void }) {
  const act = (m: string) => { toast(m); onClose() }
  const remove = useRemoveFornecedor()
  const excluir = () => { if (confirm(`Excluir o fornecedor "${forn.nome}"?`)) remove.mutate((forn as any).id, { onSuccess: () => act('Fornecedor excluído') }) }
  return (
    <>
      <motion.div className="fixed inset-0 z-50 bg-ink/50 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
      <motion.aside className="fixed inset-y-0 right-0 z-50 w-full max-w-md overflow-y-auto bg-surface no-scrollbar sm:max-w-lg"
        initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 30, stiffness: 280 }}>
        <div className="gradient-brand sticky top-0 z-10 p-5 text-white">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <Avatar initials={forn.avatar} size="lg" />
              <div>
                <p className="flex items-center gap-1.5 text-lg font-extrabold">{forn.nome} {forn.preferido && <Crown className="h-4 w-4 text-amber-300" />}</p>
                <p className="text-sm text-brand-100/80">{forn.categoria}</p>
              </div>
            </div>
            <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-lg bg-white/10 hover:bg-white/20"><X className="h-4 w-4" /></button>
          </div>
          <div className="mt-4 flex items-center justify-between">
            <Badge>{forn.status}</Badge>
            <span className="flex items-center gap-1 text-sm font-semibold"><Star className="h-4 w-4 fill-amber-300 text-amber-300" /> {forn.avaliacao} de 5</span>
          </div>
        </div>

        <div className="space-y-4 p-5">
          {/* Desempenho */}
          <Section title="Desempenho">
            <div className="space-y-3">
              {[['Entregas no prazo', forn.onTime, '#2f66f6'], ['Qualidade aprovada', forn.qualidade, '#10b981']].map(([l, v, c]) => (
                <div key={l as string}>
                  <div className="mb-1 flex items-center justify-between text-sm"><span className="text-slate-600">{l as string}</span><span className="font-bold text-ink">{v as number}%</span></div>
                  <Progress value={v as number} color={c as string} />
                </div>
              ))}
              <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                <div className="rounded-xl bg-surface-muted/50 p-2"><p className="text-sm font-extrabold text-ink">{forn.leadTime}d</p><p className="text-[10px] text-slate-400">Lead time</p></div>
                <div className="rounded-xl bg-surface-muted/50 p-2"><p className="text-sm font-extrabold text-ink">{fmtBRL(forn.totalComprado).replace('R$', '').trim()}</p><p className="text-[10px] text-slate-400">Total comprado</p></div>
                <div className="rounded-xl bg-surface-muted/50 p-2"><p className="text-sm font-extrabold text-ink">{forn.condPagamento}</p><p className="text-[10px] text-slate-400">Pagamento</p></div>
              </div>
            </div>
          </Section>

          {/* Contato */}
          <Section title="Contato">
            <div className="space-y-2 text-sm">
              <p className="flex items-center gap-2 text-slate-600"><Building2 className="h-4 w-4 text-slate-400" /> {forn.contato} · {forn.cnpj}</p>
              <p className="flex items-center gap-2 text-slate-600"><Phone className="h-4 w-4 text-slate-400" /> {forn.whatsapp}</p>
              <p className="flex items-center gap-2 text-slate-600"><Mail className="h-4 w-4 text-slate-400" /> {forn.email}</p>
              <p className="flex items-center gap-2 text-slate-600"><MapPin className="h-4 w-4 text-slate-400" /> {forn.cidade}</p>
              <p className="text-[11px] text-slate-400">Última compra em {forn.ultimaCompra}</p>
            </div>
          </Section>

          {/* Materiais */}
          <Section title="Materiais fornecidos">
            <div className="flex flex-wrap gap-1.5">
              {(forn.materiais ?? []).map((m: string) => <span key={m} className="chip bg-brand-50 text-brand-700">{m}</span>)}
            </div>
          </Section>

          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => act('Pedido de compra criado ✓')} className="btn-primary"><ShoppingBag className="h-4 w-4" /> Novo pedido</button>
            <button onClick={excluir} className="btn bg-rose-50 px-4 py-2.5 text-rose-600 hover:bg-rose-100"><Trash2 className="h-4 w-4" /> Excluir</button>
          </div>
        </div>
      </motion.aside>
    </>
  )
}

// ---------------- Pedidos de compra ----------------
function TabCompras({ toast }: { toast: (m: string) => void }) {
  const { data: pcRaw = [] } = usePedidosCompra()
  const receber = useReceberCompra()
  const [range, setRange] = useState<Range>(emptyRange)
  const pedidosCompra = pcRaw.filter((p: any) => inRange(p.emitido, range))
  const abertos = pedidosCompra.filter((p: any) => p.status !== 'Recebido')
  const totalAberto = abertos.reduce((s: number, p: any) => s + Number(p.valor), 0)
  const confirmar = (p: any) => {
    if (p.status === 'Recebido') { toast('Pedido já recebido'); return }
    receber.mutate({ p_pc: p.id, p_itens: [] }, { onSuccess: () => toast('Recebimento confirmado — estoque e conta a pagar atualizados ✓') })
  }

  return (
    <div className="space-y-4">
      <div className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-600"><ShoppingBag className="h-5 w-5" /></div>
          <div><p className="text-sm font-bold text-ink">{abertos.length} pedidos em aberto · {fmtBRL(totalAberto)}</p><p className="text-[11px] text-slate-400">Acompanhe o status de cada compra até o recebimento</p></div>
        </div>
        <div className="flex items-center gap-2"><DateFilter value={range} onChange={setRange} /><button onClick={() => toast('Pedido de compra criado ✓')} className="btn-primary"><Plus className="h-4 w-4" /> Novo pedido</button></div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-surface-muted/40 text-left text-[11px] uppercase tracking-wide text-slate-400">
                <th className="px-4 py-3 font-bold">Pedido / Fornecedor</th>
                <th className="hidden px-4 py-3 font-bold md:table-cell">Itens</th>
                <th className="hidden px-4 py-3 font-bold lg:table-cell">Previsão</th>
                <th className="px-4 py-3 font-bold">Valor</th>
                <th className="px-4 py-3 font-bold">Status</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {pedidosCompra.map((p: any) => (
                <tr key={p.id} className="border-b border-slate-50 hover:bg-surface-muted/40">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <Avatar initials={p.avatar} size="sm" />
                      <div><p className="font-semibold text-ink">{p.fornecedor}</p><p className="text-[11px] text-slate-400">{p.codigo} · emitido {p.emitido}</p></div>
                    </div>
                  </td>
                  <td className="hidden px-4 py-3 text-slate-600 md:table-cell">{p.itens} <span className="text-slate-400">· {p.qtd}</span></td>
                  <td className={`hidden px-4 py-3 lg:table-cell ${p.status === 'Atrasado' ? 'font-bold text-rose-600' : 'text-slate-500'}`}>{p.previsao}</td>
                  <td className="px-4 py-3 font-bold text-ink">{fmtBRL(Number(p.valor))}</td>
                  <td className="px-4 py-3"><span className={`chip ${compraTone[p.status as StatusCompra]}`}>{p.status}</span></td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => confirmar(p)} disabled={p.status === 'Recebido'}
                      className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-emerald-50 hover:text-emerald-600 disabled:opacity-30" title="Confirmar recebimento">
                      <CheckCircle2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

// ---------------- Análise & cotações ----------------
function TabAnalise() {
  const { data: fornecedores = [] } = useFornecedores()
  const total = gastoFornecedores.reduce((s, g) => s + g.valor, 0)
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {/* Gasto por categoria */}
      <Section title="Gasto por Categoria" subtitle={`Total no mês: ${fmtBRL(total)}`}>
        <div className="flex items-center gap-4">
          <ResponsiveContainer width="50%" height={200}>
            <PieChart>
              <Pie data={gastoFornecedores} dataKey="valor" innerRadius={46} outerRadius={76} paddingAngle={2}>
                {gastoFornecedores.map((g) => <Cell key={g.cat} fill={g.cor} />)}
              </Pie>
              <Tooltip formatter={(v: any) => fmtBRL(v)} contentStyle={{ borderRadius: 12, border: '1px solid #eef1f7' }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex-1 space-y-1.5">
            {gastoFornecedores.map((g) => (
              <div key={g.cat} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-slate-600"><span className="h-2.5 w-2.5 rounded-full" style={{ background: g.cor }} /> {g.cat}</span>
                <span className="font-bold text-ink">{fmtBRL(g.valor)}</span>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* Ranking */}
      <Section title="Ranking de Fornecedores" subtitle="Por volume comprado" action={<Crown className="h-5 w-5 text-amber-500" />}>
        <div className="space-y-2">
          {[...fornecedores].sort((a: any, b: any) => Number(b.totalComprado) - Number(a.totalComprado)).slice(0, 5).map((f, i) => (
            <div key={f.id} className="flex items-center gap-3 rounded-xl border border-slate-100 p-2.5">
              <span className={`grid h-6 w-6 place-items-center rounded-md text-[11px] font-bold ${i < 3 ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-500'}`}>{i + 1}</span>
              <Avatar initials={f.avatar} size="sm" />
              <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-ink">{f.nome}</p><p className="text-[11px] text-slate-400">{f.onTime}% no prazo · ⭐ {f.avaliacao}</p></div>
              <span className="text-sm font-bold text-brand-600">{fmtBRL(f.totalComprado)}</span>
            </div>
          ))}
        </div>
      </Section>

      {/* Comparativo de cotações */}
      <Section title="Comparativo de Cotações" subtitle="Melhor preço por material destacado" className="lg:col-span-2"
        action={<span className="chip bg-emerald-50 text-emerald-700"><TrendingUp className="h-3.5 w-3.5" /> Economia: {fmtBRL(1280)}</span>}>
        <div className="grid gap-3 sm:grid-cols-2">
          {comparativoPrecos.map((c) => (
            <div key={c.material} className="rounded-2xl border border-slate-100 p-3.5">
              <p className="mb-2 text-sm font-bold text-ink">{c.material}</p>
              <div className="space-y-1.5">
                {c.cotacoes.map((q) => (
                  <div key={q.forn} className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs ${q.melhor ? 'bg-emerald-50' : 'bg-surface-muted/50'}`}>
                    <span className="flex items-center gap-1.5 text-slate-600">{q.melhor && <BadgeCheck className="h-3.5 w-3.5 text-emerald-600" />} {q.forn}</span>
                    <span className="flex items-center gap-2">
                      <span className="text-[10px] text-slate-400">{q.prazo}</span>
                      <span className={`font-bold ${q.melhor ? 'text-emerald-700' : 'text-ink'}`}>{fmtBRL(q.preco)}</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Section>
    </div>
  )
}
