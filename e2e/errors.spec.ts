import { expect, resultCount, ROCKET_COUNT, test } from './fixtures'

test.describe('Failure and retry', () => {
  test('the list shows an error, and Retry loads the rockets', async ({ page, api }) => {
    api.status.list = 500
    await page.goto('/')

    await expect(page.getByRole('alert')).toContainText('Could not load rockets')

    api.status.list = 200
    await page.getByRole('button', { name: 'Retry' }).click()

    await expect(resultCount(page)).toHaveText(`Showing ${ROCKET_COUNT} of ${ROCKET_COUNT} rockets`)
  })

  test('the list explains the API rate limit', async ({ page, api }) => {
    api.status.list = 429
    await page.goto('/')

    await expect(page.getByRole('alert')).toContainText('too many requests')
  })

  test('the detail screen shows an error, and Retry loads the rocket', async ({ page, api }) => {
    api.status.detail = 503
    await page.goto('/rockets/164')

    await expect(page.getByRole('alert')).toContainText('Could not load this rocket')

    api.status.detail = 200
    await page.getByRole('button', { name: 'Retry' }).click()

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Falcon 9 Block 5')
  })
})
