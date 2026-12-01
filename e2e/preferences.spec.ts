import type { Page } from '@playwright/test'
import { expect, gotoList, ROCKET_COUNT, rocketCard, rocketCards, searchBox, test, themeOptions } from './fixtures'

const app = (page: Page) => page.locator('.v-application')

const bodyBackground = (page: Page) =>
  app(page).evaluate(element => getComputedStyle(element).backgroundColor)

/** Relative luminance of an rgb() string, 0 (black) to 1 (white). */
function luminance (rgb: string): number {
  const [r, g, b] = (rgb.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number).map(value => value / 255)
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
}

test.describe('theme', () => {
  test.use({ colorScheme: 'light' })

  test('starts dark even when the system is light', async ({ page }) => {
    await gotoList(page)
    await expect((await themeOptions(page)).getByRole('radio', { name: 'Dark theme' })).toBeChecked()
    await expect(app(page)).toHaveClass(/v-theme--dark/)
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(8, 15, 28)')
  })

  test('dark and light choices persist across reloads', async ({ page }) => {
    await gotoList(page)
    await (await themeOptions(page)).getByRole('radio', { name: 'Light theme' }).click()
    await expect(app(page)).toHaveClass(/v-theme--light/)

    await (await themeOptions(page)).getByRole('radio', { name: 'Dark theme' }).click()
    await expect(app(page)).toHaveClass(/v-theme--dark/)
    await expect.poll(async () => luminance(await bodyBackground(page))).toBeLessThan(0.2)

    await page.reload()
    await expect(app(page)).toHaveClass(/v-theme--dark/)
    await expect((await themeOptions(page)).getByRole('radio', { name: 'Dark theme' })).toBeChecked()
    expect(await page.evaluate(() => localStorage.getItem('allo:theme'))).toBe('dark')

    await (await themeOptions(page)).getByRole('radio', { name: 'Light theme' }).click()
    await expect(app(page)).toHaveClass(/v-theme--light/)
    await page.reload()
    await expect(app(page)).toHaveClass(/v-theme--light/)
    await expect.poll(async () => luminance(await bodyBackground(page))).toBeGreaterThan(0.8)
    expect(await page.evaluate(() => localStorage.getItem('allo:theme'))).toBe('light')
  })

  test.describe('system dark', () => {
    test.use({ colorScheme: 'dark' })

    test('"Match system" follows prefers-color-scheme', async ({ page }) => {
      await gotoList(page)
      await (await themeOptions(page)).getByRole('radio', { name: 'Match system theme' }).click()
      await expect(app(page)).toHaveClass(/v-theme--dark/)
      await page.emulateMedia({ colorScheme: 'light' })
      await expect(app(page)).toHaveClass(/v-theme--light/)
    })
  })
})

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })

  test('the app works and animations are neutralised', async ({ page }) => {
    await gotoList(page)
    await expect(rocketCards(page)).toHaveCount(ROCKET_COUNT)
    const duration = await page
      .getByRole('heading', { level: 1 })
      .evaluate(element => Number.parseFloat(getComputedStyle(element).animationDuration))
    expect(duration).toBeLessThan(0.001)

    await rocketCard(page, 'Falcon Heavy').getByRole('link').click()
    await expect(page.getByRole('heading', { level: 1, name: 'Falcon Heavy' })).toBeVisible()
    await page.getByRole('link', { name: 'All rockets' }).click()
    await expect(rocketCards(page)).toHaveCount(ROCKET_COUNT)
  })
})

