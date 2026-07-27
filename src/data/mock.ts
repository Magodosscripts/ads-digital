// ============================================================
// DELEPRINT — Camada de dados (demonstração comercial)
// Dados fictícios porém extremamente realistas para gráfica.
// ============================================================

export const BRAND = {
  name: 'DelePrint',
  slogan: 'Gestão inteligente para gráficas modernas.',
  whatsapp: '11947440826',
  whatsappFmt: '(11) 94744-0826',
}

export const fmtBRL = (v: number) =>
  v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

export const fmtNum = (v: number) => v.toLocaleString('pt-BR')

export const fmtPct = (v: number) =>
  `${v > 0 ? '+' : ''}${v.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`

// ---------------------------------------------------------------
// CLIENTES
// ---------------------------------------------------------------
export type Cliente = {
  id: string
  nome: string
  empresa: string
  doc: string
  whatsapp: string
  email: string
  cidade: string
  desde: string
  pedidos: number
  orcamentos: number
  movimentado: number
  ultimaCompra: string
  tag: 'VIP' | 'Recorrente' | 'Novo' | 'Inativo'
  avatar: string
}

export const clientes: Cliente[] = [
  { id: 'CL-001', nome: 'Marcos Tavares', empresa: 'Hamburgueria do Marcão', doc: '34.221.908/0001-55', whatsapp: '(11) 98877-1200', email: 'marcos@hamburgueriamarcao.com', cidade: 'São Paulo - SP', desde: '12/03/2022', pedidos: 47, orcamentos: 53, movimentado: 38450, ultimaCompra: '14/06/2026', tag: 'VIP', avatar: 'MT' },
  { id: 'CL-002', nome: 'Juliana Prado', empresa: 'Clínica Vida Plena', doc: '21.554.330/0001-12', whatsapp: '(11) 99654-7781', email: 'contato@vidaplena.com.br', cidade: 'Guarulhos - SP', desde: '03/08/2021', pedidos: 62, orcamentos: 70, movimentado: 71200, ultimaCompra: '11/06/2026', tag: 'VIP', avatar: 'JP' },
  { id: 'CL-003', nome: 'Ricardo Lemos', empresa: 'Auto Center Lemos', doc: '18.902.114/0001-09', whatsapp: '(11) 97712-4456', email: 'ricardo@autolemos.com', cidade: 'Osasco - SP', desde: '22/01/2023', pedidos: 28, orcamentos: 33, movimentado: 19980, ultimaCompra: '09/06/2026', tag: 'Recorrente', avatar: 'RL' },
  { id: 'CL-004', nome: 'Fernanda Dias', empresa: 'Studio Bella Fer', doc: '402.119.880-31', whatsapp: '(11) 98123-9087', email: 'fernanda@studiobella.com', cidade: 'São Paulo - SP', desde: '05/05/2024', pedidos: 15, orcamentos: 21, movimentado: 9870, ultimaCompra: '13/06/2026', tag: 'Recorrente', avatar: 'FD' },
  { id: 'CL-005', nome: 'Anderson Couto', empresa: 'Construtora Couto & Filhos', doc: '09.880.221/0001-44', whatsapp: '(11) 99012-3344', email: 'anderson@coutoconstrutora.com.br', cidade: 'Barueri - SP', desde: '17/09/2020', pedidos: 89, orcamentos: 98, movimentado: 134500, ultimaCompra: '15/06/2026', tag: 'VIP', avatar: 'AC' },
  { id: 'CL-006', nome: 'Patrícia Nunes', empresa: 'Pet Shop Amigo Fiel', doc: '33.110.778/0001-21', whatsapp: '(11) 98445-2210', email: 'patricia@amigofiel.com', cidade: 'Santo André - SP', desde: '29/11/2023', pedidos: 19, orcamentos: 24, movimentado: 11230, ultimaCompra: '02/06/2026', tag: 'Recorrente', avatar: 'PN' },
  { id: 'CL-007', nome: 'Bruno Carvalho', empresa: 'Academia Iron Fit', doc: '27.665.001/0001-90', whatsapp: '(11) 97001-8865', email: 'bruno@ironfit.com.br', cidade: 'São Bernardo - SP', desde: '08/02/2025', pedidos: 8, orcamentos: 12, movimentado: 6740, ultimaCompra: '06/06/2026', tag: 'Novo', avatar: 'BC' },
  { id: 'CL-008', nome: 'Camila Rocha', empresa: 'Boutique Camila Rocha', doc: '512.880.114-77', whatsapp: '(11) 98990-7766', email: 'camila@boutiquecr.com', cidade: 'São Paulo - SP', desde: '14/06/2026', pedidos: 1, orcamentos: 2, movimentado: 890, ultimaCompra: '14/06/2026', tag: 'Novo', avatar: 'CR' },
  { id: 'CL-009', nome: 'Eduardo Maia', empresa: 'Restaurante Sabor da Terra', doc: '41.220.339/0001-66', whatsapp: '(11) 99887-0012', email: 'eduardo@sabordaterra.com.br', cidade: 'Diadema - SP', desde: '19/07/2022', pedidos: 34, orcamentos: 40, movimentado: 27600, ultimaCompra: '10/06/2026', tag: 'Recorrente', avatar: 'EM' },
  { id: 'CL-010', nome: 'Larissa Gomes', empresa: 'Imobiliária Gomes Prime', doc: '15.778.220/0001-31', whatsapp: '(11) 98112-9943', email: 'larissa@gomesprime.com.br', cidade: 'São Paulo - SP', desde: '02/04/2021', pedidos: 51, orcamentos: 58, movimentado: 58900, ultimaCompra: '08/06/2026', tag: 'VIP', avatar: 'LG' },
  { id: 'CL-011', nome: 'Thiago Esteves', empresa: 'Bar do Thiago', doc: '388.221.005-12', whatsapp: '(11) 97765-3321', email: 'thiago@bardothiago.com', cidade: 'Mauá - SP', desde: '11/10/2023', pedidos: 12, orcamentos: 18, movimentado: 7320, ultimaCompra: '21/03/2026', tag: 'Inativo', avatar: 'TE' },
  { id: 'CL-012', nome: 'Vanessa Lima', empresa: 'Escola Pequeno Saber', doc: '29.554.118/0001-08', whatsapp: '(11) 99334-1187', email: 'vanessa@pequenosaber.com.br', cidade: 'Carapicuíba - SP', desde: '23/05/2022', pedidos: 26, orcamentos: 30, movimentado: 21400, ultimaCompra: '07/06/2026', tag: 'Recorrente', avatar: 'VL' },
]

// ---------------------------------------------------------------
// PRODUTOS / CATÁLOGO (com cálculo automático)
// ---------------------------------------------------------------
export type Produto = {
  id: string
  nome: string
  categoria: string
  precoBase: number // por m² ou por unidade
  unidade: 'm²' | 'un' | 'milheiro'
  custo: number
  margem: number // %
  vendasMes: number
  emoji: string
}

export const produtos: Produto[] = [
  { id: 'P-01', nome: 'Banner Lona 440g', categoria: 'Grande Formato', precoBase: 65, unidade: 'm²', custo: 28, margem: 56.9, vendasMes: 312, emoji: '🪧' },
  { id: 'P-02', nome: 'Faixa Promocional', categoria: 'Grande Formato', precoBase: 58, unidade: 'm²', custo: 24, margem: 58.6, vendasMes: 184, emoji: '🎏' },
  { id: 'P-03', nome: 'Adesivo Vinil Brilho', categoria: 'Adesivos', precoBase: 89, unidade: 'm²', custo: 41, margem: 53.9, vendasMes: 248, emoji: '🏷️' },
  { id: 'P-04', nome: 'Cartão de Visita 4x4', categoria: 'Off-set', precoBase: 120, unidade: 'milheiro', custo: 58, margem: 51.7, vendasMes: 96, emoji: '💳' },
  { id: 'P-05', nome: 'Panfleto A5 Couché', categoria: 'Off-set', precoBase: 210, unidade: 'milheiro', custo: 112, margem: 46.7, vendasMes: 73, emoji: '📄' },
  { id: 'P-06', nome: 'Lona Front 280g', categoria: 'Grande Formato', precoBase: 49, unidade: 'm²', custo: 22, margem: 55.1, vendasMes: 156, emoji: '🖼️' },
  { id: 'P-07', nome: 'Fachada ACM', categoria: 'Comunicação Visual', precoBase: 480, unidade: 'm²', custo: 198, margem: 58.8, vendasMes: 42, emoji: '🏢' },
  { id: 'P-08', nome: 'Letra Caixa PVC', categoria: 'Comunicação Visual', precoBase: 320, unidade: 'm²', custo: 142, margem: 55.6, vendasMes: 28, emoji: '🔠' },
  { id: 'P-09', nome: 'Placa PVC 3mm', categoria: 'Comunicação Visual', precoBase: 145, unidade: 'm²', custo: 62, margem: 57.2, vendasMes: 134, emoji: '🪪' },
  { id: 'P-10', nome: 'Adesivo Perfurado', categoria: 'Adesivos', precoBase: 110, unidade: 'm²', custo: 53, margem: 51.8, vendasMes: 67, emoji: '🪟' },
]

