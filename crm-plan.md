# Mini CRM App — Project Plan

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Vue 3 (Composition API) |
| UI Library | PrimeVue 4 + PrimeIcons |
| State / Server State | TanStack Query (Vue Query) |
| Database | SQLite via `better-sqlite3` (Node) |
| Backend | Electron (main process) or Express (local server) |
| Routing | Vue Router 4 |
| Testing (E2E) | Playwright |
| Build Tool | Vite |
| Language | TypeScript |

> **Offline-first approach:** SQLite is accessed through a local Electron main process (IPC bridge) or a bundled Express server running on localhost. No internet required.

---

## Project Structure

```
mini-crm/
├── electron/                   # Electron main process (optional)
│   ├── main.ts
│   ├── preload.ts
│   └── db/
│       ├── database.ts         # better-sqlite3 connection
│       ├── migrations/
│       │   └── 001_init.sql
│       └── repositories/
│           ├── contacts.repo.ts
│           ├── companies.repo.ts
│           ├── deals.repo.ts
│           └── activities.repo.ts
├── src/
│   ├── main.ts
│   ├── App.vue
│   ├── router/
│   │   └── index.ts
│   ├── layouts/
│   │   └── AdminLayout.vue     # Sidebar + topbar shell
│   ├── components/
│   │   ├── sidebar/
│   │   │   ├── AppSidebar.vue
│   │   │   └── SidebarNavItem.vue
│   │   └── shared/
│   │       ├── DataTable.vue
│   │       ├── ConfirmDialog.vue
│   │       └── PageHeader.vue
│   ├── views/
│   │   ├── Dashboard/
│   │   │   └── DashboardView.vue
│   │   ├── Contacts/
│   │   │   ├── ContactsView.vue
│   │   │   ├── ContactDetailView.vue
│   │   │   └── ContactFormView.vue
│   │   ├── Companies/
│   │   │   ├── CompaniesView.vue
│   │   │   ├── CompanyDetailView.vue
│   │   │   └── CompanyFormView.vue
│   │   ├── Deals/
│   │   │   ├── DealsView.vue          # Kanban board
│   │   │   ├── DealDetailView.vue
│   │   │   └── DealFormView.vue
│   │   └── Activities/
│   │       ├── ActivitiesView.vue
│   │       └── ActivityFormView.vue
│   ├── composables/
│   │   ├── useContacts.ts      # TanStack Query hooks
│   │   ├── useCompanies.ts
│   │   ├── useDeals.ts
│   │   └── useActivities.ts
│   ├── services/
│   │   ├── api.ts              # IPC or HTTP bridge
│   │   ├── contacts.service.ts
│   │   ├── companies.service.ts
│   │   ├── deals.service.ts
│   │   └── activities.service.ts
│   └── types/
│       └── index.ts
├── tests/
│   └── e2e/
│       ├── playwright.config.ts
│       ├── contacts.spec.ts
│       ├── companies.spec.ts
│       ├── deals.spec.ts
│       ├── activities.spec.ts
│       ├── dashboard.spec.ts
│       └── navigation.spec.ts
├── package.json
└── vite.config.ts
```

---

## Database Schema (SQLite)

```sql
-- migrations/001_init.sql

CREATE TABLE IF NOT EXISTS companies (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  name        TEXT NOT NULL,
  industry    TEXT,
  website     TEXT,
  phone       TEXT,
  address     TEXT,
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS contacts (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  first_name  TEXT NOT NULL,
  last_name   TEXT NOT NULL,
  email       TEXT UNIQUE,
  phone       TEXT,
  job_title   TEXT,
  company_id  INTEGER REFERENCES companies(id) ON DELETE SET NULL,
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS deals (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  title       TEXT NOT NULL,
  value       REAL DEFAULT 0,
  stage       TEXT NOT NULL DEFAULT 'lead',
  -- stages: lead | qualified | proposal | negotiation | won | lost
  contact_id  INTEGER REFERENCES contacts(id) ON DELETE SET NULL,
  company_id  INTEGER REFERENCES companies(id) ON DELETE SET NULL,
  close_date  DATE,
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS activities (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  type        TEXT NOT NULL,
  -- types: call | email | meeting | note | task
  subject     TEXT NOT NULL,
  notes       TEXT,
  due_date    DATETIME,
  completed   INTEGER DEFAULT 0,
  contact_id  INTEGER REFERENCES contacts(id) ON DELETE CASCADE,
  deal_id     INTEGER REFERENCES deals(id) ON DELETE CASCADE,
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

---

## Installation

```bash
# 1. Create Vite + Vue 3 project
npm create vite@latest mini-crm -- --template vue-ts
cd mini-crm

# 2. Vue Router
npm install vue-router@4

# 3. PrimeVue 4
npm install primevue@^4 @primevue/themes primeicons

