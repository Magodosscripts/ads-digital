import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { camelizeRow } from '../lib/camel'

type Order = { col: string; asc?: boolean }

// Lista genérica: seleciona, ordena, cameliza e (opcional) mapeia cada linha.
export function useEntityList<T = any>(
  key: string,
  from: string,
  opts: { select?: string; order?: Order; map?: (r: any) => T } = {},
) {
  return useQuery({
    queryKey: [key],
    queryFn: async () => {
      let q = supabase.from(from).select(opts.select ?? '*')
      if (opts.order) q = q.order(opts.order.col, { ascending: opts.order.asc ?? true })
      const { data, error } = await q
      if (error) throw error
      const rows = (data ?? []).map(camelizeRow)
      return (opts.map ? rows.map(opts.map) : rows) as T[]
    },
  })
}

// INSERT em `table`, invalidando as keys informadas.
export function useCreate(table: string, invalidate: string[] = []) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (row: Record<string, any>) => {
      const { data, error } = await supabase.from(table).insert(row).select().single()
      if (error) throw error
      return data
    },
    onSuccess: () => invalidate.forEach((k) => qc.invalidateQueries({ queryKey: [k] })),
  })
}

// UPDATE por id.
export function useUpdate(table: string, invalidate: string[] = []) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...patch }: { id: string } & Record<string, any>) => {
      const { data, error } = await supabase.from(table).update(patch).eq('id', id).select().single()
      if (error) throw error
      return data
    },
    onSuccess: () => invalidate.forEach((k) => qc.invalidateQueries({ queryKey: [k] })),
  })
}

// DELETE por id.
export function useRemove(table: string, invalidate: string[] = []) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from(table).delete().eq('id', id)
      if (error) throw error
      return id
    },
    onSuccess: () => invalidate.forEach((k) => qc.invalidateQueries({ queryKey: [k] })),
  })
}

// Chamada de RPC, invalidando várias keys (para fluxos multi-tabela).
export function useRpc(fn: string, invalidate: string[] = []) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (args: Record<string, any> = {}) => {
      const { data, error } = await supabase.rpc(fn, args)
      if (error) throw error
      return data
    },
    onSuccess: () => invalidate.forEach((k) => qc.invalidateQueries({ queryKey: [k] })),
  })
}
