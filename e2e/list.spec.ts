import type { Page } from '@playwright/test'
import {
  expect,
  expectNoBrokenValues,
  gotoList,
  ROCKET_COUNT,
  rocketCard,
  rocketCards,
  searchBox,
  test,
} from './fixtures'

/** Inline filter groups on desktop, bottom sheet on phones. Returns the container. */
async function openFilters (page: Page, isMobile: boolean) {
  if (!isMobile) return page.getByRole('search', { name: 'Filter rockets' })
  await page.getByRole('button', { name: /^Filters, \d+ active$/ }).click()
  const sheet = page.getByRole('dialog', { name: 'Filters' })
  await expect(sheet).toBeVisible()
  return sheet
}

async function closeFilters (page: Page, isMobile: boolean) {
  if (!isMobile) return
  await page.getByRole('dialog', { name: 'Filters' }).getByRole('button', { name: /^Show \d+ rockets?$/ }).click()
  await expect(page.getByRole('dialog', { name: 'Filters' })).toBeHidden()
}

function chip (container: ReturnType<Page['getByRole']>, group: string, label: string) {
  return container.getByRole('group', { name: group }).locator('.v-chip').filter({ hasText: label })
}

async function cardNames (page: Page): Promise<string[]> {
  return rocketCards(page).getByRole('heading', { level: 3 }).allInnerTexts()
}

test.describe('rocket list', () => {
  test('shows a skeleton while loading, then all rockets', async ({ page, api }) => {
    api.list.delayMs = 1200
    await page.goto('/')
    const loading = page.getByRole('status').filter({ hasText: 'Loading rockets' }).first()
    await expect(loading).toBeVisible()
    await expect(page.locator('[aria-busy="true"]').first()).toBeVisible()
    await expect(rocketCards(page)).toHaveCount(ROCKET_COUNT)
    await expect(page.getByRole('status').filter({ hasText: `Showing all ${ROCKET_COUNT} rockets` })).toBeVisible()
    expect(api.calls.list).toBe(1)
  })

  test('each card shows an image or fallback, a name and a description', async ({ page }) => {
    await gotoList(page)
    const cards = rocketCards(page)
    await expect(cards).toHaveCount(ROCKET_COUNT)
    for (const card of await cards.all()) {
      await expect(card.getByRole('img')).toHaveCount(1)
      await expect(card.getByRole('heading', { level: 3 })).not.toBeEmpty()
      await expect(card.locator('p').nth(1)).not.toBeEmpty()
    }
    // Starship V3 has no image in the API: designed fallback instead of a broken image.
    await expect(rocketCard(page, 'Starship V3').getByRole('img', { name: 'Starship V3. No image available' })).toBeVisible()
    await expectNoBrokenValues(page)
  })

  test('search filters results and writes the q param', async ({ page }) => {
    await gotoList(page)
    await searchBox(page).fill('prototype')
    await expect(page).toHaveURL(/[?&]q=prototype(?:&|$)/)
    await expect(rocketCards(page)).toHaveCount(2)
    expect(await cardNames(page)).toEqual(['Starship Prototype', 'Super Heavy Prototype'])
    await expect(page.getByRole('status').filter({ hasText: `Showing 2 of ${ROCKET_COUNT} rockets` })).toBeVisible()
  })

  test('family, status and sort chips update the URL and results', async ({ page, isMobile }) => {
    await gotoList(page)
    const filters = await openFilters(page, isMobile)

    await chip(filters, 'Family', 'Starship').click()
    await expect(page).toHaveURL(/[?&]family=starship(?:&|$)/)
    await chip(filters, 'Status', 'Active').click()
    await expect(page).toHaveURL(/[?&]status=active(?:&|$)/)
    await closeFilters(page, isMobile)
    await expect(rocketCards(page)).toHaveCount(3)

    await page.getByRole('button', { name: /^Sort by / }).click()
    await page.getByRole('list', { name: 'Sort rockets' }).getByText('Name, Z to A', { exact: true }).click()
    await expect(page).toHaveURL(/[?&]sort=-name(?:&|$)/)
    await expect.poll(() => cardNames(page)).toEqual(['Super Heavy Prototype', 'Starship V3', 'Starship'])
  })

  test('sort by cost puts the most expensive rocket first', async ({ page }) => {
    await gotoList(page)
    await page.getByRole('button', { name: /^Sort by / }).click()
    await page.getByRole('list', { name: 'Sort rockets' }).getByText('Cost, highest first', { exact: true }).click()
    await expect(page).toHaveURL(/[?&]sort=-cost(?:&|$)/)
    await expect.poll(async () => (await cardNames(page))[0]).toBe('Falcon Heavy')
  })

  test('a shared URL restores filters and results', async ({ page, isMobile }) => {
    await gotoList(page, '/?q=starship&family=starship&status=active&sort=-name')
    await expect(searchBox(page)).toHaveValue('starship')
    await expect(rocketCards(page)).toHaveCount(3)
    expect(await cardNames(page)).toEqual(['Super Heavy Prototype', 'Starship V3', 'Starship'])
    await expect(page.getByRole('button', { name: 'Sort by Name, Z to A' })).toBeVisible()
    const active = page.getByRole('group', { name: 'Active filters' })
    await expect(active).toContainText('Starship')
    await expect(active).toContainText('Active')
    if (isMobile) {
      await expect(page.getByRole('button', { name: /^Filters, [1-9]\d* active$/ })).toBeVisible()
    } else {
      await expect(chip(page.getByRole('search'), 'Status', 'Active')).toHaveClass(/filter-chip--selected/)
    }
  })

  test('invalid params in a shared URL are ignored', async ({ page }) => {
    await gotoList(page, '/?status=banana&sort=sideways&family=%%%')
    await expect(rocketCards(page)).toHaveCount(ROCKET_COUNT)
  })

  test('clear all resets every filter', async ({ page }) => {
    await gotoList(page, '/?family=falcon&status=retired')
    await expect(rocketCards(page)).toHaveCount(5)
    await page.getByRole('group', { name: 'Active filters' }).getByRole('button', { name: 'Clear all' }).click()
    await expect(rocketCards(page)).toHaveCount(ROCKET_COUNT)
    await expect(page).not.toHaveURL(/[?&](family|status)=/)
  })

  test('no matches shows the empty state with a way out', async ({ page }) => {
    await page.goto('/?q=zzzzzz')
    await expect(page.getByRole('heading', { name: 'No rockets match these filters' })).toBeVisible()
    await expect(rocketCards(page)).toHaveCount(0)
    await page.getByRole('main').getByRole('button', { name: 'Clear filters' }).click()
    await expect(rocketCards(page)).toHaveCount(ROCKET_COUNT)
    await expect(page).not.toHaveURL(/[?&]q=/)
  })

  test('"/" focuses the search box', async ({ page }) => {
    await gotoList(page)
    await page.locator('body').click({ position: { x: 5, y: 300 } })
    await page.keyboard.press('/')
    await expect(searchBox(page)).toBeFocused()
  })
})
