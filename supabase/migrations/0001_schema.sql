-- ============================================================
-- DelePrint · 0001 · Schema (enums + tabelas + triggers de manutenção)
-- Idempotente: pode ser re-executado.
-- ============================================================
create extension if not exists pgcrypto;

-- ---------- ENUMS ----------
do $$
begin
  if not exists (select 1 from pg_type where typname='prioridade') then create type prioridade as enum ('Urgente','Alta','Média','Baixa'); end if;
  if not exists (select 1 from pg_type where typname='orc_status') then create type orc_status as enum ('Orçamento','Enviado','Aguardando Cliente','Aprovado','Produção','Finalizado','Entregue'); end if;
  if not exists (select 1 from pg_type where typname='pedido_etapa') then create type pedido_etapa as enum ('Recebido','Em Produção','Impressão','Acabamento','Pronto','Entregue'); end if;
  if not exists (select 1 from pg_type where typname='op_status') then create type op_status as enum ('Na fila','Pré-impressão','Impressão','Acabamento','Qualidade','Pronto'); end if;
  if not exists (select 1 from pg_type where typname='op_etapa_status') then create type op_etapa_status as enum ('concluido','andamento','pendente'); end if;
  if not exists (select 1 from pg_type where typname='cliente_tag') then create type cliente_tag as enum ('VIP','Recorrente','Novo','Inativo'); end if;
  if not exists (select 1 from pg_type where typname='retrabalho_status') then create type retrabalho_status as enum ('Aberto','Em retrabalho','Resolvido'); end if;
  if not exists (select 1 from pg_type where typname='fornecedor_status') then create type fornecedor_status as enum ('Ativo','Em avaliação','Inativo'); end if;
  if not exists (select 1 from pg_type where typname='compra_status') then create type compra_status as enum ('Cotação','Pedido enviado','Em trânsito','Recebido','Atrasado'); end if;
  if not exists (select 1 from pg_type where typname='conta_status') then create type conta_status as enum ('Em aberto','Pago','Atrasado'); end if;
  if not exists (select 1 from pg_type where typname='mov_tipo') then create type mov_tipo as enum ('Entrada','Saída','Ajuste'); end if;
  if not exists (select 1 from pg_type where typname='lancamento_tipo') then create type lancamento_tipo as enum ('receita','despesa'); end if;
  if not exists (select 1 from pg_type where typname='acabamento_tipo') then create type acabamento_tipo as enum ('fixo','m2'); end if;
  if not exists (select 1 from pg_type where typname='conversa_status') then create type conversa_status as enum ('online','offline'); end if;
  if not exists (select 1 from pg_type where typname='msg_tipo') then create type msg_tipo as enum ('texto','audio','imagem','arquivo'); end if;
  if not exists (select 1 from pg_type where typname='funil_whats') then create type funil_whats as enum ('Novo Lead','Em Negociação','Orçamento Enviado','Fechamento','Pós-venda'); end if;
  if not exists (select 1 from pg_type where typname='venda_status') then create type venda_status as enum ('finalizada','cancelada'); end if;
  if not exists (select 1 from pg_type where typname='freelancer_status') then create type freelancer_status as enum ('Ativo','Agendado','Concluído'); end if;
  if not exists (select 1 from pg_type where typname='qc_resultado') then create type qc_resultado as enum ('Aprovado','Refação','Pendente'); end if;
  if not exists (select 1 from pg_type where typname='detectado_em') then create type detectado_em as enum ('Conferência (QC)','Cliente','Impressão','Acabamento'); end if;
end $$;

-- ---------- helper updated_at ----------
create or replace function set_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

-- ============================================================
-- CATÁLOGO / MASTER
-- ============================================================
create table if not exists clientes (
  id uuid primary key default gen_random_uuid(),
  codigo text unique,
  nome text not null,
  empresa text,
  doc text,
  whatsapp text,
  email text,
  cidade text,
  desde date,
  tag cliente_tag default 'Novo',
  avatar text,
  obs text,
  owner_id uuid, org_id uuid,
  created_at timestamptz default now(), updated_at timestamptz default now()
);

create table if not exists produtos (
  id uuid primary key default gen_random_uuid(),
  codigo text unique,
  nome text not null,
  categoria text,
  preco_base numeric(12,2) default 0,
  unidade text,
  custo numeric(12,2) default 0,
  margem numeric(6,2) generated always as (case when preco_base > 0 then (preco_base-custo)/preco_base*100 else 0 end) stored,
  emoji text,
  ativo boolean default true,
  owner_id uuid, org_id uuid,
  created_at timestamptz default now(), updated_at timestamptz default now()
);

