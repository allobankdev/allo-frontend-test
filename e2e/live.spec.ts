/**
 * Smoke test against the real Launch Library 2 lldev API.
 * Excluded by default; run with `bun run test:e2e:live`.
 */
import { expect, rocketCards, test } from './fixtures'

test.use({ mockApi: false })

test('live API: list loads and a detail opens @live', async ({ page }) => {
  await page.goto('/')
  await expect(rocketCards(page).first()).toBeVisible({ timeout: 30_000 })
  expect(await rocketCards(page).count()).toBeGreaterThanOrEqual(10)

  await rocketCards(page).first().getByRole('link').click()
  await expect(page).toHaveURL(/\/rockets\/\d+$/)
  const heading = page.getByRole('heading', { level: 1 })
  await expect(heading).toBeVisible({ timeout: 30_000 })
  await expect(heading).not.toBeEmpty()
  await expect(page.getByRole('region', { name: 'Key facts' })).toContainText('Cost per launch')
})
