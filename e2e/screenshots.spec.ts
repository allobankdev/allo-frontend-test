/**
 * Review screenshots (light / dark, every project). Attached to the HTML
 * report rather than compared pixel by pixel: fonts and rasterisation differ
 * between hosts, so golden images would be flaky.
 */
import { expect, gotoList, IDS, settleAnimations, test } from './fixtures'

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`screenshots, ${colorScheme}`, () => {
    test.use({ colorScheme })
    test.beforeEach(async ({ page }) => {
      await page.addInitScript(theme => localStorage.setItem('allo:theme', theme), colorScheme)
    })

    test('list and detail', async ({ page }, testInfo) => {
      await gotoList(page)
      await settleAnimations(page)
      await testInfo.attach(`list-${colorScheme}`, {
        body: await page.screenshot({ fullPage: true }),
        contentType: 'image/png',
      })

      await page.goto(`/rockets/${IDS.falcon9}`)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await settleAnimations(page)
      await testInfo.attach(`detail-${colorScheme}`, {
        body: await page.screenshot({ fullPage: true }),
        contentType: 'image/png',
      })
    })
  })
}
