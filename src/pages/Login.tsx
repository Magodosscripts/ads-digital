import { useState } from 'react'
import { motion } from 'framer-motion'
import { LogIn, Mail, Lock, Loader2 } from 'lucide-react'
import { useAuth } from '../lib/auth'

export default function Login() {
  const { signIn } = useAuth()
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [loading, setLoading] = useState(false)

  const entrar = async (e: React.FormEvent) => {
    e.preventDefault()
    setErro(''); setLoading(true)
    const { error } = await signIn(email.trim(), senha)
    setLoading(false)
    if (error) setErro('E-mail ou senha inválidos.')
  }

  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden gradient-brand px-5">
      <div className="gradient-mesh absolute inset-0 opacity-50" />
      <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
        className="relative w-full max-w-sm rounded-3xl bg-white p-8 shadow-card">
        <div className="mb-6 text-center">
          <p className="text-2xl font-extrabold tracking-tight text-ink">Dele<span className="text-brand-600">Print</span></p>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">Sistema</p>
        </div>

        <form onSubmit={entrar} className="space-y-3">
          <div>
            <label className="label">E-mail</label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                className="input pl-10" placeholder="seu@email.com" autoComplete="username" />
            </div>
          </div>
          <div>
            <label className="label">Senha</label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input type="password" required value={senha} onChange={(e) => setSenha(e.target.value)}
                className="input pl-10" placeholder="••••••••" autoComplete="current-password" />
            </div>
          </div>

          {erro && <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700">{erro}</p>}

          <button type="submit" disabled={loading} className="btn-primary w-full py-3">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
            {loading ? 'Entrando…' : 'Entrar'}
          </button>
        </form>

        <p className="mt-6 text-center text-[11px] text-slate-400">Acesso restrito · Administrador</p>
      </motion.div>
    </div>
  )
}
