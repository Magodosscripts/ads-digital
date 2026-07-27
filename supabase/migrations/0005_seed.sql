-- ============================================================
-- DelePrint · 0005 · Seed mínimo (validação). Idempotente por codigo.
-- Substituível pelos dados reais (import de planilhas).
-- ============================================================

-- Acabamentos
insert into acabamentos(codigo,nome,tipo,valor) values
 ('AC-00','Sem acabamento','fixo',0),('AC-01','Ilhós','m2',4),('AC-02','Ilhós + bastão','m2',9),
 ('AC-03','Bainha / solda','m2',6),('AC-04','Laminação fosca','m2',18),('AC-05','Laminação brilho','m2',16),
 ('AC-06','Recorte eletrônico','m2',22),('AC-07','Verniz localizado','fixo',45),
 ('AC-08','Estrutura metalon','fixo',380),('AC-09','Furos + cantos','fixo',25)
on conflict (codigo) do nothing;

-- Produtos
insert into produtos(codigo,nome,categoria,preco_base,unidade,custo,emoji) values
 ('P-01','Banner Lona 440g','Grande Formato',65,'m²',28,'🪧'),
 ('P-02','Faixa Promocional','Grande Formato',58,'m²',24,'🎏'),
 ('P-03','Adesivo Vinil Brilho','Adesivos',89,'m²',41,'🏷️'),
 ('P-04','Cartão de Visita 4x4','Off-set',120,'milheiro',58,'💳'),
 ('P-05','Panfleto A5 Couché','Off-set',210,'milheiro',112,'📄'),
 ('P-06','Lona Front 280g','Grande Formato',49,'m²',22,'🖼️'),
 ('P-07','Fachada ACM','Comunicação Visual',480,'m²',198,'🏢'),
 ('P-08','Placa PVC 3mm','Comunicação Visual',145,'m²',62,'🪪'),
 ('P-09','Adesivo Perfurado','Adesivos',110,'m²',53,'🪟')
on conflict (codigo) do nothing;

-- Clientes (amostra)
insert into clientes(codigo,nome,empresa,doc,whatsapp,email,cidade,desde,tag,avatar) values
 ('CL-001','Marcos Tavares','Hamburgueria do Marcão','34.221.908/0001-55','(11) 98877-1200','marcos@hb.com','São Paulo - SP','2022-03-12','VIP','MT'),
 ('CL-002','Juliana Prado','Clínica Vida Plena','21.554.330/0001-12','(11) 99654-7781','contato@vidaplena.com.br','Guarulhos - SP','2021-08-03','VIP','JP'),
 ('CL-003','Ricardo Lemos','Auto Center Lemos','18.902.114/0001-09','(11) 97712-4456','ricardo@autolemos.com','Osasco - SP','2023-01-22','Recorrente','RL')
on conflict (codigo) do nothing;

-- Fornecedores (amostra)
insert into fornecedores(codigo,nome,avatar,categoria,contato,whatsapp,email,cidade,cnpj,lead_time,avaliacao,on_time,qualidade,status,cond_pagamento,materiais,preferido) values
 ('FORN-01','Stamparia Brasil','SB','Lonas & Mídias','Sérgio Bastos','(11) 99812-4400','vendas@stampariabrasil.com.br','São Paulo - SP','12.334.221/0001-90',3,4.8,96,98,'Ativo','28 dias',array['Lona 440g','Lona Front 280g'],true),
 ('FORN-03','InkJet Supplies','IJ','Tintas & Insumos','Roberto Kimura','(11) 98123-9087','pedidos@inkjet.com.br','São Paulo - SP','33.556.778/0001-21',4,4.2,84,92,'Ativo','À vista (PIX)',array['Tinta Eco-Solvente CMYK'],false)
on conflict (codigo) do nothing;

-- Estoque (amostra) + saldo inicial via movimentação (mantém o invariante do trigger)
insert into estoque(codigo,nome,categoria,unidade,minimo,custo_unit,fornecedor_nome) values
 ('E-01','Lona 440g (rolo 1,60m)','Lonas','m',60,9.8,'Stamparia Brasil'),
 ('E-03','Chapa ACM 3mm 1,22x2,44','ACM','un',8,218,'Alumetal Distribuidora'),
 ('E-05','Tinta Eco-Solvente Ciano 1L','Tintas','L',3,165,'InkJet Supplies'),
 ('E-06','Tinta Eco-Solvente Magenta 1L','Tintas','L',3,165,'InkJet Supplies')
on conflict (codigo) do nothing;

do $$
declare r record; qtd numeric;
begin
  for r in select id, codigo from estoque where codigo in ('E-01','E-03','E-05','E-06') loop
    -- só cria saldo inicial se ainda não houver movimentação
    if not exists (select 1 from estoque_movimentacoes where estoque_id = r.id) then
      qtd := case r.codigo when 'E-01' then 38 when 'E-03' then 12 when 'E-05' then 4 when 'E-06' then 2 else 0 end;
      insert into estoque_movimentacoes(estoque_id, tipo, qtd, qtd_label, motivo, ref_tipo)
      values (r.id, 'Entrada', qtd, '+'||qtd, 'Saldo inicial', 'ajuste');
    end if;
  end loop;
end $$;

-- Metas
insert into metas(nome,meta,cor,ordem) values
 ('Receita do mês',95000,'#2f66f6',1),('Novos clientes',12,'#163dba',2),
 ('Conversão de orçamentos',75,'#598fff',3),('Pedidos entregues',40,'#0f2a6b',4)
on conflict do nothing;

-- Empresa
insert into empresa_config(id,razao_social,cnpj,whatsapp,email,endereco)
values (1,'DelePrint Comunicação Visual LTDA','48.221.905/0001-30','(11) 94744-0826','contato@deleprint.com.br','Av. das Indústrias, 1240 — São Paulo/SP')
on conflict (id) do nothing;
