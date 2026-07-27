-- ============================================================
-- DelePrint · 0011 · Itens do orçamento: imagem (mockup) + grade de tamanhos
-- ============================================================
alter table orcamento_itens add column if not exists imagem_url text;
alter table orcamento_itens add column if not exists grade jsonb default '[]'::jsonb;

-- Storage: bucket público para mockups
insert into storage.buckets (id, name, public) values ('mockups','mockups', true)
  on conflict (id) do update set public = true;

-- Políticas de acesso ao bucket (anon + authenticated podem tudo neste bucket)
do $$
begin
  drop policy if exists mockups_all on storage.objects;
  create policy mockups_all on storage.objects for all to anon, authenticated
    using (bucket_id = 'mockups') with check (bucket_id = 'mockups');
end $$;

-- RPC salvar_orcamento agora persiste imagem_url + grade por item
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
    insert into orcamento_itens(orcamento_id, produto_id, produto_nome, qtd, medidas, material, acabamento,
      valor_unit, area, subtotal, ordem, imagem_url, grade)
    values (v_id, nullif(it->>'produto_id','')::uuid, it->>'produto_nome', coalesce((it->>'qtd')::numeric,1),
      it->>'medidas', it->>'material', it->>'acabamento', coalesce((it->>'valor_unit')::numeric,0),
      nullif(it->>'area','')::numeric, coalesce((it->>'subtotal')::numeric,0), coalesce((it->>'ordem')::int,0),
      nullif(it->>'imagem_url',''), coalesce(it->'grade','[]'::jsonb));
    v_total := v_total + coalesce((it->>'subtotal')::numeric,0);
  end loop;

  update orcamentos set valor = v_total - coalesce((payload->>'desconto')::numeric,0) + coalesce((payload->>'entrega')::numeric,0)
  where id = v_id;
  insert into orcamento_historico(orcamento_id, evento) values (v_id, 'Orçamento criado');
  return v_id;
end $$;
