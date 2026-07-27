import { useState } from 'react'
import {
  ShoppingCart, Plus, Minus, Trash2, CreditCard, Banknote, QrCode,
  Tag, Percent, Receipt, X, CheckCircle2, User,
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useFakeToast } from '../components/ui'
import { fmtBRL } from '../data/mock'
import { useProdutos, useFinalizarVenda } from '../hooks/data'
import { useClientesList } from '../hooks/useClientes'

type CartItem = { id: string; nome: string; emoji: string; preco: number; qtd: number }

export default function PDV() {
  const { data: produtos = [] } = useProdutos()
  const { data: clientes = [] } = useClientesList()
  const finalizarVenda = useFinalizarVenda()

  const [cart, setCart] = useState<CartItem[]>([])
  const [clienteId, setClienteId] = useState('')
  const [desconto, setDesconto] = useState(0)
  const [pgto, setPgto] = useState<'PIX' | 'Cartão' | 'Dinheiro'>('PIX')
  const [done, setDone] = useState(false)
  const toast = useFakeToast()

  const add = (p: any) => {
    setCart((c) => {
      const ex = c.find((i) => i.id === p.id)
      if (ex) return c.map((i) => i.id === p.id ? { ...i, qtd: i.qtd + 1 } : i)
      return [...c, { id: p.id, nome: p.nome, emoji: p.emoji, preco: Number(p.precoBase), qtd: 1 }]
    })
  }
  const setQtd = (id: string, d: number) =>
    setCart((c) => c.map((i) => i.id === id ? { ...i, qtd: Math.max(1, i.qtd + d) } : i))
  const remove = (id: string) => setCart((c) => c.filter((i) => i.id !== id))

  const sub = cart.reduce((s, i) => s + i.preco * i.qtd, 0)
  const descV = sub * (desconto / 100)
  const total = sub - descV

  const finalizar = () => {
    if (cart.length === 0) return
    const cli = clientes.find((c: any) => c.id === clienteId)
    finalizarVenda.mutate({
      payload: {
        cliente_id: clienteId || null,
        cliente_nome: cli?.empresa ?? cli?.nome ?? 'Avulso',
        operador: 'Balcão',
        subtotal: sub, desconto: descV, total, forma_pagamento: pgto,
        itens: cart.map((i) => ({ produto_id: i.id, produto_nome: i.nome, qtd: i.qtd, preco_unit: i.preco, subtotal: i.preco * i.qtd })),
      },
    }, {
      onSuccess: () => {
        setDone(true)
        setTimeout(() => { setDone(false); setCart([]); setDesconto(0); setClienteId(''); toast('Venda registrada ✓') }, 1800)
      },
      onError: (e: any) => toast('Erro ao finalizar: ' + e.message),
    })
  }

  return (
    <div>
      <div className="mb-4 flex items-center gap-3">
        <div className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-50 text-brand-600"><ShoppingCart className="h-5 w-5" /></div>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">PDV — Ponto de Venda</h1>
          <p className="text-sm text-slate-500">Venda rápida e direta no balcão</p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_380px]">
        {/* Catálogo */}
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-400">Produtos</p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
            {produtos.map((p) => (
              <button key={p.id} onClick={() => add(p)}
                className="card flex flex-col items-start gap-2 p-3.5 text-left transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-card">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-2xl">{p.emoji}</span>
                <div>
                  <p className="text-sm font-bold leading-tight text-ink">{p.nome}</p>
                  <p className="text-[11px] text-slate-400">{p.categoria}</p>
                </div>
                <div className="flex w-full items-center justify-between">
                  <span className="text-sm font-extrabold text-brand-600">{fmtBRL(p.precoBase)}<span className="text-[10px] font-normal text-slate-400">/{p.unidade}</span></span>
                  <span className="grid h-7 w-7 place-items-center rounded-lg bg-brand-600 text-white"><Plus className="h-4 w-4" /></span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Carrinho */}
        <div className="card flex h-fit flex-col p-4 lg:sticky lg:top-20">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-bold text-ink"><Receipt className="h-4 w-4 text-brand-600" /> Carrinho</h3>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-500">{cart.length} itens</span>
          </div>

          <div className="mb-3">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2">
              <User className="h-4 w-4 text-slate-400" />
              <select className="flex-1 bg-transparent text-sm outline-none" value={clienteId} onChange={(e) => setClienteId(e.target.value)}>
                <option value="">Cliente avulso</option>
                {clientes.map((c: any) => <option key={c.id} value={c.id}>{c.empresa || c.nome}</option>)}
              </select>
            </div>
          </div>

          <div className="mb-3 max-h-[280px] space-y-2 overflow-y-auto no-scrollbar">
            {cart.length === 0 && <p className="py-8 text-center text-sm text-slate-300">Carrinho vazio. Toque em um produto.</p>}
            {cart.map((i) => (
              <div key={i.id} className="flex items-center gap-2.5 rounded-xl bg-surface-muted/50 p-2.5">
                <span className="text-xl">{i.emoji}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-ink">{i.nome}</p>
                  <p className="text-[11px] text-slate-400">{fmtBRL(i.preco)} cada</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button onClick={() => setQtd(i.id, -1)} className="grid h-6 w-6 place-items-center rounded-md bg-white text-slate-500 shadow-sm"><Minus className="h-3 w-3" /></button>
                  <span className="w-5 text-center text-sm font-bold">{i.qtd}</span>
                  <button onClick={() => setQtd(i.id, 1)} className="grid h-6 w-6 place-items-center rounded-md bg-white text-slate-500 shadow-sm"><Plus className="h-3 w-3" /></button>
                  <button onClick={() => remove(i.id)} className="grid h-6 w-6 place-items-center rounded-md text-rose-400 hover:bg-rose-50"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              </div>
            ))}
          </div>

          {/* Desconto */}
          <div className="mb-3 flex items-center gap-2">
            <div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-200 px-3 py-2">
              <Percent className="h-4 w-4 text-slate-400" />
              <input type="number" value={desconto || ''} onChange={(e) => setDesconto(Math.min(100, +e.target.value))} placeholder="Desconto %" className="w-full bg-transparent text-sm outline-none" />
            </div>
            <button onClick={() => toast('Cupom DELE10 aplicado ✓')} className="btn-soft px-3 py-2 text-xs"><Tag className="h-3.5 w-3.5" /> Cupom</button>
          </div>

          {/* Pagamento */}
          <p className="mb-1.5 text-xs font-bold uppercase tracking-wide text-slate-400">Pagamento</p>
          <div className="mb-3 grid grid-cols-3 gap-2">
            {([['PIX', QrCode], ['Cartão', CreditCard], ['Dinheiro', Banknote]] as const).map(([m, I]) => (
              <button key={m} onClick={() => setPgto(m)}
                className={`flex flex-col items-center gap-1 rounded-xl border-2 py-2.5 text-xs font-semibold transition ${pgto === m ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-slate-100 text-slate-500'}`}>
                <I className="h-4 w-4" /> {m}
              </button>
            ))}
          </div>

          {/* Totais */}
          <div className="space-y-1.5 border-t border-slate-100 pt-3 text-sm">
            <div className="flex justify-between text-slate-500"><span>Subtotal</span><span>{fmtBRL(sub)}</span></div>
            {desconto > 0 && <div className="flex justify-between text-emerald-600"><span>Desconto ({desconto}%)</span><span>- {fmtBRL(descV)}</span></div>}
            <div className="flex items-end justify-between pt-1"><span className="font-bold text-ink">Total</span><span className="text-2xl font-extrabold text-brand-600">{fmtBRL(total)}</span></div>
          </div>

          <button onClick={finalizar} disabled={cart.length === 0}
            className="btn-primary mt-3 py-3 disabled:opacity-40">
            <CheckCircle2 className="h-4.5 w-4.5" /> Finalizar Venda
          </button>
        </div>
      </div>

      {/* Sucesso */}
      <AnimatePresence>
        {done && (
          <>
            <motion.div className="fixed inset-0 z-50 bg-ink/50 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            <motion.div className="fixed inset-0 z-50 grid place-items-center p-4"
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}>
              <div className="w-full max-w-xs rounded-3xl bg-white p-8 text-center shadow-card">
                <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-50">
                  <CheckCircle2 className="h-9 w-9 text-emerald-500" />
                </div>
                <p className="mt-4 text-lg font-bold text-ink">Venda concluída!</p>
                <p className="text-sm text-slate-400">{fmtBRL(total)} · {pgto}</p>
                <p className="mt-2 text-xs text-slate-400">Comprovante enviado ao cliente</p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
