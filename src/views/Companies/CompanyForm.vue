<template>
  <form @submit.prevent="submit">
    <div class="field">
      <label>Name *</label>
      <InputText v-model="form.name" class="w-full" :class="{ 'p-invalid': errors.name }" data-testid="company-name" />
      <small class="p-error" v-if="errors.name">{{ errors.name }}</small>
    </div>
    <div class="field">
      <label>Industry</label>
      <InputText v-model="form.industry" class="w-full" />
    </div>
    <div class="field">
      <label>Website</label>
      <InputText v-model="form.website" class="w-full" />
    </div>
    <div class="field">
      <label>Phone</label>
      <InputText v-model="form.phone" class="w-full" />
    </div>
    <div class="field">
      <label>Address</label>
      <InputText v-model="form.address" class="w-full" />
    </div>
    <div class="flex gap-2 justify-end mt-3">
      <Button label="Cancel" severity="secondary" @click="$emit('cancel')" type="button" />
      <Button label="Save" type="submit" :loading="isPending" />
    </div>
  </form>
</template>

<script setup lang="ts">
import { ref, reactive, watch } from 'vue'
import { useCreateCompany, useUpdateCompany } from '@/composables/useCompanies'
import type { Company } from '@/types'
import InputText from 'primevue/inputtext'
import Button from 'primevue/button'

const props = defineProps<{ company?: Company | null }>()
const emit = defineEmits<{ saved: []; cancel: [] }>()

const createCompany = useCreateCompany()
const updateCompany = useUpdateCompany()
const isPending = ref(false)

const form = reactive({ name: '', industry: '', website: '', phone: '', address: '' })
const errors = reactive({ name: '' })

watch(() => props.company, (c) => {
  if (c) { form.name = c.name; form.industry = c.industry ?? ''; form.website = c.website ?? ''; form.phone = c.phone ?? ''; form.address = c.address ?? '' }
  else { form.name = ''; form.industry = ''; form.website = ''; form.phone = ''; form.address = '' }
}, { immediate: true })

async function submit() {
  errors.name = form.name ? '' : 'Name is required'
  if (errors.name) return
  isPending.value = true
  try {
    if (props.company?.id) { await updateCompany.mutateAsync({ ...form, id: props.company.id }) }
    else { await createCompany.mutateAsync(form) }
    emit('saved')
  } finally { isPending.value = false }
}
</script>

<style scoped>
.field { margin-bottom: 1rem; }
.field label { display: block; margin-bottom: 0.25rem; font-weight: 500; font-size: 0.875rem; }
</style>
