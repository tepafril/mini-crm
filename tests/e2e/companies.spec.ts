import { test, expect } from '@playwright/test'

test.describe('Companies', () => {
  test('companies page loads with data table', async ({ page }) => {
    await page.goto('/companies')
    await expect(page.getByTestId('companies-table')).toBeVisible()
  })

  test('new company button opens create form', async ({ page }) => {
    await page.goto('/companies')
    await page.getByTestId('new-company-btn').click()
    await expect(page.locator('[data-testid="company-name"]')).toBeVisible()
  })
})