create table if not exists acabamentos (
  id uuid primary key default gen_random_uuid(),
  codigo text unique,
  nome text not null,
  tipo acabamento_tipo not null default 'fixo',
  valor numeric(12,2) default 0,
  created_at timestamptz default now(), updated_at timestamptz default now()
);

create table if not exists equipamentos (
  id uuid primary key default gen_random_uuid(),
  codigo text unique,
  nome text not null,
  tipo text,
  status text,
  uso int default 0,
  op text,
  oee int, disponibilidade int, performance int, qualidade int,
  horas_hoje numeric(6,2), horas_mes numeric(8,2),
  prox_manut text, tinta_pct int,
  created_at timestamptz default now(), updated_at timestamptz default now()
);

create table if not exists operadores (
  id uuid primary key default gen_random_uuid(),
  codigo text unique,
  nome text not null,
  avatar text,
  funcao text,
  horas numeric(6,2), capacidade numeric(6,2),
  status text, eficiencia int,
  custo_mes numeric(12,2),
  created_at timestamptz default now(), updated_at timestamptz default now()
);

create table if not exists freelancers (
  id uuid primary key default gen_random_uuid(),
  codigo text unique,
  nome text not null,
  avatar text,
  funcao text,
  projeto text,
  op_id uuid,
  diaria numeric(12,2), dias int,
  inicio text,
  status freelancer_status default 'Agendado',
  avaliacao numeric(3,1),
  contato text,
  pool boolean default false,   -- true = candidato do pool (não alocado)
  created_at timestamptz default now(), updated_at timestamptz default now()
);

-- ============================================================
-- FORNECEDORES / COMPRAS  (antes de estoque p/ FK)
-- ============================================================
create table if not exists fornecedores (
  id uuid primary key default gen_random_uuid(),
  codigo text unique,
  nome text not null,
  avatar text,
  categoria text,
  contato text, whatsapp text, email text, cidade text, cnpj text,
  lead_time int, avaliacao numeric(3,1), on_time int, qualidade int,
  status fornecedor_status default 'Ativo',
  ultima_compra date,
  total_comprado numeric(14,2) default 0,
  cond_pagamento text,
  materiais text[],
  preferido boolean default false,
  owner_id uuid, org_id uuid,
  created_at timestamptz default now(), updated_at timestamptz default now()
);

-- ============================================================
-- ESTOQUE
-- ============================================================
create table if not exists estoque (
  id uuid primary key default gen_random_uuid(),
  codigo text unique,
  nome text not null,
  categoria text,
  unidade text,
  atual numeric(14,3) default 0,   -- mantido por trigger a partir das movimentações
  minimo numeric(14,3) default 0,
  custo_unit numeric(12,2) default 0,
  ultima_entrada date,
  fornecedor_id uuid references fornecedores(id) on delete set null,
  fornecedor_nome text,
  created_at timestamptz default now(), updated_at timestamptz default now()
);

create table if not exists estoque_movimentacoes (
  id uuid primary key default gen_random_uuid(),
  estoque_id uuid references estoque(id) on delete cascade,
  tipo mov_tipo not null,
  qtd numeric(14,3) not null default 0,   -- sempre positivo; sinal vem do tipo
  qtd_label text,
  motivo text,
  ref_tipo text, ref_id uuid,
  data timestamptz default now(),
  por text,
  created_at timestamptz default now()
);

-- ============================================================
-- ORÇAMENTOS
-- ============================================================
create table if not exists orcamentos (
  id uuid primary key default gen_random_uuid(),
  codigo text unique,
  cliente_id uuid references clientes(id) on delete set null,
  cliente_nome text, empresa text, avatar text,
  produto text, qtd int, medidas text, material text, acabamento text,
  prazo text,
  valor numeric(12,2) default 0,
  desconto numeric(12,2) default 0,
  entrega numeric(12,2) default 0,
  cond_pagamento text, responsavel text, canal text,
  status orc_status default 'Orçamento',
  criado date default current_date,
  validade date,
  observacoes text,
  pedido_id uuid,
  owner_id uuid, org_id uuid,
  created_at timestamptz default now(), updated_at timestamptz default now()
);