export const catalogoRapido = [
  { nome: 'Banner', emoji: '🪧', base: 65, unidade: 'm²', cor: 'from-blue-500 to-blue-700' },
  { nome: 'Faixa', emoji: '🎏', base: 58, unidade: 'm²', cor: 'from-sky-500 to-blue-600' },
  { nome: 'Adesivo', emoji: '🏷️', base: 89, unidade: 'm²', cor: 'from-indigo-500 to-blue-700' },
  { nome: 'Cartão', emoji: '💳', base: 120, unidade: 'milheiro', cor: 'from-cyan-500 to-blue-600' },
  { nome: 'Panfleto', emoji: '📄', base: 210, unidade: 'milheiro', cor: 'from-blue-600 to-indigo-700' },
  { nome: 'Lona', emoji: '🖼️', base: 49, unidade: 'm²', cor: 'from-blue-500 to-cyan-600' },
  { nome: 'Fachada', emoji: '🏢', base: 480, unidade: 'm²', cor: 'from-blue-700 to-blue-900' },
  { nome: 'ACM', emoji: '🧱', base: 480, unidade: 'm²', cor: 'from-slate-600 to-blue-800' },
  { nome: 'Personalizado', emoji: '✨', base: 100, unidade: 'm²', cor: 'from-violet-500 to-blue-700' },
]

// ---------------------------------------------------------------
// ORÇAMENTOS
// ---------------------------------------------------------------
export type StatusOrc =
  | 'Orçamento' | 'Enviado' | 'Aguardando Cliente' | 'Aprovado'
  | 'Produção' | 'Finalizado' | 'Entregue'

export type Orcamento = {
  id: string
  cliente: string
  empresa: string
  produto: string
  qtd: number
  medidas: string
  material: string
  acabamento: string
  prazo: string
  valor: number
  status: StatusOrc
  criado: string
  validade: string
  avatar: string
  // --- campos avançados (opcionais) ---
  itens?: OrcItem[]
  desconto?: number       // R$
  entrega?: number        // R$ frete/instalação
  condPagamento?: string
  responsavel?: string
  canal?: string
  historico?: { quando: string; evento: string }[]
}

export type OrcItem = {
  produto: string
  qtd: number
  medidas: string
  material: string
  acabamento: string
  valorUnit: number       // por m² ou por unidade
  area?: number           // m² (quando aplicável)
  subtotal: number
}

// Tabela de acabamentos (acréscimo por m² ou fixo)
export const acabamentos = [
  { nome: 'Sem acabamento', tipo: 'fixo', valor: 0 },
  { nome: 'Ilhós', tipo: 'm2', valor: 4 },
  { nome: 'Ilhós + bastão', tipo: 'm2', valor: 9 },
  { nome: 'Bainha / solda', tipo: 'm2', valor: 6 },
  { nome: 'Laminação fosca', tipo: 'm2', valor: 18 },
  { nome: 'Laminação brilho', tipo: 'm2', valor: 16 },
  { nome: 'Recorte eletrônico', tipo: 'm2', valor: 22 },
  { nome: 'Verniz localizado', tipo: 'fixo', valor: 45 },
  { nome: 'Estrutura metalon', tipo: 'fixo', valor: 380 },
  { nome: 'Furos + cantos', tipo: 'fixo', valor: 25 },
]

export const condicoesPagamento = [
  'À vista (PIX) — 5% desconto',
  '50% entrada + 50% na entrega',
  'Cartão em até 6x',
  'Faturado 28 dias (boleto)',
]

export const canaisOrigem = ['WhatsApp', 'Instagram', 'Indicação', 'Balcão', 'Google', 'Cliente recorrente']

export const orcamentos: Orcamento[] = [
  { id: 'ORC-2418', cliente: 'Marcos Tavares', empresa: 'Hamburgueria do Marcão', produto: 'Banner Lona 440g', qtd: 3, medidas: '2,0 x 1,0 m', material: 'Lona 440g', acabamento: 'Ilhós + bastão', prazo: '2 dias úteis', valor: 390, status: 'Aprovado', criado: '14/06/2026', validade: '21/06/2026', avatar: 'MT' },
  { id: 'ORC-2417', cliente: 'Juliana Prado', empresa: 'Clínica Vida Plena', produto: 'Fachada ACM + Vitrine', qtd: 1, medidas: '4,5 x 1,2 m', material: 'ACM 3mm + Lona', acabamento: 'Estrutura metalon', prazo: '7 dias úteis', valor: 4280, status: 'Produção', criado: '11/06/2026', validade: '18/06/2026', avatar: 'JP',
    responsavel: 'Aline', canal: 'Cliente recorrente', desconto: 200, entrega: 350, condPagamento: '50% entrada + 50% na entrega',
    itens: [
      { produto: 'Fachada ACM', qtd: 1, medidas: '4,5 x 1,2 m', material: 'ACM 3mm + Lona', acabamento: 'Estrutura metalon', valorUnit: 480, area: 5.4, subtotal: 2972 },
      { produto: 'Adesivo perfurado (vitrine)', qtd: 4, medidas: '1,2 x 0,9 m', material: 'Vinil perfurado', acabamento: 'Laminação fosca', valorUnit: 110, area: 4.32, subtotal: 808 },
      { produto: 'Placa de identificação recepção', qtd: 1, medidas: '0,6 x 0,4 m', material: 'PVC 3mm', acabamento: 'Verniz localizado', valorUnit: 145, area: 0.24, subtotal: 250 },
    ],
    historico: [
      { quando: '11/06 09:12', evento: 'Orçamento criado por Aline' },
      { quando: '11/06 09:40', evento: 'PDF enviado por WhatsApp' },
      { quando: '11/06 15:20', evento: 'Cliente aprovou — 50% pago via PIX' },
      { quando: '12/06 08:00', evento: 'Convertido em pedido #1027' },
    ],
  },
  { id: 'ORC-2416', cliente: 'Ricardo Lemos', empresa: 'Auto Center Lemos', produto: 'Adesivo Perfurado', qtd: 12, medidas: '0,8 x 0,5 m', material: 'Vinil perfurado', acabamento: 'Laminação fosca', prazo: '3 dias úteis', valor: 1320, status: 'Enviado', criado: '13/06/2026', validade: '20/06/2026', avatar: 'RL' },
  { id: 'ORC-2415', cliente: 'Fernanda Dias', empresa: 'Studio Bella Fer', produto: 'Cartão de Visita 4x4', qtd: 2, medidas: '9 x 5 cm', material: 'Couché 300g', acabamento: 'Verniz localizado', prazo: '4 dias úteis', valor: 240, status: 'Aguardando Cliente', criado: '13/06/2026', validade: '20/06/2026', avatar: 'FD' },
  { id: 'ORC-2414', cliente: 'Anderson Couto', empresa: 'Construtora Couto & Filhos', produto: 'Placa PVC + Banner obra', qtd: 25, medidas: '1,0 x 0,7 m', material: 'PVC 3mm', acabamento: 'Furos + cantos', prazo: '5 dias úteis', valor: 2537, status: 'Aprovado', criado: '12/06/2026', validade: '19/06/2026', avatar: 'AC',
    responsavel: 'Aline', canal: 'Cliente recorrente', desconto: 150, entrega: 0, condPagamento: 'Faturado 28 dias (boleto)',
    itens: [
      { produto: 'Placa PVC 3mm (sinalização obra)', qtd: 25, medidas: '1,0 x 0,7 m', material: 'PVC 3mm', acabamento: 'Furos + cantos', valorUnit: 145, area: 0.7, subtotal: 2037 },
      { produto: 'Banner de tapume', qtd: 2, medidas: '3,0 x 1,5 m', material: 'Lona 440g', acabamento: 'Ilhós', valorUnit: 65, area: 4.5, subtotal: 650 },
    ],
    historico: [
      { quando: '12/06 14:05', evento: 'Orçamento criado por Aline' },
      { quando: '12/06 14:30', evento: 'PDF enviado por e-mail e WhatsApp' },
      { quando: '13/06 10:10', evento: 'Cliente aprovou' },
    ],
  },
  { id: 'ORC-2413', cliente: 'Larissa Gomes', empresa: 'Imobiliária Gomes Prime', produto: 'Lona Front 280g', qtd: 8, medidas: '3,0 x 2,0 m', material: 'Lona 280g', acabamento: 'Solda + ilhós', prazo: '3 dias úteis', valor: 2352, status: 'Finalizado', criado: '10/06/2026', validade: '17/06/2026', avatar: 'LG' },
  { id: 'ORC-2412', cliente: 'Patrícia Nunes', empresa: 'Pet Shop Amigo Fiel', produto: 'Adesivo Vinil Brilho', qtd: 5, medidas: '1,2 x 0,9 m', material: 'Vinil brilho', acabamento: 'Recorte eletrônico', prazo: '2 dias úteis', valor: 480, status: 'Entregue', criado: '02/06/2026', validade: '09/06/2026', avatar: 'PN' },
  { id: 'ORC-2411', cliente: 'Bruno Carvalho', empresa: 'Academia Iron Fit', produto: 'Banner Lona 440g', qtd: 2, medidas: '3,0 x 1,5 m', material: 'Lona 440g', acabamento: 'Ilhós', prazo: '2 dias úteis', valor: 585, status: 'Orçamento', criado: '15/06/2026', validade: '22/06/2026', avatar: 'BC' },
  { id: 'ORC-2410', cliente: 'Eduardo Maia', empresa: 'Restaurante Sabor da Terra', produto: 'Panfleto A5 Couché', qtd: 5, medidas: '14,8 x 21 cm', material: 'Couché 115g', acabamento: '4x4 cores', prazo: '4 dias úteis', valor: 1050, status: 'Enviado', criado: '12/06/2026', validade: '19/06/2026', avatar: 'EM' },
  { id: 'ORC-2409', cliente: 'Vanessa Lima', empresa: 'Escola Pequeno Saber', produto: 'Faixa Promocional', qtd: 4, medidas: '4,0 x 0,7 m', material: 'Lona 440g', acabamento: 'Ilhós + bastão', prazo: '3 dias úteis', valor: 650, status: 'Aguardando Cliente', criado: '11/06/2026', validade: '18/06/2026', avatar: 'VL' },
  { id: 'ORC-2408', cliente: 'Camila Rocha', empresa: 'Boutique Camila Rocha', produto: 'Cartão de Visita 4x4', qtd: 1, medidas: '9 x 5 cm', material: 'Couché 300g', acabamento: 'Laminação soft', prazo: '4 dias úteis', valor: 145, status: 'Aprovado', criado: '14/06/2026', validade: '21/06/2026', avatar: 'CR' },
]

