import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY as string

if (!url || !anon) {
  // Falha explícita em dev caso as variáveis não estejam configuradas
  console.error('[DelePrint] VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY ausentes no .env.local')
}

// Cliente único (singleton) para todo o app — nunca instanciar por componente.
// Sem generic de Database: tipagem frouxa (any) proposital nesta fase.
export const supabase = createClient(url, anon, {
  auth: { persistSession: true, autoRefreshToken: true },
})