create table if not exists orcamento_itens (
  id uuid primary key default gen_random_uuid(),
  orcamento_id uuid references orcamentos(id) on delete cascade,
  produto_id uuid references produtos(id) on delete set null,
  produto_nome text,
  qtd numeric(12,2) default 1,
  medidas text, material text, acabamento text,
  valor_unit numeric(12,2) default 0,
  area numeric(12,3),
  subtotal numeric(12,2) default 0,
  ordem int default 0
);

create table if not exists orcamento_historico (
  id uuid primary key default gen_random_uuid(),
  orcamento_id uuid references orcamentos(id) on delete cascade,
  quando timestamptz default now(),
  evento text
);

-- ============================================================
-- PEDIDOS
-- ============================================================
create table if not exists pedidos (
  id uuid primary key default gen_random_uuid(),
  codigo text unique,
  orcamento_id uuid references orcamentos(id) on delete set null,
  cliente_id uuid references clientes(id) on delete set null,
  cliente_nome text, empresa text, avatar text,
  produto text,
  valor numeric(12,2) default 0,
  data date default current_date,
  prazo date,
  responsavel text,
  etapa pedido_etapa default 'Recebido',
  prioridade prioridade default 'Média',
  atrasado boolean default false,
  owner_id uuid, org_id uuid,
  created_at timestamptz default now(), updated_at timestamptz default now()
);

-- ============================================================
-- PRODUÇÃO
-- ============================================================
create table if not exists ordens_producao (
  id uuid primary key default gen_random_uuid(),
  codigo text unique,
  pedido_id uuid references pedidos(id) on delete set null,
  pedido_codigo text,
  cliente_nome text, empresa text, avatar text,
  produto text, qtd text, material text,
  maquina text, operador text,
  prioridade prioridade default 'Média',
  entrada timestamptz, prazo date,
  progresso int default 0,
  tempo_est text, tempo_real text,
  status op_status default 'Na fila',
  atrasada boolean default false,
  obs text,
  created_at timestamptz default now(), updated_at timestamptz default now()
);

create table if not exists op_etapas (
  id uuid primary key default gen_random_uuid(),
  op_id uuid references ordens_producao(id) on delete cascade,
  nome text, status op_etapa_status default 'pendente',
  operador text, tempo text, ordem int default 0
);

create table if not exists op_consumo (
  id uuid primary key default gen_random_uuid(),
  op_id uuid references ordens_producao(id) on delete cascade,
  material text,
  estoque_id uuid references estoque(id) on delete set null,
  qtd text, qtd_num numeric(14,3),
  ok boolean default true,
  baixado boolean default false
);

-- ============================================================
-- COMPRAS (pedidos de compra + cotações)
-- ============================================================
create table if not exists pedidos_compra (
  id uuid primary key default gen_random_uuid(),
  codigo text unique,
  fornecedor_id uuid references fornecedores(id) on delete set null,
  fornecedor_nome text, avatar text,
  itens text, qtd text,
  valor numeric(12,2) default 0,
  status compra_status default 'Cotação',
  emitido date, previsao date,
  recebido_em timestamptz,
  conta_pagar_id uuid,
  created_at timestamptz default now(), updated_at timestamptz default now()
);

create table if not exists cotacoes (
  id uuid primary key default gen_random_uuid(),
  material text,
  fornecedor_id uuid references fornecedores(id) on delete set null,
  fornecedor_nome text,
  preco numeric(12,2), prazo text, melhor boolean default false,
  created_at timestamptz default now()
);

-- ============================================================
-- FINANCEIRO
-- ============================================================
create table if not exists contas_receber (
  id uuid primary key default gen_random_uuid(),
  codigo text unique,
  cliente_id uuid references clientes(id) on delete set null,
  cliente_nome text,
  valor numeric(12,2) default 0,
  venc date, status conta_status default 'Em aberto',
  metodo text,
  origem_tipo text, origem_id uuid,
  pago_em date,
  created_at timestamptz default now(), updated_at timestamptz default now()
);

create table if not exists contas_pagar (
  id uuid primary key default gen_random_uuid(),
  codigo text unique,
  descricao text,
  valor numeric(12,2) default 0,
  venc date, status conta_status default 'Em aberto',
  categoria text,
  fornecedor_id uuid references fornecedores(id) on delete set null,
  origem_tipo text, origem_id uuid,
  pago_em date,
  created_at timestamptz default now(), updated_at timestamptz default now()
);

create table if not exists financeiro_lancamentos (
  id uuid primary key default gen_random_uuid(),
  codigo text unique,
  data date default current_date,
  tipo lancamento_tipo not null,
  categoria text,
  descricao text,
  valor numeric(12,2) not null default 0,   -- sempre positivo; sinal vem do tipo
  origem_tipo text, origem_id uuid,
  created_at timestamptz default now()
);

