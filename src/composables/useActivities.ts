import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import * as activitiesService from '@/services/activities.service'

export const ACTIVITIES_KEY = ['activities'] as const

export function useActivities() {
  return useQuery({ queryKey: [...ACTIVITIES_KEY], queryFn: activitiesService.getAll })
}

export function useCreateActivity() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: activitiesService.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [...ACTIVITIES_KEY] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export function useUpdateActivity() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: activitiesService.update,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [...ACTIVITIES_KEY] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export function useDeleteActivity() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: activitiesService.remove,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [...ACTIVITIES_KEY] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export function useDashboard() {
  return useQuery({ queryKey: ['dashboard'], queryFn: activitiesService.getDashboard })
}
