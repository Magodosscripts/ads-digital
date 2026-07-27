import {
  Wallet, TrendingUp, TrendingDown, ArrowDownCircle, ArrowUpCircle,
  PiggyBank, Percent, FileBarChart, Plus, Trash2, X,
} from 'lucide-react'
import {
  ComposedChart, Bar, Line, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid,
  PieChart, Pie, Cell,
} from 'recharts'
import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { PageHeader, Section, Badge, useFakeToast } from '../components/ui'
import { fmtBRL } from '../data/mock'
import {
  useContasReceber, useContasPagar, useFinanceiroMensal, useCentroCustos,
  useCreateContaReceber, useRemoveContaReceber, useCreateContaPagar, useRemoveContaPagar,
} from '../hooks/data'
import DateFilter, { emptyRange, inRange, type Range } from '../components/DateFilter'

const CORES_CC = ['#2f66f6', '#163dba', '#598fff', '#8eb6ff', '#0ea5e9', '#bcd3ff']

export default function Financeiro() {
  const [range, setRange] = useState<Range>(emptyRange)
  const [modal, setModal] = useState<null | 'receber' | 'pagar'>(null)
  const toast = useFakeToast()
  const { data: crRaw = [] } = useContasReceber()
  const { data: cpRaw = [] } = useContasPagar()
  const removeCR = useRemoveContaReceber()
  const removeCP = useRemoveContaPagar()
  const excluirCR = (c: any) => { if (confirm('Excluir esta conta a receber?')) removeCR.mutate(c.id, { onSuccess: () => toast('Conta excluída') }) }
  const excluirCP = (c: any) => { if (confirm('Excluir esta conta a pagar?')) removeCP.mutate(c.id, { onSuccess: () => toast('Conta excluída') }) }
  const { data: receitaMensal = [] } = useFinanceiroMensal()
  const { data: ccRaw = [] } = useCentroCustos()
  const centroCustos = ccRaw.map((c: any, i: number) => ({ ...c, cor: CORES_CC[i % CORES_CC.length] }))

  const contasReceber = crRaw.filter((c: any) => inRange(c.venc, range))
  const contasPagar = cpRaw.filter((c: any) => inRange(c.venc, range))
  const receberTotal = contasReceber.filter((c: any) => c.status !== 'Pago').reduce((s: number, c: any) => s + Number(c.valor), 0)
  const pagarTotal = contasPagar.filter((c: any) => c.status !== 'Pago').reduce((s: number, c: any) => s + Number(c.valor), 0)
  const mesAtual = receitaMensal[receitaMensal.length - 1] ?? { receita: 0, despesa: 0, lucro: 0 }
  const margem = Number(mesAtual.receita) > 0 ? Math.round((Number(mesAtual.lucro) / Number(mesAtual.receita)) * 100) : 0
  const dre = [
    { item: 'Receita Bruta', valor: Number(mesAtual.receita), tipo: 'receita' },
    { item: '(-) Despesas', valor: -Number(mesAtual.despesa), tipo: 'despesa' },
    { item: '= Lucro Líquido', valor: Number(mesAtual.lucro), tipo: 'resultado' },
  ]

  return (
    <div>
      <PageHeader
        title="Financeiro"
        subtitle="Fluxo de caixa, contas e DRE gerencial"
        icon={<Wallet className="h-5 w-5" />}
        action={<DateFilter value={range} onChange={setRange} />}
      />

      {/* KPIs */}
      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { l: 'Receita do mês', v: fmtBRL(mesAtual.receita), i: TrendingUp, c: 'text-emerald-600 bg-emerald-50' },
          { l: 'Despesas do mês', v: fmtBRL(mesAtual.despesa), i: TrendingDown, c: 'text-rose-600 bg-rose-50' },
          { l: 'Lucro líquido', v: fmtBRL(mesAtual.lucro), i: PiggyBank, c: 'text-brand-600 bg-brand-50' },
          { l: 'Margem', v: `${margem}%`, i: Percent, c: 'text-indigo-600 bg-indigo-50' },
        ].map((k) => (
          <div key={k.l} className="card flex items-center gap-3 p-4">
            <div className={`grid h-10 w-10 place-items-center rounded-xl ${k.c}`}><k.i className="h-5 w-5" /></div>
            <div><p className="text-lg font-extrabold text-ink">{k.v}</p><p className="text-[11px] text-slate-400">{k.l}</p></div>
          </div>
        ))}
      </div>

      {/* Fluxo de caixa */}
      <Section title="Fluxo de Caixa" subtitle="Receitas, despesas e lucro — 6 meses" className="mb-4">
        <ResponsiveContainer width="100%" height={280}>
          <ComposedChart data={receitaMensal} margin={{ left: -12, right: 6, top: 6 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#eef1f7" vertical={false} />
            <XAxis dataKey="mes" tickLine={false} axisLine={false} fontSize={12} stroke="#94a3b8" />
            <YAxis tickLine={false} axisLine={false} fontSize={12} stroke="#94a3b8" tickFormatter={(v) => `${v / 1000}k`} />
            <Tooltip formatter={(v: any) => fmtBRL(v)} contentStyle={{ borderRadius: 12, border: '1px solid #eef1f7' }} />
            <Bar dataKey="receita" fill="#2f66f6" radius={[6, 6, 0, 0]} name="Receita" />
            <Bar dataKey="despesa" fill="#cbd5e1" radius={[6, 6, 0, 0]} name="Despesa" />
            <Line type="monotone" dataKey="lucro" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} name="Lucro" />
          </ComposedChart>
        </ResponsiveContainer>
      </Section>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Contas a Receber */}
        <Section title="Contas a Receber" subtitle={`Em aberto: ${fmtBRL(receberTotal)}`}
          action={<button onClick={() => setModal('receber')} className="btn-soft px-3 py-1.5 text-xs"><Plus className="h-3.5 w-3.5" /> Nova</button>}>
          <div className="space-y-2">
            {contasReceber.map((c: any) => (
              <div key={c.id} className="group flex items-center justify-between rounded-xl border border-slate-100 p-3">
                <div>
                  <p className="text-sm font-semibold text-ink">{c.cliente || '—'}</p>
                  <p className="text-[11px] text-slate-400">{c.codigo} · vence {c.venc} · {c.metodo}</p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="text-right">
                    <p className="text-sm font-bold text-emerald-600">{fmtBRL(c.valor)}</p>
                    <Badge>{c.status}</Badge>
                  </div>
                  <button onClick={() => excluirCR(c)} className="grid h-7 w-7 place-items-center rounded-lg text-slate-300 opacity-0 transition hover:bg-rose-50 hover:text-rose-500 group-hover:opacity-100"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              </div>
            ))}
            {contasReceber.length === 0 && <p className="py-6 text-center text-xs text-slate-400">Nenhuma conta no período.</p>}
          </div>
        </Section>

        {/* Contas a Pagar */}
        <Section title="Contas a Pagar" subtitle={`Em aberto: ${fmtBRL(pagarTotal)}`}
          action={<button onClick={() => setModal('pagar')} className="btn-soft px-3 py-1.5 text-xs"><Plus className="h-3.5 w-3.5" /> Nova</button>}>
          <div className="space-y-2">
            {contasPagar.map((c: any) => (
              <div key={c.id} className="group flex items-center justify-between rounded-xl border border-slate-100 p-3">
                <div>
                  <p className="text-sm font-semibold text-ink">{c.desc}</p>
                  <p className="text-[11px] text-slate-400">{c.codigo} · vence {c.venc} · {c.categoria}</p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="text-right">
                    <p className="text-sm font-bold text-rose-600">{fmtBRL(c.valor)}</p>
                    <Badge>{c.status}</Badge>
                  </div>
                  <button onClick={() => excluirCP(c)} className="grid h-7 w-7 place-items-center rounded-lg text-slate-300 opacity-0 transition hover:bg-rose-50 hover:text-rose-500 group-hover:opacity-100"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              </div>
            ))}
            {contasPagar.length === 0 && <p className="py-6 text-center text-xs text-slate-400">Nenhuma conta no período.</p>}
          </div>
        </Section>
      </div>

      <AnimatePresence>
        {modal && <ContaModal tipo={modal} onClose={() => setModal(null)} onSaved={() => { setModal(null); toast('Conta adicionada ✓') }} />}
      </AnimatePresence>

      {/* DRE + Centro de custos */}
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Section title="DRE Gerencial" subtitle="Demonstrativo de resultado — junho"
          action={<FileBarChart className="h-5 w-5 text-brand-500" />}>
          <div className="space-y-1">
            {dre.map((d) => {
              const isResult = d.tipo === 'resultado'
              const isSub = d.tipo === 'subtotal'
              return (
                <div key={d.item} className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm ${isResult ? 'bg-brand-50 font-bold text-brand-800' : isSub ? 'bg-surface-muted/60 font-semibold text-ink' : ''}`}>
                  <span className={d.valor < 0 && !isSub && !isResult ? 'text-slate-500' : 'text-ink'}>{d.item}</span>
                  <span className={d.valor < 0 ? 'text-rose-600' : isResult ? 'text-brand-700' : 'text-emerald-600'}>{fmtBRL(d.valor)}</span>
                </div>
              )
            })}
          </div>
        </Section>

        <Section title="Centro de Custos" subtitle="Distribuição das despesas">
          <div className="flex items-center gap-4">
            <ResponsiveContainer width="50%" height={180}>
              <PieChart>
                <Pie data={centroCustos} dataKey="valor" innerRadius={42} outerRadius={70} paddingAngle={2}>
                  {centroCustos.map((c) => <Cell key={c.nome} fill={c.cor} />)}
                </Pie>
                <Tooltip formatter={(v: any) => fmtBRL(v)} contentStyle={{ borderRadius: 12, border: '1px solid #eef1f7' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-2">
              {centroCustos.map((c) => (
                <div key={c.nome} className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 text-slate-600"><span className="h-2.5 w-2.5 rounded-full" style={{ background: c.cor }} /> {c.nome}</span>
                  <span className="font-bold text-ink">{fmtBRL(c.valor)}</span>
                </div>
              ))}
            </div>
          </div>
        </Section>
      </div>
    </div>
  )
}

function ContaModal({ tipo, onClose, onSaved }: { tipo: 'receber' | 'pagar'; onClose: () => void; onSaved: () => void }) {
  const createCR = useCreateContaReceber()
  const createCP = useCreateContaPagar()
  const receber = tipo === 'receber'
  const [f, setF] = useState({ nome: '', valor: 0, venc: new Date().toISOString().slice(0, 10), status: 'Em aberto', extra: receber ? 'PIX' : 'Insumos' })
  const set = (k: string, v: any) => setF((s) => ({ ...s, [k]: v }))
  const saving = createCR.isPending || createCP.isPending

  const salvar = () => {
    if (!f.nome.trim() || !f.valor) return
    if (receber) {
      createCR.mutate({ codigo: 'CR-' + Date.now().toString().slice(-6), cliente_nome: f.nome, valor: f.valor, venc: f.venc, status: f.status, metodo: f.extra, origem_tipo: 'manual' }, { onSuccess: onSaved })
    } else {
      createCP.mutate({ codigo: 'CP-' + Date.now().toString().slice(-6), descricao: f.nome, valor: f.valor, venc: f.venc, status: f.status, categoria: f.extra, origem_tipo: 'manual' }, { onSuccess: onSaved })
    }
  }

  return (
    <>
      <motion.div className="fixed inset-0 z-50 bg-ink/50 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
      <motion.div className="fixed inset-x-0 bottom-0 z-50 sm:inset-0 sm:flex sm:items-center sm:justify-center sm:p-4" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 40 }}>
        <div className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white p-6 shadow-card sm:max-w-md sm:rounded-3xl">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-bold">{receber ? 'Nova conta a receber' : 'Nova conta a pagar'}</h3>
            <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-surface-muted"><X className="h-4 w-4" /></button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2"><label className="label">{receber ? 'Cliente' : 'Descrição'} *</label><input className="input" value={f.nome} onChange={(e) => set('nome', e.target.value)} /></div>
            <div><label className="label">Valor (R$) *</label><input type="number" step="0.01" className="input" value={f.valor || ''} onChange={(e) => set('valor', +e.target.value)} /></div>
            <div><label className="label">Vencimento</label><input type="date" className="input" value={f.venc} onChange={(e) => set('venc', e.target.value)} /></div>
            <div><label className="label">{receber ? 'Método' : 'Categoria'}</label>
              <select className="input" value={f.extra} onChange={(e) => set('extra', e.target.value)}>
                {(receber ? ['PIX', 'Boleto', 'Cartão', 'Dinheiro'] : ['Insumos', 'Fixo', 'Pessoal', 'Operacional', 'Investimento', 'Financeiro']).map((o) => <option key={o}>{o}</option>)}
              </select>
            </div>
            <div><label className="label">Status</label><select className="input" value={f.status} onChange={(e) => set('status', e.target.value)}>{['Em aberto', 'Pago', 'Atrasado'].map((o) => <option key={o}>{o}</option>)}</select></div>
          </div>
          <div className="mt-5 flex gap-2"><button onClick={onClose} className="btn-ghost flex-1">Cancelar</button><button onClick={salvar} disabled={saving} className="btn-primary flex-1">{saving ? 'Salvando…' : 'Adicionar'}</button></div>
        </div>
      </motion.div>
    </>
  )
}
