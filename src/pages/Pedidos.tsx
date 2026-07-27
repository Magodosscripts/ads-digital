import { useState } from 'react'
import { motion } from 'framer-motion'
import { ClipboardList, Clock, AlertTriangle, User, Calendar, LayoutGrid, List, ChevronRight, Trash2 } from 'lucide-react'
import { PageHeader, Avatar, Badge, useFakeToast } from '../components/ui'
import { etapasPedido, fmtBRL, type EtapaPedido } from '../data/mock'
import { usePedidos, useUpdatePedido, useRemovePedido } from '../hooks/data'
import DateFilter, { emptyRange, inRange, type Range } from '../components/DateFilter'

export default function Pedidos() {
  const [view, setView] = useState<'kanban' | 'lista'>('kanban')
  const [range, setRange] = useState<Range>(emptyRange)
  const { data: pedDataRaw = [], isLoading } = usePedidos()
  const updatePedido = useUpdatePedido()
  const removePedido = useRemovePedido()
  const toast = useFakeToast()
  const excluir = (p: any) => { if (confirm(`Excluir o pedido ${p.codigo || ''}?`)) removePedido.mutate(p.id, { onSuccess: () => toast('Pedido excluído') }) }

  const pedData = pedDataRaw.filter((p: any) => inRange(p.data, range))
  const etapaOrder = etapasPedido.map((e) => e.id)
  const byEtapa = (e: EtapaPedido) => pedData.filter((p: any) => p.etapa === e)
  const totalEtapa = (e: EtapaPedido) => byEtapa(e).reduce((s: number, p: any) => s + Number(p.valor), 0)
  const avancar = (p: any) => {
    const idx = etapaOrder.indexOf(p.etapa)
    if (idx < 0 || idx >= etapaOrder.length - 1) return
    updatePedido.mutate({ id: p.id, etapa: etapaOrder[idx + 1] }, { onSuccess: () => toast(`Movido para ${etapaOrder[idx + 1]} ✓`) })
  }

  return (
    <div>
      <PageHeader
        title="Pedidos"
        subtitle="Acompanhe cada pedido da produção até a entrega"
        icon={<ClipboardList className="h-5 w-5" />}
        action={
          <div className="flex rounded-xl border border-slate-200 bg-white p-1">
            <button onClick={() => setView('kanban')} className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${view === 'kanban' ? 'bg-brand-50 text-brand-700' : 'text-slate-400'}`}><LayoutGrid className="h-3.5 w-3.5" /> Kanban</button>
            <button onClick={() => setView('lista')} className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${view === 'lista' ? 'bg-brand-50 text-brand-700' : 'text-slate-400'}`}><List className="h-3.5 w-3.5" /> Lista</button>
          </div>
        }
      />

      <div className="mb-4"><DateFilter value={range} onChange={setRange} /></div>

      {view === 'kanban' ? (
        <div className="flex gap-3 overflow-x-auto pb-4 no-scrollbar">
          {etapasPedido.map((etapa) => (
            <div key={etapa.id} className="w-[280px] shrink-0">
              <div className="mb-3 flex items-center justify-between rounded-xl bg-white px-3 py-2.5 shadow-soft">
                <div className="flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 rounded-full ${etapa.cor}`} />
                  <span className="text-sm font-bold text-ink">{etapa.id}</span>
                  <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-500">{byEtapa(etapa.id).length}</span>
                </div>
                <span className="text-[11px] font-semibold text-slate-400">{fmtBRL(totalEtapa(etapa.id))}</span>
              </div>
              <div className="space-y-2.5">
                {byEtapa(etapa.id).map((p) => (
                  <motion.div key={p.id} layout
                    whileHover={{ y: -2 }}
                    className={`card cursor-grab p-3 ${p.atrasado ? 'ring-1 ring-rose-200' : ''}`}>
                    <div className="mb-2 flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <Avatar initials={p.avatar} size="sm" />
                        <div>
                          <p className="text-sm font-bold text-ink">{p.codigo || '#' + String(p.id).slice(0, 6)}</p>
                          <p className="text-[11px] text-slate-400">{p.empresa}</p>
                        </div>
                      </div>
                      <Badge>{p.prioridade}</Badge>
                    </div>
                    <p className="mb-2 text-xs text-slate-600">{p.produto}</p>
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span className="flex items-center gap-1"><User className="h-3 w-3" /> {p.responsavel}</span>
                      <span className={`flex items-center gap-1 ${p.atrasado ? 'font-bold text-rose-600' : ''}`}>
                        {p.atrasado ? <AlertTriangle className="h-3 w-3" /> : <Calendar className="h-3 w-3" />} {p.prazo}
                      </span>
                    </div>
                    <div className="mt-2 flex items-center justify-between border-t border-slate-50 pt-2">
                      <span className="text-sm font-extrabold text-brand-600">{fmtBRL(Number(p.valor))}</span>
                      <div className="flex items-center gap-1">
                        {etapa.id !== 'Entregue' && (
                          <button onClick={() => avancar(p)} className="chip bg-brand-50 text-brand-700 hover:bg-brand-100">
                            Avançar <ChevronRight className="h-3 w-3" />
                          </button>
                        )}
                        <button onClick={() => excluir(p)} className="grid h-6 w-6 place-items-center rounded-lg text-slate-300 hover:bg-rose-50 hover:text-rose-500" title="Excluir"><Trash2 className="h-3.5 w-3.5" /></button>
                      </div>
                    </div>
                  </motion.div>
                ))}
                {byEtapa(etapa.id).length === 0 && (
                  <div className="rounded-xl border border-dashed border-slate-200 py-8 text-center text-xs text-slate-300">Sem pedidos</div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-surface-muted/40 text-left text-[11px] uppercase tracking-wide text-slate-400">
                  <th className="px-4 py-3 font-bold">Pedido</th>
                  <th className="px-4 py-3 font-bold">Produto</th>
                  <th className="hidden px-4 py-3 font-bold sm:table-cell">Responsável</th>
                  <th className="hidden px-4 py-3 font-bold md:table-cell">Prazo</th>
                  <th className="px-4 py-3 font-bold">Valor</th>
                  <th className="px-4 py-3 font-bold">Etapa</th>
                </tr>
              </thead>
              <tbody>
                {pedData.map((p) => (
                  <tr key={p.id} className="border-b border-slate-50 hover:bg-surface-muted/40">
                    <td className="px-4 py-3"><div className="flex items-center gap-2"><Avatar initials={p.avatar} size="sm" /><div><p className="font-semibold text-ink">#{p.id}</p><p className="text-[11px] text-slate-400">{p.empresa}</p></div></div></td>
                    <td className="px-4 py-3 text-slate-600">{p.produto}</td>
                    <td className="hidden px-4 py-3 text-slate-500 sm:table-cell">{p.responsavel}</td>
                    <td className={`hidden px-4 py-3 md:table-cell ${p.atrasado ? 'font-bold text-rose-600' : 'text-slate-500'}`}>{p.prazo}</td>
                    <td className="px-4 py-3 font-bold text-ink">{fmtBRL(p.valor)}</td>
                    <td className="px-4 py-3"><Badge>{p.etapa}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
