import { test, expect, type Page } from '@playwright/test'

const stages = ['lead', 'qualified', 'proposal', 'negotiation', 'won', 'lost'] as const

/** Create a deal via the form dialog and wait for it to appear on the board. */
async function createDeal(page: Page, title: string, value = '5000') {
  await page.getByTestId('new-deal-btn').click()
  await page.getByTestId('deal-title').fill(title)
  await page.getByTestId('deal-value').locator('input').fill(value)
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(page.getByTestId('deal-form')).not.toBeVisible()
  await expect(page.locator('.deal-card', { hasText: title })).toBeVisible()
}

/**
 * Drag a deal card into a target stage column using native HTML5 drag events.
 * Playwright's built-in dragTo() doesn't reliably trigger the native
 * dragstart/dragover/drop event chain, so we dispatch them manually.
 */
async function dragDealToStage(page: Page, title: string, targetStage: string) {
  // Dispatch native HTML5 drag events via page.evaluate
  await page.evaluate(
    ({ targetSelector, dealTitle }) => {
      const source = Array.from(document.querySelectorAll('.deal-card'))
        .find(el => el.textContent?.includes(dealTitle)) as HTMLElement
      const dest = document.querySelector(
        `.kanban-column[data-stage="${targetSelector}"] .column-cards`
      ) as HTMLElement
      if (!source || !dest) throw new Error('Elements not found')

      const dataTransfer = new DataTransfer()
      dataTransfer.setData('text/plain', source.dataset.dealId ?? '')

      source.dispatchEvent(new DragEvent('dragstart', { bubbles: true, dataTransfer }))
      dest.dispatchEvent(new DragEvent('dragover', { bubbles: true, cancelable: true, dataTransfer }))
      dest.dispatchEvent(new DragEvent('drop', { bubbles: true, dataTransfer }))
      source.dispatchEvent(new DragEvent('dragend', { bubbles: true, dataTransfer }))
    },
    { targetSelector: targetStage, dealTitle: title }
  )

  // Wait for the card to appear in the target column
  const targetColumn = page.locator(`.kanban-column[data-stage="${targetStage}"]`)
  await expect(targetColumn.locator('.deal-card', { hasText: title })).toBeVisible()
}

test.describe('Deals', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/deals')
  })

  test('deals page loads with kanban board', async ({ page }) => {
    await expect(page.getByTestId('kanban-board')).toBeVisible()
  })

  test('all stage columns render', async ({ page }) => {
    const board = page.getByTestId('kanban-board')
    for (const stage of ['Lead', 'Qualified', 'Proposal', 'Negotiation', 'Won', 'Lost']) {
      await expect(board.getByText(stage, { exact: true })).toBeVisible()
    }
  })

  test('new deal button opens create form', async ({ page }) => {
    await page.getByTestId('new-deal-btn').click()
    await expect(page.getByTestId('deal-form')).toBeVisible()
  })

  test('create form shows validation error when title is empty', async ({ page }) => {
    await page.getByTestId('new-deal-btn').click()
    await page.getByRole('button', { name: 'Save' }).click()
    await expect(page.getByText('Title is required')).toBeVisible()
  })

  test('cancel button closes the form', async ({ page }) => {
    await page.getByTestId('new-deal-btn').click()
    await expect(page.getByTestId('deal-form')).toBeVisible()
    await page.getByRole('button', { name: 'Cancel' }).click()
    await expect(page.getByTestId('deal-form')).not.toBeVisible()
  })

  test('can create a new deal', async ({ page }) => {
    const title = `Deal Create ${Date.now()}`
    await createDeal(page, title)

    // Verify it appears in the Lead column (default stage)
    const leadColumn = page.locator('.kanban-column[data-stage="lead"]')
    await expect(leadColumn.locator('.deal-card', { hasText: title })).toBeVisible()
  })

  test('can edit a deal from detail page', async ({ page }) => {
    const title = `Deal Edit ${Date.now()}`
    await createDeal(page, title)

    // Navigate to detail page by clicking the card
    await page.locator('.deal-card', { hasText: title }).click()
    await expect(page).toHaveURL(/\/deals\/\d+/)

    // Click Edit and update the title
    await page.getByRole('button', { name: 'Edit' }).click()
    await expect(page.getByTestId('deal-form')).toBeVisible()
    const updated = `${title} Edited`
    await page.getByTestId('deal-title').fill(updated)
    await page.getByRole('button', { name: 'Save' }).click()
    await expect(page.getByTestId('deal-form')).not.toBeVisible()

    // Verify the updated title is shown on the detail page
    await expect(page.getByText(updated)).toBeVisible()
  })

  test.describe('Drag and drop between stages', () => {
    for (let i = 0; i < stages.length - 1; i++) {
      const from = stages[i]
      const to = stages[i + 1]

      test(`drag from ${from} to ${to} and back`, async ({ page }) => {
        const dealTitle = `DnD ${from}-${to} ${Date.now()}`
        await createDeal(page, dealTitle)

        // Move the deal to the "from" stage if it's not already in "lead"
        if (from !== 'lead') {
          await dragDealToStage(page, dealTitle, from)
        }

        // Drag forward: from -> to
        await dragDealToStage(page, dealTitle, to)

        // Drag back: to -> from
        await dragDealToStage(page, dealTitle, from)
      })
    }
  })
})
