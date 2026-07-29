# Escopo Técnico — Sistema de Gestão Empresarial

Documento de referência para desenvolvimento e continuidade da plataforma. Descreve
arquitetura, stack, modelo de dados, módulos, regras de negócio, segurança, deploy e
itens fora de escopo.

---

## 1. Visão geral

Aplicação **web SPA** (single-page) responsiva e mobile-first para gestão de uma
operação comercial/produtiva (orçamentos, pedidos, produção, PDV, estoque,
fornecedores, financeiro, CRM, marketing e relatórios), com **login** e
**persistência real** em banco de dados na nuvem.

- Acesso protegido por autenticação (e-mail/senha).
- Dados persistidos por módulo, com indicadores/relatórios derivados em tempo real.
- Filtro por período (data) nas telas operacionais e financeiras.
- Geração de documentos em PDF (orçamentos) no próprio front-end.

---

## 2. Stack técnica

| Camada | Tecnologia |
|---|---|
| Front-end | React 19 + TypeScript |
| Build/dev | Vite 8 |
| Estilo | Tailwind CSS 3 (design system próprio) |
| Animação | Framer Motion |
| Gráficos | Recharts |
| Rotas | React Router 7 |
| Ícones | lucide-react |
| Dados/cache | TanStack React Query (v5) |
| Back-end | Supabase (PostgreSQL, Auth, Storage, RLS) |
| SDK | @supabase/supabase-js v2 |
| PDF | jsPDF |
| Deploy | Vercel (SPA + rewrite) |

### Padrões de arquitetura

- **QueryClient singleton** criado em `main.tsx`, **acima** do router — o `AppLayout`
  usa `<main key={location.pathname}>` que remonta a cada navegação; o provider precisa
  ficar acima para não perder o cache.
- **Camada de dados por hooks** (`src/hooks/`): `useXList / useCreateX / useUpdateX /
  useRemoveX` + hooks de RPC. `onSuccess` invalida as query keys afetadas (incluindo views).
- **Conversão snake_case → camelCase** (`camelizeRow`) para o JSX consumir os dados.
- **Escrita multi-tabela sempre via RPC no Postgres** (transação única) — o supabase-js
  não oferece transação multi-statement no cliente.
- **Derivados = views** (nunca coluna congelada); colunas geradas/triggers só para
  manutenção de saldo/derivados.

---

## 3. Estrutura do projeto

```
src/
  pages/        # telas (uma por módulo)
  hooks/        # data.ts (hooks por entidade + RPCs), entity.ts (fábricas), useClientes.ts
  lib/          # supabase.ts, auth.tsx, pdf.ts, insights.ts, camel.ts, database.types.ts
  layouts/      # AppLayout.tsx (shell, navegação, footer de usuário)
  components/   # ui.tsx (design system), DateFilter.tsx
  data/         # mock.ts (constantes/pick-lists e tipos de apoio)
supabase/
  migrations/   # 0001_schema … schema + views + RPCs + RLS + seed
scripts/        # migração/seed/import (uso local, lê scripts/.env)
```

---

## 4. Modelo de dados (PostgreSQL)

Convenções: `id uuid pk default gen_random_uuid()`, `codigo text unique` (códigos
legíveis), `created_at/updated_at timestamptz`, dinheiro `numeric(12,2)`, datas `date`.
Relações por nome guardam **coluna dupla**: `*_id uuid` (FK nullable) + `*_nome text`.
Enums para status de pipeline; `text + CHECK` para classificações "moles".

**Principais tabelas** (agrupadas):

- Catálogo: `clientes`, `produtos` (margem = coluna gerada), `acabamentos`,
  `equipamentos`, `operadores`, `freelancers`.
- Orçamentos: `orcamentos`, `orcamento_itens`, `orcamento_historico`.
- Pedidos: `pedidos` (com `orcamento_id`).
- Produção: `ordens_producao`, `op_etapas`, `op_consumo`.
- Estoque: `estoque`, `estoque_movimentacoes` (fonte da verdade; saldo por trigger).
- Fornecedores/compras: `fornecedores` (`materiais text[]`), `pedidos_compra`, `cotacoes`.
- Financeiro: `contas_receber`, `contas_pagar`, `financeiro_lancamentos` (ledger unificado).
- PDV: `vendas`, `venda_itens`.
- Qualidade: `retrabalhos`, `controle_qualidade`.
- CRM/Marketing: `conversas`, `mensagens`, `mkt_canais`, `mkt_campanhas`, `mkt_leads`.
- Config: `empresa`, `metas`.