export const orcStatusFlow: StatusOrc[] = ['Orçamento', 'Enviado', 'Aguardando Cliente', 'Aprovado', 'Produção', 'Finalizado', 'Entregue']

// ---------------------------------------------------------------
// PEDIDOS (Kanban produção)
// ---------------------------------------------------------------
export type EtapaPedido = 'Recebido' | 'Em Produção' | 'Impressão' | 'Acabamento' | 'Pronto' | 'Entregue'

export type Pedido = {
  id: string
  cliente: string
  empresa: string
  produto: string
  valor: number
  data: string
  prazo: string
  responsavel: string
  etapa: EtapaPedido
  prioridade: 'Alta' | 'Média' | 'Baixa'
  avatar: string
  atrasado?: boolean
}

export const pedidos: Pedido[] = [
  { id: '1031', cliente: 'Bruno Carvalho', empresa: 'Academia Iron Fit', produto: '2x Banner 3,0x1,5m', valor: 585, data: '15/06', prazo: '17/06', responsavel: 'Diego', etapa: 'Recebido', prioridade: 'Média', avatar: 'BC' },
  { id: '1030', cliente: 'Camila Rocha', empresa: 'Boutique Camila Rocha', produto: 'Cartões 4x4', valor: 145, data: '14/06', prazo: '18/06', responsavel: 'Aline', etapa: 'Recebido', prioridade: 'Baixa', avatar: 'CR' },
  { id: '1029', cliente: 'Marcos Tavares', empresa: 'Hamburgueria do Marcão', produto: '3x Banner 2,0x1,0m', valor: 390, data: '14/06', prazo: '16/06', responsavel: 'Diego', etapa: 'Em Produção', prioridade: 'Alta', avatar: 'MT' },
  { id: '1028', cliente: 'Anderson Couto', empresa: 'Construtora Couto', produto: '25x Placa PVC', valor: 2537, data: '12/06', prazo: '19/06', responsavel: 'Rafael', etapa: 'Em Produção', prioridade: 'Média', avatar: 'AC' },
  { id: '1027', cliente: 'Juliana Prado', empresa: 'Clínica Vida Plena', produto: 'Fachada ACM 4,5m', valor: 4280, data: '11/06', prazo: '18/06', responsavel: 'Rafael', etapa: 'Impressão', prioridade: 'Alta', avatar: 'JP' },
  { id: '1026', cliente: 'Ricardo Lemos', empresa: 'Auto Center Lemos', produto: '12x Adesivo perfurado', valor: 1320, data: '13/06', prazo: '16/06', responsavel: 'Aline', etapa: 'Impressão', prioridade: 'Média', avatar: 'RL' },
  { id: '1024', cliente: 'Eduardo Maia', empresa: 'Restaurante Sabor da Terra', produto: '5mil Panfletos A5', valor: 1050, data: '12/06', prazo: '16/06', responsavel: 'Diego', etapa: 'Acabamento', prioridade: 'Alta', avatar: 'EM', atrasado: true },
  { id: '1023', cliente: 'Larissa Gomes', empresa: 'Imobiliária Gomes Prime', produto: '8x Lona Front 3x2m', valor: 2352, data: '10/06', prazo: '17/06', responsavel: 'Rafael', etapa: 'Acabamento', prioridade: 'Média', avatar: 'LG' },
  { id: '1022', cliente: 'Vanessa Lima', empresa: 'Escola Pequeno Saber', produto: '4x Faixa 4,0x0,7m', valor: 650, data: '11/06', prazo: '18/06', responsavel: 'Aline', etapa: 'Pronto', prioridade: 'Baixa', avatar: 'VL' },
  { id: '1021', cliente: 'Fernanda Dias', empresa: 'Studio Bella Fer', produto: '2mil Cartões verniz', valor: 240, data: '11/06', prazo: '15/06', responsavel: 'Aline', etapa: 'Pronto', prioridade: 'Média', avatar: 'FD' },
  { id: '1019', cliente: 'Patrícia Nunes', empresa: 'Pet Shop Amigo Fiel', produto: '5x Adesivo vinil', valor: 480, data: '02/06', prazo: '06/06', responsavel: 'Diego', etapa: 'Entregue', prioridade: 'Baixa', avatar: 'PN' },
  { id: '1018', cliente: 'Marcos Tavares', empresa: 'Hamburgueria do Marcão', produto: 'Adesivo cardápio', valor: 320, data: '01/06', prazo: '05/06', responsavel: 'Aline', etapa: 'Entregue', prioridade: 'Baixa', avatar: 'MT' },
]

export const etapasPedido: { id: EtapaPedido; cor: string }[] = [
  { id: 'Recebido', cor: 'bg-slate-400' },
  { id: 'Em Produção', cor: 'bg-blue-500' },
  { id: 'Impressão', cor: 'bg-indigo-500' },
  { id: 'Acabamento', cor: 'bg-amber-500' },
  { id: 'Pronto', cor: 'bg-emerald-500' },
  { id: 'Entregue', cor: 'bg-brand-900' },
]

// ---------------------------------------------------------------
// ESTOQUE
// ---------------------------------------------------------------
export type ItemEstoque = {
  id: string
  nome: string
  categoria: string
  unidade: string
  atual: number
  minimo: number
  custoUnit: number
  ultimaEntrada: string
  fornecedor: string
}

export const estoque: ItemEstoque[] = [
  { id: 'E-01', nome: 'Lona 440g (rolo 1,60m)', categoria: 'Lonas', unidade: 'm', atual: 38, minimo: 60, custoUnit: 9.8, ultimaEntrada: '02/06/2026', fornecedor: 'Stamparia Brasil' },
  { id: 'E-02', nome: 'Lona Front 280g (rolo)', categoria: 'Lonas', unidade: 'm', atual: 145, minimo: 80, custoUnit: 7.2, ultimaEntrada: '05/06/2026', fornecedor: 'Stamparia Brasil' },
  { id: 'E-03', nome: 'Chapa ACM 3mm 1,22x2,44', categoria: 'ACM', unidade: 'un', atual: 12, minimo: 8, custoUnit: 218, ultimaEntrada: '28/05/2026', fornecedor: 'Alumetal Distribuidora' },
  { id: 'E-04', nome: 'Placa PVC 3mm 2x1m', categoria: 'PVC', unidade: 'un', atual: 6, minimo: 15, custoUnit: 48, ultimaEntrada: '20/05/2026', fornecedor: 'PlastSul' },
  { id: 'E-05', nome: 'Tinta Eco-Solvente Ciano 1L', categoria: 'Tintas', unidade: 'L', atual: 4, minimo: 3, custoUnit: 165, ultimaEntrada: '01/06/2026', fornecedor: 'InkJet Supplies' },
  { id: 'E-06', nome: 'Tinta Eco-Solvente Magenta 1L', categoria: 'Tintas', unidade: 'L', atual: 2, minimo: 3, custoUnit: 165, ultimaEntrada: '01/06/2026', fornecedor: 'InkJet Supplies' },
  { id: 'E-07', nome: 'Vinil Adesivo Brilho (rolo)', categoria: 'Adesivos', unidade: 'm', atual: 92, minimo: 50, custoUnit: 12.4, ultimaEntrada: '03/06/2026', fornecedor: 'Adesil Materiais' },
  { id: 'E-08', nome: 'Papel Couché 300g (pacote 500)', categoria: 'Papel', unidade: 'pct', atual: 9, minimo: 6, custoUnit: 89, ultimaEntrada: '04/06/2026', fornecedor: 'Papelaria Central' },
  { id: 'E-09', nome: 'Ilhós metálico nº 12 (cento)', categoria: 'Ferragens', unidade: 'cento', atual: 14, minimo: 10, custoUnit: 22, ultimaEntrada: '29/05/2026', fornecedor: 'FerraVisual' },
  { id: 'E-10', nome: 'Laminação fosca BOPP (rolo)', categoria: 'Materiais diversos', unidade: 'm', atual: 28, minimo: 20, custoUnit: 6.5, ultimaEntrada: '06/06/2026', fornecedor: 'Adesil Materiais' },
]

export const movEstoque = [
  { tipo: 'Saída', item: 'Lona 440g', qtd: '12 m', motivo: 'OP #1029', data: '15/06 09:12', por: 'Diego' },
  { tipo: 'Entrada', item: 'Laminação fosca BOPP', qtd: '+50 m', motivo: 'NF 88421', data: '14/06 16:40', por: 'Aline' },
  { tipo: 'Saída', item: 'Chapa ACM 3mm', qtd: '2 un', motivo: 'OP #1027', data: '14/06 11:05', por: 'Rafael' },
  { tipo: 'Ajuste', item: 'Tinta Magenta', qtd: '-1 L', motivo: 'Perda/limpeza', data: '13/06 18:20', por: 'Rafael' },
  { tipo: 'Saída', item: 'Placa PVC 3mm', qtd: '25 un', motivo: 'OP #1028', data: '13/06 10:30', por: 'Rafael' },
]

// ---------------------------------------------------------------
// FINANCEIRO
// ---------------------------------------------------------------
export const receitaMensal = [
  { mes: 'Jan', receita: 78200, despesa: 41200, lucro: 37000 },
  { mes: 'Fev', receita: 84100, despesa: 43900, lucro: 40200 },
  { mes: 'Mar', receita: 91800, despesa: 46100, lucro: 45700 },
  { mes: 'Abr', receita: 88600, despesa: 45300, lucro: 43300 },
  { mes: 'Mai', receita: 102400, despesa: 49800, lucro: 52600 },
  { mes: 'Jun', receita: 61300, despesa: 28900, lucro: 32400 },
]

