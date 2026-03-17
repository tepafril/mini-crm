<template>
  <form @submit.prevent="submit" data-testid="activity-form">
    <div class="field">
      <label>Type</label>
      <Select v-model="form.type" :options="typeOptions" optionLabel="label" optionValue="value" class="w-full" data-testid="activity-type" />
    </div>
    <div class="field">
      <label>Subject *</label>
      <InputText v-model="form.subject" class="w-full" :class="{ 'p-invalid': errors.subject }" data-testid="activity-subject" />
      <small class="p-error" v-if="errors.subject">{{ errors.subject }}</small>
    </div>
    <div class="field">
      <label>Notes</label>
      <Textarea v-model="form.notes" class="w-full" rows="3" />
    </div>
    <div class="field">
      <label>Due Date</label>
      <DatePicker v-model="form.due_date" class="w-full" showTime />
    </div>
    <div class="field">
      <label>Contact</label>
      <Select v-model="form.contact_id" :options="contacts" optionLabel="label" optionValue="value" class="w-full" placeholder="Link to contact" data-testid="activity-contact" />
    </div>
    <div class="field">
      <label>Deal</label>
      <Select v-model="form.deal_id" :options="deals" optionLabel="title" optionValue="id" class="w-full" placeholder="Link to deal" data-testid="activity-deal" />
    </div>
    <div class="flex gap-2 justify-end mt-3">
      <Button label="Cancel" severity="secondary" @click="$emit('cancel')" type="button" />
      <Button label="Save" type="submit" :loading="isPending" />
    </div>
  </form>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch } from 'vue'
import { useCreateActivity, useUpdateActivity } from '@/composables/useActivities'
import { useContacts } from '@/composables/useContacts'
import { useDeals } from '@/composables/useDeals'
import type { Activity } from '@/types'
import InputText from 'primevue/inputtext'
import Textarea from 'primevue/textarea'
import Select from 'primevue/select'
import DatePicker from 'primevue/datepicker'
import Button from 'primevue/button'

const props = defineProps<{ activity?: Activity | null }>()
const emit = defineEmits<{ saved: []; cancel: [] }>()

const createActivity = useCreateActivity()
const updateActivity = useUpdateActivity()
const { data: contactList } = useContacts()
const { data: dealList } = useDeals()
const isPending = ref(false)

const typeOptions = [
  { label: 'Call', value: 'call' }, { label: 'Email', value: 'email' },
  { label: 'Meeting', value: 'meeting' }, { label: 'Note', value: 'note' },
  { label: 'Task', value: 'task' },
]

const contacts = computed(() => contactList.value?.map(c => ({
  label: `${c.first_name} ${c.last_name}`, value: c.id
})) ?? [])

const deals = computed(() => dealList.value ?? [])

const form = reactive({
  type: 'call' as Activity['type'], subject: '', notes: '',
  due_date: null as Date | null, contact_id: null as number | null, deal_id: null as number | null,
})
const errors = reactive({ subject: '' })

watch(() => props.activity, (a) => {
  if (a) {
    form.type = a.type; form.subject = a.subject; form.notes = a.notes ?? ''
    form.due_date = a.due_date ? new Date(a.due_date) : null
    form.contact_id = a.contact_id ?? null; form.deal_id = a.deal_id ?? null
  } else {
    form.type = 'call'; form.subject = ''; form.notes = ''
    form.due_date = null; form.contact_id = null; form.deal_id = null
  }
}, { immediate: true })

async function submit() {
  errors.subject = form.subject ? '' : 'Subject is required'
  if (errors.subject) return
  isPending.value = true
  const payload = {
    ...form,
    due_date: form.due_date?.toISOString(),
  }
  try {
    if (props.activity?.id) { await updateActivity.mutateAsync({ ...payload, id: props.activity.id }) }
    else { await createActivity.mutateAsync(payload) }
    emit('saved')
  } finally { isPending.value = false }
}
</script>

<style scoped>
.field { margin-bottom: 1rem; }
.field label { display: block; margin-bottom: 0.25rem; font-weight: 500; font-size: 0.875rem; }
</style>
