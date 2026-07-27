// Converte chaves snake_case → camelCase (para o JSX consumir sem alterações).
export function camelizeRow<T extends Record<string, any>>(row: T): any {
  const out: Record<string, any> = {}
  for (const k in row) {
    const ck = k.replace(/_([a-z0-9])/g, (_, c) => c.toUpperCase())
    out[ck] = row[k]
  }
  return out
}

// Data ISO (yyyy-mm-dd) → dd/mm/yyyy (exibição pt-BR). Passa direto se não casar.
export function fmtData(v?: string | null): string {
  if (!v) return ''
  const m = String(v).slice(0, 10).match(/^(\d{4})-(\d{2})-(\d{2})$/)
  return m ? `${m[3]}/${m[2]}/${m[1]}` : String(v)
}
