import { Megaphone, Target, TrendingUp, Users2, MousePointerClick } from 'lucide-react'
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { PageHeader, Section, Badge, Progress } from '../components/ui'
import { fmtBRL } from '../data/mock'
import { useMktCanais, useMktCampanhas, useMktLeads } from '../hooks/data'

export default function Marketing() {
  const { data: canaisMkt = [] } = useMktCanais()
  const { data: campanhas = [] } = useMktCampanhas()
  const { data: leadsMkt = [] } = useMktLeads()
  const totalLeads = canaisMkt.reduce((s: number, c: any) => s + Number(c.leads), 0)
  const totalConv = canaisMkt.reduce((s: number, c: any) => s + Number(c.conv), 0)
  const totalInvest = canaisMkt.reduce((s: number, c: any) => s + Number(c.invest), 0)
  const convRate = totalLeads ? Math.round((totalConv / totalLeads) * 100) : 0

  return (
    <div>
      <PageHeader
        title="Marketing"
        subtitle="Canais, campanhas e retorno sobre investimento"
        icon={<Megaphone className="h-5 w-5" />}
      />

      {/* KPIs */}
      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { l: 'Leads no mês', v: totalLeads, i: Users2, c: 'text-brand-600 bg-brand-50' },
          { l: 'Conversões', v: totalConv, i: MousePointerClick, c: 'text-emerald-600 bg-emerald-50' },
          { l: 'Taxa de conversão', v: `${convRate}%`, i: Target, c: 'text-indigo-600 bg-indigo-50' },
          { l: 'Investimento', v: fmtBRL(totalInvest), i: TrendingUp, c: 'text-amber-600 bg-amber-50' },
        ].map((k) => (
          <div key={k.l} className="card flex items-center gap-3 p-4">
            <div className={`grid h-10 w-10 place-items-center rounded-xl ${k.c}`}><k.i className="h-5 w-5" /></div>
            <div><p className="text-lg font-extrabold text-ink">{k.v}</p><p className="text-[11px] text-slate-400">{k.l}</p></div>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Canais */}
        <Section title="Desempenho por Canal" subtitle="Leads e conversões" className="lg:col-span-2">
          <div className="grid gap-3 sm:grid-cols-2">
            {canaisMkt.map((c) => {
              const conv = Math.round((c.conv / c.leads) * 100)
              return (
                <div key={c.canal} className="rounded-2xl border border-slate-100 p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="flex items-center gap-2 font-bold text-ink"><span className="text-lg">{c.icon}</span> {c.canal}</span>
                    <span className="text-xs font-semibold text-slate-400">{conv}% conv.</span>
                  </div>
                  <div className="mb-2 grid grid-cols-3 gap-2 text-center">
                    <div><p className="text-base font-extrabold text-ink">{c.leads}</p><p className="text-[10px] text-slate-400">Leads</p></div>
                    <div><p className="text-base font-extrabold text-emerald-600">{c.conv}</p><p className="text-[10px] text-slate-400">Conv.</p></div>
                    <div><p className="text-base font-extrabold text-ink">{c.invest ? fmtBRL(c.invest).replace('R$', '').trim() : '—'}</p><p className="text-[10px] text-slate-400">Invest.</p></div>
                  </div>
                  <Progress value={conv} color={c.cor} />
                </div>
              )
            })}
          </div>
        </Section>

        {/* Leads semana */}
        <Section title="Leads na Semana" subtitle="Volume diário">
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={leadsMkt} margin={{ left: -20, right: 6, top: 6 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eef1f7" vertical={false} />
              <XAxis dataKey="dia" tickLine={false} axisLine={false} fontSize={11} stroke="#94a3b8" />
              <YAxis tickLine={false} axisLine={false} fontSize={11} stroke="#94a3b8" />
              <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #eef1f7' }} />
              <Bar dataKey="leads" fill="#2f66f6" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-2 rounded-xl bg-brand-50 p-3 text-center">
            <p className="text-xs text-slate-500">Melhor dia</p>
            <p className="font-bold text-brand-700">Sexta-feira · 67 leads</p>
          </div>
        </Section>
      </div>

      {/* Campanhas */}
      <Section title="Campanhas" subtitle="Ativas e encerradas" className="mt-4">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-left text-[11px] uppercase tracking-wide text-slate-400">
                <th className="px-3 py-2 font-bold">Campanha</th>
                <th className="px-3 py-2 font-bold">Canal</th>
                <th className="hidden px-3 py-2 font-bold sm:table-cell">Alcance</th>
                <th className="px-3 py-2 font-bold">Leads</th>
                <th className="px-3 py-2 font-bold">ROI</th>
                <th className="px-3 py-2 font-bold">Status</th>
              </tr>
            </thead>
            <tbody>
              {campanhas.map((c) => (
                <tr key={c.nome} className="border-b border-slate-50 hover:bg-surface-muted/40">
                  <td className="px-3 py-3 font-semibold text-ink">{c.nome}</td>
                  <td className="px-3 py-3 text-slate-500">{c.canal}</td>
                  <td className="hidden px-3 py-3 text-slate-500 sm:table-cell">{c.alcance.toLocaleString('pt-BR')}</td>
                  <td className="px-3 py-3 font-semibold text-ink">{c.leads}</td>
                  <td className="px-3 py-3"><span className="font-bold text-emerald-600">{c.roi}x</span></td>
                  <td className="px-3 py-3"><Badge>{c.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    </div>
  )
}
