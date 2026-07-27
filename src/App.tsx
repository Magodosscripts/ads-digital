import { Routes, Route } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { useAuth } from './lib/auth'
import AppLayout from './layouts/AppLayout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import PainelIA from './pages/PainelIA'
import Orcamentos from './pages/Orcamentos'
import Pedidos from './pages/Pedidos'
import Producao from './pages/Producao'
import Clientes from './pages/Clientes'
import PDV from './pages/PDV'
import Estoque from './pages/Estoque'
import Produtos from './pages/Produtos'
import Fornecedores from './pages/Fornecedores'
import Financeiro from './pages/Financeiro'
import Marketing from './pages/Marketing'
import Relatorios from './pages/Relatorios'
import CentroOperacoes from './pages/CentroOperacoes'
import Configuracoes from './pages/Configuracoes'

export default function App() {
  const { session, loading } = useAuth()

  if (loading) {
    return <div className="grid min-h-screen place-items-center gradient-brand"><Loader2 className="h-8 w-8 animate-spin text-white" /></div>
  }
  if (!session) return <Login />

  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/painel-ia" element={<PainelIA />} />
        <Route path="/orcamentos" element={<Orcamentos />} />
        <Route path="/pedidos" element={<Pedidos />} />
        <Route path="/producao" element={<Producao />} />
        <Route path="/clientes" element={<Clientes />} />
        <Route path="/pdv" element={<PDV />} />
        <Route path="/estoque" element={<Estoque />} />
        <Route path="/produtos" element={<Produtos />} />
        <Route path="/fornecedores" element={<Fornecedores />} />
        <Route path="/financeiro" element={<Financeiro />} />
        <Route path="/marketing" element={<Marketing />} />
        <Route path="/relatorios" element={<Relatorios />} />
        <Route path="/centro-operacoes" element={<CentroOperacoes />} />
        <Route path="/configuracoes" element={<Configuracoes />} />
        <Route path="*" element={<Dashboard />} />
      </Routes>
    </AppLayout>
  )
}
