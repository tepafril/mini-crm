<template>
  <div>
    <div class="page-header">
      <h2>Contacts</h2>
      <Button label="New Contact" icon="pi pi-plus" @click="showForm = true" data-testid="new-contact-btn" />
    </div>

    <Card>
      <template #content>
        <div class="mb-3">
          <InputText v-model="search" placeholder="Search contacts..." class="w-full" data-testid="contact-search" />
        </div>
        <DataTable :value="filtered" :loading="isLoading" paginator :rows="10"
          sortField="first_name" :sortOrder="1"
          data-testid="contacts-table"
          @row-click="(e) => router.push(`/contacts/${e.data.id}`)">
          <Column field="first_name" header="Name" sortable>
            <template #body="{ data }">{{ data.first_name }} {{ data.last_name }}</template>
          </Column>
          <Column field="email" header="Email" sortable />
          <Column field="phone" header="Phone" />
          <Column field="job_title" header="Job Title" />
          <Column field="company_name" header="Company" />
          <Column header="Actions" style="width: 8rem">
            <template #body="{ data }">
              <Button icon="pi pi-pencil" text size="small" @click.stop="editContact(data)" />
              <Button icon="pi pi-trash" text size="small" severity="danger" @click.stop="confirmDelete(data)" />
            </template>
          </Column>
        </DataTable>
      </template>
    </Card>

    <Dialog v-model:visible="showForm" :header="editingContact ? 'Edit Contact' : 'New Contact'" modal style="width: 500px">
      <ContactForm :contact="editingContact" @saved="onSaved" @cancel="closeForm" />
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useConfirm } from 'primevue/useconfirm'
import { useToast } from 'primevue/usetoast'
import { useContacts, useDeleteContact } from '@/composables/useContacts'
import type { Contact } from '@/types'
import Button from 'primevue/button'
import Card from 'primevue/card'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import ContactForm from './ContactForm.vue'

const router = useRouter()
const confirm = useConfirm()
const toast = useToast()
const { data: contacts, isLoading } = useContacts()
const deleteContact = useDeleteContact()

const search = ref('')
const showForm = ref(false)
const editingContact = ref<Contact | null>(null)

const filtered = computed(() => {
  if (!contacts.value) return []
  const q = search.value.toLowerCase()
  if (!q) return contacts.value
  return contacts.value.filter(c =>
    `${c.first_name} ${c.last_name}`.toLowerCase().includes(q) ||
    c.email?.toLowerCase().includes(q)
  )
})

function editContact(contact: Contact) {
  editingContact.value = contact
  showForm.value = true
}

function closeForm() {
  showForm.value = false
  editingContact.value = null
}

function onSaved() {
  closeForm()
  toast.add({ severity: 'success', summary: 'Saved', life: 3000 })
}

function confirmDelete(contact: Contact) {
  confirm.require({
    message: `Delete ${contact.first_name} ${contact.last_name}?`,
    header: 'Confirm Delete',
    icon: 'pi pi-exclamation-triangle',
    rejectLabel: 'Cancel',
    acceptLabel: 'Delete',
    accept: () => {
      deleteContact.mutate(contact.id, {
        onSuccess: () => toast.add({ severity: 'success', summary: 'Deleted', life: 3000 }),
      })
    },
  })
}
</script>

<style scoped>
.page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
</style>
