import type { Page } from '@playwright/test'
import {
  expect,
  expectNoBrokenValues,
  FAILED_RESOURCE,
  gotoList,
  IDS,
  rocketCard,
  rocketCards,
  test,
} from './fixtures'

/** The <dd> for one "key fact" by its <dt> label. */
function fact (page: Page, label: string) {
  return page
    .getByRole('region', { name: 'Key facts' })
    .getByRole('term')
    .filter({ hasText: label })
    .locator('xpath=following-sibling::dd[1]')
}

test.describe('rocket detail', () => {
  test('clicking a card opens the detail with all six README fields', async ({ page }) => {
    await gotoList(page)
    await rocketCard(page, 'Falcon 9 Block 5').getByRole('link').click()
    await expect(page).toHaveURL(new RegExp(`/rockets/${IDS.falcon9}$`))

    const main = page.getByRole('main')
    await expect(main.getByRole('heading', { level: 1, name: 'Falcon 9 Block 5' })).toBeVisible()
    await expect(main.getByRole('img', { name: 'Falcon 9 Block 5' })).toBeVisible()
    await expect(main).toContainText('Falcon 9 is a two-stage rocket')
    await expect(fact(page, 'Cost per launch')).toContainText('$52,000,000')
    await expect(fact(page, 'Country')).toContainText('United States')
    await expect(fact(page, 'First flight')).toContainText('May 11, 2018')
    await expect(page).toHaveTitle(/Falcon 9 Block 5/)
    await expectNoBrokenValues(page)
  })

  test('deep link loads from the detail endpoint', async ({ page, api }) => {
    await page.goto(`/rockets/${IDS.falconHeavy}`)
    await expect(page.getByRole('heading', { level: 1, name: 'Falcon Heavy' })).toBeVisible()
    await expect(fact(page, 'Cost per launch')).toContainText('$90,000,000')
    expect(api.calls.detail).toBeGreaterThanOrEqual(1)
  })

  test('Starship V3 renders designed fallbacks for missing data', async ({ page }) => {
    await page.goto(`/rockets/${IDS.starshipV3}`)
    await expect(page.getByRole('heading', { level: 1, name: 'Starship V3' })).toBeVisible()
    await expect(page.getByRole('main').getByRole('img', { name: 'Starship V3. No image available' })).toBeVisible()
    await expect(fact(page, 'Cost per launch')).toContainText('Not disclosed')
    await expect(fact(page, 'Country')).toContainText('United States')
    await expectNoBrokenValues(page)
  })

  test.describe('unknown id', () => {
    test.use({ allowedConsoleErrors: [FAILED_RESOURCE] })

    test('shows not found with a way back', async ({ page }) => {
      await page.goto(`/rockets/${IDS.unknown}`)
      await expect(page.getByRole('heading', { name: 'This rocket is not on the manifest' })).toBeVisible()
      await page.getByRole('link', { name: 'Browse all rockets' }).click()
      await expect(page).toHaveURL(/\/$/)
      await expect(rocketCards(page).first()).toBeVisible()
    })
  })

  test('unknown route shows the 404 page', async ({ page }) => {
    await page.goto('/no/such/page')
    await expect(page.getByRole('heading', { level: 1, name: 'This page drifted out of orbit' })).toBeVisible()
    await page.getByRole('link', { name: 'Back to rockets' }).click()
    await expect(rocketCards(page).first()).toBeVisible()
  })

  test('back link returns to the filtered list', async ({ page }) => {
    await gotoList(page, '/?family=falcon&sort=-cost')
    await expect(rocketCards(page)).toHaveCount(7)
    await rocketCard(page, 'Falcon Heavy').getByRole('link').click()
    await expect(page.getByRole('heading', { level: 1, name: 'Falcon Heavy' })).toBeVisible()

    await page.getByRole('link', { name: 'All rockets' }).click()
    await expect(page).toHaveURL(/[?&]family=falcon/)
    await expect(page).toHaveURL(/[?&]sort=-cost/)
    await expect(rocketCards(page)).toHaveCount(7)
  })

  test('back link on a deep link goes to the list', async ({ page }) => {
    await page.goto(`/rockets/${IDS.falcon9}`)
    await expect(page.getByRole('heading', { level: 1, name: 'Falcon 9 Block 5' })).toBeVisible()
    await page.getByRole('link', { name: 'All rockets' }).click()
    await expect(page).toHaveURL(/\/$/)
    await expect(rocketCards(page).first()).toBeVisible()
  })
})
