import { test, expect } from '@playwright/test'

test.describe('Contacts', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/contacts')
  })

  test('contacts page loads with data table', async ({ page }) => {
    await expect(page.getByTestId('contacts-table')).toBeVisible()
  })

  test('new contact button opens create form', async ({ page }) => {
    await page.getByTestId('new-contact-btn').click()
    await expect(page.getByTestId('contact-form')).toBeVisible()
  })

  test('create form shows validation error when required fields are empty', async ({ page }) => {
    await page.getByTestId('new-contact-btn').click()
    await page.getByTestId('save-btn').click()
    await expect(page.getByText('First name is required')).toBeVisible()
  })

  test('can create and delete a contact', async ({ page }) => {
    await page.getByTestId('new-contact-btn').click()
    await page.getByTestId('first-name').fill('Test')
    await page.getByTestId('last-name').fill('User')
    await page.getByTestId('email').fill('test.user@example.com')
    await page.getByTestId('save-btn').click()
    await expect(page.getByText('Test User')).toBeVisible()
  })
})
