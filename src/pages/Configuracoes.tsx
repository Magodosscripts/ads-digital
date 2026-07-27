import { useState } from 'react'
import {
  Settings, Building2, Users, Bell, Plug, CreditCard, Palette,
  Check, MessageCircle, Instagram, Mail, ShieldCheck,
} from 'lucide-react'
import { useEffect } from 'react'
import { PageHeader, Avatar, Badge, useFakeToast } from '../components/ui'
import { BRAND } from '../data/mock'
import { useEmpresa, useSaveEmpresa } from '../hooks/data'

const tabs = [
  { id: 'empresa', label: 'Empresa', icon: Building2 },
  { id: 'equipe', label: 'Equipe', icon: Users },
  { id: 'integracoes', label: 'Integrações', icon: Plug },
  { id: 'notificacoes', label: 'Notificações', icon: Bell },
  { id: 'aparencia', label: 'Aparência', icon: Palette },
  { id: 'plano', label: 'Plano', icon: CreditCard },
]

const equipe = [
  { nome: 'Roberto Delê', papel: 'Administrador', av: 'RD', online: true },
  { nome: 'Diego Martins', papel: 'Produção', av: 'DM', online: true },
  { nome: 'Aline Souza', papel: 'Atendimento', av: 'AS', online: true },
  { nome: 'Rafael Pinto', papel: 'Impressão', av: 'RP', online: false },
]

