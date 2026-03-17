<template>
  <form @submit.prevent="submit" data-testid="deal-form">
    <div class="field">
      <label>Title *</label>
      <InputText v-model="form.title" class="w-full" :class="{ 'p-invalid': errors.title }" data-testid="deal-title" />
      <small class="p-error" v-if="errors.title">{{ errors.title }}</small>
    </div>
    <div class="field">
      <label>Value ($)</label>
      <InputNumber v-model="form.value" class="w-full" :min="0" data-testid="deal-value" />
    </div>
    <div class="field">
      <label>Stage</label>
      <Select v-model="form.stage" :options="stages" class="w-full" data-testid="deal-stage" />
    </div>
    <div class="field">
      <label>Contact</label>
      <Select v-model="form.contact_id" :options="contacts" optionLabel="label" optionValue="value" class="w-full" placeholder="Select contact" data-testid="deal-contact" />
    </div>
    <div class="field">
      <label>Company</label>
      <Select v-model="form.company_id" :options="companies" optionLabel="name" optionValue="id" class="w-full" placeholder="Select company" data-testid="deal-company" />
    </div>
    <div class="field">
      <label>Close Date</label>
      <DatePicker v-model="form.close_date" class="w-full" dateFormat="yy-mm-dd" data-testid="deal-close-date" />
    </div>
    <div class="flex gap-2 justify-end mt-3">
      <Button label="Cancel" severity="secondary" @click="$emit('cancel')" type="button" />
      <Button label="Save" type="submit" :loading="isPending" />
    </div>
  </form>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch } from 'vue'
import { useCreateDeal, useUpdateDeal } from '@/composables/useDeals'
import { useContacts } from '@/composables/useContacts'
import { useCompanies } from '@/composables/useCompanies'
import type { Deal } from '@/types'
import InputText from 'primevue/inputtext'
import InputNumber from 'primevue/inputnumber'
import Select from 'primevue/select'
import DatePicker from 'primevue/datepicker'
import Button from 'primevue/button'

const props = defineProps<{ deal?: Deal | null }>()
const emit = defineEmits<{ saved: []; cancel: [] }>()

const createDeal = useCreateDeal()
const updateDeal = useUpdateDeal()
const { data: contactList } = useContacts()
const { data: companyList } = useCompanies()
const isPending = ref(false)

const stages = ['lead', 'qualified', 'proposal', 'negotiation', 'won', 'lost']

const contacts = computed(() => contactList.value?.map(c => ({
  label: `${c.first_name} ${c.last_name}`, value: c.id
})) ?? [])

const companies = computed(() => companyList.value ?? [])

const form = reactive({
  title: '', value: 0 as number, stage: 'lead', contact_id: null as number | null,
  company_id: null as number | null, close_date: null as Date | null,
})
const errors = reactive({ title: '' })

watch(() => props.deal, (d) => {
  if (d) {
    form.title = d.title; form.value = d.value; form.stage = d.stage
    form.contact_id = d.contact_id ?? null; form.company_id = d.company_id ?? null
    form.close_date = d.close_date ? new Date(d.close_date) : null
  } else {
    form.title = ''; form.value = 0; form.stage = 'lead'
    form.contact_id = null; form.company_id = null; form.close_date = null
  }
}, { immediate: true })

async function submit() {
  errors.title = form.title ? '' : 'Title is required'
  if (errors.title) return
  isPending.value = true
  const payload = {
    ...form,
    close_date: form.close_date ? form.close_date.toISOString().split('T')[0] : undefined,
  }
  try {
    if (props.deal?.id) { await updateDeal.mutateAsync({ ...payload, id: props.deal.id }) }
    else { await createDeal.mutateAsync(payload) }
    emit('saved')
  } finally { isPending.value = false }
}
</script>

<style scoped>
.field { margin-bottom: 1rem; }
.field label { display: block; margin-bottom: 0.25rem; font-weight: 500; font-size: 0.875rem; }
</style>
