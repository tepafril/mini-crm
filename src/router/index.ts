import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      component: () => import('@/layouts/AdminLayout.vue'),
      children: [
        { path: '', name: 'dashboard', component: () => import('@/views/Dashboard/DashboardView.vue') },
        { path: 'contacts', name: 'contacts', component: () => import('@/views/Contacts/ContactsView.vue') },
        { path: 'contacts/:id', name: 'contact-detail', component: () => import('@/views/Contacts/ContactDetailView.vue') },
        { path: 'companies', name: 'companies', component: () => import('@/views/Companies/CompaniesView.vue') },
        { path: 'companies/:id', name: 'company-detail', component: () => import('@/views/Companies/CompanyDetailView.vue') },
        { path: 'deals', name: 'deals', component: () => import('@/views/Deals/DealsView.vue') },
        { path: 'deals/:id', name: 'deal-detail', component: () => import('@/views/Deals/DealDetailView.vue') },
        { path: 'activities', name: 'activities', component: () => import('@/views/Activities/ActivitiesView.vue') },
      ],
    },
  ],
})

export default router
