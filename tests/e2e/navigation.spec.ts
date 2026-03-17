import { test, expect } from '@playwright/test'

test.describe('Navigation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('sidebar is visible on initial load', async ({ page }) => {
    await expect(page.getByTestId('sidebar')).toBeVisible()
  })

  test('all nav items render with correct labels', async ({ page }) => {
    const sidebar = page.getByTestId('sidebar')
    await expect(sidebar.getByText('Dashboard')).toBeVisible()
    await expect(sidebar.getByText('Contacts')).toBeVisible()
    await expect(sidebar.getByText('Companies')).toBeVisible()
    await expect(sidebar.getByText('Deals')).toBeVisible()
    await expect(sidebar.getByText('Activities')).toBeVisible()
  })

  test('clicking Contacts navigates to /contacts', async ({ page }) => {
    await page.getByRole('link', { name: 'Contacts' }).click()
    await expect(page).toHaveURL('/contacts')
  })

  test('clicking Companies navigates to /companies', async ({ page }) => {
    await page.getByRole('link', { name: 'Companies' }).click()
    await expect(page).toHaveURL('/companies')
  })

  test('clicking Deals navigates to /deals', async ({ page }) => {
    await page.getByRole('link', { name: 'Deals' }).click()
    await expect(page).toHaveURL('/deals')
  })

  test('clicking Activities navigates to /activities', async ({ page }) => {
    await page.getByRole('link', { name: 'Activities' }).click()
    await expect(page).toHaveURL('/activities')
  })

  test('page title in topbar updates on route change', async ({ page }) => {
    await page.getByRole('link', { name: 'Contacts' }).click()
    await expect(page.getByTestId('page-title')).toHaveText('Contacts')
  })

  test('sidebar collapses and expands', async ({ page }) => {
    const sidebar = page.getByTestId('sidebar')
    await expect(sidebar).toBeVisible()
    // The toggle button with aria-label
    await page.getByLabel('Toggle sidebar').click()
    // Sidebar still exists but collapsed (labels hidden)
    await expect(sidebar.getByText('Contacts')).not.toBeVisible()
    await page.getByLabel('Toggle sidebar').click()
    await expect(sidebar.getByText('Contacts')).toBeVisible()
  })
})
