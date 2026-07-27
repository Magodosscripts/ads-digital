// Motor de regras de negócio — gera os insights do Painel de Controle
// a partir dos dados reais (determinístico, sem IA externa).

export type Insight = { nivel: 'positivo' | 'atencao' | 'critico' | 'dica'; txt: string }

type Base = {
  estoque?: any[]
  orcamentos?: any[]
  pedidos?: any[]
  clientes?: any[]
  produtos?: any[]
  contasReceber?: any[]
  contasPagar?: any[]
}

const dias = (d?: string) => {
  if (!d) return 999
  const t = Date.parse(d.length <= 10 ? d + 'T00:00:00' : d)
  return isNaN(t) ? 999 : Math.floor((Date.now() - t) / 86400000)
}

export function computeInsights(b: Base): Insight[] {
  const out: Insight[] = []
  const estoque = b.estoque ?? [], orc = b.orcamentos ?? [], ped = b.pedidos ?? []
  const cli = b.clientes ?? [], prod = b.produtos ?? [], cp = b.contasPagar ?? []

  // 🔴 Estoque crítico
  const low = estoque.filter((e) => Number(e.atual) < Number(e.minimo))
  if (low.length) out.push({ nivel: low.length > 1 ? 'critico' : 'atencao', txt: `${low.length} item(ns) de estoque abaixo do mínimo: ${low.slice(0, 3).map((e) => e.nome).join(', ')}.` })

  // 🟡 Orçamentos parados (Enviado/Aguardando)
  const parados = orc.filter((o) => ['Enviado', 'Aguardando Cliente'].includes(o.status))
  if (parados.length) out.push({ nivel: 'atencao', txt: `Existem ${parados.length} orçamento(s) aguardando retorno do cliente — vale cobrar.` })

  // 🔴 Contas a pagar atrasadas / a vencer
  const cpAtras = cp.filter((c) => c.status === 'Atrasado' || (c.status === 'Em aberto' && dias(c.venc) > 0))
  if (cpAtras.length) out.push({ nivel: 'critico', txt: `${cpAtras.length} conta(s) a pagar vencida(s) — regularize para evitar juros.` })

  // 🟢 Maior margem
  if (prod.length) {
    const top = [...prod].sort((a, b) => Number(b.margem) - Number(a.margem))[0]
    if (top) out.push({ nivel: 'positivo', txt: `Produto de maior margem: ${top.nome} (${Math.round(Number(top.margem))}%). Vale priorizar no funil.` })
  }

  // 🟢 Aprovados / faturamento do mês
  const aprovados = orc.filter((o) => ['Aprovado', 'Produção', 'Finalizado', 'Entregue'].includes(o.status))
  if (aprovados.length) {
    const total = aprovados.reduce((s, o) => s + Number(o.valor), 0)
    out.push({ nivel: 'positivo', txt: `${aprovados.length} orçamento(s) aprovado(s), somando ${total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}.` })
  }

  // 💡 Clientes a reativar (sem compra > 60 dias)
  const inativos = cli.filter((c) => c.ultimaCompra && dias(c.ultimaCompra.split('/').reverse().join('-')) > 60)
  if (inativos.length) out.push({ nivel: 'dica', txt: `Recomenda-se contato com ${inativos.length} cliente(s) sem compra há mais de 60 dias.` })

  // 🔴 Pedidos atrasados
  const atrasados = ped.filter((p) => p.atrasado)
  if (atrasados.length) out.push({ nivel: 'critico', txt: `${atrasados.length} pedido(s) atrasado(s) — priorize a produção.` })

  if (!out.length) out.push({ nivel: 'dica', txt: 'Tudo em ordem por aqui. Cadastre orçamentos e movimentações para ver mais insights.' })
  return out
}
