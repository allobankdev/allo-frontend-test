import { expect, resultCount, ROCKET_COUNT, test } from './fixtures'

test.describe('Add a rocket', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.getByRole('main').getByRole('button', { name: 'Add rocket' }).click()
  })

  test('shows errors and does not add an invalid rocket', async ({ page }) => {
    const dialog = page.getByRole('dialog')
    await dialog.getByRole('button', { name: 'Add rocket' }).click()
    await expect(dialog.getByText('Name is required.')).toBeVisible()

    await dialog.getByLabel('Name *').fill('falcon 9 block 5')
    await dialog.getByLabel('Image URL').fill('javascript:alert(1)')
    await dialog.getByRole('button', { name: 'Add rocket' }).click()

    await expect(dialog.getByText('A rocket with this name already exists.')).toBeVisible()
    await expect(dialog.getByText('Use an http or https URL.')).toBeVisible()
  })

  test('adds a rocket, opens it, and keeps it after a reload', async ({ page, api }) => {
    const dialog = page.getByRole('dialog')
    await dialog.getByLabel('Name *').fill('Allo One')
    await dialog.getByLabel('Description').fill('A test rocket.')
    await dialog.getByLabel('Cost per launch').fill('1500000')
    await dialog.getByLabel('Country code').fill('idn')
    await dialog.getByLabel('First flight').fill('2025-08-17')
    await dialog.getByRole('button', { name: 'Add rocket' }).click()

    await expect(dialog).toBeHidden()
    await expect(resultCount(page)).toHaveText(
      `Showing ${ROCKET_COUNT + 1} of ${ROCKET_COUNT + 1} rockets`,
    )
    const card = page.getByRole('link', { name: /Allo One/ })
    await expect(card).toContainText('Added by you')

    await page.getByRole('button', { name: 'View' }).click()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Allo One')
    await expect(page.getByText('$1,500,000')).toBeVisible()
    await expect(page.getByText('IDN')).toBeVisible()
    await expect(page.getByText('August 17, 2025')).toBeVisible()

    await page.reload()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Allo One')
    expect(api.calls.detail).toBe(0)
  })

  test('keeps the draft when the dialog is closed', async ({ page }) => {
    const dialog = page.getByRole('dialog')
    await dialog.getByLabel('Name *').fill('Half typed')
    await dialog.getByRole('button', { name: 'Cancel' }).click()
    await page.getByRole('main').getByRole('button', { name: 'Add rocket' }).click()

    await expect(page.getByRole('dialog').getByLabel('Name *')).toHaveValue('Half typed')
  })
})
