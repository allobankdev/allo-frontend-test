import { chooseOption, expect, resultCount, ROCKET_COUNT, test } from './fixtures'

test.describe('Rocket list', () => {
  test('shows every rocket with its image, name and description', async ({ page }) => {
    await page.goto('/')

    await expect(resultCount(page)).toHaveText(`Showing ${ROCKET_COUNT} of ${ROCKET_COUNT} rockets`)
    const card = page.getByRole('link', { name: /Falcon 9 Block 5/ })
    await expect(card).toBeVisible()
    await expect(card.getByRole('img', { name: 'Falcon 9 Block 5' }).first()).toBeVisible()
    await expect(card).toContainText('two-stage')
  })

  test('shows a placeholder for a rocket without an image', async ({ page }) => {
    await page.goto('/')

    const card = page.getByRole('link', { name: /Starship V3/ })
    await expect(card.getByText('No image available')).toBeVisible()
  })

  test('searches and keeps the search in the URL after a reload', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('textbox', { name: 'Search rockets' }).fill('heavy')

    await expect(page).toHaveURL(/[?&]q=heavy/)
    await expect(page.getByRole('link', { name: /Falcon Heavy/ })).toBeVisible()
    await expect(page.getByRole('link', { name: /^Falcon 1/ })).toHaveCount(0)

    await page.reload()

    await expect(page.getByRole('textbox', { name: 'Search rockets' })).toHaveValue('heavy')
    await expect(page.getByRole('link', { name: /^Falcon 1/ })).toHaveCount(0)
  })

  test('filters by status from the select', async ({ page }) => {
    await page.goto('/')
    await chooseOption(page, 'Status', 'Retired')

    await expect(page).toHaveURL(/status=retired/)
    await expect(page.getByRole('link', { name: /^Falcon 1/ })).toBeVisible()
    await expect(page.getByRole('link', { name: /Falcon 9 Block 5/ })).toHaveCount(0)
  })

  test('opens a shared link with family and status filters', async ({ page }) => {
    await page.goto('/?family=Starship&status=retired')

    await expect(resultCount(page)).toHaveText(`Showing 3 of ${ROCKET_COUNT} rockets`)
  })

  test('shows an empty state and clears the filters', async ({ page }) => {
    await page.goto('/?q=does-not-exist')

    await expect(page.getByText('No rockets match your filters')).toBeVisible()
    await page.getByRole('button', { name: 'Clear filters' }).click()

    await expect(page).toHaveURL(/\/$/)
    await expect(resultCount(page)).toHaveText(`Showing ${ROCKET_COUNT} of ${ROCKET_COUNT} rockets`)
  })
})
