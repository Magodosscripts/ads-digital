-- Clientes enriquecidos (com stats derivados)
create or replace view v_clientes as
select c.*,
  coalesce(s.pedidos,0) as pedidos,
  coalesce(s.orcamentos,0) as orcamentos,
  coalesce(s.movimentado,0) as movimentado,
  s.ultima_compra
from clientes c
left join v_clientes_stats s on s.cliente_id = c.id;