# 4. TanStack Query
npm install @tanstack/vue-query

# 5. SQLite (Node / Electron)
npm install better-sqlite3
npm install -D @types/better-sqlite3

# 6. Playwright
npm install -D @playwright/test
npx playwright install

# 7. Dev utilities
npm install -D typescript @types/node
```

---

## PrimeVue Setup (`src/main.ts`)

```ts
import { createApp } from 'vue'
import { VueQueryPlugin, QueryClient } from '@tanstack/vue-query'
import PrimeVue from 'primevue/config'
import Aura from '@primevue/themes/aura'
import ConfirmationService from 'primevue/confirmationservice'
import ToastService from 'primevue/toastservice'
import router from './router'
import App from './App.vue'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,   // 5 minutes
      gcTime:    1000 * 60 * 10,  // 10 minutes
      retry: 1,
      refetchOnWindowFocus: false, // offline app — disable
    },
  },
})

createApp(App)
  .use(PrimeVue, { theme: { preset: Aura } })
  .use(ConfirmationService)
  .use(ToastService)
  .use(VueQueryPlugin, { queryClient })
  .use(router)
  .mount('#app')
```

---

## TanStack Query — Composable Pattern

```ts
// src/composables/useContacts.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import * as contactsService from '@/services/contacts.service'

export const CONTACTS_KEY = ['contacts'] as const

export function useContacts() {
  return useQuery({
    queryKey: CONTACTS_KEY,
    queryFn: contactsService.getAll,
  })
}

export function useContact(id: Ref<number>) {
  return useQuery({
    queryKey: computed(() => ['contacts', id.value]),
    queryFn: () => contactsService.getById(id.value),
    enabled: computed(() => !!id.value),
  })
}

export function useCreateContact() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: contactsService.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: CONTACTS_KEY }),
  })
}

export function useUpdateContact() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: contactsService.update,
    onSuccess: () => qc.invalidateQueries({ queryKey: CONTACTS_KEY }),
  })
}

export function useDeleteContact() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: contactsService.remove,
    onSuccess: () => qc.invalidateQueries({ queryKey: CONTACTS_KEY }),
  })
}
```

> Repeat the same pattern for `useCompanies`, `useDeals`, and `useActivities`.

---

## Sidebar Layout (`src/layouts/AdminLayout.vue`)

```vue
<template>
  <div class="layout-wrapper" :class="{ 'layout-sidebar-collapsed': sidebarCollapsed }">
    <AppSidebar v-model:collapsed="sidebarCollapsed" />
    <div class="layout-main">
      <header class="layout-topbar">
        <Button icon="pi pi-bars" text @click="sidebarCollapsed = !sidebarCollapsed" />
        <span class="topbar-title">{{ pageTitle }}</span>
      </header>
      <main class="layout-content">
        <RouterView />
      </main>
    </div>
  </div>
