import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Boxes, Plus, ArrowDownUp, AlertTriangle, TrendingDown, Package, Search, X, Trash2 } from 'lucide-react'
import { PageHeader, Section, Badge, Progress, useFakeToast } from '../components/ui'
import { fmtBRL } from '../data/mock'
import { useEstoque, useMovimentacoes, useCreateMovimentacao, useCreateEstoque, useRemoveEstoque } from '../hooks/data'
import DateFilter, { emptyRange, inRange, type Range } from '../components/DateFilter'

export default function Estoque() {
  const [cat, setCat] = useState('Todas')
  const [modal, setModal] = useState<null | 'mov' | 'novo'>(null)
  const [range, setRange] = useState<Range>(emptyRange)
  const toast = useFakeToast()
  const { data: estoque = [], isLoading } = useEstoque()
  const { data: movRaw = [] } = useMovimentacoes()
  const removeItem = useRemoveEstoque()
  const movEstoque = movRaw.filter((m: any) => inRange(m.data, range))
  const excluir = (e: any) => { if (confirm(`Excluir "${e.nome}" e suas movimentações?`)) removeItem.mutate(e.id, { onSuccess: () => toast('Item excluído') }) }

  const cats = ['Todas', ...Array.from(new Set(estoque.map((e: any) => e.categoria).filter(Boolean)))]
  const filtered = cat === 'Todas' ? estoque : estoque.filter((e: any) => e.categoria === cat)

  const abaixoMin = estoque.filter((e: any) => e.atual < e.minimo)
  const valorTotal = estoque.reduce((s: number, e: any) => s + Number(e.atual) * Number(e.custoUnit), 0)

  return (
    <div>
      <PageHeader
        title="Estoque"
        subtitle="Controle completo de materiais — chega de planilhas"
        icon={<Boxes className="h-5 w-5" />}
        action={
          <>
            <button onClick={() => setModal('mov')} className="btn-ghost"><ArrowDownUp className="h-4 w-4" /> <span className="hidden sm:inline">Movimentar</span></button>
            <button onClick={() => setModal('novo')} className="btn-primary"><Plus className="h-4 w-4" /> Novo Item</button>
          </>
        }
      />

      {isLoading && <div className="py-16 text-center text-sm text-slate-400">Carregando estoque…</div>}

      {/* KPIs */}
      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { l: 'Itens cadastrados', v: estoque.length, i: Package, c: 'text-brand-600 bg-brand-50' },
          { l: 'Abaixo do mínimo', v: abaixoMin.length, i: AlertTriangle, c: 'text-rose-600 bg-rose-50' },
          { l: 'Valor em estoque', v: fmtBRL(valorTotal), i: Boxes, c: 'text-emerald-600 bg-emerald-50' },
          { l: 'Reposições no mês', v: 14, i: TrendingDown, c: 'text-indigo-600 bg-indigo-50' },
        ].map((k) => (
          <div key={k.l} className="card flex items-center gap-3 p-4">
            <div className={`grid h-10 w-10 place-items-center rounded-xl ${k.c}`}><k.i className="h-5 w-5" /></div>
            <div><p className="text-lg font-extrabold text-ink">{k.v}</p><p className="text-[11px] text-slate-400">{k.l}</p></div>
          </div>
        ))}
      </div>

      {/* Alertas */}
      {abaixoMin.length > 0 && (
        <div className="mb-5 flex flex-wrap items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-3.5">
          <AlertTriangle className="h-4 w-4 text-amber-600" />
          <span className="text-sm font-semibold text-amber-800">Itens abaixo do estoque mínimo:</span>
          {abaixoMin.map((e) => <span key={e.id} className="chip bg-white text-amber-700">{e.nome}</span>)}
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Tabela */}
        <div className="lg:col-span-2">
          <div className="mb-3 flex gap-1.5 overflow-x-auto no-scrollbar">
            {cats.map((c) => (
              <button key={c} onClick={() => setCat(c)}
                className={`chip shrink-0 border ${cat === c ? 'border-brand-200 bg-brand-50 text-brand-700' : 'border-slate-200 bg-white text-slate-500'}`}>{c}</button>
            ))}
          </div>
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-surface-muted/40 text-left text-[11px] uppercase tracking-wide text-slate-400">
                    <th className="px-4 py-3 font-bold">Item</th>
                    <th className="px-4 py-3 font-bold">Saldo</th>
                    <th className="hidden px-4 py-3 font-bold sm:table-cell">Nível</th>
                    <th className="hidden px-4 py-3 font-bold md:table-cell">Custo un.</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((e: any) => {
                    const low = e.atual < e.minimo
                    return (
                      <tr key={e.id} className="border-b border-slate-50 hover:bg-surface-muted/40">
                        <td className="px-4 py-3">
                          <p className="font-semibold text-ink">{e.nome}</p>
                          <p className="text-[11px] text-slate-400">{e.categoria} · {e.fornecedor}</p>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`font-bold ${low ? 'text-rose-600' : 'text-ink'}`}>{e.atual} {e.unidade}</span>
                          <p className="text-[10px] text-slate-400">mín. {e.minimo}</p>
                        </td>
                        <td className="hidden w-40 px-4 py-3 sm:table-cell">
                          <Progress value={e.atual} max={Math.max(e.minimo * 1.8, e.atual)} color={low ? '#f43f5e' : '#10b981'} />
                          {low && <span className="mt-1 inline-block text-[10px] font-bold text-rose-500">Repor</span>}
                        </td>
                        <td className="hidden px-4 py-3 font-semibold text-slate-600 md:table-cell">{fmtBRL(e.custoUnit)}</td>
                        <td className="px-4 py-3 text-right">
                          <button onClick={() => excluir(e)} className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-500" title="Excluir item"><Trash2 className="h-4 w-4" /></button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Movimentações */}
        <Section title="Histórico de Movimentações" subtitle="Entradas, saídas e ajustes"
          action={<DateFilter value={range} onChange={setRange} />}>
          <div className="space-y-2.5">
            {movEstoque.map((m, i) => {
              const tone = m.tipo === 'Entrada' ? 'text-emerald-600 bg-emerald-50' : m.tipo === 'Saída' ? 'text-rose-600 bg-rose-50' : 'text-amber-600 bg-amber-50'
              return (
                <div key={i} className="flex items-center gap-3 rounded-xl border border-slate-100 p-2.5">
                  <span className={`chip ${tone}`}>{m.tipo}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink">{m.item}</p>
                    <p className="text-[11px] text-slate-400">{m.motivo} · {m.por}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-ink">{m.qtd}</p>
                    <p className="text-[10px] text-slate-400">{m.data}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </Section>
      </div>

      <AnimatePresence>
        {modal === 'mov' && <MovimentarModal itens={estoque} onClose={() => setModal(null)} onSaved={() => { setModal(null); toast('Movimentação registrada ✓') }} />}
        {modal === 'novo' && <NovoItemModal onClose={() => setModal(null)} onSaved={() => { setModal(null); toast('Item adicionado ao estoque ✓') }} />}
      </AnimatePresence>
    </div>
  )
}

function Shell({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <>
      <motion.div className="fixed inset-0 z-50 bg-ink/50 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
      <motion.div className="fixed inset-x-0 bottom-0 z-50 sm:inset-0 sm:flex sm:items-center sm:justify-center sm:p-4"
        initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 40 }}>
        <div className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white p-6 shadow-card sm:max-w-md sm:rounded-3xl">{children}</div>
      </motion.div>
    </>
  )
}

function MovimentarModal({ itens, onClose, onSaved }: { itens: any[]; onClose: () => void; onSaved: () => void }) {
  const create = useCreateMovimentacao()
  const [estoqueId, setEstoqueId] = useState(itens[0]?.id ?? '')
  const [tipo, setTipo] = useState('Entrada')
  const [qtd, setQtd] = useState(1)
  const [motivo, setMotivo] = useState('')
  const salvar = () => {
    if (!estoqueId) return
    create.mutate({ estoque_id: estoqueId, tipo, qtd, qtd_label: (tipo === 'Saída' ? '-' : '+') + qtd, motivo: motivo || 'Ajuste manual', ref_tipo: 'ajuste', por: 'Operador' }, { onSuccess: onSaved })
  }
  return (
    <Shell onClose={onClose}>
      <div className="mb-4 flex items-center justify-between"><h3 className="text-lg font-bold">Movimentar estoque</h3><button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-surface-muted"><X className="h-4 w-4" /></button></div>
      <div className="space-y-3">
        <div><label className="label">Item</label><select className="input" value={estoqueId} onChange={(e) => setEstoqueId(e.target.value)}>{itens.map((i) => <option key={i.id} value={i.id}>{i.nome}</option>)}</select></div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className="label">Tipo</label><select className="input" value={tipo} onChange={(e) => setTipo(e.target.value)}>{['Entrada', 'Saída', 'Ajuste'].map((t) => <option key={t}>{t}</option>)}</select></div>
          <div><label className="label">Quantidade</label><input type="number" className="input" value={qtd} onChange={(e) => setQtd(+e.target.value)} /></div>
        </div>
        <div><label className="label">Motivo</label><input className="input" value={motivo} onChange={(e) => setMotivo(e.target.value)} placeholder="Ex.: NF 88421 / OP #1029" /></div>
      </div>
      <div className="mt-5 flex gap-2"><button onClick={onClose} className="btn-ghost flex-1">Cancelar</button><button onClick={salvar} disabled={create.isPending} className="btn-primary flex-1">{create.isPending ? 'Salvando…' : 'Registrar'}</button></div>
    </Shell>
  )
}

function NovoItemModal({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const create = useCreateEstoque()
  const [f, setF] = useState({ nome: '', categoria: 'Lonas', unidade: 'm', minimo: 0, custo_unit: 0, fornecedor_nome: '' })
  const set = (k: string, v: any) => setF((s) => ({ ...s, [k]: v }))
  const salvar = () => {
    if (!f.nome.trim()) return
    create.mutate({ codigo: 'E-' + Date.now().toString().slice(-6), ...f }, { onSuccess: onSaved })
  }
  return (
    <Shell onClose={onClose}>
      <div className="mb-4 flex items-center justify-between"><h3 className="text-lg font-bold">Novo item de estoque</h3><button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-surface-muted"><X className="h-4 w-4" /></button></div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2"><label className="label">Nome *</label><input className="input" value={f.nome} onChange={(e) => set('nome', e.target.value)} /></div>
        <div><label className="label">Categoria</label><select className="input" value={f.categoria} onChange={(e) => set('categoria', e.target.value)}>{['Lonas', 'ACM', 'PVC', 'Tintas', 'Adesivos', 'Papel', 'Ferragens', 'Materiais diversos'].map((c) => <option key={c}>{c}</option>)}</select></div>
        <div><label className="label">Unidade</label><input className="input" value={f.unidade} onChange={(e) => set('unidade', e.target.value)} /></div>
        <div><label className="label">Estoque mínimo</label><input type="number" className="input" value={f.minimo} onChange={(e) => set('minimo', +e.target.value)} /></div>
        <div><label className="label">Custo unitário</label><input type="number" className="input" value={f.custo_unit} onChange={(e) => set('custo_unit', +e.target.value)} /></div>
        <div className="sm:col-span-2"><label className="label">Fornecedor</label><input className="input" value={f.fornecedor_nome} onChange={(e) => set('fornecedor_nome', e.target.value)} /></div>
      </div>
      <div className="mt-5 flex gap-2"><button onClick={onClose} className="btn-ghost flex-1">Cancelar</button><button onClick={salvar} disabled={create.isPending} className="btn-primary flex-1">{create.isPending ? 'Salvando…' : 'Adicionar'}</button></div>
    </Shell>
  )
}