test.describe('keyboard', () => {
  test('Tab reaches a card and Enter opens its detail', async ({ page, browserName }) => {
    await gotoList(page)
    // WebKit only tabs to links with Option+Tab, like Safari.
    const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab'
    await searchBox(page).focus()
    let onCard = false
    for (let index = 0; index < 60 && !onCard; index++) {
      await page.keyboard.press(tab)
      onCard = await page.evaluate(() => !!document.activeElement?.closest('[data-rocket-id]'))
    }
    expect(onCard, 'a rocket card received focus').toBe(true)
    const href = await page.evaluate(() => document.activeElement?.getAttribute('href'))
    expect(href).toMatch(/^\/rockets\//)

    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(new RegExp(`${href}$`))
    const heading = page.getByRole('heading', { level: 1 })
    await expect(heading).toBeVisible()
    // Focus moves to the rocket name for screen reader and keyboard users.
    await expect(heading).toBeFocused()
  })

  test('skip link jumps to the main content', async ({ page, browserName }) => {
    await gotoList(page)
    await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab')
    const skip = page.getByRole('link', { name: 'Skip to content' })
    await expect(skip).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/#main-content$/)
  })
})

test.describe('theme menu on phones', () => {
  const menuButton = (page: Page) => page.getByRole('button', { name: 'Theme options' })
  const group = (page: Page) => page.getByRole('radiogroup', { name: 'Color theme' })

  for (const [width, height] of [[160, 640], [390, 844], [599, 900]] as const) {
    test.describe(`${width}x${height}`, () => {
      test.use({ viewport: { width, height } })

      test('the three options sit behind a menu button', async ({ page }) => {
        await gotoList(page)
        await expect(group(page)).toHaveCount(0)
        await expect(menuButton(page)).toHaveAttribute('aria-expanded', 'false')
        await menuButton(page).click()
        await expect(menuButton(page)).toHaveAttribute('aria-expanded', 'true')
        await expect(group(page).getByRole('radio')).toHaveCount(3)
        for (const radio of await group(page).getByRole('radio').all()) {
          await expect(radio).toBeInViewport({ ratio: 1 })
        }
      })
    })
  }

  test.describe('keyboard', () => {
    test.use({ viewport: { width: 390, height: 844 }, colorScheme: 'light' })

    test('opens, moves with arrows, closes with Escape and returns focus', async ({ page }) => {
      await gotoList(page)
      await menuButton(page).focus()
      await page.keyboard.press('Enter')
      await expect(group(page).getByRole('radio', { name: 'Dark theme' })).toBeFocused()
      await page.keyboard.press('ArrowRight')
      await expect(group(page).getByRole('radio', { name: 'Match system theme' })).toBeFocused()
      await expect(group(page)).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(group(page)).toBeHidden()
      await expect(menuButton(page)).toBeFocused()
    })

    test('closes on outside click and when focus tabs away', async ({ page }) => {
      await gotoList(page)
      await menuButton(page).click()
      await expect(group(page)).toBeVisible()
      await page.getByRole('heading', { level: 1 }).click()
      await expect(group(page)).toBeHidden()

      await menuButton(page).focus()
      await page.keyboard.press('Enter')
      await expect(group(page).getByRole('radio', { name: 'Dark theme' })).toBeFocused()
      await page.keyboard.press('Tab')
      await expect(group(page)).toBeHidden()
    })

    test('picking an option applies it and closes the menu', async ({ page }) => {
      await gotoList(page)
      await menuButton(page).click()
      await group(page).getByRole('radio', { name: 'Light theme' }).click()
      await expect(page.locator('.v-application')).toHaveClass(/v-theme--light/)
      await expect(group(page)).toBeHidden()
    })
  })

  test.describe('landscape phone', () => {
    test.use({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true })
    test.skip(({ browserName }) => browserName !== 'chromium', 'touch pointer emulation is checked once')

    test('also uses the menu', async ({ page }) => {
      await gotoList(page)
      await expect(menuButton(page)).toBeVisible()
      await expect(group(page)).toHaveCount(0)
    })
  })

  test.describe('tablet and up', () => {
    test.use({ viewport: { width: 600, height: 900 } })

    test('shows the options inline', async ({ page }) => {
      await gotoList(page)
      await expect(group(page)).toBeVisible()
      await expect(menuButton(page)).toHaveCount(0)
    })
  })
})

test.describe('icon motion', () => {
  /** Names of the animations declared on every app icon glyph on screen. */
  const glyphMotions = (page: Page) => page.locator('.app-icon .v-icon__svg').evaluateAll(glyphs =>
    glyphs.map(glyph => getComputedStyle(glyph).animationName))

  test('every icon animates on appear and replays on hover', async ({ page, isMobile }) => {
    await gotoList(page)
    const names = await glyphMotions(page)
    expect(names.length).toBeGreaterThan(3)
    for (const name of names) expect(name).toMatch(/^app-icon-/)

    test.skip(isMobile, 'no hover on touch')
    const add = page.getByRole('main').getByRole('button', { name: 'Add rocket' }).first()
    await add.hover()
    await expect.poll(() => add.locator('.app-icon').evaluate(icon => getComputedStyle(icon).animationName))
      .toBe('app-icon-spin')
  })

  test('nothing keeps moving once loaded, and reduced motion silences icons', async ({ page }) => {
    await gotoList(page)
    // WCAG 2.2.2: self starting motion must end within five seconds.
    await page.waitForTimeout(5000)
    const running = await page.evaluate(() => document.getAnimations()
      // Shimmer marks content still loading (off screen lazy images), not decoration.
      .filter(a => a.playState === 'running' && (a as CSSAnimation).animationName !== 'app-shimmer')
      .map(a => `${(a as CSSAnimation).animationName} on ${(a.effect as KeyframeEffect).target?.getAttribute('class')}`))
    expect(running).toEqual([])

    await page.emulateMedia({ reducedMotion: 'reduce' })
    const durations = await page.locator('.app-icon .v-icon__svg').evaluateAll(glyphs =>
      glyphs.map(glyph => Number.parseFloat(getComputedStyle(glyph).animationDuration)))
    for (const seconds of durations) expect(seconds).toBeLessThan(0.001)
  })
})
