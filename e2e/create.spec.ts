import type { Page } from '@playwright/test'
import { expect, gotoList, ROCKET_COUNT, rocketCard, rocketCards, settleAnimations, test } from './fixtures'

const NEW_ROCKET = {
  name: 'Falcon Test 10',
  description: 'A test vehicle added from the end to end suite.',
}

async function openDialog (page: Page) {
  await page.getByRole('main').getByRole('button', { name: 'Add rocket' }).first().click()
  const form = page.getByRole('form', { name: 'Add a rocket' })
  await expect(form).toBeVisible()
  // The dialog focuses Name once its enter transition ends; wait so typing is not redirected.
  await expect(form.getByRole('textbox', { name: 'Name' })).toBeFocused()
  return form
}

async function fillAndSubmit (page: Page, rocket = NEW_ROCKET) {
  const form = await openDialog(page)
  await form.getByRole('textbox', { name: 'Name' }).fill(rocket.name)
  await form.getByRole('textbox', { name: 'Description' }).fill(rocket.description)
  await form.getByRole('textbox', { name: 'Cost per launch' }).fill('12000000')
  await form.getByRole('button', { name: 'Add rocket' }).click()
  await expect(form).toBeHidden()
}

test.describe('add rocket', () => {
  test('validation blocks an empty form', async ({ page }) => {
    await gotoList(page)
    const form = await openDialog(page)
    // The submit button is aria-disabled (still focusable and clickable) until the form is valid.
    await form.getByRole('button', { name: 'Add rocket' }).click({ force: true })
    await expect(form).toBeVisible()
    await expect(form).toContainText('Give your rocket a name.')
    await expect(form.getByRole('textbox', { name: 'Name' })).toBeFocused()
    await form.getByRole('button', { name: 'Cancel' }).click()
    await expect(form).toBeHidden()
    await expect(rocketCards(page)).toHaveCount(ROCKET_COUNT)
  })

  test('appears instantly as saving, settles, persists and opens its detail', async ({ page }) => {
    await gotoList(page)
    // Optimistic: the card shows up right away, flagged as saving (watched from
    // before submit, the simulated request only takes ~700ms).
    const saving = page.getByLabel(`${NEW_ROCKET.name}, saving`)
    const sawSaving = saving.waitFor({ state: 'visible', timeout: 10_000 })
    await fillAndSubmit(page)
    await sawSaving
    const card = rocketCard(page, NEW_ROCKET.name)

    // Settles into a normal link card (the saving card animates out meanwhile).
    await expect(card.filter({ hasText: 'Added by you' })).toBeVisible()
    await expect(card).toHaveCount(1)
    await expect(card).not.toContainText('Saving')
    await expect(rocketCards(page)).toHaveCount(ROCKET_COUNT + 1)
    await expect(page.getByRole('region', { name: 'Notifications' })).toContainText('Rocket added')

    await page.reload()
    await expect(rocketCard(page, NEW_ROCKET.name)).toContainText('Added by you')
    await expect(rocketCards(page)).toHaveCount(ROCKET_COUNT + 1)
    const stored = await page.evaluate(() => localStorage.getItem('allo:local-rockets'))
    expect(stored).toContain(NEW_ROCKET.name)

    await rocketCard(page, NEW_ROCKET.name).getByRole('link').click()
    await expect(page).toHaveURL(/\/rockets\/local-/)
    await expect(page.getByRole('heading', { level: 1, name: NEW_ROCKET.name })).toBeVisible()
    await expect(page.getByRole('main')).toContainText(NEW_ROCKET.description)
    await expect(page.getByRole('main')).toContainText('Added by you')
  })

  test('forced failure rolls back and offers Retry', async ({ page }) => {
    await gotoList(page, '/?failCreate=1')
    const sawSaving = page.getByLabel(`${NEW_ROCKET.name}, saving`).waitFor({ state: 'visible', timeout: 10_000 })
    await fillAndSubmit(page)
    await sawSaving

    const card = rocketCard(page, NEW_ROCKET.name)

    const alerts = page.getByRole('region', { name: 'Alerts' })
    await expect(alerts).toContainText('Couldn\'t add rocket')
    await expect(card).toHaveCount(0)
    await expect(rocketCards(page)).toHaveCount(ROCKET_COUNT)
    await expect(alerts.getByRole('button', { name: 'Retry' })).toBeVisible()

    await page.reload()
    await expect(rocketCards(page)).toHaveCount(ROCKET_COUNT)
    expect(await page.evaluate(() => localStorage.getItem('allo:local-rockets') ?? '')).not.toContain(NEW_ROCKET.name)
  })

  test('Retry after a one off failure succeeds', async ({ page }) => {
    await gotoList(page, '/?failCreate=once')
    await fillAndSubmit(page)
    const alerts = page.getByRole('region', { name: 'Alerts' })
    await expect(alerts).toContainText('Couldn\'t add rocket')
    await expect(rocketCard(page, NEW_ROCKET.name)).toHaveCount(0)

    await alerts.getByRole('button', { name: 'Retry' }).click()
    const card = rocketCard(page, NEW_ROCKET.name)
    await expect(card.filter({ hasText: 'Added by you' })).toBeVisible()
    await expect(card).toHaveCount(1)
    await expect(page.getByRole('region', { name: 'Notifications' })).toContainText('Rocket added')
  })
})

