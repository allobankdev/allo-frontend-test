/**
 * Every screen and overlay at every supported width. 160px is the support
 * floor, 140px is not covered. A page scrollWidth check is not enough: dialogs
 * and cards clip their own content, so this inspects each text and control.
 */
import type { Page } from '@playwright/test'
import { expect, FAILED_RESOURCE, gotoList, IDS, searchBox, settleAnimations, test } from './fixtures'

const SIZES = [
  { width: 160, height: 640 },
  { width: 180, height: 640 },
  { width: 199, height: 640 },
  { width: 240, height: 640 },
  { width: 280, height: 653 },
  { width: 320, height: 568 },
  { width: 360, height: 740 },
  { width: 390, height: 844 },
  { width: 412, height: 915 },
  { width: 600, height: 960 },
  { width: 667, height: 375 },
  { width: 840, height: 900 },
  { width: 1280, height: 800 },
  { width: 1920, height: 1080 },
] as const

const LONG_TEXT = `${'Supercalifragilistic'.repeat(8)} https://example.com/${'a'.repeat(90)}\n\nSecond paragraph.`

/** Texts and controls that stick out of the viewport or are cut by a clipping parent. */
async function findClipped (page: Page): Promise<string[]> {
  await settleAnimations(page)
  return page.evaluate(() => {
    const viewport = document.documentElement.clientWidth
    const ignored = '.visually-hidden, .skip-link, .v-progress-linear, [inert], .v-overlay:not(.v-overlay--active), .v-field__outline, .v-field-label--floating[aria-hidden="true"]'
    const problems: string[] = []
    for (const element of document.querySelectorAll<HTMLElement>('body *')) {
      const isControl = element.matches('button, a[href], input, textarea, [role="button"], [role="radio"]')
      const hasText = [...element.childNodes].some(node => node.nodeType === 3 && node.textContent!.trim())
      if (!isControl && !hasText) continue
      if (element.closest(ignored)) continue
      const rect = element.getBoundingClientRect()
      const style = getComputedStyle(element)
      if (!rect.width || !rect.height || style.visibility === 'hidden' || style.opacity === '0') continue

      let left = 0
      let right = viewport
      let scrollable = false
      for (let parent = element.parentElement; parent && parent !== document.body; parent = parent.parentElement) {
        const overflow = getComputedStyle(parent).overflowX
        // Content in a horizontal scroller is reachable, so it is not clipped.
        if (overflow === 'auto' || overflow === 'scroll' || parent.matches('.v-slide-group__container')) {
          if (parent.scrollWidth > parent.clientWidth + 1) scrollable = true
        }
        if (overflow === 'hidden' || overflow === 'clip') {
          const box = parent.getBoundingClientRect()
          left = Math.max(left, box.left)
          right = Math.min(right, box.right)
        }
      }
      if (scrollable) continue
      // Deliberate one line ellipsis keeps the control inside its box.
      if (rect.left < left - 1 || rect.right > right + 1) {
        problems.push(`${element.tagName.toLowerCase()}.${[...element.classList].slice(0, 2).join('.')} "${element.textContent!.trim().slice(0, 24)}" ${Math.round(rect.left)}..${Math.round(rect.right)} of ${Math.round(left)}..${Math.round(right)}`)
      }
    }
    return [...new Set(problems)].slice(0, 12)
  })
}

async function expectFits (page: Page, where: string) {
  await expect.soft(page.locator('body'), where).toBeVisible()
  expect.soft(await findClipped(page), `clipped on ${where}`).toEqual([])
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  expect.soft(overflow, `horizontal scroll on ${where}`).toBeLessThanOrEqual(0)
}