</template>
```

### Sidebar Navigation Items

```ts
const navItems = [
  { label: 'Dashboard',  icon: 'pi pi-home',        to: '/' },
  { label: 'Contacts',   icon: 'pi pi-users',       to: '/contacts' },
  { label: 'Companies',  icon: 'pi pi-building',    to: '/companies' },
  { label: 'Deals',      icon: 'pi pi-briefcase',   to: '/deals' },
  { label: 'Activities', icon: 'pi pi-calendar',    to: '/activities' },
]
```

---

## App Pages & Features

### Dashboard
- KPI cards: total contacts, companies, open deals, deal value
- Recent activities list
- Deals by stage bar chart (PrimeVue Chart component)

### Contacts
- Data table with search, sort, pagination
- Create / Edit form (drawer/dialog): name, email, phone, job title, company
- Delete with confirm dialog
- Detail page showing linked deals and activities

### Companies
- Data table with search, sort, pagination
- Create / Edit form: name, industry, website, phone, address
- Detail page showing linked contacts and deals

### Deals (Kanban)
- Drag-and-drop Kanban board across stages
- Deal card: title, value, contact, close date
- Create / Edit form
- Filter by stage, contact, company

### Activities
- List view with filters (type, status, due date)
- Mark as complete toggle
- Create / Edit form: type, subject, notes, due date, link to contact/deal

---

## E2E Test Plan (`tests/e2e/`)

### `playwright.config.ts`
```ts
import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,        // SQLite — avoid write conflicts
  use: {
    baseURL: 'http://localhost:5173',
    headless: true,
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  reporter: [['html'], ['list']],
})
```

---

### `navigation.spec.ts` — Sidebar & Routing

```
✅ Sidebar is visible on initial load
✅ All nav items render with correct labels and icons
✅ Clicking "Contacts" navigates to /contacts
✅ Clicking "Companies" navigates to /companies
✅ Clicking "Deals" navigates to /deals
✅ Clicking "Activities" navigates to /activities
✅ Clicking "Dashboard" navigates to /
✅ Active nav item is highlighted for current route
✅ Sidebar collapses when toggle button is clicked
✅ Sidebar expands when toggle button is clicked again
✅ Layout content area still visible when sidebar is collapsed
✅ Page title in topbar updates on route change
```

---

### `dashboard.spec.ts`

```
✅ Dashboard page loads without errors
✅ Total Contacts KPI card is visible
✅ Total Companies KPI card is visible
✅ Open Deals KPI card is visible
✅ Total Deal Value KPI card is visible
✅ KPI values are numeric (not NaN or undefined)
✅ Recent activities section renders
✅ Deals by stage chart renders
✅ Dashboard reflects updated counts after adding a contact
```

---

### `contacts.spec.ts`

```
✅ Contacts page loads with data table
✅ Table columns: Name, Email, Phone, Job Title, Company are visible
✅ Search input filters contacts by name
✅ Search input filters contacts by email
✅ Clearing search restores full list
✅ Table supports sorting by Name (asc)
✅ Table supports sorting by Name (desc)
✅ Table pagination works (next page, previous page)
✅ "New Contact" button opens create form
✅ Create form shows validation error when required fields are empty
✅ Create form validates email format
✅ Successfully creating a contact closes the form
✅ New contact appears in the table
✅ Clicking a contact row opens the detail view
✅ Detail view displays correct contact info
✅ Detail view shows linked deals section
✅ Detail view shows linked activities section
✅ "Edit" button in detail view opens pre-filled form
✅ Updating a contact saves changes and reflects in table
✅ "Delete" button shows confirmation dialog
✅ Cancelling delete does not remove the contact
✅ Confirming delete removes the contact from the table
✅ Deleting a contact updates dashboard KPI count
```

---

### `companies.spec.ts`

```
✅ Companies page loads with data table
✅ Table columns: Name, Industry, Website, Phone are visible
✅ Search input filters companies by name
✅ "New Company" button opens create form
✅ Create form validates required name field
✅ Successfully creating a company closes the form
✅ New company appears in the table
✅ Company detail view loads with correct info
✅ Detail view shows linked contacts
✅ Detail view shows linked deals
✅ "Edit" opens pre-filled form
✅ Updating a company saves changes
✅ Confirming delete removes company from table
✅ Deleting a company does not delete linked contacts (SET NULL)
```

---

### `deals.spec.ts`

```
✅ Deals page loads with Kanban board
✅ All stage columns render: Lead, Qualified, Proposal, Negotiation, Won, Lost
✅ "New Deal" button opens create form
✅ Create form validates required title field
✅ Create form allows selecting a contact
✅ Create form allows selecting a company
✅ Create form allows setting a close date
✅ Creating a deal places card in correct stage column
✅ Deal card shows title, value, and contact name
✅ Dragging a deal card to another column updates its stage
✅ Stage change persists after page reload
✅ Clicking a deal card opens detail view
✅ Detail view shows deal title, value, stage, contact, company
✅ "Edit" opens pre-filled form
✅ Updating a deal value saves correctly
✅ "Delete" confirmation removes deal card
✅ Dashboard total deal value updates after deal deletion
✅ Filter by stage hides cards not matching the filter
```

---

### `activities.spec.ts`

```
✅ Activities page loads with list view
✅ Activity type filter shows all types: Call, Email, Meeting, Note, Task
✅ Filtering by type shows only matching activities
✅ Filter by "Completed" status shows only completed items
✅ Filter by "Pending" status shows only incomplete items
✅ Filter by due date range works correctly
✅ "New Activity" button opens create form
✅ Create form validates required subject field
✅ Create form allows linking to a contact
✅ Create form allows linking to a deal
✅ Successfully creating an activity shows it in the list
✅ Toggling "Mark as complete" updates activity status
✅ Complete status persists after page reload
✅ "Edit" opens pre-filled form
✅ Updating subject saves correctly
✅ Confirming delete removes activity from list
✅ Activity linked to a contact appears in contact detail view
✅ Activity linked to a deal appears in deal detail view
```

---

## Development Milestones

| Milestone | Tasks |
|---|---|
| **M1 — Scaffold** | Vite setup, PrimeVue, TanStack Query, Vue Router, SQLite connection |
| **M2 — Layout** | AdminLayout, AppSidebar, routing shell |
| **M3 — Contacts** | CRUD, table, form, detail view |
| **M4 — Companies** | CRUD, table, form, detail view |
| **M5 — Deals** | Kanban board, drag-and-drop, CRUD |
| **M6 — Activities** | List, filters, complete toggle, CRUD |
| **M7 — Dashboard** | KPI cards, charts, recent feed |
| **M8 — E2E Tests** | Playwright setup, all spec files |
| **M9 — Polish** | Responsive layout, empty states, loading skeletons, error handling |
