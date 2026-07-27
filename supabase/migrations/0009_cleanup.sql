-- ============================================================
-- DelePrint · 0009 · Remove dados simulados/semeados.
-- Mantém APENAS os dados reais importados (IMP-*, CLI-*, origem 'import').
-- ============================================================

-- WhatsApp (removido do sistema)
delete from mensagens;
delete from conversas;

-- Marketing e Automação (semeados)
delete from mkt_canais;
delete from mkt_campanhas;
delete from mkt_leads;
delete from automacao_planilhas;

-- Metas simuladas
delete from metas;

-- Catálogo/estoque/fornecedores/clientes de exemplo (seed 0005)
delete from acabamentos;
delete from produtos where codigo like 'P-%';
delete from estoque where codigo in ('E-01','E-03','E-05','E-06');  -- movimentações caem em cascata
delete from fornecedores where codigo in ('FORN-01','FORN-03');
delete from clientes where codigo in ('CL-001','CL-002','CL-003');
delete from clientes where codigo like 'SMOKE-%';

-- Encurta o "nome" (produto) dos orçamentos importados (estava enorme)
update orcamentos
  set produto = case when length(coalesce(produto,'')) > 46 then left(produto,45) || '…' else produto end
  where codigo like 'IMP-%';
