<template>
  <div>
    <div class="page-header mb-4">
      <h2>Deals</h2>
      <Button label="New Deal" icon="pi pi-plus" @click="showForm = true" data-testid="new-deal-btn" />
    </div>

    <div class="kanban-board" data-testid="kanban-board">
      <div v-for="stage in stages" :key="stage.key" class="kanban-column"
        :data-stage="stage.key"
        @dragover.prevent
        @drop="onDrop($event, stage.key)">
        <div class="column-header">
          <span class="column-title">{{ stage.label }}</span>
          <Badge :value="dealsByStage[stage.key]?.length ?? 0" />
        </div>
        <div class="column-cards">
          <div v-for="deal in dealsByStage[stage.key]" :key="deal.id"
            class="deal-card"
            draggable="true"
            :data-deal-id="deal.id"
            @dragstart="onDragStart($event, deal)"
            @click="router.push(`/deals/${deal.id}`)">
            <div class="deal-title">{{ deal.title }}</div>
            <div class="deal-meta">
              <span class="deal-value">${{ deal.value.toLocaleString() }}</span>
              <span v-if="deal.contact_name" class="deal-contact">{{ deal.contact_name }}</span>
            </div>
            <div v-if="deal.close_date" class="deal-date">
              <i class="pi pi-calendar mr-1"></i>{{ formatDate(deal.close_date) }}
            </div>
          </div>
          <div v-if="!dealsByStage[stage.key]?.length" class="empty-column">Drop deals here</div>
        </div>
      </div>
    </div>

    <Dialog v-model:visible="showForm" :header="editingDeal ? 'Edit Deal' : 'New Deal'" modal style="width: 500px">
      <DealForm :deal="editingDeal" @saved="onSaved" @cancel="closeForm" />
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from 'primevue/usetoast'
import { useDeals, useUpdateDeal } from '@/composables/useDeals'
import type { Deal } from '@/types'
import Button from 'primevue/button'
import Badge from 'primevue/badge'
import Dialog from 'primevue/dialog'
import DealForm from './DealForm.vue'

const router = useRouter()
const toast = useToast()
const { data: deals, isLoading } = useDeals()
const updateDeal = useUpdateDeal()

const showForm = ref(false)
const editingDeal = ref<Deal | null>(null)
let draggingDeal: Deal | null = null

const stages = [
  { key: 'lead', label: 'Lead' },
  { key: 'qualified', label: 'Qualified' },
  { key: 'proposal', label: 'Proposal' },
  { key: 'negotiation', label: 'Negotiation' },
  { key: 'won', label: 'Won' },
  { key: 'lost', label: 'Lost' },
]

const dealsByStage = computed(() => {
  const grouped: Record<string, Deal[]> = {}
  stages.forEach(s => grouped[s.key] = [])
  deals.value?.forEach(d => {
    if (grouped[d.stage]) grouped[d.stage].push(d)
    else grouped[d.stage] = [d]
  })
  return grouped
})

function onDragStart(e: DragEvent, deal: Deal) {
  draggingDeal = deal
  e.dataTransfer?.setData('text/plain', String(deal.id))
}

function onDrop(e: DragEvent, stage: string) {
  if (!draggingDeal || draggingDeal.stage === stage) return
  updateDeal.mutate({ ...draggingDeal, stage: stage as Deal['stage'] }, {
    onSuccess: () => toast.add({ severity: 'info', summary: `Moved to ${stage}`, life: 2000 }),
  })
  draggingDeal = null
}

function closeForm() { showForm.value = false; editingDeal.value = null }
function onSaved() { closeForm(); toast.add({ severity: 'success', summary: 'Saved', life: 3000 }) }
const formatDate = (d: string) => new Date(d).toLocaleDateString()
</script>

<style scoped>
.page-header { display: flex; justify-content: space-between; align-items: center; }
.kanban-board { display: flex; gap: 1rem; overflow-x: auto; padding-bottom: 1rem; }
.kanban-column {
  min-width: 220px; flex: 1;
  background: var(--p-surface-card);
  border: 1px solid var(--p-surface-border);
  border-radius: 8px;
  display: flex; flex-direction: column;
}
.column-header {
  display: flex; justify-content: space-between; align-items: center;
  padding: 0.75rem 1rem;
  border-bottom: 1px solid var(--p-surface-border);
  font-weight: 600;
}
.column-cards { padding: 0.5rem; flex: 1; min-height: 100px; }
.deal-card {
  background: var(--p-surface-ground);
  border: 1px solid var(--p-surface-border);
  border-radius: 6px;
  padding: 0.75rem;
  margin-bottom: 0.5rem;
  cursor: pointer;
  transition: box-shadow 0.15s;
}
.deal-card:hover { box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
.deal-title { font-weight: 600; margin-bottom: 0.25rem; }
.deal-meta { display: flex; justify-content: space-between; font-size: 0.8rem; color: var(--p-text-muted-color); }
.deal-value { color: var(--p-primary-color); font-weight: 500; }
.deal-date { font-size: 0.75rem; color: var(--p-text-muted-color); margin-top: 0.25rem; }
.empty-column { text-align: center; color: var(--p-text-muted-color); padding: 1rem; font-size: 0.875rem; }
</style>
