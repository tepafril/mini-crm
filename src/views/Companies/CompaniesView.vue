<template>
  <div>
    <div class="page-header">
      <h2>Companies</h2>
      <Button label="New Company" icon="pi pi-plus" @click="showForm = true" data-testid="new-company-btn" />
    </div>
    <Card>
      <template #content>
        <div class="mb-3">
          <InputText v-model="search" placeholder="Search companies..." class="w-full" data-testid="company-search" />
        </div>
        <DataTable :value="filtered" :loading="isLoading" paginator :rows="10"
          data-testid="companies-table"
          @row-click="(e) => router.push(`/companies/${e.data.id}`)">
          <Column field="name" header="Name" sortable />
          <Column field="industry" header="Industry" sortable />
          <Column field="website" header="Website" />
          <Column field="phone" header="Phone" />
          <Column header="Actions" style="width: 8rem">
            <template #body="{ data }">
              <Button icon="pi pi-pencil" text size="small" @click.stop="editCompany(data)" />
              <Button icon="pi pi-trash" text size="small" severity="danger" @click.stop="confirmDelete(data)" />
            </template>
          </Column>
        </DataTable>
      </template>
    </Card>

    <Dialog v-model:visible="showForm" :header="editingCompany ? 'Edit Company' : 'New Company'" modal style="width: 500px">
      <CompanyForm :company="editingCompany" @saved="onSaved" @cancel="closeForm" />
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useConfirm } from 'primevue/useconfirm'
import { useToast } from 'primevue/usetoast'
import { useCompanies, useDeleteCompany } from '@/composables/useCompanies'
import type { Company } from '@/types'
import Button from 'primevue/button'
import Card from 'primevue/card'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import CompanyForm from './CompanyForm.vue'

const router = useRouter()
const confirm = useConfirm()
const toast = useToast()
const { data: companies, isLoading } = useCompanies()
const deleteCompany = useDeleteCompany()

const search = ref('')
const showForm = ref(false)
const editingCompany = ref<Company | null>(null)

const filtered = computed(() => {
  if (!companies.value) return []
  const q = search.value.toLowerCase()
  if (!q) return companies.value
  return companies.value.filter(c => c.name.toLowerCase().includes(q))
})

function editCompany(company: Company) { editingCompany.value = company; showForm.value = true }
function closeForm() { showForm.value = false; editingCompany.value = null }
function onSaved() { closeForm(); toast.add({ severity: 'success', summary: 'Saved', life: 3000 }) }
function confirmDelete(company: Company) {
  confirm.require({
    message: `Delete ${company.name}?`, header: 'Confirm Delete', icon: 'pi pi-exclamation-triangle',
    accept: () => deleteCompany.mutate(company.id, {
      onSuccess: () => toast.add({ severity: 'success', summary: 'Deleted', life: 3000 }),
    }),
  })
}
</script>

<style scoped>
.page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
</style>