export const contasReceber = [
  { id: 'CR-501', cliente: 'Construtora Couto & Filhos', valor: 2537, venc: '19/06/2026', status: 'Em aberto', metodo: 'Boleto' },
  { id: 'CR-502', cliente: 'Clínica Vida Plena', valor: 4280, venc: '18/06/2026', status: 'Em aberto', metodo: 'PIX' },
  { id: 'CR-503', cliente: 'Imobiliária Gomes Prime', valor: 2352, venc: '12/06/2026', status: 'Atrasado', metodo: 'Boleto' },
  { id: 'CR-504', cliente: 'Auto Center Lemos', valor: 1320, venc: '22/06/2026', status: 'Em aberto', metodo: 'Cartão' },
  { id: 'CR-505', cliente: 'Hamburgueria do Marcão', valor: 390, venc: '16/06/2026', status: 'Pago', metodo: 'PIX' },
]

export const contasPagar = [
  { id: 'CP-301', desc: 'Stamparia Brasil — Lonas', valor: 3920, venc: '20/06/2026', status: 'Em aberto', categoria: 'Insumos' },
  { id: 'CP-302', desc: 'InkJet Supplies — Tintas', valor: 1485, venc: '18/06/2026', status: 'Em aberto', categoria: 'Insumos' },
  { id: 'CP-303', desc: 'Aluguel galpão', valor: 6800, venc: '10/06/2026', status: 'Pago', categoria: 'Fixo' },
  { id: 'CP-304', desc: 'Energia elétrica', valor: 2240, venc: '15/06/2026', status: 'Atrasado', categoria: 'Fixo' },
  { id: 'CP-305', desc: 'Folha — 4 colaboradores', valor: 14200, venc: '05/06/2026', status: 'Pago', categoria: 'Pessoal' },
]

export const dre = [
  { item: 'Receita Bruta', valor: 61300, tipo: 'receita' },
  { item: '(-) Impostos (Simples)', valor: -3678, tipo: 'deducao' },
  { item: '(-) Custo dos Materiais', valor: -16850, tipo: 'custo' },
  { item: '= Margem de Contribuição', valor: 40772, tipo: 'subtotal' },
  { item: '(-) Despesas Fixas', valor: -9040, tipo: 'despesa' },
  { item: '(-) Folha de Pessoal', valor: -14200, tipo: 'despesa' },
  { item: '(-) Marketing', valor: -2800, tipo: 'despesa' },
  { item: '= Lucro Líquido', valor: 14732, tipo: 'resultado' },
]

export const centroCustos = [
  { nome: 'Insumos / Materiais', valor: 16850, pct: 58, cor: '#2f66f6' },
  { nome: 'Pessoal', valor: 14200, pct: 28, cor: '#163dba' },
  { nome: 'Estrutura Fixa', valor: 9040, pct: 9, cor: '#598fff' },
  { nome: 'Marketing', valor: 2800, pct: 3, cor: '#8eb6ff' },
  { nome: 'Outros', valor: 1200, pct: 2, cor: '#bcd3ff' },
]

// ---------------------------------------------------------------
// WHATSAPP
// ---------------------------------------------------------------
export type Conversa = {
  id: string
  nome: string
  empresa: string
  avatar: string
  ultima: string
  hora: string
  naoLidas: number
  status: 'online' | 'offline'
  funil: 'Novo Lead' | 'Em Negociação' | 'Orçamento Enviado' | 'Fechamento' | 'Pós-venda'
  msgs: { de: 'cliente' | 'eu'; txt: string; hora: string; tipo?: 'texto' | 'audio' | 'imagem' | 'arquivo' }[]
}

export const conversas: Conversa[] = [
  {
    id: 'WA-1', nome: 'Marcos Tavares', empresa: 'Hamburgueria do Marcão', avatar: 'MT', ultima: 'Fechado! Pode produzir 👍', hora: '09:42', naoLidas: 0, status: 'online', funil: 'Fechamento',
    msgs: [
      { de: 'cliente', txt: 'Oi, preciso de 3 banners pra promoção do fim de semana', hora: '09:10' },
      { de: 'eu', txt: 'Opa Marcos! Qual o tamanho e a arte?', hora: '09:12' },
      { de: 'cliente', txt: 'pode ser 2x1m, mando a arte agora', hora: '09:15' },
      { de: 'cliente', txt: 'arte-promo-burger.pdf', hora: '09:16', tipo: 'arquivo' },
      { de: 'eu', txt: 'Fechou! 3x Banner 2x1m em lona 440g = R$ 390. Entrego quarta.', hora: '09:30' },
      { de: 'cliente', txt: 'Fechado! Pode produzir 👍', hora: '09:42' },
    ],
  },
  {
    id: 'WA-2', nome: 'Juliana Prado', empresa: 'Clínica Vida Plena', avatar: 'JP', ultima: '🎤 Áudio (0:34)', hora: '09:20', naoLidas: 2, status: 'online', funil: 'Em Negociação',
    msgs: [
      { de: 'cliente', txt: 'Bom dia! A fachada já está em produção?', hora: '09:05' },
      { de: 'eu', txt: 'Bom dia Juliana! Sim, está na etapa de impressão 🎯', hora: '09:08' },
      { de: 'cliente', txt: '🎤 Áudio (0:34)', hora: '09:20', tipo: 'audio' },
    ],
  },
  {
    id: 'WA-3', nome: 'Ricardo Lemos', empresa: 'Auto Center Lemos', avatar: 'RL', ultima: 'Recebi o orçamento, vou analisar', hora: 'Ontem', naoLidas: 0, status: 'offline', funil: 'Orçamento Enviado',
    msgs: [
      { de: 'eu', txt: 'Ricardo, segue o orçamento dos adesivos perfurados', hora: 'Ontem 14:00' },
      { de: 'eu', txt: 'ORC-2416.pdf', hora: 'Ontem 14:00', tipo: 'arquivo' },
      { de: 'cliente', txt: 'Recebi o orçamento, vou analisar', hora: 'Ontem 14:30' },
    ],
  },
  {
    id: 'WA-4', nome: 'Camila Rocha', empresa: 'Boutique Camila Rocha', avatar: 'CR', ultima: 'Quero fazer cartões de visita', hora: 'Ontem', naoLidas: 1, status: 'offline', funil: 'Novo Lead',
    msgs: [
      { de: 'cliente', txt: 'Oi! Vi vocês no Instagram 💙', hora: 'Ontem 18:10' },
      { de: 'cliente', txt: 'Quero fazer cartões de visita', hora: 'Ontem 18:11' },
    ],
  },
  {
    id: 'WA-5', nome: 'Anderson Couto', empresa: 'Construtora Couto', avatar: 'AC', ultima: 'Obrigado, ficou excelente!', hora: 'Seg', naoLidas: 0, status: 'offline', funil: 'Pós-venda',
    msgs: [
      { de: 'cliente', txt: 'As placas chegaram, ficaram excelentes!', hora: 'Seg 11:00' },
      { de: 'eu', txt: 'Que ótimo Anderson! Qualquer coisa estamos à disposição 🙌', hora: 'Seg 11:05' },
      { de: 'cliente', txt: 'Obrigado, ficou excelente!', hora: 'Seg 11:06' },
    ],
  },
]

export const funilWhats = [
  { etapa: 'Novo Lead', qtd: 14, cor: 'bg-slate-400' },
  { etapa: 'Em Negociação', qtd: 9, cor: 'bg-blue-500' },
  { etapa: 'Orçamento Enviado', qtd: 12, cor: 'bg-indigo-500' },
  { etapa: 'Fechamento', qtd: 6, cor: 'bg-emerald-500' },
  { etapa: 'Pós-venda', qtd: 21, cor: 'bg-brand-900' },
]

// ---------------------------------------------------------------
// PRODUÇÃO
// ---------------------------------------------------------------
export const equipamentos = [
  { nome: 'Plotter Roland VG3-640', tipo: 'Eco-solvente', status: 'Operando', uso: 78, op: 'OP #1027 — Fachada ACM', oee: 87, disponibilidade: 94, performance: 91, qualidade: 98, horasHoje: 6.2, horasMes: 142, proxManut: '28/06', tintaPct: 64 },
  { nome: 'Plotter Mimaki JV300', tipo: 'Eco-solvente', status: 'Operando', uso: 64, op: 'OP #1029 — Banner', oee: 82, disponibilidade: 90, performance: 89, qualidade: 96, horasHoje: 4.8, horasMes: 118, proxManut: '04/07', tintaPct: 38 },
  { nome: 'Router CNC 1325', tipo: 'Recorte ACM/PVC', status: 'Manutenção', uso: 0, op: '—', oee: 0, disponibilidade: 0, performance: 0, qualidade: 0, horasHoje: 0, horasMes: 96, proxManut: 'Em curso', tintaPct: 0 },
  { nome: 'Impressora Konica 1070', tipo: 'Off-set digital', status: 'Operando', uso: 41, op: 'OP #1024 — Panfletos', oee: 79, disponibilidade: 88, performance: 84, qualidade: 95, horasHoje: 3.1, horasMes: 88, proxManut: '12/07', tintaPct: 72 },
  { nome: 'Laminadora a frio 1,60m', tipo: 'Acabamento', status: 'Ociosa', uso: 0, op: '—', oee: 0, disponibilidade: 100, performance: 0, qualidade: 100, horasHoje: 1.4, horasMes: 54, proxManut: '20/07', tintaPct: 0 },
  { nome: 'Mesa de aplicação 2,2m', tipo: 'Acabamento', status: 'Operando', uso: 55, op: 'OP #1023 — Lona Front', oee: 76, disponibilidade: 92, performance: 83, qualidade: 99, horasHoje: 2.6, horasMes: 61, proxManut: '15/07', tintaPct: 0 },
]

