-- ============================================================
-- DelePrint · 0008 · Seed Marketing / Automação / WhatsApp (informativo)
-- Idempotente. Substituível/editável depois.
-- ============================================================

-- Marketing — canais
delete from mkt_canais;
insert into mkt_canais(canal,leads,conversoes,investimento,cor,icon) values
 ('Instagram',142,38,1200,'#E1306C','📸'),
 ('WhatsApp',198,86,0,'#25D366','💬'),
 ('Google Ads',96,31,1600,'#4285F4','🔍'),
 ('Indicações',64,41,0,'#2f66f6','🤝');

delete from mkt_campanhas;
insert into mkt_campanhas(nome,canal,status,alcance,leads,roi) values
 ('Promo Banner Fim de Semana','Instagram','Ativa',8420,38,4.2),
 ('Fachadas para Comércios','Google Ads','Ativa',5210,22,5.8),
 ('Cartão + Panfleto Combo','WhatsApp','Ativa',1240,19,7.1),
 ('Black Print (encerrada)','Instagram','Encerrada',14200,96,6.4);

delete from mkt_leads;
insert into mkt_leads(dia,leads) values
 ('Seg',34),('Ter',41),('Qua',28),('Qui',52),('Sex',67),('Sáb',48),('Dom',19);

-- Automação de planilhas
delete from automacao_planilhas;
insert into automacao_planilhas(nome,icon,descricao,subst,status,registros) values
 ('Fluxo de Caixa','💰','Entradas e saídas em tempo real','Planilha Caixa 2024.xlsx','Sincronizado',1284),
 ('Controle de Estoque','📦','Saldo, mínimo e movimentações','Estoque_materiais.xlsx','Sincronizado',342),
 ('Controle de Produção','🏭','Ordens, etapas e responsáveis','Producao_OS.xlsx','Sincronizado',876),
 ('Controle de Pedidos','🧾','Status e prazos de cada pedido','Pedidos_geral.xlsx','Sincronizado',1031),
 ('Controle de Clientes','👥','Cadastro, histórico e movimentação','Clientes_cadastro.xlsx','Sincronizado',412),
 ('Orçamentos','📐','Geração e acompanhamento','Orcamentos_2024.xlsx','Sincronizado',2418),
 ('Financeiro','📊','Contas a pagar e receber','Financeiro_master.xlsx','Sincronizado',968),
 ('Metas & Indicadores','🎯','Acompanhamento de objetivos','Metas_2024.xlsx','Sincronizado',56);

-- WhatsApp — conversas + mensagens
delete from mensagens;
delete from conversas;
insert into conversas(codigo,nome,empresa,avatar,ultima,hora,nao_lidas,status,funil) values
 ('WA-1','Marcos Tavares','Hamburgueria do Marcão','MT','Fechado! Pode produzir 👍','09:42',0,'online','Fechamento'),
 ('WA-2','Juliana Prado','Clínica Vida Plena','JP','🎤 Áudio (0:34)','09:20',2,'online','Em Negociação'),
 ('WA-3','Ricardo Lemos','Auto Center Lemos','RL','Recebi o orçamento, vou analisar','Ontem',0,'offline','Orçamento Enviado'),
 ('WA-4','Camila Rocha','Boutique Camila Rocha','CR','Quero fazer cartões de visita','Ontem',1,'offline','Novo Lead'),
 ('WA-5','Anderson Couto','Construtora Couto','AC','Obrigado, ficou excelente!','Seg',0,'offline','Pós-venda');

insert into mensagens(conversa_id,de,txt,hora,tipo,ordem)
select c.id, m.de, m.txt, m.hora, m.tipo::msg_tipo, m.ordem from conversas c join (values
 ('WA-1','cliente','Oi, preciso de 3 banners pra promoção do fim de semana','09:10','texto',0),
 ('WA-1','eu','Opa Marcos! Qual o tamanho e a arte?','09:12','texto',1),
 ('WA-1','cliente','pode ser 2x1m, mando a arte agora','09:15','texto',2),
 ('WA-1','cliente','arte-promo-burger.pdf','09:16','arquivo',3),
 ('WA-1','eu','Fechou! 3x Banner 2x1m em lona 440g = R$ 390. Entrego quarta.','09:30','texto',4),
 ('WA-1','cliente','Fechado! Pode produzir 👍','09:42','texto',5),
 ('WA-2','cliente','Bom dia! A fachada já está em produção?','09:05','texto',0),
 ('WA-2','eu','Bom dia Juliana! Sim, está na etapa de impressão 🎯','09:08','texto',1),
 ('WA-2','cliente','🎤 Áudio (0:34)','09:20','audio',2),
 ('WA-3','eu','Ricardo, segue o orçamento dos adesivos perfurados','Ontem 14:00','texto',0),
 ('WA-3','eu','ORC-2416.pdf','Ontem 14:00','arquivo',1),
 ('WA-3','cliente','Recebi o orçamento, vou analisar','Ontem 14:30','texto',2),
 ('WA-4','cliente','Oi! Vi vocês no Instagram 💙','Ontem 18:10','texto',0),
 ('WA-4','cliente','Quero fazer cartões de visita','Ontem 18:11','texto',1),
 ('WA-5','cliente','As placas chegaram, ficaram excelentes!','Seg 11:00','texto',0),
 ('WA-5','eu','Que ótimo Anderson! Qualquer coisa estamos à disposição 🙌','Seg 11:05','texto',1),
 ('WA-5','cliente','Obrigado, ficou excelente!','Seg 11:06','texto',2)
) as m(cod,de,txt,hora,tipo,ordem) on c.codigo = m.cod;