**Views (derivados):** faturamento mensal, DRE, centro de custos, conversão de
orçamentos, KPIs de produção/retrabalho/fornecedores, alertas de estoque,
cards do dashboard, stats de clientes/produtos.

**RPCs (transações multi-tabela, SECURITY DEFINER, idempotentes):**
- `salvar_orcamento(payload jsonb)` — orçamento + itens + histórico.
- `aprovar_orcamento(orc_id)` — gera pedido (idempotente por `pedido_id`).
- `finalizar_venda(payload jsonb)` — venda + itens + saída de estoque + conta a
  receber + lançamento de receita (atômico; valida estoque).
- `baixar_consumo_op(op_id)` — saída de estoque do consumo (idempotente por flag).
- `receber_pedido_compra(pc_id, itens)` — entrada de estoque + conta a pagar.

**Triggers:** saldo de estoque por movimentação; histórico de orçamento na troca de
status; `updated_at`; retrabalho → lançamento de despesa; conta paga → ledger.

---

## 5. Módulos e funcionalidades

### 5.1 Dashboard (`/`)
KPIs (orçamentos, em produção, entregues, a receber, receita, lucro estimado,
clientes, atrasados); gráfico de receita semanal; mix de produtos (pizza); painel de
metas com barras de progresso; lista "em produção agora"; prévia de insights.

### 5.2 Painel de Controle / Insights (`/painel-ia`)
Insights por regras (`computeInsights`) classificados por severidade
(oportunidade/atenção/crítico/recomendação); ranking de produtos por margem; ações
recomendadas (repor estoque, reativar clientes inativos, cobrar orçamentos parados,
expedir pedido).

### 5.3 Orçamentos (`/orcamentos`)
KPIs (total, em negociação, valor em aberto, conversão, ticket médio); busca + filtro
de status + filtro de data; **duas visões** (lista e funil/kanban). Construtor
**multi-item** com: seleção de produto, **preço por m² ou por unidade sempre editável**,
**grade de tamanhos** (medidas L×A×qtd para área, ou **P/M/G** para vestuário),
**mockup/imagem por item**, desconto/entrega/condição de pagamento, total e margem
automáticos. **Gerador rápido** (item único). **Geração real de PDF** com número
sequencial. Aprovação converte em pedido; exclusão disponível.

> Observação: a imagem/mockup e a grade estão implementadas no front (data URL local).
> A persistência no banco está prevista em migração dedicada (`orcamento_itens.imagem_url`
> + `grade jsonb` + bucket de storage) — aplicar quando ativar o armazenamento real.

### 5.4 Pedidos (`/pedidos`)
Kanban por etapa de produção e visão lista; filtro de data; cards com prazo (destaque
de atraso), prioridade e valor; ação "avançar etapa"; exclusão.

### 5.5 Produção (`/producao`)
KPIs (OEE, lead time, throughput, on-time, OPs ativas/fila, capacidade, retrabalho).
5 abas: **Ordens de Produção** (roteiro/etapas, consumo de materiais com checagem de
estoque, avançar/pausar), **Máquinas & OEE** (disponibilidade/performance/qualidade,
nível de tinta, manutenção), **Equipe & Capacidade** (CLT + freelancers por projeto,
carga vs. capacidade), **Qualidade & Cronograma**, **Retrabalho** (registro, Pareto de
causas, custos, CRUD).

### 5.6 Clientes / CRM (`/clientes`)
Busca + filtro por classificação (VIP/recorrente/novo/inativo); grid de cards com stats;
ficha de detalhe (contato, métricas, ação de WhatsApp); cadastro e exclusão.

### 5.7 PDV (`/pdv`)
Catálogo → carrinho (steppers de quantidade), seleção de cliente, desconto %, forma de
pagamento (PIX/cartão/dinheiro), total ao vivo; **finalizar venda** baixa estoque e gera
lançamentos financeiros (via RPC), com overlay de sucesso.

### 5.8 Produtos (`/produtos`)
KPIs (produtos, categorias, preço médio); busca + filtro de categoria; grid de cards;
modal de criar/editar (nome, categoria com opção "nova", unidade m²/un/milheiro, preço,
custo, emoji, margem estimada); CRUD completo.

