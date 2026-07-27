import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Package, Plus, Search, X, Pencil, Trash2, Tag, Layers, Ruler } from 'lucide-react'
import { PageHeader, useFakeToast } from '../components/ui'
import { fmtBRL } from '../data/mock'
import { useProdutos, useCreateProduto, useUpdateProduto, useRemoveProduto } from '../hooks/data'

const UNIDADES = ['m²', 'un', 'milheiro']
const EMOJIS = ['🪧', '🎏', '🏷️', '💳', '📄', '🖼️', '🏢', '🪪', '🪟', '🔠', '🧱', '🖨️', '✨', '📐']

export default function Produtos() {
  const [query, setQuery] = useState('')
  const [cat, setCat] = useState('Todas')
  const [modal, setModal] = useState<null | any>(null) // null=fechado, {}=novo, obj=editar
  const toast = useFakeToast()
  const { data: produtos = [], isLoading } = useProdutos()

  const cats = ['Todas', ...Array.from(new Set(produtos.map((p: any) => p.categoria).filter(Boolean)))]
  const filtered = produtos.filter((p: any) =>
    (cat === 'Todas' || p.categoria === cat) &&
    (p.nome ?? '').toLowerCase().includes(query.toLowerCase()))

  const catCount = cats.length - 1
  const precoMedio = produtos.length ? produtos.reduce((s: number, p: any) => s + Number(p.precoBase), 0) / produtos.length : 0

  return (
    <div>
      <PageHeader
        title="Produtos"
        subtitle="Catálogo e tabela de preços — usado no PDV e nos orçamentos"
        icon={<Package className="h-5 w-5" />}
        action={<button onClick={() => setModal({})} className="btn-primary"><Plus className="h-4 w-4" /> Novo Produto</button>}
      />

      {/* KPIs */}
      <div className="mb-5 grid grid-cols-3 gap-3">
        {[
          { l: 'Produtos', v: String(produtos.length), i: Package },
          { l: 'Categorias', v: String(catCount), i: Layers },
          { l: 'Preço médio', v: fmtBRL(precoMedio), i: Tag },
        ].map((k) => (
          <div key={k.l} className="card flex items-center gap-3 p-4">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600"><k.i className="h-5 w-5" /></div>
            <div className="min-w-0"><p className="truncate text-lg font-extrabold text-ink">{k.v}</p><p className="text-[11px] text-slate-400">{k.l}</p></div>
          </div>
        ))}
      </div>

      {/* Busca + filtro */}
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} className="input pl-10" placeholder="Buscar produto..." />
        </div>
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
          {cats.map((c) => (
            <button key={c} onClick={() => setCat(c)} className={`chip shrink-0 whitespace-nowrap border ${cat === c ? 'border-brand-200 bg-brand-50 text-brand-700' : 'border-slate-200 bg-white text-slate-500'}`}>{c}</button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="py-16 text-center text-sm text-slate-400">Carregando catálogo…</div>
      ) : filtered.length === 0 ? (
        <div className="card py-16 text-center text-sm text-slate-400">Nenhum produto. Clique em "Novo Produto" para começar.</div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p: any) => (
            <motion.div key={p.id} layout className="card group p-4">
              <div className="mb-3 flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-2xl">{p.emoji || '📦'}</span>
                  <div>
                    <p className="font-bold leading-tight text-ink">{p.nome}</p>
                    <p className="text-[11px] text-slate-400">{p.categoria}</p>
                  </div>
                </div>
                <div className="flex gap-1 opacity-0 transition group-hover:opacity-100">
                  <button onClick={() => setModal(p)} className="grid h-7 w-7 place-items-center rounded-lg text-slate-400 hover:bg-brand-50 hover:text-brand-600"><Pencil className="h-3.5 w-3.5" /></button>
                  <DeleteBtn produto={p} onDone={() => toast('Produto excluído')} />
                </div>
              </div>
              <div className="flex items-end justify-between border-t border-slate-50 pt-3">
                <div>
                  <p className="text-[10px] text-slate-400">Valor por {p.unidade}</p>
                  <p className="text-lg font-extrabold text-brand-600">{fmtBRL(p.precoBase)}</p>
                </div>
                <span className="chip bg-slate-100 text-slate-500"><Ruler className="h-3 w-3" /> {p.unidade}</span>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {modal !== null && <ProdutoModal produto={modal} cats={cats.filter((c) => c !== 'Todas')} onClose={() => setModal(null)} onSaved={() => { setModal(null); toast('Produto salvo ✓') }} />}
      </AnimatePresence>
    </div>
  )
}

function DeleteBtn({ produto, onDone }: { produto: any; onDone: () => void }) {
  const remove = useRemoveProduto()
  return (
    <button onClick={() => { if (confirm(`Excluir "${produto.nome}"?`)) remove.mutate(produto.id, { onSuccess: onDone }) }}
      className="grid h-7 w-7 place-items-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-500"><Trash2 className="h-3.5 w-3.5" /></button>
  )
}

function ProdutoModal({ produto, cats, onClose, onSaved }: { produto: any; cats: string[]; onClose: () => void; onSaved: () => void }) {
  const create = useCreateProduto()
  const update = useUpdateProduto()
  const editando = !!produto?.id
  const [f, setF] = useState({
    nome: produto?.nome ?? '', categoria: produto?.categoria ?? (cats[0] ?? 'Placas'),
    preco_base: Number(produto?.precoBase) || 0, unidade: produto?.unidade ?? 'm²',
    custo: Number(produto?.custo) || 0, emoji: produto?.emoji ?? '📦',
  })
  const [novaCat, setNovaCat] = useState(false)
  const set = (k: string, v: any) => setF((s) => ({ ...s, [k]: v }))

  const salvar = () => {
    if (!f.nome.trim()) return
    if (editando) {
      update.mutate({ id: produto.id, ...f }, { onSuccess: onSaved })
    } else {
      create.mutate({ codigo: 'P-' + Date.now().toString().slice(-6), ...f, ativo: true }, { onSuccess: onSaved })
    }
  }
  const saving = create.isPending || update.isPending

  return (
    <>
      <motion.div className="fixed inset-0 z-50 bg-ink/50 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
      <motion.div className="fixed inset-x-0 bottom-0 z-50 sm:inset-0 sm:flex sm:items-center sm:justify-center sm:p-4"
        initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 40 }}>
        <div className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white p-6 shadow-card no-scrollbar sm:max-w-lg sm:rounded-3xl">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-bold">{editando ? 'Editar Produto' : 'Novo Produto'}</h3>
            <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-surface-muted"><X className="h-4 w-4" /></button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2"><label className="label">Nome do produto *</label><input className="input" value={f.nome} onChange={(e) => set('nome', e.target.value)} placeholder="Ex.: Placa de ACM Adesivado" /></div>

            <div>
              <label className="label">Categoria</label>
              {novaCat ? (
                <input className="input" value={f.categoria} onChange={(e) => set('categoria', e.target.value)} placeholder="Nova categoria" autoFocus />
              ) : (
                <select className="input" value={f.categoria} onChange={(e) => { e.target.value === '__nova' ? setNovaCat(true) : set('categoria', e.target.value) }}>
                  {cats.map((c) => <option key={c}>{c}</option>)}
                  <option value="__nova">+ Nova categoria…</option>
                </select>
              )}
            </div>
            <div>
              <label className="label">Unidade</label>
              <select className="input" value={f.unidade} onChange={(e) => set('unidade', e.target.value)}>
                {UNIDADES.map((u) => <option key={u}>{u}</option>)}
              </select>
            </div>

            <div>
              <label className="label">Valor por {f.unidade} (R$)</label>
              <input type="number" step="0.01" className="input font-semibold" value={f.preco_base || ''} onChange={(e) => set('preco_base', +e.target.value)} placeholder="0,00" />
            </div>
            <div>
              <label className="label">Custo (opcional)</label>
              <input type="number" step="0.01" className="input" value={f.custo || ''} onChange={(e) => set('custo', +e.target.value)} placeholder="0,00" />
            </div>

            <div className="sm:col-span-2">
              <label className="label">Ícone</label>
              <div className="flex flex-wrap gap-1.5">
                {EMOJIS.map((e) => (
                  <button key={e} onClick={() => set('emoji', e)} className={`grid h-9 w-9 place-items-center rounded-lg border-2 text-lg ${f.emoji === e ? 'border-brand-500 bg-brand-50' : 'border-slate-100'}`}>{e}</button>
                ))}
              </div>
            </div>
          </div>

          {f.preco_base > 0 && f.custo > 0 && (
            <p className="mt-3 text-xs text-slate-400">Margem estimada: <b className="text-emerald-600">{Math.round(((f.preco_base - f.custo) / f.preco_base) * 100)}%</b></p>
          )}

          <div className="mt-5 flex gap-2">
            <button onClick={onClose} className="btn-ghost flex-1">Cancelar</button>
            <button onClick={salvar} disabled={saving} className="btn-primary flex-1">{saving ? 'Salvando…' : editando ? 'Salvar alterações' : 'Cadastrar produto'}</button>
          </div>
        </div>
      </motion.div>
    </>
  )
}
