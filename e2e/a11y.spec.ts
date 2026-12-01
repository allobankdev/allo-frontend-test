import {
  expect,
  expectNoSeriousA11yViolations,
  FAILED_RESOURCE,
  gotoList,
  IDS,
  test,
} from './fixtures'

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`axe, ${colorScheme} theme`, () => {
    test.use({ colorScheme, allowedConsoleErrors: [FAILED_RESOURCE] })
    test.beforeEach(async ({ page }) => {
      await page.addInitScript(theme => localStorage.setItem('allo:theme', theme), colorScheme)
    })

    test('list', async ({ page }) => {
      await gotoList(page)
      await expect(page.locator('.v-application')).toHaveClass(new RegExp(`v-theme--${colorScheme}`))
      await expectNoSeriousA11yViolations(page, `list (${colorScheme})`)
    })

    test('list with filters and empty state', async ({ page }) => {
      await page.goto('/?q=zzzzzz&status=active')
      await expect(page.getByRole('heading', { name: 'No rockets match these filters' })).toBeVisible()
      await expectNoSeriousA11yViolations(page, `empty state (${colorScheme})`)
    })

    test('add rocket dialog', async ({ page }) => {
      await gotoList(page)
      await page.getByRole('main').getByRole('button', { name: 'Add rocket' }).first().click()
      const form = page.getByRole('form', { name: 'Add a rocket' })
      await expect(form).toBeVisible()
      // Include the validation messages state.
      await expect(form.getByRole('textbox', { name: 'Name' })).toBeFocused()
      await form.getByRole('button', { name: 'Add rocket' }).click({ force: true })
      await expect(form).toContainText('Give your rocket a name.')
      // Modal: the page behind is inert, so audit the dialog itself.
      await expectNoSeriousA11yViolations(page, `dialog (${colorScheme})`, { include: '.v-overlay-container' })
    })

    test('first flight calendar', async ({ page }) => {
      await gotoList(page)
      await page.getByRole('main').getByRole('button', { name: 'Add rocket' }).first().click()
      await page.getByRole('button', { name: 'Open calendar' }).click()
      await expect(page.getByRole('dialog', { name: 'Choose first flight date' })).toBeVisible()
      await expectNoSeriousA11yViolations(page, `calendar (${colorScheme})`, { include: '.date-dialog' })
    })

    test('theme menu', async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 })
      await gotoList(page)
      await page.getByRole('button', { name: 'Theme options' }).click()
      await expect(page.getByRole('radiogroup', { name: 'Color theme' })).toBeVisible()
      await expectNoSeriousA11yViolations(page, `theme menu (${colorScheme})`)
    })

    test('detail', async ({ page }) => {
      await page.goto(`/rockets/${IDS.falcon9}`)
      await expect(page.getByRole('heading', { level: 1, name: 'Falcon 9 Block 5' })).toBeVisible()
      await expectNoSeriousA11yViolations(page, `detail (${colorScheme})`)
    })

    test('detail with missing data', async ({ page }) => {
      await page.goto(`/rockets/${IDS.starshipV3}`)
      await expect(page.getByRole('heading', { level: 1, name: 'Starship V3' })).toBeVisible()
      await expectNoSeriousA11yViolations(page, `detail fallback (${colorScheme})`)
    })

    test('404 page', async ({ page }) => {
      await page.goto('/no/such/page')
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await expectNoSeriousA11yViolations(page, `404 (${colorScheme})`)
    })

    test('unknown rocket', async ({ page }) => {
      await page.goto(`/rockets/${IDS.unknown}`)
      await expect(page.getByRole('heading', { name: 'This rocket is not on the manifest' })).toBeVisible()
      await expectNoSeriousA11yViolations(page, `rocket not found (${colorScheme})`)
    })

    test('error state', async ({ page, api }) => {
      api.list.status = 429
      await page.goto('/')
      await expect(page.getByRole('alert').filter({ hasText: 'rate limited' })).toBeVisible()
      await expectNoSeriousA11yViolations(page, `error (${colorScheme})`)
    })
  })
}