test.describe('add rocket form layout', () => {
  async function openForm (page: Page) {
    await gotoList(page)
    await page.getByRole('main').getByRole('button', { name: 'Add rocket' }).first().click()
    const form = page.getByRole('form', { name: 'Add a rocket' })
    await expect(form).toBeVisible()
    return form
  }

  test('only Name and Description are marked required', async ({ page }) => {
    const form = await openForm(page)
    await expect(form.getByText('* Required field')).toBeVisible()
    // The asterisk is decorative: accessible names stay clean, `required` is announced.
    for (const name of ['Name', 'Description']) {
      const input = form.getByRole('textbox', { name, exact: true })
      await expect(input).toHaveAttribute('required', '')
    }
    await expect(form.locator('.v-field-label--floating .required-mark, .v-label:not(.v-field-label--floating) .required-mark').filter({ visible: true })).toHaveCount(2)
    await expect(form.locator('[required]')).toHaveCount(2)
  })

  test('the calendar button sits at the right edge of First flight', async ({ page }) => {
    const form = await openForm(page)
    const button = form.getByRole('button', { name: 'Open calendar' })
    await button.scrollIntoViewIfNeeded()
    await settleAnimations(page)
    const field = (await button.locator('xpath=ancestor::*[contains(@class,"v-field ")][1]').boundingBox())!
    const icon = (await button.boundingBox())!
    expect(field.x + field.width - (icon.x + icon.width)).toBeLessThanOrEqual(20)
  })

  test.describe('first flight calendar', () => {
    const calendar = (page: Page) => page.getByRole('dialog', { name: 'Choose first flight date' })
    const input = (page: Page) => page.getByRole('textbox', { name: 'First flight' })

    test('picks a date by month, year and day', async ({ page }) => {
      const form = await openForm(page)
      await form.getByRole('button', { name: 'Open calendar' }).click()
      await calendar(page).getByRole('combobox', { name: 'Year' }).selectOption('2018')
      await calendar(page).getByRole('combobox', { name: 'Month' }).selectOption({ label: 'May' })
      await calendar(page).getByRole('button', { name: 'May 11, 2018' }).click()
      await expect(calendar(page)).toBeHidden()
      await expect(input(page)).toHaveValue('2018-05-11')
      await expect(form.getByRole('button', { name: 'Open calendar' })).toBeFocused()
    })

    test('works from the keyboard and Escape leaves the form open', async ({ page }) => {
      const form = await openForm(page)
      await input(page).fill('2018-05-11')
      await form.getByRole('button', { name: 'Open calendar' }).press('Enter')
      const day = (name: string) => calendar(page).getByRole('button', { name, exact: true })
      await expect(day('May 11, 2018')).toBeFocused()
      for (const [key, date] of [
        ['ArrowRight', 'May 12, 2018'],
        ['ArrowDown', 'May 19, 2018'],
        ['Home', 'May 13, 2018'],
        ['End', 'May 19, 2018'],
        ['PageDown', 'Jun 19, 2018'],
        ['Shift+PageUp', 'Jun 19, 2017'],
      ] as const) {
        await page.keyboard.press(key)
        await expect(day(date)).toBeFocused()
      }
      await page.keyboard.press('Escape')
      await expect(calendar(page)).toBeHidden()
      await expect(form).toBeVisible()
      await expect(input(page)).toHaveValue('2018-05-11')

      await form.getByRole('button', { name: 'Open calendar' }).press('Enter')
      await expect(day('May 11, 2018')).toBeFocused()
      await page.keyboard.press('ArrowLeft')
      await page.keyboard.press('Enter')
      await expect(input(page)).toHaveValue('2018-05-10')
    })

    test('Clear empties the field and typing still validates', async ({ page }) => {
      const form = await openForm(page)
      await input(page).fill('20180511')
      await expect(input(page)).toHaveValue('2018-05-11')
      await form.getByRole('button', { name: 'Open calendar' }).click()
      await calendar(page).getByRole('button', { name: 'Clear' }).click()
      await expect(input(page)).toHaveValue('')

      await input(page).fill('2020-02-31')
      await input(page).blur()
      await expect(form.getByText('Use a valid date.')).toBeVisible()
    })
  })

  test('the cost hint has room above and below, without stretching its neighbour', async ({ page }) => {
    const form = await openForm(page)
    const field = (name: string) => form.locator('.rcd__grid .v-input').filter({ hasText: name }).locator('.v-field')
    const hint = form.getByText('Optional, in US dollars.')
    await hint.scrollIntoViewIfNeeded()
    await settleAnimations(page)

    const box = (await hint.boundingBox())!
    const cost = (await field('Cost per launch').boundingBox())!
    // Below the hint: First flight's label on two columns, the Country box on one.
    const wide = page.viewportSize()!.width >= 600
    const next = wide
      ? form.locator('.rcd__date .v-field-label--floating')
      : field('Country')
    expect(box.y - (cost.y + cost.height)).toBeGreaterThanOrEqual(10)
    expect((await next.boundingBox())!.y - (box.y + box.height)).toBeGreaterThanOrEqual(12)
    expect((await field('Country').boundingBox())!.height).toBeCloseTo(cost.height, 0)
  })

  for (const width of [160, 199, 390]) {
    test.describe(`${width}px`, () => {
      test.use({ viewport: { width, height: 700 } })

      test('Cancel and Add rocket stay on screen and easy to tap', async ({ page }) => {
        const form = await openForm(page)
        for (const name of ['Cancel', 'Add rocket']) {
          const button = form.getByRole('button', { name, exact: true })
          await expect(button).toBeInViewport({ ratio: 1 })
          await expect.poll(async () => Math.round((await button.boundingBox())!.height)).toBeGreaterThanOrEqual(44)
        }
      })
    })
  }
})
