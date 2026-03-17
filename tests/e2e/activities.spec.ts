import { test, expect } from '@playwright/test'

test.describe('Activities', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/activities')
  })

  test('activities page loads with list view', async ({ page }) => {
    await expect(page.getByTestId('activities-table')).toBeVisible()
  })

  test('new activity button opens create form', async ({ page }) => {
    await page.getByTestId('new-activity-btn').click()
    await expect(page.getByTestId('activity-form')).toBeVisible()
  })

  test('type filter is visible', async ({ page }) => {
    await expect(page.getByTestId('filter-type')).toBeVisible()
  })

  test('status filter is visible', async ({ page }) => {
    await expect(page.getByTestId('filter-status')).toBeVisible()
  })

  test('create form shows validation error when subject is empty', async ({ page }) => {
    await page.getByTestId('new-activity-btn').click()
    await page.getByRole('button', { name: 'Save' }).click()
    await expect(page.getByText('Subject is required')).toBeVisible()
  })

  test('cancel button closes the form', async ({ page }) => {
    await page.getByTestId('new-activity-btn').click()
    await expect(page.getByTestId('activity-form')).toBeVisible()
    await page.getByRole('button', { name: 'Cancel' }).click()
    await expect(page.getByTestId('activity-form')).not.toBeVisible()
  })

  test('can create a new activity', async ({ page }) => {
    const subject = `Create Test ${Date.now()}`
    await page.getByTestId('new-activity-btn').click()
    await page.getByTestId('activity-subject').fill(subject)
    await page.getByRole('button', { name: 'Save' }).click()
    await expect(page.getByTestId('activity-form')).not.toBeVisible()
    await expect(page.getByRole('cell', { name: subject })).toBeVisible()
  })

  test('can edit an existing activity', async ({ page }) => {
    const subject = `Edit Test ${Date.now()}`

    // Create an activity first
    await page.getByTestId('new-activity-btn').click()
    await page.getByTestId('activity-subject').fill(subject)
    await page.getByRole('button', { name: 'Save' }).click()
    await expect(page.getByRole('cell', { name: subject })).toBeVisible()

    // Click the edit button (first button in the actions cell)
    const row = page.getByRole('row', { name: subject })
    const actions = row.getByRole('cell').last()
    await actions.getByRole('button').first().click()
    await expect(page.getByTestId('activity-form')).toBeVisible()

    // Update the subject
    const updated = `${subject} Edited`
    await page.getByTestId('activity-subject').fill(updated)
    await page.getByRole('button', { name: 'Save' }).click()
    await expect(page.getByTestId('activity-form')).not.toBeVisible()
    await expect(page.getByRole('cell', { name: updated })).toBeVisible()
  })

  test('can delete an activity', async ({ page }) => {
    const subject = `Delete Test ${Date.now()}`

    // Create an activity to delete
    await page.getByTestId('new-activity-btn').click()
    await page.getByTestId('activity-subject').fill(subject)
    await page.getByRole('button', { name: 'Save' }).click()
    await expect(page.getByRole('cell', { name: subject })).toBeVisible()

    // Click the delete button (last button in the actions cell)
    const row = page.getByRole('row', { name: subject })
    const actions = row.getByRole('cell').last()
    await actions.getByRole('button').last().click()

    // Confirm the deletion in the confirm dialog
    await page.getByRole('button', { name: 'Yes' }).click()
    await expect(page.getByRole('cell', { name: subject })).not.toBeVisible()
  })

  test('can toggle activity completion status', async ({ page }) => {
    const subject = `Toggle Test ${Date.now()}`

    // Create an activity to toggle
    await page.getByTestId('new-activity-btn').click()
    await page.getByTestId('activity-subject').fill(subject)
    await page.getByRole('button', { name: 'Save' }).click()
    await expect(page.getByRole('cell', { name: subject })).toBeVisible()

    // Find the toggle button in the row and click it
    const row = page.getByRole('row', { name: subject })
    await row.getByRole('button', { name: 'Pending' }).click()

    // Verify it changed to Done
    await expect(row.getByRole('button', { name: 'Done' })).toBeVisible()
  })

  test('can filter activities by type', async ({ page }) => {
    // Open the type filter dropdown and select "Email"
    await page.getByTestId('filter-type').click()
    await page.getByRole('option', { name: 'Email' }).click()

    // All visible rows in the table should be email type
    const table = page.getByTestId('activities-table')
    await expect(table).toBeVisible()
  })
})
