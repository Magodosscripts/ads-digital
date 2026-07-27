-- Movimentações de estoque com nome do item (para a tela de Estoque)
create or replace view v_movimentacoes as
select m.*, e.nome as item
from estoque_movimentacoes m
left join estoque e on e.id = m.estoque_id
order by m.data desc;

-- Freelancers alocados (não-pool)
create or replace view v_freelancers as select * from freelancers where pool = false;
