-- ============================================================
-- DelePrint · 0002 · Views derivadas
-- ============================================================

-- Estatísticas por cliente (pedidos, orçamentos, movimentado, última compra)
create or replace view v_clientes_stats as
select
  c.id as cliente_id,
  coalesce(p.qtd,0) as pedidos,
  coalesce(o.qtd,0) as orcamentos,
  coalesce(p.movimentado,0) as movimentado,
  p.ultima_compra
from clientes c
left join (
  select cliente_id, count(*) as qtd,
         sum(case when etapa='Entregue' then valor else 0 end) as movimentado,
         max(data) as ultima_compra
  from pedidos where cliente_id is not null group by cliente_id
) p on p.cliente_id = c.id
left join (
  select cliente_id, count(*) as qtd from orcamentos where cliente_id is not null group by cliente_id
) o on o.cliente_id = c.id;

-- Itens de estoque abaixo do mínimo
create or replace view v_estoque_alertas as
select * from estoque where atual < minimo;

-- Receita/despesa mensal a partir do ledger (últimos meses)
create or replace view v_financeiro_mensal as
select to_char(data,'YYYY-MM') as mes,
       sum(case when tipo='receita' then valor else 0 end) as receita,
       sum(case when tipo='despesa' then valor else 0 end) as despesa,
       sum(case when tipo='receita' then valor else -valor end) as lucro
from financeiro_lancamentos
group by 1 order by 1;

-- Despesas por categoria (centro de custos)
create or replace view v_centro_custos as
select coalesce(categoria,'Outros') as nome, sum(valor) as valor
from financeiro_lancamentos where tipo='despesa'
group by 1 order by 2 desc;
