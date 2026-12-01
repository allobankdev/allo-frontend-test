import type { Page } from '@playwright/test'
import { expect, gotoList, IDS, ROCKET_COUNT, rocketCards, test } from './fixtures'

async function expectNoHorizontalScroll (page: Page) {
  const overflow = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
  }))
  expect(overflow.scroll, `scrollWidth ${overflow.scroll} > clientWidth ${overflow.client}`).toBeLessThanOrEqual(overflow.client)
}

test.describe('mobile', () => {
  test.skip(({ isMobile }) => !isMobile, 'phone projects only')

  test('filters live in a bottom sheet', async ({ page }) => {
    await gotoList(page)
    // Inline chip groups are not rendered on phones.
    await expect(page.getByRole('search').getByRole('group', { name: 'Family' })).toHaveCount(0)
    await page.getByRole('button', { name: 'Filters, 0 active' }).click()
    const sheet = page.getByRole('dialog', { name: 'Filters' })
    await expect(sheet).toBeVisible()
    await sheet.getByRole('group', { name: 'Family' }).locator('.v-chip').filter({ hasText: 'Falcon' }).click()
    await expect(page).toHaveURL(/[?&]family=falcon/)
    await expect(sheet.getByRole('button', { name: 'Show 7 rockets' })).toBeVisible()
    await sheet.getByRole('button', { name: 'Clear all' }).click()
    await expect(sheet.getByRole('button', { name: `Show ${ROCKET_COUNT} rockets` })).toBeVisible()
    await sheet.getByRole('button', { name: `Show ${ROCKET_COUNT} rockets` }).click()
    await expect(sheet).toBeHidden()
    await expect(rocketCards(page)).toHaveCount(ROCKET_COUNT)
  })

  test('add rocket dialog is full screen', async ({ page }) => {
    await gotoList(page)
    await page.getByRole('main').getByRole('button', { name: 'Add rocket' }).first().click()
    const form = page.getByRole('form', { name: 'Add a rocket' })
    await expect(form).toBeVisible()
    const viewport = page.viewportSize()!
    // Polled: the enter transition scales the dialog up from 0.96.
    await expect.poll(async () => Math.round((await form.boundingBox())!.width))
      .toBeGreaterThanOrEqual(viewport.width - 1)
  })
})

test.describe('360px wide', () => {
  test.use({ viewport: { width: 360, height: 740 } })

  test('list has no horizontal scroll', async ({ page }) => {
    await gotoList(page)
    await expectNoHorizontalScroll(page)
    await page.goto('/?q=starship&family=starship&status=active')
    await expect(rocketCards(page).first()).toBeVisible()
    await expectNoHorizontalScroll(page)
  })

  test('detail has no horizontal scroll', async ({ page }) => {
    for (const id of [IDS.falcon9, IDS.starshipV3]) {
      await page.goto(`/rockets/${id}`)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await expectNoHorizontalScroll(page)
    }
  })
})

test.describe('hero art', () => {
  for (const width of [160, 390, 960, 1280, 1920]) {
    test(`is fully drawn and clear of header and text at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await gotoList(page)
      const problems = await page.evaluate(() => {
        const svg = document.querySelector('.orbit-art')!
        const frame = svg.getBoundingClientRect()
        const found: string[] = []
        // Points on each outline: the box of a rotated ellipse would overstate its size.
        for (const shape of svg.querySelectorAll<SVGGeometryElement>('ellipse, circle, path')) {
          const matrix = shape.getScreenCTM()!
          const length = shape.getTotalLength()
          for (let step = 0; step <= 90; step++) {
            const point = shape.getPointAtLength((length * step) / 90).matrixTransform(matrix)
            if (point.x < frame.left - 1 || point.x > frame.right + 1 || point.y < frame.top - 1 || point.y > frame.bottom + 1) {
              found.push(`${shape.tagName} is cut by the drawing frame`)
              break
            }
          }
        }
        if (frame.top < document.querySelector('.app-header')!.getBoundingClientRect().bottom) found.push('under the header')
        if (frame.bottom > document.querySelector('.hero__lede')!.getBoundingClientRect().top + 1) found.push('overlaps the text below')
        if (frame.left < 0 || frame.right > document.documentElement.clientWidth) found.push('off screen')
        return found
      })
      expect(problems).toEqual([])
    })
  }
})
