<template>
  <div>
    <div class="page-header mb-4">
      <h2>Activities</h2>
      <Button label="New Activity" icon="pi pi-plus" @click="showForm = true" data-testid="new-activity-btn" />
    </div>

    <Card class="mb-3">
      <template #content>
        <div class="filters">
          <Select v-model="filterType" :options="typeOptions" optionLabel="label" optionValue="value" placeholder="All Types" class="filter-select" data-testid="filter-type" />
          <Select v-model="filterStatus" :options="statusOptions" optionLabel="label" optionValue="value" placeholder="All Status" class="filter-select" data-testid="filter-status" />
        </div>
      </template>
    </Card>

    <Card>
      <template #content>
        <DataTable :value="filtered" :loading="isLoading" paginator :rows="20" data-testid="activities-table">
          <Column header="Type" style="width: 80px">
            <template #body="{ data }">
              <i :class="actIcons[data.type]" :title="data.type"></i>
            </template>
          </Column>
          <Column field="subject" header="Subject" sortable />
          <Column field="contact_name" header="Contact" />
          <Column field="deal_title" header="Deal" />
          <Column field="due_date" header="Due Date" sortable>
            <template #body="{ data }">{{ data.due_date ? formatDate(data.due_date) : '—' }}</template>
          </Column>
          <Column header="Status" style="width: 100px">
            <template #body="{ data }">
              <ToggleButton v-model="data.completed_bool"
                onLabel="Done" offLabel="Pending"
                @change="toggleComplete(data)"
                :data-testid="`toggle-${data.id}`" />
            </template>
          </Column>
          <Column header="Actions" style="width: 8rem">
            <template #body="{ data }">
              <Button icon="pi pi-pencil" text size="small" @click="editActivity(data)" />
              <Button icon="pi pi-trash" text size="small" severity="danger" @click="confirmDelete(data)" />
            </template>
          </Column>
        </DataTable>
      </template>
    </Card>

    <Dialog v-model:visible="showForm" :header="editingActivity ? 'Edit Activity' : 'New Activity'" modal style="width: 500px">
      <ActivityForm :activity="editingActivity" @saved="onSaved" @cancel="closeForm" />
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useConfirm } from 'primevue/useconfirm'
import { useToast } from 'primevue/usetoast'
import { useActivities, useUpdateActivity, useDeleteActivity } from '@/composables/useActivities'
import type { Activity } from '@/types'
import Button from 'primevue/button'
import Card from 'primevue/card'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Dialog from 'primevue/dialog'
import Select from 'primevue/select'
import ToggleButton from 'primevue/togglebutton'
import ActivityForm from './ActivityForm.vue'

const confirm = useConfirm()
const toast = useToast()
const { data: activities, isLoading } = useActivities()
const updateActivity = useUpdateActivity()
const deleteActivity = useDeleteActivity()

const showForm = ref(false)
const editingActivity = ref<Activity | null>(null)
const filterType = ref<string | null>(null)
const filterStatus = ref<string | null>(null)

const typeOptions = [
  { label: 'All Types', value: null },
  { label: 'Call', value: 'call' }, { label: 'Email', value: 'email' },
  { label: 'Meeting', value: 'meeting' }, { label: 'Note', value: 'note' },
  { label: 'Task', value: 'task' },
]
const statusOptions = [
  { label: 'All Status', value: null },
  { label: 'Pending', value: 'pending' },
  { label: 'Completed', value: 'completed' },
]

const actIcons: Record<string, string> = {
  call: 'pi pi-phone', email: 'pi pi-envelope', meeting: 'pi pi-calendar',
  note: 'pi pi-file', task: 'pi pi-check-square',
}

const filtered = computed(() => {
  if (!activities.value) return []
  return activities.value
    .filter(a => !filterType.value || a.type === filterType.value)
    .filter(a => {
      if (!filterStatus.value) return true
      return filterStatus.value === 'completed' ? a.completed === 1 : a.completed === 0
    })
    .map(a => ({ ...a, completed_bool: a.completed === 1 }))
})

function toggleComplete(activity: Activity & { completed_bool: boolean }) {
  updateActivity.mutate({ ...activity, completed: activity.completed_bool ? 1 : 0 })
}

function editActivity(activity: Activity) { editingActivity.value = activity; showForm.value = true }
function closeForm() { showForm.value = false; editingActivity.value = null }
function onSaved() { closeForm(); toast.add({ severity: 'success', summary: 'Saved', life: 3000 }) }

function confirmDelete(activity: Activity) {
  confirm.require({
    message: `Delete "${activity.subject}"?`, header: 'Confirm Delete', icon: 'pi pi-exclamation-triangle',
    accept: () => deleteActivity.mutate(activity.id, {
      onSuccess: () => toast.add({ severity: 'success', summary: 'Deleted', life: 3000 }),
    }),
  })
}

const formatDate = (d: string) => new Date(d).toLocaleDateString()
</script>

<style scoped>
.page-header { display: flex; justify-content: space-between; align-items: center; }
.filters { display: flex; gap: 1rem; }
.filter-select { min-width: 160px; }
</style>
