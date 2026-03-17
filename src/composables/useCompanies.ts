import { computed, type Ref } from 'vue'
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import * as companiesService from '@/services/companies.service'

export const COMPANIES_KEY = ['companies'] as const

export function useCompanies() {
  return useQuery({ queryKey: [...COMPANIES_KEY], queryFn: companiesService.getAll })
}

export function useCompany(id: Ref<number>) {
  return useQuery({
    queryKey: computed(() => ['companies', id.value]),
    queryFn: () => companiesService.getById(id.value),
    enabled: computed(() => !!id.value),
  })
}

export function useCreateCompany() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: companiesService.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: [...COMPANIES_KEY] }),
  })
}

export function useUpdateCompany() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: companiesService.update,
    onSuccess: () => qc.invalidateQueries({ queryKey: [...COMPANIES_KEY] }),
  })
}

export function useDeleteCompany() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: companiesService.remove,
    onSuccess: () => qc.invalidateQueries({ queryKey: [...COMPANIES_KEY] }),
  })
}