export const filaImpressao = [
  { op: '1027', cliente: 'Clínica Vida Plena', produto: 'Fachada ACM', tempo: '2h40', prog: 70, prioridade: 'Alta' },
  { op: '1029', cliente: 'Hamburgueria do Marcão', produto: '3x Banner', tempo: '0h45', prog: 30, prioridade: 'Alta' },
  { op: '1028', cliente: 'Construtora Couto', produto: '25x Placa PVC', tempo: '3h10', prog: 10, prioridade: 'Média' },
  { op: '1026', cliente: 'Auto Center Lemos', produto: '12x Adesivo', tempo: '1h20', prog: 0, prioridade: 'Média' },
  { op: '1024', cliente: 'Restaurante Sabor da Terra', produto: '5mil Panfletos', tempo: '1h05', prog: 90, prioridade: 'Alta' },
]

// --- KPIs de produção (chão de fábrica) ---
export const producaoKPIs = {
  oeeMedio: 81,           // %
  leadTimeMedio: 2.4,     // dias
  throughputHoje: 184,    // m² produzidos hoje
  metaThroughput: 240,    // m²/dia
  onTime: 94,             // % entregas no prazo
  capacidadeUtil: 78,     // % capacidade utilizada
  retrabalho: 3.2,        // % refações
  opsAtivas: 6,
  opsFila: 8,
  opsConcluidasHoje: 5,
}

// --- Etapas detalhadas de uma OP ---
export type StatusEtapaOP = 'concluido' | 'andamento' | 'pendente'
export type EtapaOP = { nome: string; status: StatusEtapaOP; operador?: string; tempo?: string }
export type StatusOP = 'Na fila' | 'Pré-impressão' | 'Impressão' | 'Acabamento' | 'Qualidade' | 'Pronto'

export type OrdemProducao = {
  id: string
  pedido: string
  cliente: string
  empresa: string
  avatar: string
  produto: string
  qtd: string
  material: string
  maquina: string
  operador: string
  prioridade: 'Urgente' | 'Alta' | 'Média' | 'Baixa'
  entrada: string
  prazo: string
  progresso: number
  tempoEst: string
  tempoReal: string
  status: StatusOP
  atrasada?: boolean
  etapas: EtapaOP[]
  consumo: { material: string; qtd: string; ok: boolean }[]
  obs: string
}

const etapasBase = (s: number): EtapaOP[] => {
  const nomes = ['Pré-impressão / Arte', 'Impressão', 'Laminação', 'Recorte / Acabamento', 'Conferência (QC)', 'Expedição']
  return nomes.map((nome, i) => ({
    nome,
    status: i < s ? 'concluido' : i === s ? 'andamento' : 'pendente',
    operador: i <= s ? ['Aline', 'Diego', 'Diego', 'Rafael', 'Aline', 'Rafael'][i] : undefined,
    tempo: i < s ? ['0h25', '1h10', '0h35', '0h50', '0h15', '0h10'][i] : undefined,
  }))
}

export const ordensProducao: OrdemProducao[] = [
  {
    id: 'OP-1027', pedido: '#1027', cliente: 'Juliana Prado', empresa: 'Clínica Vida Plena', avatar: 'JP',
    produto: 'Fachada ACM 4,5 x 1,2m', qtd: '1 un (5,4 m²)', material: 'ACM 3mm + Lona impressa', maquina: 'Plotter Roland VG3-640',
    operador: 'Rafael Pinto', prioridade: 'Urgente', entrada: '11/06 08:30', prazo: '18/06', progresso: 70,
    tempoEst: '7h00', tempoReal: '4h55', status: 'Impressão',
    etapas: etapasBase(1),
    consumo: [
      { material: 'Chapa ACM 3mm', qtd: '2 un', ok: true },
      { material: 'Lona Front 280g', qtd: '6 m', ok: true },
      { material: 'Tinta CMYK', qtd: '0,4 L', ok: true },
      { material: 'Perfil metalon', qtd: '12 m', ok: false },
    ],
    obs: 'Cliente aprovou prova digital. Instalação inclusa — agendar equipe externa.',
  },
  {
    id: 'OP-1029', pedido: '#1029', cliente: 'Marcos Tavares', empresa: 'Hamburgueria do Marcão', avatar: 'MT',
    produto: '3x Banner 2,0 x 1,0m', qtd: '3 un (6 m²)', material: 'Lona 440g', maquina: 'Plotter Mimaki JV300',
    operador: 'Diego Martins', prioridade: 'Alta', entrada: '14/06 09:40', prazo: '16/06', progresso: 35,
    tempoEst: '2h00', tempoReal: '0h45', status: 'Impressão',
    etapas: etapasBase(1),
    consumo: [
      { material: 'Lona 440g', qtd: '7 m', ok: true },
      { material: 'Tinta CMYK', qtd: '0,2 L', ok: true },
      { material: 'Ilhós nº 12', qtd: '24 un', ok: true },
    ],
    obs: 'Arte de promoção fim de semana. Entregar até quarta 12h.',
  },
  {
    id: 'OP-1028', pedido: '#1028', cliente: 'Anderson Couto', empresa: 'Construtora Couto', avatar: 'AC',
    produto: '25x Placa PVC 1,0 x 0,7m', qtd: '25 un (17,5 m²)', material: 'PVC 3mm', maquina: 'Router CNC 1325',
    operador: 'Rafael Pinto', prioridade: 'Média', entrada: '12/06 14:00', prazo: '19/06', progresso: 10,
    tempoEst: '4h00', tempoReal: '0h20', status: 'Na fila',
    etapas: etapasBase(0),
    consumo: [
      { material: 'Placa PVC 3mm', qtd: '13 un', ok: false },
      { material: 'Vinil adesivo', qtd: '18 m', ok: true },
    ],
    obs: 'Aguardando reposição de PVC. Router em manutenção até 16/06.',
  },
  {
    id: 'OP-1024', pedido: '#1024', cliente: 'Eduardo Maia', empresa: 'Restaurante Sabor da Terra', avatar: 'EM',
    produto: '5.000 Panfletos A5', qtd: '5 milheiros', material: 'Couché 115g', maquina: 'Impressora Konica 1070',
    operador: 'Diego Martins', prioridade: 'Urgente', entrada: '12/06 10:00', prazo: '16/06', progresso: 90,
    tempoEst: '1h30', tempoReal: '1h22', status: 'Acabamento', atrasada: true,
    etapas: etapasBase(3),
    consumo: [
      { material: 'Couché 115g', qtd: '4 pct', ok: true },
      { material: 'Tinta CMYK', qtd: '0,3 L', ok: true },
    ],
    obs: 'PRAZO VENCE AMANHÃ. Falta refile e embalagem. Priorizar.',
  },
  {
    id: 'OP-1023', pedido: '#1023', cliente: 'Larissa Gomes', empresa: 'Imobiliária Gomes Prime', avatar: 'LG',
    produto: '8x Lona Front 3,0 x 2,0m', qtd: '8 un (48 m²)', material: 'Lona Front 280g', maquina: 'Mesa de aplicação 2,2m',
    operador: 'Rafael Pinto', prioridade: 'Média', entrada: '10/06 11:20', prazo: '17/06', progresso: 80,
    tempoEst: '5h00', tempoReal: '3h40', status: 'Acabamento',
    etapas: etapasBase(3),
    consumo: [
      { material: 'Lona Front 280g', qtd: '52 m', ok: true },
      { material: 'Ilhós nº 12', qtd: '64 un', ok: true },
      { material: 'Fita de solda', qtd: '40 m', ok: true },
    ],
    obs: 'Lançamento de empreendimento. Conferir cores com pantone da marca.',
  },
  {
    id: 'OP-1026', pedido: '#1026', cliente: 'Ricardo Lemos', empresa: 'Auto Center Lemos', avatar: 'RL',
    produto: '12x Adesivo perfurado 0,8 x 0,5m', qtd: '12 un (4,8 m²)', material: 'Vinil perfurado', maquina: 'Plotter Mimaki JV300',
    operador: 'Aline Souza', prioridade: 'Média', entrada: '13/06 15:30', prazo: '16/06', progresso: 0,
    tempoEst: '1h20', tempoReal: '0h00', status: 'Na fila',
    etapas: etapasBase(0),
    consumo: [
      { material: 'Vinil perfurado', qtd: '6 m', ok: true },
      { material: 'Laminação fosca', qtd: '6 m', ok: true },
    ],
    obs: 'Aplicação em vitrine. Cliente retira na loja.',
  },
  {
    id: 'OP-1022', pedido: '#1022', cliente: 'Vanessa Lima', empresa: 'Escola Pequeno Saber', avatar: 'VL',
    produto: '4x Faixa 4,0 x 0,7m', qtd: '4 un (11,2 m²)', material: 'Lona 440g', maquina: 'Plotter Roland VG3-640',
    operador: 'Aline Souza', prioridade: 'Baixa', entrada: '11/06 09:00', prazo: '18/06', progresso: 100,
    tempoEst: '2h30', tempoReal: '2h18', status: 'Pronto',
    etapas: etapasBase(6),
    consumo: [
      { material: 'Lona 440g', qtd: '12 m', ok: true },
      { material: 'Ilhós nº 12', qtd: '20 un', ok: true },
    ],
    obs: 'Pronto para retirada. Cliente avisado por WhatsApp.',
  },
]

