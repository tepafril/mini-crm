import { computed, type Ref } from 'vue'
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import * as contactsService from '@/services/contacts.service'

export const CONTACTS_KEY = ['contacts'] as const

export function useContacts() {
  return useQuery({ queryKey: [...CONTACTS_KEY], queryFn: contactsService.getAll })
}

export function useContact(id: Ref<number>) {
  return useQuery({
    queryKey: computed(() => ['contacts', id.value]),
    queryFn: () => contactsService.getById(id.value),
    enabled: computed(() => !!id.value),
  })
}

export function useCreateContact() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: contactsService.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: [...CONTACTS_KEY] }),
  })
}

export function useUpdateContact() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: contactsService.update,
    onSuccess: () => qc.invalidateQueries({ queryKey: [...CONTACTS_KEY] }),
  })
}

export function useDeleteContact() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: contactsService.remove,
    onSuccess: () => qc.invalidateQueries({ queryKey: [...CONTACTS_KEY] }),
  })
}
