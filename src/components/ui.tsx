import { motion } from 'framer-motion'
import type { ReactNode } from 'react'

// ---------- Page header ----------
export function PageHeader({
  title, subtitle, icon, action,
}: { title: string; subtitle?: string; icon?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-6">
      <div className="flex items-center gap-3">
        {icon && (
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-50 text-brand-600">
            {icon}
          </div>
        )}
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-ink">{title}</h1>
          {subtitle && <p className="text-sm text-slate-500">{subtitle}</p>}
        </div>
      </div>
      {action && <div className="flex items-center gap-2">{action}</div>}
    </div>
  )
}

// ---------- Animated container ----------
export function Stagger({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      animate="show"
      variants={{
        hidden: {},
        show: { transition: { staggerChildren: 0.05 } },
      }}
    >
      {children}
    </motion.div>
  )
}

export function FadeItem({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y: 12 },
        show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } },
      }}
    >
      {children}
    </motion.div>
  )
}

// ---------- Stat card ----------
export function StatCard({
  label, value, sufixo, delta, icon, accent = 'blue',
}: {
  label: string; value: string; sufixo?: string; delta?: number; icon?: ReactNode
  accent?: 'blue' | 'indigo' | 'emerald' | 'amber'
}) {
  const accents: Record<string, string> = {
    blue: 'bg-brand-50 text-brand-600',
    indigo: 'bg-indigo-50 text-indigo-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
  }
  return (
    <div className="card p-5 hover:shadow-card transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</p>
          <p className="mt-2 text-2xl font-extrabold text-ink">{value}</p>
          {sufixo && <p className="text-[11px] text-slate-400">{sufixo}</p>}
        </div>
        {icon && <div className={`grid h-10 w-10 place-items-center rounded-xl ${accents[accent]}`}>{icon}</div>}
      </div>
      {delta !== undefined && delta !== 0 && (
        <div className="mt-3 flex items-center gap-1.5">
          <span className={`chip ${delta > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
            {delta > 0 ? '▲' : '▼'} {Math.abs(delta)}%
          </span>
          <span className="text-[11px] text-slate-400">vs. período anterior</span>
        </div>
      )}
    </div>
  )
}

// ---------- Badge ----------
const statusStyles: Record<string, string> = {
  'Orçamento': 'bg-slate-100 text-slate-700',
  'Enviado': 'bg-blue-50 text-blue-700',
  'Aguardando Cliente': 'bg-amber-50 text-amber-700',
  'Aprovado': 'bg-emerald-50 text-emerald-700',
  'Produção': 'bg-indigo-50 text-indigo-700',
  'Finalizado': 'bg-teal-50 text-teal-700',
  'Entregue': 'bg-brand-50 text-brand-700',
  'Pago': 'bg-emerald-50 text-emerald-700',
  'Em aberto': 'bg-amber-50 text-amber-700',
  'Atrasado': 'bg-rose-50 text-rose-700',
  'Ativa': 'bg-emerald-50 text-emerald-700',
  'Encerrada': 'bg-slate-100 text-slate-600',
  'Operando': 'bg-emerald-50 text-emerald-700',
  'Manutenção': 'bg-rose-50 text-rose-700',
  'Ociosa': 'bg-slate-100 text-slate-600',
  'Sincronizado': 'bg-emerald-50 text-emerald-700',
  'VIP': 'bg-amber-50 text-amber-700',
  'Recorrente': 'bg-brand-50 text-brand-700',
  'Novo': 'bg-emerald-50 text-emerald-700',
  'Inativo': 'bg-slate-100 text-slate-500',
  'Alta': 'bg-rose-50 text-rose-700',
  'Média': 'bg-amber-50 text-amber-700',
  'Baixa': 'bg-slate-100 text-slate-600',
}

export function Badge({ children }: { children: string }) {
  return <span className={`chip ${statusStyles[children] ?? 'bg-slate-100 text-slate-700'}`}>{children}</span>
}

// ---------- Avatar ----------
export function Avatar({ initials, size = 'md' }: { initials: string; size?: 'sm' | 'md' | 'lg' }) {
  const sizes = { sm: 'h-8 w-8 text-xs', md: 'h-10 w-10 text-sm', lg: 'h-12 w-12 text-base' }
  return (
    <div className={`grid ${sizes[size]} shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-400 to-brand-700 font-bold text-white shadow-sm`}>
      {initials}
    </div>
  )
}

// ---------- Progress bar ----------
export function Progress({ value, max = 100, color = '#2f66f6' }: { value: number; max?: number; color?: string }) {
  const pct = Math.min(100, (value / max) * 100)
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
      <motion.div
        className="h-full rounded-full"
        style={{ backgroundColor: color }}
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
      />
    </div>
  )
}

// ---------- Section card ----------
export function Section({
  title, subtitle, action, children, className = '',
}: { title?: string; subtitle?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={`card p-5 ${className}`}>
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between">
          <div>
            {title && <h3 className="font-bold text-ink">{title}</h3>}
            {subtitle && <p className="text-xs text-slate-400">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </div>
  )
}

// ---------- Simple toast trigger via alert-free feedback ----------
export function useFakeToast() {
  return (msg: string) => {
    const el = document.createElement('div')
    el.textContent = msg
    el.className =
      'fixed bottom-24 sm:bottom-6 left-1/2 -translate-x-1/2 z-[200] rounded-xl bg-ink px-4 py-3 text-sm font-semibold text-white shadow-card animate-fade-up'
    document.body.appendChild(el)
    setTimeout(() => {
      el.style.transition = 'opacity .4s, transform .4s'
      el.style.opacity = '0'
      el.style.transform = 'translate(-50%, 8px)'
      setTimeout(() => el.remove(), 400)
    }, 2200)
  }
}

// ---------- Empty-safe money ----------
export { fmtBRL, fmtNum, fmtPct } from '../data/mock'