// --- Equipe FIXA (CLT) — quadro permanente ---
export const operadores = [
  { nome: 'Diego Martins', avatar: 'DM', funcao: 'Impressão & Off-set', ops: 2, horas: 6.5, capacidade: 8, status: 'Operando', eficiencia: 96, custoMes: 3200 },
  { nome: 'Rafael Pinto', avatar: 'RP', funcao: 'Recorte & Acabamento', ops: 3, horas: 7.8, capacidade: 8, status: 'Operando', eficiencia: 91, custoMes: 3000 },
  { nome: 'Aline Souza', avatar: 'AS', funcao: 'Pré-impressão & QC', ops: 2, horas: 4.2, capacidade: 8, status: 'Operando', eficiencia: 98, custoMes: 3400 },
  { nome: 'Carlos Nunes', avatar: 'CN', funcao: 'Instalação externa', ops: 1, horas: 5.0, capacidade: 8, status: 'Em campo', eficiencia: 89, custoMes: 2800 },
]

// --- FREELANCERS contratados por projeto ---
export type Freelancer = {
  id: string
  nome: string
  avatar: string
  funcao: string
  projeto: string          // OP / projeto vinculado
  diaria: number           // R$ por dia
  dias: number
  inicio: string
  status: 'Ativo' | 'Agendado' | 'Concluído'
  avaliacao: number        // 0-5
  contato: string
}

export const freelancersIniciais: Freelancer[] = [
  { id: 'FR-01', nome: 'Marina Alves', avatar: 'MA', funcao: 'Designer / Arte-finalista', projeto: 'OP-1027 — Fachada Clínica Vida Plena', diaria: 240, dias: 2, inicio: '12/06', status: 'Ativo', avaliacao: 4.9, contato: '(11) 98123-7740' },
  { id: 'FR-02', nome: 'Pedro Gomes', avatar: 'PG', funcao: 'Instalador / Montador', projeto: 'OP-1027 — Fachada Clínica Vida Plena', diaria: 320, dias: 1, inicio: '18/06', status: 'Agendado', avaliacao: 4.7, contato: '(11) 99654-1180' },
  { id: 'FR-03', nome: 'Tânia Rocha', avatar: 'TR', funcao: 'Auxiliar de acabamento', projeto: 'OP-1023 — Lonas Imobiliária Gomes', diaria: 180, dias: 2, inicio: '15/06', status: 'Ativo', avaliacao: 4.6, contato: '(11) 97712-3390' },
  { id: 'FR-04', nome: 'Wesley Lima', avatar: 'WL', funcao: 'Instalador / Alpinista', projeto: 'OP-1019 — Adesivação fachada Pet Shop', diaria: 380, dias: 1, inicio: '05/06', status: 'Concluído', avaliacao: 5.0, contato: '(11) 98890-2245' },
]

// Pool de freelancers disponíveis (para o seletor ao adicionar)
export const freelancersPool = [
  { nome: 'Marina Alves', funcao: 'Designer / Arte-finalista', diaria: 240, avaliacao: 4.9 },
  { nome: 'Pedro Gomes', funcao: 'Instalador / Montador', diaria: 320, avaliacao: 4.7 },
  { nome: 'Tânia Rocha', funcao: 'Auxiliar de acabamento', diaria: 180, avaliacao: 4.6 },
  { nome: 'Wesley Lima', funcao: 'Instalador / Alpinista', diaria: 380, avaliacao: 5.0 },
  { nome: 'Juliano Pádua', funcao: 'Operador de plotter', diaria: 260, avaliacao: 4.5 },
  { nome: 'Renata Dias', funcao: 'Designer / Social media', diaria: 220, avaliacao: 4.8 },
  { nome: 'Marcos Vidal', funcao: 'Marceneiro / Estrutura', diaria: 300, avaliacao: 4.4 },
]

export const funcoesFreela = [
  'Designer / Arte-finalista', 'Instalador / Montador', 'Instalador / Alpinista',
  'Auxiliar de acabamento', 'Operador de plotter', 'Marceneiro / Estrutura',
  'Designer / Social media', 'Auxiliar de produção', 'Motorista / Entregas',
]

// --- Capacidade vs Demanda (m²/dia) ---
export const capacidadeProducao = [
  { dia: 'Seg', capacidade: 240, demanda: 198 },
  { dia: 'Ter', capacidade: 240, demanda: 224 },
  { dia: 'Qua', capacidade: 240, demanda: 256 },
  { dia: 'Qui', capacidade: 240, demanda: 188 },
  { dia: 'Sex', capacidade: 240, demanda: 272 },
  { dia: 'Sáb', capacidade: 120, demanda: 96 },
]

// --- Controle de qualidade ---
export const controleQualidade = [
  { op: 'OP-1022', item: '4x Faixa 4,0x0,7m', resultado: 'Aprovado', motivo: 'Dentro do padrão', inspetor: 'Aline', hora: '13:40' },
  { op: 'OP-1021', item: '2mil Cartões verniz', resultado: 'Aprovado', motivo: 'Cor e corte ok', inspetor: 'Aline', hora: '11:05' },
  { op: 'OP-1019', item: '5x Adesivo vinil', resultado: 'Refação', motivo: 'Bolhas na laminação', inspetor: 'Aline', hora: '10:12' },
  { op: 'OP-1024', item: '5mil Panfletos A5', resultado: 'Pendente', motivo: 'Aguardando refile', inspetor: '—', hora: '—' },
]

export const qualidadeResumo = { aprovadas: 47, refacoes: 3, pendentes: 2, taxaAprovacao: 96.8 }

// --- Cronograma de máquinas (turno do dia, blocos por hora) ---
export const cronograma = [
  {
    maquina: 'Roland VG3-640',
    blocos: [
      { op: 'OP-1027', ini: 8, fim: 12, cor: 'bg-brand-500' },
      { op: 'OP-1022', ini: 13, fim: 16, cor: 'bg-emerald-500' },
      { op: 'Livre', ini: 16, fim: 18, cor: 'bg-slate-200' },
    ],
  },
  {
    maquina: 'Mimaki JV300',
    blocos: [
      { op: 'OP-1029', ini: 9, fim: 11, cor: 'bg-amber-500' },
      { op: 'OP-1026', ini: 11, fim: 13, cor: 'bg-indigo-500' },
      { op: 'Livre', ini: 13, fim: 18, cor: 'bg-slate-200' },
    ],
  },
  {
    maquina: 'Konica 1070',
    blocos: [
      { op: 'OP-1024', ini: 8, fim: 10, cor: 'bg-rose-500' },
      { op: 'Manut.', ini: 10, fim: 11, cor: 'bg-slate-300' },
      { op: 'Livre', ini: 11, fim: 18, cor: 'bg-slate-200' },
    ],
  },
  {
    maquina: 'Router CNC 1325',
    blocos: [
      { op: 'Manutenção', ini: 8, fim: 16, cor: 'bg-rose-300' },
      { op: 'OP-1028', ini: 16, fim: 18, cor: 'bg-brand-400' },
    ],
  },
]
export const cronogramaHoras = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18]

// ---------------------------------------------------------------
// RETRABALHO (gestão de refações)
// ---------------------------------------------------------------
export type StatusRetrabalho = 'Aberto' | 'Em retrabalho' | 'Resolvido'
export type Retrabalho = {
  id: string
  op: string
  cliente: string
  empresa: string
  avatar: string
  produto: string
  causa: string
  detalhe: string
  responsavel: string
  detectadoEm: 'Conferência (QC)' | 'Cliente' | 'Impressão' | 'Acabamento'
  custo: number          // R$ (material + mão de obra do retrabalho)
  materialPerdido: string
  horas: number
  status: StatusRetrabalho
  data: string
  reincidente?: boolean
}

export const retrabalhos: Retrabalho[] = [
  { id: 'RT-118', op: 'OP-1019', cliente: 'Patrícia Nunes', empresa: 'Pet Shop Amigo Fiel', avatar: 'PN', produto: '5x Adesivo vinil', causa: 'Falha de acabamento', detalhe: 'Bolhas na laminação — refazer 3 peças.', responsavel: 'Diego Martins', detectadoEm: 'Conferência (QC)', custo: 86, materialPerdido: '3,2 m² vinil', horas: 1.5, status: 'Em retrabalho', data: '15/06 10:12' },
  { id: 'RT-117', op: 'OP-1031', cliente: 'Bruno Carvalho', empresa: 'Academia Iron Fit', avatar: 'BC', produto: '2x Banner 3x1,5m', causa: 'Cor divergente', detalhe: 'Azul saiu mais claro que o pantone da marca.', responsavel: 'Rafael Pinto', detectadoEm: 'Conferência (QC)', custo: 140, materialPerdido: '9 m² lona', horas: 1.0, status: 'Aberto', data: '15/06 14:40' },
  { id: 'RT-116', op: 'OP-1010', cliente: 'Eduardo Maia', empresa: 'Restaurante Sabor da Terra', avatar: 'EM', produto: '5mil Panfletos A5', causa: 'Erro de arte', detalhe: 'Telefone desatualizado no arquivo aprovado.', responsavel: 'Aline Souza', detectadoEm: 'Cliente', custo: 320, materialPerdido: '4 pct couché', horas: 2.0, status: 'Resolvido', data: '12/06 16:20', reincidente: true },
  { id: 'RT-115', op: 'OP-1007', cliente: 'Ricardo Lemos', empresa: 'Auto Center Lemos', avatar: 'RL', produto: '12x Adesivo perfurado', causa: 'Medida/corte errado', detalhe: 'Recorte 2cm menor que o solicitado.', responsavel: 'Rafael Pinto', detectadoEm: 'Acabamento', custo: 95, materialPerdido: '2,4 m² vinil', horas: 0.8, status: 'Resolvido', data: '11/06 09:30' },
  { id: 'RT-114', op: 'OP-1004', cliente: 'Marcos Tavares', empresa: 'Hamburgueria do Marcão', avatar: 'MT', produto: 'Adesivo cardápio', causa: 'Falha de impressão', detalhe: 'Listras (entupimento de cabeça de impressão).', responsavel: 'Diego Martins', detectadoEm: 'Impressão', custo: 60, materialPerdido: '1,8 m² vinil', horas: 0.6, status: 'Resolvido', data: '10/06 11:05' },
  { id: 'RT-113', op: 'OP-0998', cliente: 'Larissa Gomes', empresa: 'Imobiliária Gomes Prime', avatar: 'LG', produto: '8x Lona Front 3x2m', causa: 'Material defeituoso', detalhe: 'Lona com falha de fábrica no revestimento.', responsavel: 'Fornecedor', detectadoEm: 'Conferência (QC)', custo: 210, materialPerdido: '6 m² lona', horas: 1.2, status: 'Resolvido', data: '09/06 15:50' },
]

