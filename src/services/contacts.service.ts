import { fetchJSON } from './api'
import type { Contact } from '@/types'

export const getAll = (): Promise<Contact[]> => fetchJSON('/contacts')
export const getById = (id: number): Promise<Contact> => fetchJSON(`/contacts/${id}`)
export const create = (data: Partial<Contact>): Promise<Contact> =>
  fetchJSON('/contacts', { method: 'POST', body: JSON.stringify(data) })
export const update = (data: Partial<Contact> & { id: number }): Promise<Contact> =>
  fetchJSON(`/contacts/${data.id}`, { method: 'PUT', body: JSON.stringify(data) })
export const remove = (id: number): Promise<null> =>
  fetchJSON(`/contacts/${id}`, { method: 'DELETE' })
