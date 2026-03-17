import { test, expect } from '@playwright/test'

test.describe('Dashboard', () => {
  test('dashboard page loads without errors', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByTestId('kpi-contacts')).toBeVisible()
  })

  test('all KPI cards are visible', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByTestId('kpi-contacts')).toBeVisible()
    await expect(page.getByTestId('kpi-companies')).toBeVisible()
    await expect(page.getByTestId('kpi-open-deals')).toBeVisible()
    await expect(page.getByTestId('kpi-deal-value')).toBeVisible()
  })

  test('recent activities section renders', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByTestId('recent-activities')).toBeVisible()
  })

  test('deals by stage chart renders', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByTestId('deals-chart')).toBeVisible()
  })
})
