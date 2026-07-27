import { BarChart3, Download, TrendingUp, Crown, Boxes } from 'lucide-react'
import {
  BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, Legend,
  AreaChart, Area,
} from 'recharts'
import { PageHeader, Section, Avatar, Progress, useFakeToast } from '../components/ui'
import { fmtBRL } from '../data/mock'
import { useOrcamentos, useProdutos, useFinanceiroMensal } from '../hooks/data'
import { useClientesList } from '../hooks/useClientes'
import DateFilter, { emptyRange, inRange, type Range } from '../components/DateFilter'
import { useState } from 'react'

export default function Relatorios() {
  const toast = useFakeToast()
  const [range, setRange] = useState<Range>(emptyRange)
  const { data: clientes = [] } = useClientesList()
  const { data: produtos = [] } = useProdutos()
  const { data: orcRaw = [] } = useOrcamentos()
  const { data: receitaMensal = [] } = useFinanceiroMensal()
  const orcamentos = orcRaw.filter((o: any) => inRange(o.criado, range))

  const rankingClientes = [...clientes].sort((a: any, b: any) => Number(b.movimentado) - Number(a.movimentado)).slice(0, 8)
  const produtosMaisVendidos = produtos
    .map((p: any) => ({ ...p, vendasMes: orcamentos.filter((o: any) => (o.produto || '').includes(p.nome)).length }))
    .sort((a: any, b: any) => b.vendasMes - a.vendasMes).slice(0, 6)
  const maxVendas = Math.max(1, ...produtosMaisVendidos.map((p: any) => p.vendasMes))

  // Conversão de orçamentos por mês
  const APROV = ['Aprovado', 'Produção', 'Finalizado', 'Entregue']
  const byMes: Record<string, { enviados: number; aprovados: number }> = {}
  orcamentos.forEach((o: any) => {
    const m = (o.criado || '').slice(3) // dd/mm/yyyy -> mm/yyyy
    if (!m) return
    byMes[m] = byMes[m] || { enviados: 0, aprovados: 0 }
    byMes[m].enviados++
    if (APROV.includes(o.status)) byMes[m].aprovados++
  })
  const conversaoOrc = Object.entries(byMes).map(([mes, v]) => ({ mes, ...v }))

  return (
    <div>
      <PageHeader
        title="Relatórios"
        subtitle="Análises completas do seu negócio"
        icon={<BarChart3 className="h-5 w-5" />}
        action={<><DateFilter value={range} onChange={setRange} /><button onClick={() => toast('Relatório exportado em PDF ✓')} className="btn-primary"><Download className="h-4 w-4" /> <span className="hidden sm:inline">Exportar</span></button></>}
      />

      {/* Receita por período */}
      <Section title="Receita por Período" subtitle="Evolução nos últimos 6 meses" className="mb-4">
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={receitaMensal} margin={{ left: -12, right: 6, top: 6 }}>
            <defs>
              <linearGradient id="rRev" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2f66f6" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#2f66f6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#eef1f7" vertical={false} />
            <XAxis dataKey="mes" tickLine={false} axisLine={false} fontSize={12} stroke="#94a3b8" />
            <YAxis tickLine={false} axisLine={false} fontSize={12} stroke="#94a3b8" tickFormatter={(v) => `${v / 1000}k`} />
            <Tooltip formatter={(v: any) => fmtBRL(v)} contentStyle={{ borderRadius: 12, border: '1px solid #eef1f7' }} />
            <Area type="monotone" dataKey="receita" stroke="#2f66f6" strokeWidth={3} fill="url(#rRev)" />
          </AreaChart>
        </ResponsiveContainer>
      </Section>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Produtos mais vendidos */}
        <Section title="Produtos Mais Vendidos" subtitle="Por volume no mês" action={<Boxes className="h-5 w-5 text-brand-500" />}>
          <div className="space-y-3">
            {produtosMaisVendidos.map((p, i) => (
              <div key={p.id}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 font-semibold text-ink">
                    <span className="grid h-6 w-6 place-items-center rounded-md bg-brand-50 text-[11px] font-bold text-brand-600">{i + 1}</span>
                    {p.emoji} {p.nome}
                  </span>
                  <span className="font-bold text-ink">{p.vendasMes}</span>
                </div>
                <Progress value={p.vendasMes} max={maxVendas} color="#2f66f6" />
              </div>
            ))}
          </div>
        </Section>

        {/* Ranking clientes */}
        <Section title="Ranking de Clientes" subtitle="Mais lucrativos" action={<Crown className="h-5 w-5 text-amber-500" />}>
          <div className="space-y-2">
            {rankingClientes.map((c, i) => (
              <div key={c.id} className="flex items-center gap-3 rounded-xl border border-slate-100 p-2.5">
                <span className={`grid h-6 w-6 place-items-center rounded-md text-[11px] font-bold ${i < 3 ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-500'}`}>{i + 1}</span>
                <Avatar initials={c.avatar} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-ink">{c.empresa}</p>
                  <p className="text-[11px] text-slate-400">{c.pedidos} pedidos</p>
                </div>
                <span className="text-sm font-bold text-brand-600">{fmtBRL(c.movimentado)}</span>
              </div>
            ))}
          </div>
        </Section>
      </div>

      {/* Conversão de orçamentos + Margem */}
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Section title="Conversão de Orçamentos" subtitle="Enviados vs. Aprovados">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={conversaoOrc} margin={{ left: -20, right: 6, top: 6 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eef1f7" vertical={false} />
              <XAxis dataKey="mes" tickLine={false} axisLine={false} fontSize={11} stroke="#94a3b8" />
              <YAxis tickLine={false} axisLine={false} fontSize={11} stroke="#94a3b8" />
              <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #eef1f7' }} />
              <Legend iconType="circle" wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="enviados" fill="#cbd5e1" radius={[6, 6, 0, 0]} name="Enviados" />
              <Bar dataKey="aprovados" fill="#2f66f6" radius={[6, 6, 0, 0]} name="Aprovados" />
            </BarChart>
          </ResponsiveContainer>
        </Section>

        <Section title="Margem por Produto" subtitle="Rentabilidade do catálogo" action={<TrendingUp className="h-5 w-5 text-emerald-500" />}>
          <div className="space-y-2.5">
            {[...produtos].sort((a, b) => b.margem - a.margem).slice(0, 6).map((p) => (
              <div key={p.id}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="font-semibold text-ink">{p.emoji} {p.nome}</span>
                  <span className="font-bold text-emerald-600">{p.margem}%</span>
                </div>
                <Progress value={p.margem} max={70} color="#10b981" />
              </div>
            ))}
          </div>
        </Section>
      </div>
    </div>
  )
}
