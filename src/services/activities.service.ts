import { fetchJSON } from './api'
import type { Activity } from '@/types'

export const getAll = (): Promise<Activity[]> => fetchJSON('/activities')
export const create = (data: Partial<Activity>): Promise<Activity> =>
  fetchJSON('/activities', { method: 'POST', body: JSON.stringify(data) })
export const update = (data: Partial<Activity> & { id: number }): Promise<Activity> =>
  fetchJSON(`/activities/${data.id}`, { method: 'PUT', body: JSON.stringify(data) })
export const remove = (id: number): Promise<null> =>
  fetchJSON(`/activities/${id}`, { method: 'DELETE' })

export const getDashboard = () => fetchJSON('/dashboard')
