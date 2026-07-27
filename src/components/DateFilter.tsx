import { useState } from 'react'
import { Calendar, X } from 'lucide-react'

export type Range = { from: Date | null; to: Date | null }
export const emptyRange: Range = { from: null, to: null }

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0)
const endOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59)

// Converte "dd/mm/yyyy", "dd/mm", "dd/mm HH:MM" ou ISO em Date (ou null).
export function parseAnyDate(v?: string | null): Date | null {
  if (!v) return null
  const s = String(v).trim()
  let m = s.match(/^(\d{2})\/(\d{2})\/(\d{4})/)
  if (m) return new Date(+m[3], +m[2] - 1, +m[1])
  m = s.match(/^(\d{2})\/(\d{2})(?:\s+(\d{2}):(\d{2}))?/) // dd/mm [HH:MM]
  if (m) return new Date(new Date().getFullYear(), +m[2] - 1, +m[1], +(m[3] ?? 0), +(m[4] ?? 0))
  const t = Date.parse(s)
  return isNaN(t) ? null : new Date(t)
}

// Item cai dentro do intervalo?
export function inRange(dateStr: string | null | undefined, r: Range): boolean {
  if (!r.from && !r.to) return true
  const d = parseAnyDate(dateStr)
  if (!d) return true // sem data → não filtra fora
  if (r.from && d < r.from) return false
  if (r.to && d > r.to) return false
  return true
}

const toInput = (d: Date | null) => (d ? new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10) : '')

export default function DateFilter({ value, onChange }: { value: Range; onChange: (r: Range) => void }) {
  const [custom, setCustom] = useState(false)
  const now = new Date()

  const presets: { label: string; get: () => Range }[] = [
    { label: 'Tudo', get: () => emptyRange },
    { label: 'Hoje', get: () => ({ from: startOfDay(now), to: endOfDay(now) }) },
    { label: '7 dias', get: () => ({ from: startOfDay(new Date(now.getTime() - 6 * 864e5)), to: endOfDay(now) }) },
    { label: '30 dias', get: () => ({ from: startOfDay(new Date(now.getTime() - 29 * 864e5)), to: endOfDay(now) }) },
    { label: 'Este mês', get: () => ({ from: new Date(now.getFullYear(), now.getMonth(), 1), to: endOfDay(now) }) },
  ]

  const active = (p: { get: () => Range }) => {
    const r = p.get()
    return toInput(r.from) === toInput(value.from) && toInput(r.to) === toInput(value.to)
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Calendar className="h-4 w-4 text-slate-400" />
      {presets.map((p) => (
        <button key={p.label} onClick={() => { setCustom(false); onChange(p.get()) }}
          className={`chip shrink-0 border ${!custom && active(p) ? 'border-brand-200 bg-brand-50 text-brand-700' : 'border-slate-200 bg-white text-slate-500'}`}>
          {p.label}
        </button>
      ))}
      <button onClick={() => setCustom((c) => !c)}
        className={`chip shrink-0 border ${custom ? 'border-brand-200 bg-brand-50 text-brand-700' : 'border-slate-200 bg-white text-slate-500'}`}>
        Período
      </button>
      {custom && (
        <div className="flex items-center gap-1.5">
          <input type="date" value={toInput(value.from)} onChange={(e) => onChange({ ...value, from: e.target.value ? startOfDay(new Date(e.target.value + 'T00:00:00')) : null })}
            className="rounded-lg border border-slate-200 px-2 py-1 text-xs outline-none focus:border-brand-400" />
          <span className="text-xs text-slate-400">até</span>
          <input type="date" value={toInput(value.to)} onChange={(e) => onChange({ ...value, to: e.target.value ? endOfDay(new Date(e.target.value + 'T00:00:00')) : null })}
            className="rounded-lg border border-slate-200 px-2 py-1 text-xs outline-none focus:border-brand-400" />
          {(value.from || value.to) && (
            <button onClick={() => onChange(emptyRange)} className="grid h-6 w-6 place-items-center rounded-lg text-slate-400 hover:bg-slate-100"><X className="h-3.5 w-3.5" /></button>
          )}
        </div>
      )}
    </div>
  )
}
