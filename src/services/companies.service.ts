import { fetchJSON } from './api'
import type { Company } from '@/types'

export const getAll = (): Promise<Company[]> => fetchJSON('/companies')
export const getById = (id: number): Promise<Company> => fetchJSON(`/companies/${id}`)
export const create = (data: Partial<Company>): Promise<Company> =>
  fetchJSON('/companies', { method: 'POST', body: JSON.stringify(data) })
export const update = (data: Partial<Company> & { id: number }): Promise<Company> =>
  fetchJSON(`/companies/${data.id}`, { method: 'PUT', body: JSON.stringify(data) })
export const remove = (id: number): Promise<null> =>
  fetchJSON(`/companies/${id}`, { method: 'DELETE' })
