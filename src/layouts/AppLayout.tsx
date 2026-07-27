import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  LayoutDashboard, BrainCircuit, MessageCircle, FileText, ClipboardList,
  Factory, Users, ShoppingCart, Boxes, Wallet, Megaphone, BarChart3,
  Settings, Search, Bell, Plus, Menu, X, Command, Zap, Grid3x3, Truck, LogOut, Package,
} from 'lucide-react'
import { BRAND } from '../data/mock'
import { useAuth } from '../lib/auth'

type NavItem = { to: string; label: string; icon: typeof LayoutDashboard; badge?: string }

const mainNav: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/painel-ia', label: 'Painel de Controle', icon: BrainCircuit, badge: 'IA' },
  { to: '/orcamentos', label: 'Orçamentos', icon: FileText },
  { to: '/pedidos', label: 'Pedidos', icon: ClipboardList },
  { to: '/producao', label: 'Produção', icon: Factory },
  { to: '/clientes', label: 'Clientes', icon: Users },
  { to: '/pdv', label: 'PDV', icon: ShoppingCart },
  { to: '/produtos', label: 'Produtos', icon: Package },
  { to: '/estoque', label: 'Estoque', icon: Boxes },
  { to: '/fornecedores', label: 'Fornecedores', icon: Truck },
  { to: '/financeiro', label: 'Financeiro', icon: Wallet },
  { to: '/marketing', label: 'Marketing', icon: Megaphone },
  { to: '/relatorios', label: 'Relatórios', icon: BarChart3 },
]

const extraNav: NavItem[] = [
  { to: '/centro-operacoes', label: 'Centro de Operações', icon: Grid3x3 },
  { to: '/configuracoes', label: 'Configurações', icon: Settings },
]

// Bottom nav (mobile) — 5 key destinations
const bottomNav: NavItem[] = [
  { to: '/', label: 'Início', icon: LayoutDashboard },
  { to: '/orcamentos', label: 'Orçar', icon: FileText },
  { to: '/pedidos', label: 'Pedidos', icon: ClipboardList },
  { to: '/financeiro', label: 'Financeiro', icon: Wallet },
  { to: '/centro-operacoes', label: 'Centro', icon: Grid3x3 },
]

function Logo({ compact }: { compact?: boolean }) {
  return (
    <div className="flex items-center">
      {!compact && (
        <div className="leading-none">
          <p className="text-xl font-extrabold tracking-tight text-white">
            Dele<span className="text-brand-300">Print</span>
          </p>
          <p className="text-[10px] font-semibold uppercase tracking-widest text-brand-200/70">Sistema</p>
        </div>
      )}
    </div>
  )
}

function UserFooter() {
  const { nome, signOut } = useAuth()
  const initials = nome.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()
  return (
    <div className="m-3 rounded-2xl bg-white/5 p-3.5">
      <div className="flex items-center gap-2.5">
        <div className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-brand-300 to-brand-500 text-sm font-bold text-white">{initials}</div>
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate text-xs font-bold text-white">{nome}</p>
          <p className="truncate text-[10px] text-brand-200/60">Administrador</p>
        </div>
        <button onClick={signOut} title="Sair" className="grid h-8 w-8 place-items-center rounded-lg text-brand-200/70 hover:bg-white/10 hover:text-white">
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}

function SidebarContent({ onNav }: { onNav?: () => void }) {
  return (
    <div className="flex h-full flex-col">
      <div className="px-5 pt-5 pb-4">
        <Logo />
      </div>

      <nav className="flex-1 overflow-y-auto px-3 no-scrollbar">
        <p className="px-3 pb-1.5 pt-2 text-[10px] font-bold uppercase tracking-wider text-brand-200/40">Operação</p>
        <div className="space-y-0.5">
          {mainNav.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.to === '/'} onClick={onNav}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-white/10 text-white shadow-inner'
                    : 'text-brand-100/70 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon className={`h-[18px] w-[18px] ${isActive ? 'text-brand-300' : ''}`} />
                  <span className="flex-1">{item.label}</span>
                  {item.badge && (
                    <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                      item.badge === 'IA' ? 'bg-brand-400 text-white' : 'bg-emerald-400 text-emerald-950'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </div>

        <p className="px-3 pb-1.5 pt-4 text-[10px] font-bold uppercase tracking-wider text-brand-200/40">Inteligência</p>
        <div className="space-y-0.5 pb-4">
          {extraNav.map((item) => (
            <NavLink key={item.to} to={item.to} onClick={onNav}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                  isActive ? 'bg-white/10 text-white' : 'text-brand-100/70 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <item.icon className="h-[18px] w-[18px]" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </div>
      </nav>

      <UserFooter />
    </div>
  )
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const loc = useLocation()

  return (
    <div className="min-h-screen bg-surface">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 gradient-brand lg:block">
        <SidebarContent />
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div className="fixed inset-0 z-50 bg-ink/50 lg:hidden"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)} />
            <motion.aside className="fixed inset-y-0 left-0 z-50 w-72 gradient-brand lg:hidden"
              initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 260 }}>
              <button onClick={() => setMobileOpen(false)}
                className="absolute right-3 top-4 grid h-8 w-8 place-items-center rounded-lg bg-white/10 text-white">
                <X className="h-4 w-4" />
              </button>
              <SidebarContent onNav={() => setMobileOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main */}
      <div className="lg:pl-64">
        {/* Topbar */}
        <header className="sticky top-0 z-30 glass border-b border-slate-200/70">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
            <button onClick={() => setMobileOpen(true)}
              className="grid h-10 w-10 place-items-center rounded-xl text-ink hover:bg-surface-muted lg:hidden">
              <Menu className="h-5 w-5" />
            </button>

            <div className="hidden flex-1 sm:block">
              <div className="relative max-w-md">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input className="input pl-10 pr-16" placeholder="Buscar cliente, pedido, orçamento..." />
                <kbd className="absolute right-3 top-1/2 hidden -translate-y-1/2 items-center gap-1 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-400 md:flex">
                  <Command className="h-3 w-3" /> K
                </kbd>
              </div>
            </div>

            <div className="flex flex-1 items-center justify-end gap-2 sm:flex-none">
              <NavLink to="/orcamentos" className="btn-primary px-3 py-2 text-sm sm:px-4">
                <Plus className="h-4 w-4" /> <span className="hidden sm:inline">Novo Orçamento</span>
              </NavLink>
              <button className="relative grid h-10 w-10 place-items-center rounded-xl text-ink hover:bg-surface-muted">
                <Bell className="h-5 w-5" />
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
              </button>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main key={loc.pathname} className="animate-fade-up px-4 pb-28 pt-6 sm:px-6 lg:pb-10">
          {children}
        </main>
      </div>

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-40 glass border-t border-slate-200/70 lg:hidden">
        <div className="grid grid-cols-5">
          {bottomNav.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.to === '/'}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 py-2.5 text-[10px] font-semibold transition-colors ${
                  isActive ? 'text-brand-600' : 'text-slate-400'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className={`grid h-7 w-7 place-items-center rounded-lg transition-colors ${isActive ? 'bg-brand-50' : ''}`}>
                    <item.icon className="h-[18px] w-[18px]" />
                  </div>
                  {item.label}
                </>
              )}
            </NavLink>
          ))}
        </div>
        <div className="h-[env(safe-area-inset-bottom)]" />
      </nav>
    </div>
  )
}

export { BRAND }