-- ============================================================
-- PDV / VENDAS
-- ============================================================
create table if not exists vendas (
  id uuid primary key default gen_random_uuid(),
  codigo text unique,
  data timestamptz default now(),
  cliente_id uuid references clientes(id) on delete set null,
  cliente_nome text,
  operador text,
  subtotal numeric(12,2) default 0,
  desconto numeric(12,2) default 0,
  total numeric(12,2) default 0,
  forma_pagamento text,
  cupom text,
  status venda_status default 'finalizada',
  created_at timestamptz default now()
);

create table if not exists venda_itens (
  id uuid primary key default gen_random_uuid(),
  venda_id uuid references vendas(id) on delete cascade,
  produto_id uuid references produtos(id) on delete set null,
  produto_nome text,
  qtd numeric(12,2) default 1,
  preco_unit numeric(12,2) default 0,
  subtotal numeric(12,2) default 0
);

-- ============================================================
-- QUALIDADE / RETRABALHO
-- ============================================================
create table if not exists retrabalhos (
  id uuid primary key default gen_random_uuid(),
  codigo text unique,
  op_id uuid references ordens_producao(id) on delete set null,
  op_codigo text,
  cliente_nome text, empresa text, avatar text,
  produto text,
  causa text,
  detalhe text,
  responsavel text,
  detectado_em detectado_em,
  custo numeric(12,2) default 0,
  material_perdido text,
  horas numeric(6,2) default 0,
  status retrabalho_status default 'Aberto',
  data timestamptz default now(),
  reincidente boolean default false,
  lancamento_id uuid,
  created_at timestamptz default now(), updated_at timestamptz default now()
);

create table if not exists controle_qualidade (
  id uuid primary key default gen_random_uuid(),
  op_id uuid references ordens_producao(id) on delete set null,
  op_codigo text,
  item text,
  resultado qc_resultado,
  motivo text, inspetor text, hora text,
  created_at timestamptz default now()
);

-- ============================================================
-- CRM / WHATSAPP
-- ============================================================
create table if not exists conversas (
  id uuid primary key default gen_random_uuid(),
  codigo text unique,
  nome text, empresa text,
  cliente_id uuid references clientes(id) on delete set null,
  avatar text,
  ultima text, hora text,
  nao_lidas int default 0,
  status conversa_status default 'offline',
  funil funil_whats default 'Novo Lead',
  created_at timestamptz default now(), updated_at timestamptz default now()
);

create table if not exists mensagens (
  id uuid primary key default gen_random_uuid(),
  conversa_id uuid references conversas(id) on delete cascade,
  de text check (de in ('cliente','eu')),
  txt text,
  hora text,
  tipo msg_tipo default 'texto',
  ordem int default 0,
  created_at timestamptz default now()
);

-- ============================================================
-- MARKETING
-- ============================================================
create table if not exists mkt_canais (
  id uuid primary key default gen_random_uuid(),
  canal text, leads int, conversoes int, investimento numeric(12,2), cor text, icon text,
  created_at timestamptz default now(), updated_at timestamptz default now()
);
create table if not exists mkt_campanhas (
  id uuid primary key default gen_random_uuid(),
  nome text, canal text, status text, alcance int, leads int, roi numeric(6,2),
  created_at timestamptz default now(), updated_at timestamptz default now()
);
create table if not exists mkt_leads (
  id uuid primary key default gen_random_uuid(),
  dia text, leads int,
  created_at timestamptz default now()
);

-- ============================================================
-- CONFIG / INSIGHTS / AUTOMAÇÃO
-- ============================================================
create table if not exists insights_ia (
  id uuid primary key default gen_random_uuid(),
  nivel text check (nivel in ('positivo','atencao','critico','dica')),
  txt text,
  ordem int default 0,
  created_at timestamptz default now()
);
create table if not exists metas (
  id uuid primary key default gen_random_uuid(),
  nome text, meta numeric(14,2), cor text, ordem int default 0,
  created_at timestamptz default now(), updated_at timestamptz default now()
);
create table if not exists automacao_planilhas (
  id uuid primary key default gen_random_uuid(),
  nome text, icon text, descricao text, subst text, status text, registros int,
  created_at timestamptz default now(), updated_at timestamptz default now()
);
create table if not exists empresa_config (
  id int primary key default 1,
  razao_social text, cnpj text, whatsapp text, email text, endereco text,
  updated_at timestamptz default now(),
  constraint singleton_empresa check (id = 1)
);

