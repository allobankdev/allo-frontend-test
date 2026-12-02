import { expect, test } from './fixtures'

test.describe('Rocket detail', () => {
  test('opens from the list and reuses the loaded data', async ({ page, api }) => {
    await page.goto('/')
    await page.getByRole('link', { name: /Falcon 9 Block 5/ }).click()

    await expect(page).toHaveURL(/\/rockets\/164$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Falcon 9 Block 5')
    await expect(page.getByText('$52,000,000')).toBeVisible()
    await expect(page.getByText('USA', { exact: true })).toBeVisible()
    await expect(page.getByText('May 11, 2018')).toBeVisible()
    await expect(page).toHaveTitle('Falcon 9 Block 5 | SpaceX Rockets')
    expect(api.calls.detail).toBe(0)
  })

  test('loads a rocket from a direct link and shows fallbacks for missing data', async ({
    page,
    api,
  }) => {
    await page.goto('/rockets/528')

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Starship')
    await expect(page.getByText('Not available')).toHaveCount(2)
    expect(api.calls.detail).toBe(1)
  })

  test('shows "not found" for an unknown rocket', async ({ page }) => {
    await page.goto('/rockets/999999')

    await expect(page.getByText('Rocket not found')).toBeVisible()
    await page.getByRole('link', { name: 'See all rockets' }).click()
    await expect(page).toHaveURL(/\/$/)
  })

  test('goes back to the list with the same filters', async ({ page }) => {
    await page.goto('/?q=falcon')
    await page.getByRole('link', { name: /Falcon Heavy/ }).click()
    await page.getByRole('button', { name: 'Back to rockets' }).click()

    await expect(page).toHaveURL(/\?q=falcon$/)
    await expect(page.getByRole('textbox', { name: 'Search rockets' })).toHaveValue('falcon')
  })

  test('shows a 404 page for an unknown URL', async ({ page }) => {
    await page.goto('/nowhere')

    await expect(page.getByText('Page not found')).toBeVisible()
  })
})