### 5.9 Estoque (`/estoque`)
KPIs; alerta de itens abaixo do mínimo; filtro por categoria; tabela com barra de nível;
**movimentações** (entrada/saída/ajuste) com histórico e filtro de data; cadastro de item;
exclusão.

### 5.10 Fornecedores (`/fornecedores`)
KPIs; 3 abas: **Fornecedores** (rating, lead time, materiais, CRUD), **Pedidos de
Compra** (recebimento que atualiza estoque e contas a pagar), **Análise & Cotações**
(gasto por categoria, ranking, comparativo de melhor preço).

### 5.11 Financeiro (`/financeiro`)
KPIs (receita, despesa, lucro, margem); filtro de data; fluxo de caixa (barras + linha);
**contas a receber/pagar** com CRUD; **DRE gerencial**; centro de custos (pizza).

### 5.12 Marketing (`/marketing`)
Desempenho por canal, leads/conversões/investimento, gráfico de leads da semana, tabela
de campanhas (alcance/leads/ROI/status). Leitura (sem CRUD nesta versão).

### 5.13 Relatórios (`/relatorios`)
Receita por período; produtos mais vendidos; ranking de clientes; conversão de
orçamentos (enviados vs. aprovados); margem por produto.

### 5.14 Centro de Operações (`/centro-operacoes`)
Painel consolidado com deep-link para todos os módulos; métricas do dia; gauge de metas;
alertas de IA; faixa de receita semanal.

### 5.15 Configurações (`/configuracoes`)
6 abas: **Empresa** (form persistido), **Equipe**, **Integrações**, **Notificações**,
**Aparência**, **Plano**.

---

## 6. Autenticação e segurança

- **Supabase Auth** (e-mail/senha). Sessão via `onAuthStateChange` **sem `await`
  dentro do callback** (evita deadlock do supabase-js; usar `setTimeout(fn, 0)` se
  precisar de trabalho assíncrono).
- Gate de rota: sem sessão → tela de login.
- **RLS habilitada em todas as tabelas**. Nesta fase, política aberta a `anon`/
  `authenticated` (`p_anon_all_<tabela>`), nomeada de forma consistente para facilitar
  o aperto por papéis depois. RPCs `SECURITY DEFINER` com guardas próprias.
- **Segredos:** apenas `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` no front. A
  `service_role key` e a senha do banco **NUNCA** vão para `src/`, para o deploy, nem
  para o repositório — só em `scripts/.env` (gitignored), para migração/seed local.

---

## 7. Variáveis de ambiente

```
VITE_SUPABASE_URL=            # URL do projeto Supabase
VITE_SUPABASE_ANON_KEY=       # chave anon (pública, protegida por RLS)
# Só local (scripts/.env), nunca versionar:
# SUPABASE_DB_URL=postgresql://postgres:SENHA@db.<ref>.supabase.co:5432/postgres
# SUPABASE_SERVICE_ROLE_KEY=
```

---

## 8. Build e deploy

- `npm install` · `npm run dev` (localhost:5173) · `npm run build` (→ `/dist`) ·
  `npm run preview`.
- Deploy em **Vercel** (framework Vite). `vercel.json` com rewrite para SPA. Variáveis
  `VITE_*` configuradas em Production/Preview/Development. A `service_role` não vai ao
  Vercel.
- Migrações aplicadas via scripts em `scripts/` (conexão direta/pooler do Supabase).

---

## 9. Fora de escopo (salvo aditivo)

- Emissão de nota fiscal eletrônica e obrigações fiscais.
- Integrações automáticas reais com WhatsApp, Instagram, e-mail marketing e gateways de
  pagamento (as telas de Integrações/Notificações/Aparência são de configuração; o envio
  por WhatsApp e a exportação de Relatórios são placeholders nesta versão).
- Aplicativo nativo (App Store / Google Play).
- Multiempresa/multi-filial simultâneo.
- Persistência de imagem/grade do orçamento no banco (prevista, ainda não ativada).

---

## 10. Roadmap técnico sugerido

1. Ativar persistência de **imagem/grade** dos itens de orçamento (migração + Storage).
2. Ativar **papéis/permissões** por usuário (apertar RLS por `role`).
3. Integrações reais (WhatsApp/pagamento) via Edge Functions.
4. Exportação real de relatórios (PDF/planilha).
5. Code-splitting do bundle (chunk principal > 500 kB).
