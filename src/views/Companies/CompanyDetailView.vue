<template>
  <div v-if="company">
    <div class="page-header mb-4">
      <div>
        <h2>{{ company.name }}</h2>
        <p class="text-muted">{{ company.industry }}</p>
      </div>
      <div class="flex gap-2">
        <Button label="Edit" icon="pi pi-pencil" @click="showForm = true" />
        <Button label="Back" severity="secondary" @click="router.back()" />
      </div>
    </div>
    <div class="detail-grid">
      <Card>
        <template #title>Company Info</template>
        <template #content>
          <dl class="info-list">
            <dt>Website</dt><dd>{{ company.website || '—' }}</dd>
            <dt>Phone</dt><dd>{{ company.phone || '—' }}</dd>
            <dt>Address</dt><dd>{{ company.address || '—' }}</dd>
          </dl>
        </template>
      </Card>
      <div>
        <Card class="mb-3">
          <template #title>Contacts</template>
          <template #content>
            <div v-if="!company.contacts?.length" class="empty-state">No contacts</div>
            <div v-for="c in company.contacts" :key="c.id" class="linked-item">
              <RouterLink :to="`/contacts/${c.id}`">{{ c.first_name }} {{ c.last_name }}</RouterLink>
              <span class="text-muted">{{ c.job_title }}</span>
            </div>
          </template>
        </Card>
        <Card>
          <template #title>Deals</template>
          <template #content>
            <div v-if="!company.deals?.length" class="empty-state">No deals</div>
            <div v-for="d in company.deals" :key="d.id" class="linked-item">
              <RouterLink :to="`/deals/${d.id}`">{{ d.title }}</RouterLink>
              <Tag :value="d.stage" />
            </div>
          </template>
        </Card>
      </div>
    </div>
    <Dialog v-model:visible="showForm" header="Edit Company" modal style="width: 500px">
      <CompanyForm :company="company" @saved="showForm = false" @cancel="showForm = false" />
    </Dialog>
  </div>
  <div v-else-if="isLoading">Loading...</div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import { useCompany } from '@/composables/useCompanies'
import Button from 'primevue/button'
import Card from 'primevue/card'
import Tag from 'primevue/tag'
import Dialog from 'primevue/dialog'
import CompanyForm from './CompanyForm.vue'

const route = useRoute()
const router = useRouter()
const id = computed(() => Number(route.params.id))
const { data: company, isLoading } = useCompany(id)
const showForm = ref(false)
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
