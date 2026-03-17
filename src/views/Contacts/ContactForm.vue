<template>
  <form @submit.prevent="submit" data-testid="contact-form">
    <div class="field">
      <label>First Name *</label>
      <InputText v-model="form.first_name" class="w-full" :class="{ 'p-invalid': errors.first_name }" data-testid="first-name" />
      <small class="p-error" v-if="errors.first_name">{{ errors.first_name }}</small>
    </div>
    <div class="field">
      <label>Last Name *</label>
      <InputText v-model="form.last_name" class="w-full" :class="{ 'p-invalid': errors.last_name }" data-testid="last-name" />
      <small class="p-error" v-if="errors.last_name">{{ errors.last_name }}</small>
    </div>
    <div class="field">
      <label>Email</label>
      <InputText v-model="form.email" type="email" class="w-full" :class="{ 'p-invalid': errors.email }" data-testid="email" />
      <small class="p-error" v-if="errors.email">{{ errors.email }}</small>
    </div>
    <div class="field">
      <label>Phone</label>
      <InputText v-model="form.phone" class="w-full" data-testid="phone" />
    </div>
    <div class="field">
      <label>Job Title</label>
      <InputText v-model="form.job_title" class="w-full" data-testid="job-title" />
    </div>
    <div class="field">
      <label>Company</label>
      <Select v-model="form.company_id" :options="companies" optionLabel="name" optionValue="id" class="w-full" placeholder="Select company" data-testid="company-select" />
    </div>
    <div class="flex gap-2 justify-end mt-3">
      <Button label="Cancel" severity="secondary" @click="$emit('cancel')" type="button" />
      <Button label="Save" type="submit" :loading="isPending" data-testid="save-btn" />
    </div>
  </form>
</template>

<script setup lang="ts">
import { ref, reactive, watch } from 'vue'
import { useCreateContact, useUpdateContact } from '@/composables/useContacts'
import { useCompanies } from '@/composables/useCompanies'
import type { Contact } from '@/types'
import InputText from 'primevue/inputtext'
import Select from 'primevue/select'
import Button from 'primevue/button'

const props = defineProps<{ contact?: Contact | null }>()
const emit = defineEmits<{ saved: []; cancel: [] }>()

const { data: companies } = useCompanies()
const createContact = useCreateContact()
const updateContact = useUpdateContact()
const isPending = ref(false)

const form = reactive({
  first_name: '', last_name: '', email: '', phone: '', job_title: '', company_id: null as number | null,
})
const errors = reactive({ first_name: '', last_name: '', email: '' })

watch(() => props.contact, (c) => {
  if (c) {
    form.first_name = c.first_name; form.last_name = c.last_name
    form.email = c.email ?? ''; form.phone = c.phone ?? ''
    form.job_title = c.job_title ?? ''; form.company_id = c.company_id ?? null
  } else {
    form.first_name = ''; form.last_name = ''; form.email = ''
    form.phone = ''; form.job_title = ''; form.company_id = null
  }
}, { immediate: true })

function validate() {
  errors.first_name = form.first_name ? '' : 'First name is required'
  errors.last_name = form.last_name ? '' : 'Last name is required'
  errors.email = ''
  if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
    errors.email = 'Invalid email format'
  }
  return !errors.first_name && !errors.last_name && !errors.email
}

async function submit() {
  if (!validate()) return
  isPending.value = true
  try {
    if (props.contact?.id) {
      await updateContact.mutateAsync({ ...form, id: props.contact.id })
    } else {
      await createContact.mutateAsync(form)
    }
    emit('saved')
  } finally {
    isPending.value = false
  }
}
</script>

<style scoped>
.field { margin-bottom: 1rem; }
.field label { display: block; margin-bottom: 0.25rem; font-weight: 500; font-size: 0.875rem; }
</style>
