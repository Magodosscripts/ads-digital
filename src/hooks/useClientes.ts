import { useEntityList, useCreate, useUpdate, useRemove } from './entity'
import { fmtData } from '../lib/camel'

export function useClientesList() {
  return useEntityList('clientes', 'v_clientes', {
    order: { col: 'nome', asc: true },
    map: (r) => ({ ...r, desde: fmtData(r.desde), ultimaCompra: fmtData(r.ultimaCompra) }),
  })
}
export const useCreateCliente = () => useCreate('clientes', ['clientes'])
export const useUpdateCliente = () => useUpdate('clientes', ['clientes'])
export const useRemoveCliente = () => useRemove('clientes', ['clientes'])
