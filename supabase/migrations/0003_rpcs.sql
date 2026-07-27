-- ============================================================
-- DelePrint · 0003 · RPCs (fan-out multi-tabela, atômicos, idempotentes)
-- ============================================================
create sequence if not exists seq_pedido;
create sequence if not exists seq_venda;
create sequence if not exists seq_lanc;
create sequence if not exists seq_cr;
create sequence if not exists seq_cp;

-- ---------- salvar_orcamento(payload) ----------
create or replace function salvar_orcamento(payload jsonb)
returns uuid language plpgsql security definer as $$
declare v_id uuid; it jsonb; v_total numeric := 0;
begin
  insert into orcamentos(codigo, cliente_id, cliente_nome, empresa, avatar, produto, qtd, medidas, material,
    acabamento, prazo, desconto, entrega, cond_pagamento, responsavel, canal, status, validade, observacoes)
  values (
    coalesce(payload->>'codigo','ORC-'||to_char(now(),'YYMMDDHH24MISS')),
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

-- ---------- aprovar_orcamento(orc_id) -> cria pedido (idempotente) ----------
create or replace function aprovar_orcamento(p_orc uuid)
returns uuid language plpgsql security definer as $$
declare o orcamentos; v_pedido uuid;
begin
  select * into o from orcamentos where id = p_orc for update;
  if not found then raise exception 'Orçamento não encontrado'; end if;
  if o.pedido_id is not null then return o.pedido_id; end if;

  insert into pedidos(codigo, orcamento_id, cliente_id, cliente_nome, empresa, avatar, produto, valor, prazo, etapa, prioridade)
  values ('PED-'||lpad(nextval('seq_pedido')::text,4,'0'), o.id, o.cliente_id, o.cliente_nome, o.empresa, o.avatar,
    o.produto, o.valor, current_date + 3, 'Recebido', 'Média')
  returning id into v_pedido;

  update orcamentos set status='Aprovado', pedido_id=v_pedido where id=o.id;
  return v_pedido;
end $$;

-- ---------- finalizar_venda(payload) -> venda + baixa estoque + receber + ledger ----------
create or replace function finalizar_venda(payload jsonb)
returns uuid language plpgsql security definer as $$
declare v_id uuid; it jsonb; v_estoque uuid; v_qtd numeric;
begin
  insert into vendas(codigo, cliente_id, cliente_nome, operador, subtotal, desconto, total, forma_pagamento, cupom)
  values ('PDV-'||lpad(nextval('seq_venda')::text,4,'0'),
    nullif(payload->>'cliente_id','')::uuid, payload->>'cliente_nome', payload->>'operador',
    coalesce((payload->>'subtotal')::numeric,0), coalesce((payload->>'desconto')::numeric,0),
    coalesce((payload->>'total')::numeric,0), payload->>'forma_pagamento', payload->>'cupom')
  returning id into v_id;

  for it in select * from jsonb_array_elements(coalesce(payload->'itens','[]'::jsonb)) loop
    insert into venda_itens(venda_id, produto_id, produto_nome, qtd, preco_unit, subtotal)
    values (v_id, nullif(it->>'produto_id','')::uuid, it->>'produto_nome',
      coalesce((it->>'qtd')::numeric,1), coalesce((it->>'preco_unit')::numeric,0), coalesce((it->>'subtotal')::numeric,0));
    v_estoque := nullif(it->>'estoque_id','')::uuid;
    v_qtd := coalesce((it->>'qtd')::numeric,0);
    if v_estoque is not null and v_qtd > 0 then
      insert into estoque_movimentacoes(estoque_id, tipo, qtd, qtd_label, motivo, ref_tipo, ref_id, por)
      values (v_estoque, 'Saída', v_qtd, '-'||v_qtd, 'Venda PDV', 'venda', v_id, payload->>'operador');
    end if;
  end loop;

  -- venda à vista: conta a receber já paga + lançamento de receita
  insert into contas_receber(codigo, cliente_id, cliente_nome, valor, venc, status, metodo, origem_tipo, origem_id, pago_em)
  values ('CR-'||lpad(nextval('seq_cr')::text,4,'0'), nullif(payload->>'cliente_id','')::uuid, payload->>'cliente_nome',
    coalesce((payload->>'total')::numeric,0), current_date, 'Pago', payload->>'forma_pagamento', 'venda', v_id, current_date);
  insert into financeiro_lancamentos(codigo, data, tipo, categoria, descricao, valor, origem_tipo, origem_id)
  values ('LC-'||lpad(nextval('seq_lanc')::text,5,'0'), current_date, 'receita', 'Vendas',
    'Venda PDV '||coalesce(payload->>'cliente_nome','avulso'), coalesce((payload->>'total')::numeric,0), 'venda', v_id);
  return v_id;
end $$;

-- ---------- baixar_consumo_op(op_id) (idempotente via baixado) ----------
create or replace function baixar_consumo_op(p_op uuid)
returns int language plpgsql security definer as $$
declare c op_consumo; n int := 0;
begin
  for c in select * from op_consumo where op_id = p_op and baixado = false and estoque_id is not null loop
    insert into estoque_movimentacoes(estoque_id, tipo, qtd, qtd_label, motivo, ref_tipo, ref_id)
    values (c.estoque_id, 'Saída', coalesce(c.qtd_num,0), c.qtd, 'Consumo OP', 'op', p_op);
    update op_consumo set baixado = true where id = c.id;
    n := n + 1;
  end loop;
  return n;
end $$;

-- ---------- receber_pedido_compra(pc_id, itens) -> entrada estoque + conta a pagar ----------
create or replace function receber_pedido_compra(p_pc uuid, p_itens jsonb default '[]'::jsonb)
returns uuid language plpgsql security definer as $$
declare pc pedidos_compra; it jsonb; v_conta uuid;
begin
  select * into pc from pedidos_compra where id = p_pc for update;
  if not found then raise exception 'Pedido de compra não encontrado'; end if;
  if pc.status = 'Recebido' then return pc.conta_pagar_id; end if;

  for it in select * from jsonb_array_elements(coalesce(p_itens,'[]'::jsonb)) loop
    if nullif(it->>'estoque_id','') is not null then
      insert into estoque_movimentacoes(estoque_id, tipo, qtd, qtd_label, motivo, ref_tipo, ref_id)
      values ((it->>'estoque_id')::uuid, 'Entrada', coalesce((it->>'qtd')::numeric,0), '+'||(it->>'qtd'),
        'Recebimento '||pc.codigo, 'compra', p_pc);
      update estoque set ultima_entrada = current_date where id = (it->>'estoque_id')::uuid;
    end if;
  end loop;

  insert into contas_pagar(codigo, descricao, valor, venc, status, categoria, fornecedor_id, origem_tipo, origem_id)
  values ('CP-'||lpad(nextval('seq_cp')::text,4,'0'), 'Compra '||pc.codigo||' — '||coalesce(pc.fornecedor_nome,''),
    pc.valor, current_date + 28, 'Em aberto', 'Insumos', pc.fornecedor_id, 'compra', p_pc)
  returning id into v_conta;

  update pedidos_compra set status='Recebido', recebido_em=now(), conta_pagar_id=v_conta where id=p_pc;
  return v_conta;
end $$;
