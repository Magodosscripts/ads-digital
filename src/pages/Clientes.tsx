import { useState } from 'react'
import { Users, Plus, Search, Phone, Mail, MapPin, MessageCircle, X, Trash2 } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { PageHeader, Avatar, Badge, useFakeToast } from '../components/ui'
import { fmtBRL, type Cliente } from '../data/mock'
import { useClientesList, useCreateCliente, useRemoveCliente } from '../hooks/useClientes'

export default function Clientes() {
  const [query, setQuery] = useState('')
  const [tag, setTag] = useState('Todos')
  const [sel, setSel] = useState<Cliente | null>(null)
  const [novo, setNovo] = useState(false)
  const toast = useFakeToast()

  const { data: clientes = [], isLoading } = useClientesList()
  const removeCliente = useRemoveCliente()
  const excluir = (c: any) => { if (confirm(`Excluir o cliente "${c.empresa || c.nome}"?`)) removeCliente.mutate(c.id, { onSuccess: () => { setSel(null); toast('Cliente excluído') } }) }

  const tags = ['Todos', 'VIP', 'Recorrente', 'Novo', 'Inativo']
  const filtered = clientes.filter((c: any) =>
    (tag === 'Todos' || c.tag === tag) &&
    ((c.nome ?? '').toLowerCase().includes(query.toLowerCase()) || (c.empresa ?? '').toLowerCase().includes(query.toLowerCase()))
  )

  return (
    <div>
      <PageHeader
        title="Clientes"
        subtitle="Cadastro, histórico e relacionamento"
        icon={<Users className="h-5 w-5" />}
        action={<button onClick={() => setNovo(true)} className="btn-primary"><Plus className="h-4 w-4" /> Novo Cliente</button>}
      />

      {isLoading && <div className="py-16 text-center text-sm text-slate-400">Carregando clientes…</div>}

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} className="input pl-10" placeholder="Buscar cliente ou empresa..." />
        </div>
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
          {tags.map((t) => (
            <button key={t} onClick={() => setTag(t)} className={`chip shrink-0 border ${tag === t ? 'border-brand-200 bg-brand-50 text-brand-700' : 'border-slate-200 bg-white text-slate-500'}`}>{t}</button>
          ))}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((c) => (
          <motion.button key={c.id} layout onClick={() => setSel(c)}
            whileHover={{ y: -2 }}
            className="card p-4 text-left transition hover:shadow-card">
            <div className="mb-3 flex items-start justify-between">
              <div className="flex items-center gap-3">
                <Avatar initials={c.avatar} size="lg" />
                <div>
                  <p className="font-bold text-ink">{c.empresa}</p>
                  <p className="text-[11px] text-slate-400">{c.nome}</p>
                </div>
              </div>
              <Badge>{c.tag}</Badge>
            </div>
            <div className="mb-3 flex items-center gap-1.5 text-[11px] text-slate-400"><MapPin className="h-3 w-3" /> {c.cidade}</div>
            <div className="grid grid-cols-3 gap-2 border-t border-slate-50 pt-3 text-center">
              <div><p className="text-sm font-extrabold text-ink">{c.pedidos}</p><p className="text-[10px] text-slate-400">Pedidos</p></div>
              <div><p className="text-sm font-extrabold text-ink">{c.orcamentos}</p><p className="text-[10px] text-slate-400">Orçam.</p></div>
              <div><p className="text-sm font-extrabold text-brand-600">{fmtBRL(c.movimentado).replace('R$', '').trim()}</p><p className="text-[10px] text-slate-400">Movim.</p></div>
            </div>
          </motion.button>
        ))}
      </div>

      <AnimatePresence>
        {sel && (
          <>
            <motion.div className="fixed inset-0 z-50 bg-ink/50 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSel(null)} />
            <motion.div className="fixed inset-x-0 bottom-0 z-50 sm:inset-0 sm:flex sm:items-center sm:justify-center sm:p-4"
              initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 40 }}>
              <div className="max-h-[90vh] w-full overflow-y-auto rounded-t-3xl bg-white p-6 shadow-card sm:max-w-md sm:rounded-3xl">
                <div className="mb-4 flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar initials={sel.avatar} size="lg" />
                    <div>
                      <p className="text-lg font-bold text-ink">{sel.empresa}</p>
                      <p className="text-sm text-slate-400">{sel.nome}</p>
                      <Badge>{sel.tag}</Badge>
                    </div>
                  </div>
                  <button onClick={() => setSel(null)} className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-surface-muted"><X className="h-4 w-4" /></button>
                </div>

                <div className="mb-4 space-y-2 rounded-2xl bg-surface-muted/50 p-3.5 text-sm">
                  <p className="flex items-center gap-2 text-slate-600"><Phone className="h-4 w-4 text-slate-400" /> {sel.whatsapp}</p>
                  <p className="flex items-center gap-2 text-slate-600"><Mail className="h-4 w-4 text-slate-400" /> {sel.email}</p>
                  <p className="flex items-center gap-2 text-slate-600"><MapPin className="h-4 w-4 text-slate-400" /> {sel.cidade}</p>
                  <p className="text-[11px] text-slate-400">Doc: {sel.doc} · Cliente desde {sel.desde}</p>
                </div>

                <div className="mb-4 grid grid-cols-2 gap-3">
                  {[
                    ['Valor movimentado', fmtBRL(sel.movimentado)],
                    ['Última compra', sel.ultimaCompra],
                    ['Total de pedidos', String(sel.pedidos)],
                    ['Orçamentos', String(sel.orcamentos)],
                  ].map(([l, v]) => (
                    <div key={l} className="rounded-xl border border-slate-100 p-3">
                      <p className="text-[11px] text-slate-400">{l}</p>
                      <p className="text-base font-extrabold text-ink">{v}</p>
                    </div>
                  ))}
                </div>

                <div className="flex gap-2">
                  <button onClick={() => { setSel(null); toast('Abrindo conversa no WhatsApp...') }} className="btn-primary flex-1"><MessageCircle className="h-4 w-4" /> WhatsApp</button>
                  <button onClick={() => excluir(sel)} className="btn bg-rose-50 px-4 py-2.5 text-rose-600 hover:bg-rose-100"><Trash2 className="h-4 w-4" /> Excluir</button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {novo && <NovoClienteModal onClose={() => setNovo(false)} onSaved={() => { setNovo(false); toast('Cliente cadastrado ✓') }} />}
      </AnimatePresence>
    </div>
  )
}

