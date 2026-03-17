import { computed, type Ref } from 'vue'
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import * as dealsService from '@/services/deals.service'

export const DEALS_KEY = ['deals'] as const

export function useDeals() {
  return useQuery({ queryKey: [...DEALS_KEY], queryFn: dealsService.getAll })
}

export function useDeal(id: Ref<number>) {
  return useQuery({
    queryKey: computed(() => ['deals', id.value]),
    queryFn: () => dealsService.getById(id.value),
    enabled: computed(() => !!id.value),
  })
}

export function useCreateDeal() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: dealsService.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [...DEALS_KEY] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export function useUpdateDeal() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: dealsService.update,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [...DEALS_KEY] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export function useDeleteDeal() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: dealsService.remove,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [...DEALS_KEY] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}