// Pareto de causas (mês)
export const causasRetrabalho = [
  { causa: 'Erro de arte', qtd: 7, custo: 1480, cor: '#2f66f6' },
  { causa: 'Cor divergente', qtd: 5, custo: 980, cor: '#163dba' },
  { causa: 'Falha de acabamento', qtd: 4, custo: 540, cor: '#598fff' },
  { causa: 'Medida/corte errado', qtd: 3, custo: 420, cor: '#8eb6ff' },
  { causa: 'Falha de impressão', qtd: 2, custo: 260, cor: '#0ea5e9' },
  { causa: 'Material defeituoso', qtd: 2, custo: 380, cor: '#bcd3ff' },
]

export const retrabalhoKPIs = {
  totalMes: 23,
  custoMes: 4060,        // R$
  taxa: 3.2,             // % das OPs
  metaTaxa: 5,           // %
  tempoMedio: 4.6,       // horas para resolver
  abertos: 1,
  emAndamento: 1,
  reincidencia: 18,      // % de causas recorrentes
  custoMesAnterior: 5230,
}

export const causasOpcoes = [
  'Erro de arte', 'Cor divergente', 'Falha de acabamento', 'Medida/corte errado',
  'Falha de impressão', 'Material defeituoso', 'Manuseio/transporte',
]

// ---------------------------------------------------------------
// FORNECEDORES (gestão avançada de compras)
// ---------------------------------------------------------------
export type StatusFornecedor = 'Ativo' | 'Em avaliação' | 'Inativo'
export type Fornecedor = {
  id: string
  nome: string
  avatar: string
  categoria: string
  contato: string
  whatsapp: string
  email: string
  cidade: string
  cnpj: string
  leadTime: number          // dias médios de entrega
  avaliacao: number         // 0-5
  onTime: number            // % entregas no prazo
  qualidade: number         // % aprovação de qualidade
  status: StatusFornecedor
  ultimaCompra: string
  totalComprado: number     // R$ acumulado
  condPagamento: string
  materiais: string[]
  preferido?: boolean
}

export const fornecedores: Fornecedor[] = [
  { id: 'FORN-01', nome: 'Stamparia Brasil', avatar: 'SB', categoria: 'Lonas & Mídias', contato: 'Sérgio Bastos', whatsapp: '(11) 99812-4400', email: 'vendas@stampariabrasil.com.br', cidade: 'São Paulo - SP', cnpj: '12.334.221/0001-90', leadTime: 3, avaliacao: 4.8, onTime: 96, qualidade: 98, status: 'Ativo', ultimaCompra: '05/06/2026', totalComprado: 84200, condPagamento: '28 dias', materiais: ['Lona 440g', 'Lona Front 280g', 'Vinil adesivo'], preferido: true },
  { id: 'FORN-02', nome: 'Alumetal Distribuidora', avatar: 'AD', categoria: 'ACM & Metais', contato: 'Patrícia Alves', whatsapp: '(11) 97744-2210', email: 'comercial@alumetal.com.br', cidade: 'Guarulhos - SP', cnpj: '21.998.110/0001-33', leadTime: 5, avaliacao: 4.5, onTime: 90, qualidade: 95, status: 'Ativo', ultimaCompra: '28/05/2026', totalComprado: 52600, condPagamento: '30 dias', materiais: ['Chapa ACM 3mm', 'Perfil metalon', 'Fita VHB'], preferido: true },
  { id: 'FORN-03', nome: 'InkJet Supplies', avatar: 'IJ', categoria: 'Tintas & Insumos', contato: 'Roberto Kimura', whatsapp: '(11) 98123-9087', email: 'pedidos@inkjet.com.br', cidade: 'São Paulo - SP', cnpj: '33.556.778/0001-21', leadTime: 4, avaliacao: 4.2, onTime: 84, qualidade: 92, status: 'Ativo', ultimaCompra: '01/06/2026', totalComprado: 31800, condPagamento: 'À vista (PIX)', materiais: ['Tinta Eco-Solvente CMYK', 'Cabeça de impressão', 'Solução de limpeza'] },
  { id: 'FORN-04', nome: 'PlastSul Plásticos', avatar: 'PS', categoria: 'PVC & Acrílicos', contato: 'Marcelo Dornelles', whatsapp: '(51) 99654-1180', email: 'vendas@plastsul.com.br', cidade: 'Canoas - RS', cnpj: '09.221.554/0001-08', leadTime: 8, avaliacao: 3.9, onTime: 76, qualidade: 90, status: 'Em avaliação', ultimaCompra: '20/05/2026', totalComprado: 18400, condPagamento: '21 dias', materiais: ['Placa PVC 3mm', 'Acrílico 2mm'] },
  { id: 'FORN-05', nome: 'Adesil Materiais', avatar: 'AM', categoria: 'Adesivos & Laminação', contato: 'Fernanda Lemos', whatsapp: '(11) 98445-2210', email: 'fernanda@adesil.com.br', cidade: 'Osasco - SP', cnpj: '41.220.339/0001-66', leadTime: 2, avaliacao: 4.9, onTime: 99, qualidade: 99, status: 'Ativo', ultimaCompra: '06/06/2026', totalComprado: 39750, condPagamento: '28 dias', materiais: ['Vinil brilho/fosco', 'Vinil perfurado', 'Laminação BOPP'], preferido: true },
  { id: 'FORN-06', nome: 'Papelaria Central', avatar: 'PC', categoria: 'Papéis & Off-set', contato: 'João Prado', whatsapp: '(11) 97001-8865', email: 'central@papelaria.com.br', cidade: 'São Paulo - SP', cnpj: '27.665.001/0001-90', leadTime: 3, avaliacao: 4.4, onTime: 88, qualidade: 94, status: 'Ativo', ultimaCompra: '04/06/2026', totalComprado: 22100, condPagamento: '14 dias', materiais: ['Couché 300g', 'Couché 115g', 'Papel adesivo'] },
  { id: 'FORN-07', nome: 'FerraVisual', avatar: 'FV', categoria: 'Ferragens & Acabamento', contato: 'Cláudia Reis', whatsapp: '(11) 99334-1187', email: 'contato@ferravisual.com.br', cidade: 'São Bernardo - SP', cnpj: '15.778.220/0001-31', leadTime: 6, avaliacao: 3.6, onTime: 70, qualidade: 88, status: 'Inativo', ultimaCompra: '12/03/2026', totalComprado: 8900, condPagamento: '21 dias', materiais: ['Ilhós metálico', 'Bastão', 'Esticadores'] },
]

export const fornCategorias = ['Todas', 'Lonas & Mídias', 'ACM & Metais', 'Tintas & Insumos', 'PVC & Acrílicos', 'Adesivos & Laminação', 'Papéis & Off-set', 'Ferragens & Acabamento']

// Pedidos de compra
export type StatusCompra = 'Cotação' | 'Pedido enviado' | 'Em trânsito' | 'Recebido' | 'Atrasado'
export type PedidoCompra = {
  id: string
  fornecedor: string
  avatar: string
  itens: string
  qtd: string
  valor: number
  status: StatusCompra
  emitido: string
  previsao: string
}

export const pedidosCompra: PedidoCompra[] = [
  { id: 'PC-2041', fornecedor: 'Stamparia Brasil', avatar: 'SB', itens: 'Lona 440g (rolo)', qtd: '4 rolos', valor: 3920, status: 'Em trânsito', emitido: '13/06', previsao: '17/06' },
  { id: 'PC-2040', fornecedor: 'InkJet Supplies', avatar: 'IJ', itens: 'Tinta CMYK + Magenta', qtd: '6 L', valor: 1485, status: 'Pedido enviado', emitido: '14/06', previsao: '18/06' },
  { id: 'PC-2039', fornecedor: 'PlastSul Plásticos', avatar: 'PS', itens: 'Placa PVC 3mm', qtd: '20 un', valor: 960, status: 'Atrasado', emitido: '04/06', previsao: '12/06' },
  { id: 'PC-2038', fornecedor: 'Adesil Materiais', avatar: 'AM', itens: 'Laminação BOPP fosca', qtd: '2 rolos', valor: 650, status: 'Recebido', emitido: '03/06', previsao: '05/06' },
  { id: 'PC-2037', fornecedor: 'Alumetal Distribuidora', avatar: 'AD', itens: 'Chapa ACM 3mm', qtd: '8 un', valor: 1744, status: 'Cotação', emitido: '15/06', previsao: '—' },
  { id: 'PC-2036', fornecedor: 'Papelaria Central', avatar: 'PC', itens: 'Couché 300g', qtd: '5 pct', valor: 445, status: 'Recebido', emitido: '02/06', previsao: '04/06' },
]

