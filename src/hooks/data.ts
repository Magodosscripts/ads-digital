import { useEntityList, useCreate, useUpdate, useRemove, useRpc } from './entity'
import { fmtData } from '../lib/camel'

// ---------- Produtos / Acabamentos ----------
export const useProdutos = () => useEntityList('produtos', 'produtos', { order: { col: 'nome' } })
export const useCreateProduto = () => useCreate('produtos', ['produtos'])
export const useUpdateProduto = () => useUpdate('produtos', ['produtos'])
export const useRemoveProduto = () => useRemove('produtos', ['produtos'])
export const useAcabamentos = () => useEntityList('acabamentos', 'acabamentos', { order: { col: 'valor' } })

// ---------- Estoque ----------
export const useEstoque = () =>
  useEntityList('estoque', 'estoque', {
    order: { col: 'nome' },
    map: (r) => ({ ...r, fornecedor: r.fornecedorNome, ultimaEntrada: fmtData(r.ultimaEntrada) }),
  })
export const useMovimentacoes = () =>
  useEntityList('movimentacoes', 'v_movimentacoes', {
    map: (r) => ({ ...r, qtd: r.qtdLabel ?? String(r.qtd), data: new Date(r.data).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) }),
  })
export const useCreateMovimentacao = () => useCreate('estoque_movimentacoes', ['estoque', 'movimentacoes'])
export const useCreateEstoque = () => useCreate('estoque', ['estoque'])
export const useUpdateEstoque = () => useUpdate('estoque', ['estoque'])
export const useRemoveEstoque = () => useRemove('estoque', ['estoque', 'movimentacoes'])

// ---------- Fornecedores / Compras ----------
export const useFornecedores = () =>
  useEntityList('fornecedores', 'fornecedores', { order: { col: 'nome' }, map: (r) => ({ ...r, ultimaCompra: fmtData(r.ultimaCompra) }) })
export const useCreateFornecedor = () => useCreate('fornecedores', ['fornecedores'])
export const useRemoveFornecedor = () => useRemove('fornecedores', ['fornecedores'])
export const usePedidosCompra = () =>
  useEntityList('pedidos_compra', 'pedidos_compra', { order: { col: 'emitido', asc: false }, map: (r) => ({ ...r, fornecedor: r.fornecedorNome, emitido: fmtData(r.emitido), previsao: fmtData(r.previsao) }) })
export const useReceberCompra = () => useRpc('receber_pedido_compra', ['pedidos_compra', 'estoque', 'contas_pagar', 'movimentacoes'])

// ---------- Pedidos ----------
export const usePedidos = () =>
  useEntityList('pedidos', 'pedidos', {
    order: { col: 'created_at', asc: false },
    map: (r) => ({ ...r, data: fmtData(r.data), prazo: fmtData(r.prazo) }),
  })
export const useUpdatePedido = () => useUpdate('pedidos', ['pedidos'])
export const useRemovePedido = () => useRemove('pedidos', ['pedidos'])

// ---------- Orçamentos ----------
export const useOrcamentos = () =>
  useEntityList('orcamentos', 'orcamentos', {
    order: { col: 'created_at', asc: false },
    map: (r) => ({
      ...r, id: r.id, cliente: r.clienteNome ?? '', empresa: r.empresa ?? '',
      produto: r.produto ?? '—', qtd: r.qtd ?? 1, medidas: r.medidas ?? '', material: r.material ?? '',
      acabamento: r.acabamento ?? '', condPagamento: r.condPagamento,
      criado: fmtData(r.criado), validade: fmtData(r.validade),
    }),
  })
export const useSalvarOrcamento = () => useRpc('salvar_orcamento', ['orcamentos'])
export const useAprovarOrcamento = () => useRpc('aprovar_orcamento', ['orcamentos', 'pedidos'])
export const useUpdateOrcamento = () => useUpdate('orcamentos', ['orcamentos'])
export const useRemoveOrcamento = () => useRemove('orcamentos', ['orcamentos'])

// ---------- PDV ----------
export const useFinalizarVenda = () => useRpc('finalizar_venda', ['estoque', 'movimentacoes', 'contas_receber', 'financeiro'])

// ---------- Produção: freelancers + retrabalho ----------
export const useFreelancers = () => useEntityList('freelancers', 'v_freelancers', { order: { col: 'created_at', asc: false } })
export const useCreateFreelancer = () => useCreate('freelancers', ['freelancers'])
export const useRemoveFreelancer = () => useRemove('freelancers', ['freelancers'])
export const useRetrabalhos = () =>
  useEntityList('retrabalhos', 'retrabalhos', {
    order: { col: 'created_at', asc: false },
    map: (r) => ({ ...r, op: r.opCodigo ?? '—', data: r.data ? new Date(r.data).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '' }),
  })
export const useCreateRetrabalho = () => useCreate('retrabalhos', ['retrabalhos', 'financeiro'])
export const useUpdateRetrabalho = () => useUpdate('retrabalhos', ['retrabalhos'])
export const useRemoveRetrabalho = () => useRemove('retrabalhos', ['retrabalhos', 'financeiro'])

// ---------- Financeiro ----------
export const useContasReceber = () => useEntityList('contas_receber', 'contas_receber', { order: { col: 'venc' }, map: (r) => ({ ...r, venc: fmtData(r.venc), cliente: r.clienteNome }) })
export const useContasPagar = () => useEntityList('contas_pagar', 'contas_pagar', { order: { col: 'venc' }, map: (r) => ({ ...r, venc: fmtData(r.venc), desc: r.descricao }) })
export const useCreateContaReceber = () => useCreate('contas_receber', ['contas_receber'])
export const useRemoveContaReceber = () => useRemove('contas_receber', ['contas_receber'])
export const useCreateContaPagar = () => useCreate('contas_pagar', ['contas_pagar'])
export const useRemoveContaPagar = () => useRemove('contas_pagar', ['contas_pagar'])
export const useFinanceiroMensal = () => useEntityList('financeiro', 'v_financeiro_mensal', {})
export const useCentroCustos = () => useEntityList('centro_custos', 'v_centro_custos', {})

// ---------- Empresa (config singleton id=1) ----------
export const useEmpresa = () => useEntityList('empresa', 'empresa_config', {})
export const useSaveEmpresa = () => useUpdate('empresa_config', ['empresa'])

// ---------- Marketing / Automação / Metas / Vendas ----------
export const useMktCanais = () => useEntityList('mkt_canais', 'mkt_canais', { map: (r) => ({ ...r, conv: r.conversoes, invest: r.investimento }) })
export const useMktCampanhas = () => useEntityList('mkt_campanhas', 'mkt_campanhas', {})
export const useMktLeads = () => useEntityList('mkt_leads', 'mkt_leads', { order: { col: 'created_at' } })
export const useAutomacao = () => useEntityList('automacao', 'automacao_planilhas', { map: (r) => ({ ...r, desc: r.descricao }) })
export const useMetas = () => useEntityList('metas', 'metas', { order: { col: 'ordem' } })
export const useVendas = () => useEntityList('vendas', 'vendas', { order: { col: 'data', asc: false } })
export const useFinanceiroLancamentos = () => useEntityList('lancamentos', 'financeiro_lancamentos', { order: { col: 'data', asc: false } })

// ---------- WhatsApp ----------
export const useConversas = () => useEntityList('conversas', 'conversas', { order: { col: 'created_at' } })
export const useMensagens = () => useEntityList('mensagens', 'mensagens', { order: { col: 'ordem' } })
export const useSendMensagem = () => useCreate('mensagens', ['mensagens', 'conversas'])