for (const size of SIZES) {
  test.describe(`${size.width}x${size.height}`, () => {
    test.use({ viewport: size, allowedConsoleErrors: [FAILED_RESOURCE] })

    test('list, header, search and overlays fit', async ({ page }) => {
      await gotoList(page)
      await expectFits(page, 'list')

      // One line logo.
      const word = (await page.locator('.app-logo__word').boundingBox())!
      expect.soft(word.height, 'logo wraps').toBeLessThan(34)

      // Search stays usable: 160px, or the whole row when the screen is narrower than that.
      const search = (await searchBox(page).locator('xpath=ancestor::*[contains(@class,"v-field ")][1]').boundingBox())!
      expect.soft(search.width, 'search field width').toBeGreaterThanOrEqual(Math.min(160, size.width - 40))

      const sort = page.getByRole('button', { name: /^Sort by / })
      await sort.click()
      await expect(page.getByRole('list', { name: 'Sort rockets' })).toBeVisible()
      await expectFits(page, 'sort menu')
      await page.keyboard.press('Escape')

      const filters = page.getByRole('button', { name: /^Filters, / })
      if (await filters.isVisible()) {
        await filters.click()
        await expect(page.getByRole('dialog', { name: 'Filters' })).toBeVisible()
        await expectFits(page, 'filter sheet')
        await page.keyboard.press('Escape')
      }
    })

    test('add rocket dialog fits', async ({ page }) => {
      await gotoList(page)
      await page.getByRole('main').getByRole('button', { name: 'Add rocket' }).first().click()
      const form = page.getByRole('form', { name: 'Add a rocket' })
      await expect(form).toBeVisible()
      await expectFits(page, 'dialog')

      for (const name of ['Cancel', 'Add rocket', 'Close']) {
        const button = form.getByRole('button', { name, exact: true })
        await expect.soft(button, `${name} reachable`).toBeInViewport({ ratio: 1 })
      }
      // The fields need room between the header and the footer.
      const body = (await form.locator('.rcd__body').boundingBox())!
      expect.soft(body.height, 'room for fields').toBeGreaterThanOrEqual(Math.min(220, size.height * 0.4))

      await form.getByRole('button', { name: 'Open calendar' }).click()
      const calendar = page.getByRole('dialog', { name: 'Choose first flight date' })
      await expect(calendar).toBeVisible()
      await expectFits(page, 'calendar')
      for (const name of ['Previous month', 'Next month', 'Today', 'Close']) {
        await expect.soft(calendar.getByRole('button', { name }), `${name} reachable`).toBeInViewport({ ratio: 1 })
      }
      // Two digit days stay on one line, inside their own cell.
      const broken = await calendar.locator('[data-date]').evaluateAll(days => days.filter(day => {
        const range = document.createRange()
        range.selectNodeContents(day)
        return range.getClientRects().length > 1 || range.getBoundingClientRect().width > day.getBoundingClientRect().width + 1
      }).map(day => day.textContent?.trim()))
      expect.soft(broken, 'wrapped or overflowing day numbers').toEqual([])
      await calendar.getByRole('button', { name: 'Close' }).click()
      await expect(calendar).toBeHidden()

      // Submitting empty shows errors, which must fit too.
      await form.getByTestId('rocket-create-submit').click({ force: true })
      await expectFits(page, 'dialog with errors')
    })

    test('detail, missing data and 404 fit', async ({ page }) => {
      for (const path of [`/rockets/${IDS.falcon9}`, `/rockets/${IDS.starshipV3}`, `/rockets/${IDS.unknown}`, '/nowhere/at/all']) {
        await page.goto(path)
        await expect(page.getByRole('heading', { level: 1 }).or(page.getByRole('heading', { name: /not found/i })).first()).toBeVisible()
        await expectFits(page, path)
      }
    })

    test('empty, error and toast states fit', async ({ page, api }) => {
      await page.goto('/?q=zzzzzz')
      await expect(page.getByRole('heading', { name: 'No rockets match these filters' })).toBeVisible()
      await expectFits(page, 'empty')

      // Adding a rocket with unbroken text raises a toast and fills a card with it.
      await gotoList(page)
      await page.getByRole('main').getByRole('button', { name: 'Add rocket' }).first().click()
      const form = page.getByRole('form', { name: 'Add a rocket' })
      await form.getByRole('textbox', { name: 'Name' }).fill('N'.repeat(70))
      await form.getByRole('textbox', { name: 'Description' }).fill(LONG_TEXT)
      await form.getByTestId('rocket-create-submit').click()
      await expect(form).toBeHidden()
      await page.waitForTimeout(1200)
      await expectFits(page, 'toast and long card')

      await page.getByRole('link', { name: /NNNN/ }).first().click()
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await expectFits(page, 'long detail')
      await expect.soft(page.locator('.rocket-hero__description'), 'full description kept').toContainText('Second paragraph.')

      api.list.status = 429
      await page.evaluate(() => localStorage.clear())
      await page.goto('/')
      await expect(page.getByRole('alert').filter({ hasText: 'rate limited' })).toBeVisible()
      await expectFits(page, 'error')
    })
  })
}