function NovoClienteModal({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const create = useCreateCliente()
  const [f, setF] = useState({ nome: '', empresa: '', doc: '', whatsapp: '', email: '', cidade: '', tag: 'Novo' })
  const set = (k: string, v: string) => setF((s) => ({ ...s, [k]: v }))
  const salvar = () => {
    if (!f.nome.trim()) return
    const avatar = f.nome.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()
    create.mutate(
      { codigo: 'CL-' + Date.now().toString().slice(-6), ...f, desde: new Date().toISOString().slice(0, 10), avatar },
      { onSuccess: onSaved },
    )
  }
  return (
    <>
      <motion.div className="fixed inset-0 z-50 bg-ink/50 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
      <motion.div className="fixed inset-x-0 bottom-0 z-50 sm:inset-0 sm:flex sm:items-center sm:justify-center sm:p-4"
        initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 40 }}>
        <div className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white p-6 shadow-card sm:max-w-md sm:rounded-3xl">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-bold">Novo Cliente</h3>
            <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-surface-muted"><X className="h-4 w-4" /></button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2"><label className="label">Nome *</label><input className="input" value={f.nome} onChange={(e) => set('nome', e.target.value)} /></div>
            <div className="sm:col-span-2"><label className="label">Empresa</label><input className="input" value={f.empresa} onChange={(e) => set('empresa', e.target.value)} /></div>
            <div><label className="label">CPF/CNPJ</label><input className="input" value={f.doc} onChange={(e) => set('doc', e.target.value)} /></div>
            <div><label className="label">WhatsApp</label><input className="input" value={f.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} /></div>
            <div><label className="label">E-mail</label><input className="input" value={f.email} onChange={(e) => set('email', e.target.value)} /></div>
            <div><label className="label">Cidade</label><input className="input" value={f.cidade} onChange={(e) => set('cidade', e.target.value)} /></div>
            <div className="sm:col-span-2"><label className="label">Classificação</label>
              <select className="input" value={f.tag} onChange={(e) => set('tag', e.target.value)}>
                {['Novo', 'Recorrente', 'VIP', 'Inativo'].map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
          </div>
          <div className="mt-5 flex gap-2">
            <button onClick={onClose} className="btn-ghost flex-1">Cancelar</button>
            <button onClick={salvar} disabled={create.isPending} className="btn-primary flex-1">{create.isPending ? 'Salvando…' : 'Cadastrar'}</button>
          </div>
        </div>
      </motion.div>
    </>
  )
}