// Comparativo de preços por material (cotações)
export const comparativoPrecos = [
  { material: 'Lona 440g (m)', cotacoes: [
    { forn: 'Stamparia Brasil', preco: 9.80, prazo: '3d', melhor: true },
    { forn: 'Adesil Materiais', preco: 10.40, prazo: '2d' },
    { forn: 'PlastSul Plásticos', preco: 11.20, prazo: '8d' },
  ] },
  { material: 'Chapa ACM 3mm (un)', cotacoes: [
    { forn: 'Alumetal Distribuidora', preco: 218, prazo: '5d', melhor: true },
    { forn: 'PlastSul Plásticos', preco: 232, prazo: '8d' },
  ] },
  { material: 'Tinta CMYK (L)', cotacoes: [
    { forn: 'InkJet Supplies', preco: 165, prazo: '4d', melhor: true },
    { forn: 'Adesil Materiais', preco: 178, prazo: '2d' },
  ] },
  { material: 'Vinil adesivo (m)', cotacoes: [
    { forn: 'Adesil Materiais', preco: 12.40, prazo: '2d', melhor: true },
    { forn: 'Stamparia Brasil', preco: 12.90, prazo: '3d' },
  ] },
]

// Gasto por categoria (mês)
export const gastoFornecedores = [
  { cat: 'Lonas & Mídias', valor: 8400, cor: '#2f66f6' },
  { cat: 'ACM & Metais', valor: 5200, cor: '#163dba' },
  { cat: 'Tintas & Insumos', valor: 3100, cor: '#598fff' },
  { cat: 'Adesivos & Laminação', valor: 2400, cor: '#8eb6ff' },
  { cat: 'Papéis & Off-set', valor: 1500, cor: '#0ea5e9' },
  { cat: 'Outros', valor: 900, cor: '#bcd3ff' },
]

export const fornKPIs = {
  ativos: 5,
  total: 7,
  gastoMes: 21500,
  pedidosAbertos: 4,
  onTimeMedio: 89,
  economiaCotacao: 1280,   // R$ economizado escolhendo melhor cotação
}

// ---------------------------------------------------------------
// MARKETING
// ---------------------------------------------------------------
export const canaisMkt = [
  { canal: 'Instagram', leads: 142, conv: 38, invest: 1200, cor: '#E1306C', icon: '📸' },
  { canal: 'WhatsApp', leads: 198, conv: 86, invest: 0, cor: '#25D366', icon: '💬' },
  { canal: 'Google Ads', leads: 96, conv: 31, invest: 1600, cor: '#4285F4', icon: '🔍' },
  { canal: 'Indicações', leads: 64, conv: 41, invest: 0, cor: '#2f66f6', icon: '🤝' },
]

export const campanhas = [
  { nome: 'Promo Banner Fim de Semana', canal: 'Instagram', status: 'Ativa', alcance: 8420, leads: 38, roi: 4.2 },
  { nome: 'Fachadas para Comércios', canal: 'Google Ads', status: 'Ativa', alcance: 5210, leads: 22, roi: 5.8 },
  { nome: 'Cartão + Panfleto Combo', canal: 'WhatsApp', status: 'Ativa', alcance: 1240, leads: 19, roi: 7.1 },
  { nome: 'Black Print (encerrada)', canal: 'Instagram', status: 'Encerrada', alcance: 14200, leads: 96, roi: 6.4 },
]

export const leadsMkt = [
  { dia: 'Seg', leads: 34 }, { dia: 'Ter', leads: 41 }, { dia: 'Qua', leads: 28 },
  { dia: 'Qui', leads: 52 }, { dia: 'Sex', leads: 67 }, { dia: 'Sáb', leads: 48 }, { dia: 'Dom', leads: 19 },
]

// ---------------------------------------------------------------
// IA — PAINEL DE CONTROLE
// ---------------------------------------------------------------
export type InsightIA = {
  nivel: 'positivo' | 'atencao' | 'critico' | 'dica'
  txt: string
}

export const insightsIA: InsightIA[] = [
  { nivel: 'positivo', txt: 'Banner PVC lidera as vendas este mês — 312 unidades, 23% acima de maio.' },
  { nivel: 'positivo', txt: 'Cliente Anderson Couto (Construtora) comprou novamente: R$ 2.537 em placas.' },
  { nivel: 'atencao', txt: 'Estoque de Lona 440g está abaixo do ideal (38m de 60m mínimos).' },
  { nivel: 'atencao', txt: 'Existem 12 orçamentos sem retorno do cliente há mais de 3 dias.' },
  { nivel: 'critico', txt: 'Pedido #1024 (Sabor da Terra) está próximo do prazo — vence amanhã.' },
  { nivel: 'critico', txt: 'Tinta Magenta abaixo do mínimo (2L de 3L) — risco de parada na impressão.' },
  { nivel: 'dica', txt: 'Recomenda-se contato com 4 clientes sem compra há mais de 60 dias.' },
  { nivel: 'dica', txt: 'Produto com maior margem é a Fachada ACM (58,8%) — vale priorizar no funil.' },
]

// ---------------------------------------------------------------
// DASHBOARD — métricas e metas
// ---------------------------------------------------------------
export const dashboardCards = [
  { label: 'Orçamentos Hoje', valor: '7', delta: 16.7, icon: 'FileText', cor: 'blue' },
  { label: 'Pedidos em Produção', valor: '6', delta: 0, icon: 'Factory', cor: 'indigo' },
  { label: 'Pedidos Entregues', valor: '23', sufixo: 'no mês', delta: 9.5, icon: 'PackageCheck', cor: 'emerald' },
  { label: 'Receita do Dia', valor: 'R$ 3.840', delta: 22.1, icon: 'CircleDollarSign', cor: 'blue' },
  { label: 'Receita do Mês', valor: 'R$ 61.300', delta: 14.3, icon: 'TrendingUp', cor: 'indigo' },
  { label: 'Lucro Estimado', valor: 'R$ 32.400', delta: 11.8, icon: 'PiggyBank', cor: 'emerald' },
  { label: 'Clientes Novos', valor: '5', sufixo: 'na semana', delta: 25, icon: 'UserPlus', cor: 'blue' },
  { label: 'Pedidos Atrasados', valor: '1', delta: -50, icon: 'AlertTriangle', cor: 'amber' },
]

export const metas = [
  { nome: 'Receita do mês', atual: 61300, meta: 95000, cor: '#2f66f6' },
  { nome: 'Novos clientes', atual: 5, meta: 12, cor: '#163dba' },
  { nome: 'Conversão de orçamentos', atual: 68, meta: 75, cor: '#598fff' },
  { nome: 'Pedidos entregues', atual: 23, meta: 40, cor: '#0f2a6b' },
]

export const vendasSemana = [
  { dia: 'Seg', valor: 4200 }, { dia: 'Ter', valor: 5100 }, { dia: 'Qua', valor: 3800 },
  { dia: 'Qui', valor: 6200 }, { dia: 'Sex', valor: 7400 }, { dia: 'Sáb', valor: 5900 }, { dia: 'Dom', valor: 1800 },
]

export const mixProdutos = [
  { nome: 'Grande Formato', valor: 42, cor: '#2f66f6' },
  { nome: 'Comunicação Visual', valor: 28, cor: '#163dba' },
  { nome: 'Adesivos', valor: 18, cor: '#598fff' },
  { nome: 'Off-set', valor: 12, cor: '#8eb6ff' },
]

// ---------------------------------------------------------------
// RELATÓRIOS
// ---------------------------------------------------------------
export const rankingClientes = [...clientes]
  .sort((a, b) => b.movimentado - a.movimentado)
  .slice(0, 8)

export const produtosMaisVendidos = [...produtos]
  .sort((a, b) => b.vendasMes - a.vendasMes)
  .slice(0, 6)

export const conversaoOrc = [
  { mes: 'Jan', enviados: 58, aprovados: 39 },
  { mes: 'Fev', enviados: 64, aprovados: 44 },
  { mes: 'Mar', enviados: 71, aprovados: 52 },
  { mes: 'Abr', enviados: 66, aprovados: 45 },
  { mes: 'Mai', enviados: 78, aprovados: 56 },
  { mes: 'Jun', enviados: 41, aprovados: 28 },
]

// ---------------------------------------------------------------
// AUTOMAÇÃO DE PLANILHAS
// ---------------------------------------------------------------
export const planilhasAutomatizadas = [
  { nome: 'Fluxo de Caixa', icon: '💰', desc: 'Entradas e saídas em tempo real', subst: 'Planilha Caixa 2024.xlsx', status: 'Sincronizado', registros: 1284 },
  { nome: 'Controle de Estoque', icon: '📦', desc: 'Saldo, mínimo e movimentações', subst: 'Estoque_materiais.xlsx', status: 'Sincronizado', registros: 342 },
  { nome: 'Controle de Produção', icon: '🏭', desc: 'Ordens, etapas e responsáveis', subst: 'Producao_OS.xlsx', status: 'Sincronizado', registros: 876 },
  { nome: 'Controle de Pedidos', icon: '🧾', desc: 'Status e prazos de cada pedido', subst: 'Pedidos_geral.xlsx', status: 'Sincronizado', registros: 1031 },
  { nome: 'Controle de Clientes', icon: '👥', desc: 'Cadastro, histórico e movimentação', subst: 'Clientes_cadastro.xlsx', status: 'Sincronizado', registros: 412 },
  { nome: 'Orçamentos', icon: '📐', desc: 'Geração e acompanhamento', subst: 'Orcamentos_2024.xlsx', status: 'Sincronizado', registros: 2418 },
  { nome: 'Financeiro', icon: '📊', desc: 'Contas a pagar e receber', subst: 'Financeiro_master.xlsx', status: 'Sincronizado', registros: 968 },
  { nome: 'Metas & Indicadores', icon: '🎯', desc: 'Acompanhamento de objetivos', subst: 'Metas_2024.xlsx', status: 'Sincronizado', registros: 56 },
]