export default function Configuracoes() {
  const [tab, setTab] = useState('empresa')
  const toast = useFakeToast()

  return (
    <div>
      <PageHeader title="Configurações" subtitle="Personalize o DelePrint para sua gráfica" icon={<Settings className="h-5 w-5" />} />

      <div className="grid gap-4 lg:grid-cols-[220px_1fr]">
        {/* Tabs */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar lg:flex-col lg:overflow-visible">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${tab === t.id ? 'bg-brand-600 text-white shadow-glow' : 'bg-white text-slate-500 hover:bg-surface-muted'}`}>
              <t.icon className="h-4 w-4" /> {t.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="card p-6">
          {tab === 'empresa' && <EmpresaTab toast={toast} />}

          {tab === 'equipe' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-ink">Equipe</h3>
                <button onClick={() => toast('Convite enviado ✓')} className="btn-soft text-sm">+ Convidar</button>
              </div>
              {equipe.map((m) => (
                <div key={m.nome} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3">
                  <div className="relative"><Avatar initials={m.av} />{m.online && <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-white" />}</div>
                  <div className="flex-1"><p className="font-semibold text-ink">{m.nome}</p><p className="text-[11px] text-slate-400">{m.papel}</p></div>
                  <Badge>{m.online ? 'Novo' : 'Inativo'}</Badge>
                </div>
              ))}
            </div>
          )}

          {tab === 'integracoes' && (
            <div className="space-y-3">
              {[
                { i: MessageCircle, n: 'WhatsApp Business', s: 'Conectado', c: 'text-emerald-600 bg-emerald-50', on: true },
                { i: Instagram, n: 'Instagram', s: 'Conectado', c: 'text-pink-600 bg-pink-50', on: true },
                { i: Mail, n: 'E-mail marketing', s: 'Conectado', c: 'text-blue-600 bg-blue-50', on: true },
                { i: CreditCard, n: 'Gateway de pagamento (PIX/Cartão)', s: 'Conectado', c: 'text-indigo-600 bg-indigo-50', on: true },
              ].map((x) => (
                <div key={x.n} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3.5">
                  <div className={`grid h-10 w-10 place-items-center rounded-xl ${x.c}`}><x.i className="h-5 w-5" /></div>
                  <div className="flex-1"><p className="font-semibold text-ink">{x.n}</p><p className="text-[11px] text-emerald-600">● {x.s}</p></div>
                  <button onClick={() => toast('Integração atualizada ✓')} className="btn-ghost text-xs">Gerenciar</button>
                </div>
              ))}
            </div>
          )}

          {tab === 'notificacoes' && (
            <div className="space-y-3">
              {[
                ['Novo orçamento recebido', true],
                ['Pedido próximo do prazo', true],
                ['Estoque abaixo do mínimo', true],
                ['Conta a vencer', true],
                ['Resumo diário por e-mail', false],
                ['Cliente sem compra há 60 dias', true],
              ].map(([l, on]) => (
                <Toggle key={l as string} label={l as string} initial={on as boolean} onChange={() => toast('Preferência atualizada ✓')} />
              ))}
            </div>
          )}

          {tab === 'aparencia' && (
            <div className="space-y-4">
              <p className="text-sm text-slate-500">Cor de destaque do sistema</p>
              <div className="flex gap-3">
                {['#2f66f6', '#0f2a6b', '#7c3aed', '#0891b2', '#059669'].map((c, i) => (
                  <button key={c} onClick={() => toast('Tema aplicado ✓')} className={`h-12 w-12 rounded-2xl ring-2 ring-offset-2 ${i === 0 ? 'ring-brand-500' : 'ring-transparent'}`} style={{ background: c }} />
                ))}
              </div>
              <div className="rounded-2xl border border-slate-100 p-4">
                <p className="mb-2 text-sm font-semibold text-ink">Modo de exibição</p>
                <div className="flex gap-2">
                  <button className="btn-primary flex-1 text-sm">Claro</button>
                  <button className="btn-ghost flex-1 text-sm">Escuro</button>
                  <button className="btn-ghost flex-1 text-sm">Automático</button>
                </div>
              </div>
            </div>
          )}

          {tab === 'plano' && (
            <div className="space-y-4">
              <div className="relative overflow-hidden rounded-2xl gradient-brand p-6 text-white">
                <div className="absolute inset-0 gradient-mesh opacity-50" />
                <div className="relative">
                  <span className="chip bg-white/15 text-white"><ShieldCheck className="h-3.5 w-3.5" /> Plano Premium</span>
                  <p className="mt-3 text-3xl font-extrabold">DelePrint Pro</p>
                  <p className="text-sm text-brand-100/80">Todos os módulos · usuários ilimitados · IA operacional</p>
                  <p className="mt-3 text-2xl font-bold">R$ 297<span className="text-sm font-normal text-brand-100/70">/mês</span></p>
                </div>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {['Orçamentos ilimitados', 'WhatsApp integrado', 'Automação de planilhas', 'Painel de IA', 'Relatórios avançados', 'Suporte prioritário'].map((f) => (
                  <div key={f} className="flex items-center gap-2 text-sm text-slate-600"><Check className="h-4 w-4 text-emerald-500" /> {f}</div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function Toggle({ label, initial, onChange }: { label: string; initial: boolean; onChange: () => void }) {
  const [on, setOn] = useState(initial)
  return (
    <div className="flex items-center justify-between rounded-xl border border-slate-100 p-3.5">
      <span className="text-sm font-medium text-ink">{label}</span>
      <button onClick={() => { setOn(!on); onChange() }}
        className={`relative h-6 w-11 rounded-full transition ${on ? 'bg-brand-600' : 'bg-slate-200'}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? 'left-[22px]' : 'left-0.5'}`} />
      </button>
    </div>
  )
}

function EmpresaTab({ toast }: { toast: (m: string) => void }) {
  const { data: rows = [] } = useEmpresa()
  const save = useSaveEmpresa()
  const emp = rows[0] ?? {}
  const [f, setF] = useState({ razao_social: '', cnpj: '', whatsapp: '', email: '', endereco: '' })
  useEffect(() => {
    if (rows[0]) setF({
      razao_social: rows[0].razaoSocial ?? '', cnpj: rows[0].cnpj ?? '', whatsapp: rows[0].whatsapp ?? '',
      email: rows[0].email ?? '', endereco: rows[0].endereco ?? '',
    })
  }, [rows.length, (rows[0] as any)?.id])
  const set = (k: string, v: string) => setF((s) => ({ ...s, [k]: v }))
  const salvar = () => save.mutate({ id: 1 as any, ...f }, { onSuccess: () => toast('Dados da empresa salvos ✓') })

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <div className="grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-900 text-2xl font-black text-white shadow-glow">D</div>
        <div>
          <h3 className="text-lg font-bold text-ink">{(emp as any).razaoSocial || BRAND.name}</h3>
          <p className="text-sm text-slate-400">{BRAND.slogan}</p>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div><label className="label">Razão Social</label><input className="input" value={f.razao_social} onChange={(e) => set('razao_social', e.target.value)} /></div>
        <div><label className="label">CNPJ</label><input className="input" value={f.cnpj} onChange={(e) => set('cnpj', e.target.value)} /></div>
        <div><label className="label">WhatsApp principal</label><input className="input" value={f.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} /></div>
        <div><label className="label">E-mail</label><input className="input" value={f.email} onChange={(e) => set('email', e.target.value)} /></div>
        <div className="sm:col-span-2"><label className="label">Endereço</label><input className="input" value={f.endereco} onChange={(e) => set('endereco', e.target.value)} /></div>
      </div>
      <button onClick={salvar} disabled={save.isPending} className="btn-primary"><Check className="h-4 w-4" /> {save.isPending ? 'Salvando…' : 'Salvar alterações'}</button>
    </div>
  )
}
