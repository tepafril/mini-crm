<template>
  <div v-if="contact">
    <div class="page-header mb-4">
      <div>
        <h2>{{ contact.first_name }} {{ contact.last_name }}</h2>
        <p class="text-muted">{{ contact.job_title }} {{ contact.company_name ? '· ' + contact.company_name : '' }}</p>
      </div>
      <div class="flex gap-2">
        <Button label="Edit" icon="pi pi-pencil" @click="showForm = true" data-testid="edit-btn" />
        <Button label="Back" icon="pi pi-arrow-left" severity="secondary" @click="router.back()" />
      </div>
    </div>

    <div class="detail-grid">
      <Card>
        <template #title>Contact Info</template>
        <template #content>
          <dl class="info-list">
            <dt>Email</dt><dd>{{ contact.email || '—' }}</dd>
            <dt>Phone</dt><dd>{{ contact.phone || '—' }}</dd>
            <dt>Job Title</dt><dd>{{ contact.job_title || '—' }}</dd>
            <dt>Company</dt><dd>{{ contact.company_name || '—' }}</dd>
          </dl>
        </template>
      </Card>
      <div>
        <Card class="mb-3">
          <template #title>Linked Deals</template>
          <template #content>
            <div data-testid="linked-deals">
              <div v-if="!contact.deals?.length" class="empty-state">No deals</div>
              <div v-for="deal in contact.deals" :key="deal.id" class="linked-item">
                <RouterLink :to="`/deals/${deal.id}`">{{ deal.title }}</RouterLink>
                <Tag :value="deal.stage" />
              </div>
            </div>
          </template>
        </Card>
        <Card>
          <template #title>Linked Activities</template>
          <template #content>
            <div data-testid="linked-activities">
              <div v-if="!contact.activities?.length" class="empty-state">No activities</div>
              <div v-for="act in contact.activities" :key="act.id" class="linked-item">
                <i :class="actIcons[act.type]" class="mr-2"></i>{{ act.subject }}
              </div>
            </div>
          </template>
        </Card>
      </div>
    </div>

    <Dialog v-model:visible="showForm" header="Edit Contact" modal style="width: 500px">
      <ContactForm :contact="contact" @saved="onSaved" @cancel="showForm = false" />
    </Dialog>
  </div>
  <div v-else-if="isLoading">Loading...</div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import { useContact } from '@/composables/useContacts'
import Button from 'primevue/button'
import Card from 'primevue/card'
import Tag from 'primevue/tag'
import Dialog from 'primevue/dialog'
import ContactForm from './ContactForm.vue'

const route = useRoute()
const router = useRouter()
const id = computed(() => Number(route.params.id))
const { data: contact, isLoading } = useContact(id)
const showForm = ref(false)
const actIcons: Record<string, string> = {
  call: 'pi pi-phone', email: 'pi pi-envelope', meeting: 'pi pi-calendar',
  note: 'pi pi-file', task: 'pi pi-check-square',
}
function onSaved() { showForm.value = false }
</script>

<style scoped>
.page-header { display: flex; justify-content: space-between; align-items: flex-start; }
.detail-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
.info-list { display: grid; grid-template-columns: 1fr 2fr; gap: 0.5rem; }
.info-list dt { font-weight: 600; color: var(--p-text-muted-color); }
.linked-item { display: flex; align-items: center; justify-content: space-between; padding: 0.4rem 0; border-bottom: 1px solid var(--p-surface-border); }
.empty-state { color: var(--p-text-muted-color); padding: 1rem; text-align: center; }
.text-muted { color: var(--p-text-muted-color); }
</style>
