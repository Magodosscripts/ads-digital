// Tipos do banco. Placeholder permissivo (a geração automática exige Docker).
// Os tipos de linha usados nos hooks estão em src/lib/db.ts.
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  public: {
    Tables: Record<string, { Row: Record<string, any>; Insert: Record<string, any>; Update: Record<string, any> }>
    Views: Record<string, { Row: Record<string, any> }>
    Functions: Record<string, any>
    Enums: Record<string, any>
  }
}
