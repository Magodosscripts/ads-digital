-- ============================================================
-- DelePrint · 0004 · RLS — fase sem login (anon acesso total)
-- Políticas nomeadas p_anon_all_<tabela> → fáceis de dropar quando entrar auth.
-- ============================================================
do $$
declare t text;
begin
  for t in
    select table_name from information_schema.tables
    where table_schema='public' and table_type='BASE TABLE'
  loop
    execute format('alter table %I enable row level security', t);
    execute format('drop policy if exists p_anon_all_%1$s on %1$I', t);
    execute format(
      'create policy p_anon_all_%1$s on %1$I for all to anon, authenticated using (true) with check (true)', t);
  end loop;
end $$;
