<template>
  <div>
    <div class="kpi-grid" v-if="data">
      <Card data-testid="kpi-contacts">
        <template #title><i class="pi pi-users mr-2"></i>Total Contacts</template>
        <template #content><div class="kpi-value">{{ data.totalContacts }}</div></template>
      </Card>
      <Card data-testid="kpi-companies">
        <template #title><i class="pi pi-building mr-2"></i>Total Companies</template>
        <template #content><div class="kpi-value">{{ data.totalCompanies }}</div></template>
      </Card>
      <Card data-testid="kpi-open-deals">
        <template #title><i class="pi pi-briefcase mr-2"></i>Open Deals</template>
        <template #content><div class="kpi-value">{{ data.openDeals }}</div></template>
      </Card>
      <Card data-testid="kpi-deal-value">
        <template #title><i class="pi pi-dollar mr-2"></i>Total Deal Value</template>
        <template #content><div class="kpi-value">${{ data.totalDealValue.toLocaleString() }}</div></template>
      </Card>
    </div>

    <div class="dashboard-grid mt-4" v-if="data">
      <Card>
        <template #title>Deals by Stage</template>
        <template #content>
          <div data-testid="deals-chart">
            <div v-for="item in data.dealsByStage" :key="item.stage" class="stage-bar-row">
              <span class="stage-label">{{ capitalize(item.stage) }}</span>
              <div class="stage-bar-track">
                <div class="stage-bar-fill" :style="{ width: barWidth(item.count) + '%' }"></div>
              </div>
              <span class="stage-count">{{ item.count }}</span>
            </div>
          </div>
        </template>
      </Card>
      <Card>
        <template #title>Recent Activities</template>
        <template #content>
          <div data-testid="recent-activities">
            <div v-if="data.recentActivities.length === 0" class="empty-state">No activities yet</div>
            <div v-for="activity in data.recentActivities" :key="activity.id" class="activity-item">
              <i :class="activityIcon(activity.type)" class="mr-2"></i>
              <div>
                <div class="activity-subject">{{ activity.subject }}</div>
                <div class="activity-meta">{{ activity.contact_name }} · {{ formatDate(activity.due_date) }}</div>
              </div>
            </div>
          </div>
        </template>
      </Card>
    </div>
    <div v-else-if="isLoading" class="text-center p-4">Loading...</div>
  </div>
</template>

<script setup lang="ts">
import { useDashboard } from '@/composables/useActivities'
import Card from 'primevue/card'

const { data, isLoading } = useDashboard()

const maxCount = (items: { count: number }[]) => Math.max(...items.map(i => i.count), 1)
const barWidth = (count: number) => {
  if (!data.value) return 0
  return (count / maxCount(data.value.dealsByStage)) * 100
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

const activityIcons: Record<string, string> = {
  call: 'pi pi-phone', email: 'pi pi-envelope', meeting: 'pi pi-calendar',
  note: 'pi pi-file', task: 'pi pi-check-square',
}
const activityIcon = (type: string) => activityIcons[type] ?? 'pi pi-circle'

const formatDate = (d?: string) => d ? new Date(d).toLocaleDateString() : ''
</script>

<style scoped>
.kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; }
.kpi-value { font-size: 2rem; font-weight: 700; color: var(--p-primary-color); }
.dashboard-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
.stage-bar-row { display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem; }
.stage-label { width: 100px; font-size: 0.875rem; }
.stage-bar-track { flex: 1; height: 8px; background: var(--p-surface-border); border-radius: 4px; }
.stage-bar-fill { height: 100%; background: var(--p-primary-color); border-radius: 4px; transition: width 0.3s; }
.stage-count { width: 24px; text-align: right; font-size: 0.875rem; }
.activity-item { display: flex; align-items: flex-start; gap: 0.5rem; padding: 0.5rem 0; border-bottom: 1px solid var(--p-surface-border); }
.activity-subject { font-weight: 500; }
.activity-meta { font-size: 0.75rem; color: var(--p-text-muted-color); }
.empty-state { color: var(--p-text-muted-color); text-align: center; padding: 2rem; }
</style>