-- ============================================================
-- TRIGGERS de manutenção
-- ============================================================
-- updated_at em todas as tabelas que têm a coluna
do $$
declare t text;
begin
  for t in
    select table_name from information_schema.columns
    where table_schema='public' and column_name='updated_at'
  loop
    execute format('drop trigger if exists trg_touch_%1$I on %1$I', t);
    execute format('create trigger trg_touch_%1$I before update on %1$I for each row execute function set_updated_at()', t);
  end loop;
end $$;

-- saldo de estoque a partir das movimentações
create or replace function recompute_estoque_saldo(p_estoque uuid) returns void language plpgsql as $$
begin
  update estoque e set atual = coalesce((
    select sum(case m.tipo when 'Entrada' then m.qtd when 'Saída' then -m.qtd else m.qtd end)
    from estoque_movimentacoes m where m.estoque_id = p_estoque
  ),0)
  where e.id = p_estoque;
end $$;

create or replace function trg_estoque_saldo_fn() returns trigger language plpgsql as $$
begin
  if (tg_op = 'DELETE') then perform recompute_estoque_saldo(old.estoque_id); return old; end if;
  perform recompute_estoque_saldo(new.estoque_id);
  if (tg_op = 'UPDATE' and new.estoque_id is distinct from old.estoque_id) then
    perform recompute_estoque_saldo(old.estoque_id);
  end if;
  return new;
end $$;
drop trigger if exists trg_estoque_saldo on estoque_movimentacoes;
create trigger trg_estoque_saldo after insert or update or delete on estoque_movimentacoes
  for each row execute function trg_estoque_saldo_fn();

-- histórico de orçamento em mudança de status
create or replace function trg_orc_historico_fn() returns trigger language plpgsql as $$
begin
  if (new.status is distinct from old.status) then
    insert into orcamento_historico(orcamento_id, quando, evento)
    values (new.id, now(), 'Status alterado para ' || new.status);
  end if;
  return new;
end $$;
drop trigger if exists trg_orc_historico on orcamentos;
create trigger trg_orc_historico after update of status on orcamentos
  for each row execute function trg_orc_historico_fn();

-- retrabalho -> lançamento de despesa
create or replace function trg_retrabalho_despesa_fn() returns trigger language plpgsql as $$
declare v_lanc uuid;
begin
  if (new.custo is not null and new.custo > 0) then
    insert into financeiro_lancamentos(data, tipo, categoria, descricao, valor, origem_tipo, origem_id)
    values (current_date, 'despesa', 'Retrabalho', coalesce(new.op_codigo,'')||' '||coalesce(new.causa,''), new.custo, 'retrabalho', new.id)
    returning id into v_lanc;
    update retrabalhos set lancamento_id = v_lanc where id = new.id;
  end if;
  return new;
end $$;
drop trigger if exists trg_retrabalho_despesa on retrabalhos;
create trigger trg_retrabalho_despesa after insert on retrabalhos
  for each row execute function trg_retrabalho_despesa_fn();

-- conta paga -> lançamento no ledger (idempotente por origem_id)
create or replace function trg_conta_paga_fn() returns trigger language plpgsql as $$
declare v_tipo lancamento_tipo; v_cat text; v_desc text;
begin
  if (new.status = 'Pago' and old.status is distinct from 'Pago') then
    if tg_table_name = 'contas_receber' then v_tipo='receita'; v_cat='Recebimento'; v_desc=coalesce(new.cliente_nome,'');
    else v_tipo='despesa'; v_cat=coalesce(new.categoria,'Despesa'); v_desc=coalesce(new.descricao,''); end if;
    if not exists (select 1 from financeiro_lancamentos where origem_tipo=tg_table_name and origem_id=new.id) then
      insert into financeiro_lancamentos(data, tipo, categoria, descricao, valor, origem_tipo, origem_id)
      values (coalesce(new.pago_em,current_date), v_tipo, v_cat, v_desc, new.valor, tg_table_name, new.id);
    end if;
  end if;
  return new;
end $$;
drop trigger if exists trg_cr_paga on contas_receber;
create trigger trg_cr_paga after update of status on contas_receber for each row execute function trg_conta_paga_fn();
drop trigger if exists trg_cp_paga on contas_pagar;
create trigger trg_cp_paga after update of status on contas_pagar for each row execute function trg_conta_paga_fn();
