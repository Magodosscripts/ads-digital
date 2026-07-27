# Sistema de Gestão Empresarial

Plataforma web para gestão completa de uma operação comercial/produtiva: orçamentos, PDV, financeiro, produção, estoque, clientes, fornecedores, marketing e relatórios — tudo em um único ambiente, com login e banco de dados na nuvem.

## Stack

- **React 19 + TypeScript + Vite 8**
- **Tailwind CSS 3** (design system próprio)
- **Framer Motion** (animações)
- **Recharts** (gráficos)
- **React Router 7** + **Lucide Icons**
- **Supabase** (PostgreSQL, Auth, Storage) via `@supabase/supabase-js`
- **TanStack React Query** (camada de dados/cache)

## Rodar localmente

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # build de produção em /dist
npm run preview  # pré-visualizar o build
```

## Variáveis de ambiente

Copie `.env.example` para `.env.local` e preencha:

```
VITE_SUPABASE_URL=...          # URL do projeto Supabase
VITE_SUPABASE_ANON_KEY=...     # chave anon (pública, protegida por RLS) — segura no front
```

> **Nunca** coloque a `service_role key` nem a senha do banco no front-end ou no deploy.
> Elas só devem existir em `scripts/.env` (ignorado pelo git) para migração/seed local.

## Banco de dados

As migrações versionadas ficam em `supabase/migrations/` (schema, views, RPCs, RLS e seed).
Scripts utilitários de aplicação/importação ficam em `scripts/` (rodam localmente com `scripts/.env`).

## Estrutura

```
src/
  pages/        # telas (Dashboard, Orçamentos, Pedidos, Produção, Clientes,
                #        PDV, Estoque, Produtos, Fornecedores, Financeiro,
                #        Marketing, Relatórios, Centro de Operações, Configurações)
  hooks/        # hooks de dados (React Query) por entidade + RPCs
  lib/          # supabase client, auth, geração de PDF, utils
  layouts/      # shell/navegação
  components/   # componentes de UI reutilizáveis
supabase/
  migrations/   # schema + views + RPCs + RLS + seed
scripts/        # migração, seed e importação (uso local)
```

## Módulos (15 telas)

| Rota | Tela |
|------|------|
| `/` | Dashboard — visão geral |
| `/painel-ia` | Painel de Controle (insights) |
| `/orcamentos` | Orçamentos (multi-item, grade de tamanhos, mockup, PDF) |
| `/pedidos` | Pedidos (Kanban de produção) |
| `/producao` | Produção (OPs, máquinas/OEE, equipe, qualidade, retrabalho) |
| `/clientes` | Clientes (CRM) |
| `/pdv` | PDV (ponto de venda) |
| `/produtos` | Produtos (catálogo) |
| `/estoque` | Estoque (movimentações, mínimo, alertas) |
| `/fornecedores` | Fornecedores + compras + cotações |
| `/financeiro` | Financeiro (fluxo de caixa, DRE, centro de custos) |
| `/marketing` | Marketing (canais, campanhas, ROI) |
| `/relatorios` | Relatórios (ranking, conversão, margem) |
| `/centro-operacoes` | Centro de Operações (visão única) |
| `/configuracoes` | Configurações |

## Observações

- 100% responsivo, mobile-first (no celular usa menu inferior estilo app).
- Acesso protegido por login (Supabase Auth).
- Persistência real via Supabase nos módulos operacionais.
