<template>
  <div v-if="deal">
    <div class="page-header mb-4">
      <div>
        <h2>{{ deal.title }}</h2>
        <p class="text-muted">{{ deal.stage }} · ${{ deal.value.toLocaleString() }}</p>
      </div>
      <div class="flex gap-2">
        <Button label="Edit" icon="pi pi-pencil" @click="showForm = true" />
        <Button label="Back" severity="secondary" @click="router.back()" />
      </div>
    </div>
    <div class="detail-grid">
      <Card>
        <template #title>Deal Info</template>
        <template #content>
          <dl class="info-list">
            <dt>Stage</dt><dd><Tag :value="deal.stage" /></dd>
            <dt>Value</dt><dd>${{ deal.value.toLocaleString() }}</dd>
            <dt>Contact</dt><dd>{{ deal.contact_name || '—' }}</dd>
            <dt>Company</dt><dd>{{ deal.company_name || '—' }}</dd>
            <dt>Close Date</dt><dd>{{ deal.close_date ? formatDate(deal.close_date) : '—' }}</dd>
          </dl>
        </template>
      </Card>
      <Card>
        <template #title>Activities</template>
        <template #content>
          <div data-testid="deal-activities">
            <div v-if="!deal.activities?.length" class="empty-state">No activities</div>
            <div v-for="act in deal.activities" :key="act.id" class="linked-item">
              <i :class="actIcons[act.type]" class="mr-2"></i>{{ act.subject }}
            </div>
          </div>
        </template>
      </Card>
    </div>
    <Dialog v-model:visible="showForm" header="Edit Deal" modal style="width: 500px">
      <DealForm :deal="deal" @saved="showForm = false" @cancel="showForm = false" />
    </Dialog>
  </div>
  <div v-else-if="isLoading">Loading...</div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useDeal } from '@/composables/useDeals'
import Button from 'primevue/button'
import Card from 'primevue/card'
import Tag from 'primevue/tag'
import Dialog from 'primevue/dialog'
import DealForm from './DealForm.vue'

const route = useRoute()
const router = useRouter()
const id = computed(() => Number(route.params.id))
const { data: deal, isLoading } = useDeal(id)
const showForm = ref(false)
const actIcons: Record<string, string> = {
  call: 'pi pi-phone', email: 'pi pi-envelope', meeting: 'pi pi-calendar',
  note: 'pi pi-file', task: 'pi pi-check-square',
}
const formatDate = (d: string) => new Date(d).toLocaleDateString()
</script>

<style scoped>
.page-header { display: flex; justify-content: space-between; align-items: flex-start; }
.detail-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
.info-list { display: grid; grid-template-columns: 1fr 2fr; gap: 0.5rem; align-items: center; }
.info-list dt { font-weight: 600; color: var(--p-text-muted-color); }
.linked-item { padding: 0.4rem 0; border-bottom: 1px solid var(--p-surface-border); }
.empty-state { color: var(--p-text-muted-color); padding: 1rem; text-align: center; }
.text-muted { color: var(--p-text-muted-color); }
</style>
