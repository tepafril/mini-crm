import { fetchJSON } from './api'
import type { Deal } from '@/types'

export const getAll = (): Promise<Deal[]> => fetchJSON('/deals')
export const getById = (id: number): Promise<Deal> => fetchJSON(`/deals/${id}`)
export const create = (data: Partial<Deal>): Promise<Deal> =>
  fetchJSON('/deals', { method: 'POST', body: JSON.stringify(data) })
export const update = (data: Partial<Deal> & { id: number }): Promise<Deal> =>
  fetchJSON(`/deals/${data.id}`, { method: 'PUT', body: JSON.stringify(data) })
export const remove = (id: number): Promise<null> =>
  fetchJSON(`/deals/${id}`, { method: 'DELETE' })
