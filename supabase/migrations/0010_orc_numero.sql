-- ============================================================
-- DelePrint · 0010 · Numeração sequencial dos orçamentos (ORC-001...)
-- ============================================================
create sequence if not exists seq_orcamento;

-- Renumera os orçamentos existentes por ordem de criação → ORC-001, ORC-002, ...
with ordered as (
  select id, row_number() over (order by criado nulls last, created_at) as rn
  from orcamentos
)
update orcamentos o
  set codigo = 'ORC-' || lpad(ord.rn::text, 3, '0')
  from ordered ord where o.id = ord.id;

-- Próximo número continua de onde parou
select setval('seq_orcamento', greatest((select count(*) from orcamentos), 1));

-- RPC passa a gerar codigo sequencial ORC-NNN
create or replace function salvar_orcamento(payload jsonb)
returns uuid language plpgsql security definer as $$
declare v_id uuid; it jsonb; v_total numeric := 0;
begin
  insert into orcamentos(codigo, cliente_id, cliente_nome, empresa, avatar, produto, qtd, medidas, material,
    acabamento, prazo, desconto, entrega, cond_pagamento, responsavel, canal, status, validade, observacoes)
  values (
    coalesce(payload->>'codigo', 'ORC-' || lpad(nextval('seq_orcamento')::text, 3, '0')),
    (payload->>'cliente_id')::uuid, payload->>'cliente_nome', payload->>'empresa', payload->>'avatar',
    payload->>'produto', coalesce((payload->>'qtd')::int,1), payload->>'medidas', payload->>'material',
    payload->>'acabamento', payload->>'prazo',
    coalesce((payload->>'desconto')::numeric,0), coalesce((payload->>'entrega')::numeric,0),
    payload->>'cond_pagamento', payload->>'responsavel', payload->>'canal',
    coalesce((payload->>'status')::orc_status,'Orçamento'),
    coalesce((payload->>'validade')::date, current_date + 7), payload->>'observacoes'
  ) returning id into v_id;

  for it in select * from jsonb_array_elements(coalesce(payload->'itens','[]'::jsonb)) loop
    insert into orcamento_itens(orcamento_id, produto_id, produto_nome, qtd, medidas, material, acabamento, valor_unit, area, subtotal, ordem)
    values (v_id, nullif(it->>'produto_id','')::uuid, it->>'produto_nome', coalesce((it->>'qtd')::numeric,1),
      it->>'medidas', it->>'material', it->>'acabamento', coalesce((it->>'valor_unit')::numeric,0),
      nullif(it->>'area','')::numeric, coalesce((it->>'subtotal')::numeric,0), coalesce((it->>'ordem')::int,0));
    v_total := v_total + coalesce((it->>'subtotal')::numeric,0);
  end loop;

  update orcamentos set valor = v_total - coalesce((payload->>'desconto')::numeric,0) + coalesce((payload->>'entrega')::numeric,0)
  where id = v_id;
  insert into orcamento_historico(orcamento_id, evento) values (v_id, 'Orçamento criado');
  return v_id;
end $$;
