import { expect, FAILED_RESOURCE, gotoList, IDS, ROCKET_COUNT, rocketCards, test } from './fixtures'

test.use({ allowedConsoleErrors: [FAILED_RESOURCE] })

test.describe('API failures', () => {
  test('500 on the list shows an error, Retry recovers', async ({ page, api }) => {
    api.list.status = 500
    await page.goto('/')
    const alert = page.getByRole('alert').filter({ hasText: 'Something went wrong' })
    // Two automatic retries with backoff run first (about 6s).
    await expect(alert).toBeVisible({ timeout: 20_000 })
    await expect(alert).toContainText('The rocket API is having trouble right now')
    expect(api.calls.list).toBe(3)

    api.healthy()
    await alert.getByRole('button', { name: 'Try again' }).click()
    await expect(rocketCards(page)).toHaveCount(ROCKET_COUNT)
    await expect(alert).toBeHidden()
  })

  test('429 shows the rate limit message without retrying', async ({ page, api }) => {
    api.list.status = 429
    await page.goto('/')
    const alert = page.getByRole('alert').filter({ hasText: 'rate limited' })
    await expect(alert).toBeVisible()
    await expect(alert).toContainText('The rocket API is rate limited right now. Try again in a minute.')
    expect(api.calls.list).toBe(1)
    await expect(alert.getByRole('button', { name: 'Try again' })).toBeVisible()
  })

  test('500 on a deep linked detail shows an error, Retry recovers', async ({ page, api }) => {
    api.detail.status = 500
    await page.goto(`/rockets/${IDS.falcon9}`)
    const alert = page.getByRole('alert').filter({ hasText: 'Could not load this rocket' })
    await expect(alert).toBeVisible({ timeout: 20_000 })
    api.healthy()
    await alert.getByRole('button', { name: 'Try again' }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Falcon 9 Block 5' })).toBeVisible()
  })
})

test.describe('lazy chunk failures', () => {
  // The browser logs the aborted request, and Vue logs the failed async component.
  test.use({ allowedConsoleErrors: [/./] })

  test('a form that cannot be downloaded offers a reload', async ({ page }) => {
    const chunk = /RocketCreateDialog.*\.(?:js|css)$/
    await page.route(chunk, route => route.abort())
    await gotoList(page)
    await page.getByRole('main').getByRole('button', { name: 'Add rocket' }).first().click()
    await expect(page.getByText('The form could not be loaded.')).toBeVisible()

    await page.unroute(chunk)
    await page.getByRole('button', { name: 'Reload' }).click()
    await expect(rocketCards(page)).toHaveCount(ROCKET_COUNT)
    await page.getByRole('main').getByRole('button', { name: 'Add rocket' }).first().click()
    await expect(page.getByRole('form', { name: 'Add a rocket' })).toBeVisible()
  })
})
