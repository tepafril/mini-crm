<template>
  <div class="layout-wrapper" :class="{ 'layout-sidebar-collapsed': sidebarCollapsed }">
    <nav class="layout-sidebar" data-testid="sidebar">
      <div class="sidebar-header">
        <span v-if="!sidebarCollapsed" class="sidebar-logo">Mini CRM</span>
        <Button icon="pi pi-bars" text severity="secondary" @click="sidebarCollapsed = !sidebarCollapsed" class="collapse-btn" aria-label="Toggle sidebar" />
      </div>
      <ul class="sidebar-nav">
        <li v-for="item in navItems" :key="item.to">
          <RouterLink :to="item.to" class="nav-item" :class="{ active: isActive(item.to) }" :title="item.label">
            <i :class="item.icon" class="nav-icon"></i>
            <span v-if="!sidebarCollapsed" class="nav-label">{{ item.label }}</span>
          </RouterLink>
        </li>
      </ul>
    </nav>
    <div class="layout-main">
      <header class="layout-topbar">
        <span class="topbar-title" data-testid="page-title">{{ pageTitle }}</span>
      </header>
      <main class="layout-content">
        <RouterView />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import Button from 'primevue/button'

const sidebarCollapsed = ref(false)
const route = useRoute()

const navItems = [
  { label: 'Dashboard',  icon: 'pi pi-home',      to: '/' },
  { label: 'Contacts',   icon: 'pi pi-users',     to: '/contacts' },
  { label: 'Companies',  icon: 'pi pi-building',  to: '/companies' },
  { label: 'Deals',      icon: 'pi pi-briefcase', to: '/deals' },
  { label: 'Activities', icon: 'pi pi-calendar',  to: '/activities' },
]

const pageTitles: Record<string, string> = {
  'dashboard': 'Dashboard',
  'contacts': 'Contacts',
  'contact-detail': 'Contact Detail',
  'companies': 'Companies',
  'company-detail': 'Company Detail',
  'deals': 'Deals',
  'deal-detail': 'Deal Detail',
  'activities': 'Activities',
}

const pageTitle = computed(() => pageTitles[String(route.name)] ?? 'Mini CRM')

function isActive(to: string) {
  if (to === '/') return route.path === '/'
  return route.path.startsWith(to)
}
</script>

<style scoped>
.layout-wrapper {
  display: flex;
  min-height: 100vh;
  background: var(--p-surface-ground);
}
.layout-sidebar {
  width: 240px;
  background: var(--p-surface-card);
  border-right: 1px solid var(--p-surface-border);
  display: flex;
  flex-direction: column;
  transition: width 0.2s;
  flex-shrink: 0;
}
.layout-sidebar-collapsed .layout-sidebar {
  width: 64px;
}
.sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem;
  border-bottom: 1px solid var(--p-surface-border);
}
.sidebar-logo {
  font-weight: 700;
  font-size: 1.1rem;
  color: var(--p-primary-color);
}
.collapse-btn {
  margin-left: auto;
}
.sidebar-nav {
  list-style: none;
  padding: 0.5rem 0;
  margin: 0;
  flex: 1;
}
.nav-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  text-decoration: none;
  color: var(--p-text-color);
  border-radius: 6px;
  margin: 2px 8px;
  transition: background 0.15s;
}
.nav-item:hover {
  background: var(--p-surface-hover);
}
.nav-item.active {
  background: var(--p-primary-50);
  color: var(--p-primary-color);
  font-weight: 600;
}
.nav-icon {
  font-size: 1.1rem;
  width: 20px;
  text-align: center;
}
.layout-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.layout-topbar {
  height: 56px;
  background: var(--p-surface-card);
  border-bottom: 1px solid var(--p-surface-border);
  display: flex;
  align-items: center;
  padding: 0 1.5rem;
}
.topbar-title {
  font-size: 1.2rem;
  font-weight: 600;
}
.layout-content {
  padding: 1.5rem;
  flex: 1;
}
</style>
