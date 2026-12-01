/**
 * Shared Playwright fixtures.
 *
 * - `api`: auto fixture that mocks the Launch Library 2 endpoints with
 *   `page.route`, using the fixture captured from the live API
 *   (tests/fixtures/launchers.json). Tests flip `api.list` / `api.detail`
 *   to simulate 500, 429, 404 or slow responses.
 * - Rocket images from the LL2 CDN are served as a local SVG so runs are
 *   offline and deterministic.
 * - `consoleErrors`: auto fixture that fails the test on any console error or
 *   uncaught page error, except patterns allowed with
 *   `test.use({ allowedConsoleErrors: [...] })` (e.g. a mocked 500).
 */
import AxeBuilder from '@axe-core/playwright'
import { test as base, expect, type Page, type Route } from '@playwright/test'
import { readFileSync } from 'node:fs'

/* ------------------------------------------------------------------ data */

export interface ApiLauncherFixture {
  id: number
  name: string
  full_name: string
  description: string
  family: string | null
  variant: string | null
  active: boolean | null
  reusable: boolean | null
  launch_cost: string | number | null
  maiden_flight: string | null
  image_url: string | null
  [key: string]: unknown
}

interface ListPage {
  count: number
  next: string | null
  previous: string | null
  results: ApiLauncherFixture[]
}

export const launcherPage: ListPage = JSON.parse(
  readFileSync(new URL('../tests/fixtures/launchers.json', import.meta.url), 'utf8'),
) as ListPage

export const launchers = launcherPage.results

export const ROCKET_COUNT = launchers.length

export function launcherById (id: number | string): ApiLauncherFixture | undefined {
  return launchers.find(launcher => String(launcher.id) === String(id))
}

/** Detail endpoint shape: same row, numeric `launch_cost` (as the real API returns). */
export function detailFor (launcher: ApiLauncherFixture): ApiLauncherFixture {
  const cost = launcher.launch_cost
  return {
    ...launcher,
    launch_cost: cost === null || cost === '' ? null : Number(cost),
  }
}

/** Ids used across specs. */
export const IDS = {
  falcon9: 164,
  falconHeavy: 161,
  /** Starship V3: no image, no launch cost. */
  starshipV3: 522,
  unknown: 999_999,
} as const

/* ---------------------------------------------------------------- api mock */

export interface EndpointBehavior {
  /** HTTP status to answer with (200 = fixture data). */
  status: number
  /** Artificial latency in ms. */
  delayMs: number
}

export interface ApiMock {
  list: EndpointBehavior
  detail: EndpointBehavior
  /** Request counters, handy to assert retries. */
  calls: { list: number, detail: number }
  /** Reset both endpoints to healthy, instant responses. */
  healthy: () => void
}

const API_PATTERN = /\/config\/launcher\/(?:(\d+|[^/?]+)\/)?(?:\?.*)?$/
// Anchored to the scheme and host so no other origin can match.
const IMAGE_PATTERN = /^https?:\/\/thespacedevs[\w-]*\.(?:[\w-]+\.)?digitaloceanspaces\.com\//

const PLACEHOLDER_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
<rect width="800" height="600" fill="#3b3631"/><path d="M400 120 L440 360 L360 360 Z" fill="#ff8a3d"/>
</svg>`

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

function errorBody (status: number) {
  if (status === 429) return { detail: 'Request was throttled. Expected available in 3600 seconds.' }
  if (status === 404) return { detail: 'Not found.' }
  return { detail: 'Server error.' }
}

async function fulfillJson (route: Route, status: number, body: unknown) {
  await route.fulfill({
    status,
    contentType: 'application/json',
    headers: { 'access-control-allow-origin': '*' },
    body: JSON.stringify(body),
  })
}

export async function installApiMock (page: Page): Promise<ApiMock> {
  const mock: ApiMock = {
    list: { status: 200, delayMs: 0 },
    detail: { status: 200, delayMs: 0 },
    calls: { list: 0, detail: 0 },
    healthy () {
      this.list = { status: 200, delayMs: 0 }
      this.detail = { status: 200, delayMs: 0 }
    },
  }

  await page.route(API_PATTERN, async route => {
    if (route.request().method() === 'OPTIONS') {
      await route.fulfill({
        status: 204,
        headers: {
          'access-control-allow-origin': '*',
          'access-control-allow-headers': '*',
        },
      })
      return
    }
    const url = new URL(route.request().url())
    const match = /\/config\/launcher\/([^/]+)\/$/.exec(url.pathname)
    if (match) {
      mock.calls.detail++
      const { status, delayMs } = mock.detail
      if (delayMs) await wait(delayMs)
      if (status !== 200) return fulfillJson(route, status, errorBody(status))
      const launcher = launcherById(match[1]!)
      if (!launcher) return fulfillJson(route, 404, errorBody(404))
      return fulfillJson(route, 200, detailFor(launcher))
    }
    mock.calls.list++
    const { status, delayMs } = mock.list
    if (delayMs) await wait(delayMs)
    if (status !== 200) return fulfillJson(route, status, errorBody(status))
    return fulfillJson(route, 200, launcherPage)
  })

  await page.route(IMAGE_PATTERN, route =>
    route.fulfill({
      status: 200,
      contentType: 'image/svg+xml',
      headers: { 'cache-control': 'public, max-age=3600' },
      body: PLACEHOLDER_SVG,
    }),
  )

  return mock
}

/* ----------------------------------------------------------------- helpers */

/** Wait for finite CSS / WAAPI animations to finish (infinite shimmers are ignored). */
export async function settleAnimations (page: Page): Promise<void> {
  await page.waitForFunction(() =>
    document.getAnimations().every(animation => {
      const iterations = animation.effect?.getTiming().iterations
      return iterations === Infinity || animation.playState !== 'running'
    }),
  )
}

/** Run axe with WCAG 2.0 A/AA + 2.1 AA rules; fail on serious or critical issues. */
export async function expectNoSeriousA11yViolations (
  page: Page,
  label: string,
  options: { include?: string } = {},
): Promise<void> {
  await settleAnimations(page)
  let builder = new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
  if (options.include) builder = builder.include(options.include)
  const results = await builder.analyze()
  const serious = results.violations
    .filter(violation => violation.impact === 'serious' || violation.impact === 'critical')
    .map(violation => ({
      id: violation.id,
      impact: violation.impact,
      help: violation.help,
      nodes: violation.nodes.slice(0, 5).map(node => ({
        target: node.target.join(' '),
        summary: node.failureSummary?.split('\n').slice(0, 3).join(' | '),
      })),
    }))
  expect(serious, `axe violations on ${label}`).toEqual([])
}

/** Text that must never leak into the UI when data is missing. */
export async function expectNoBrokenValues (page: Page): Promise<void> {
  const text = await page.locator('body').innerText()
  expect(text).not.toMatch(/\b(?:null|undefined|NaN)\b/)
  expect(text).not.toContain('Invalid Date')
  expect(text).not.toContain('[object Object]')
}

/**
 * The theme radio group, opening the menu first on phones. Picking an option
 * closes that menu, so call this again before the next assertion.
 */
export async function themeOptions (page: Page) {
  const group = page.getByRole('radiogroup', { name: 'Color theme' })
  const menu = page.getByRole('button', { name: 'Theme options' })
  await expect(menu.or(group).first()).toBeVisible()
  if (await menu.isVisible() && (await menu.getAttribute('aria-expanded')) === 'false') {
    // Let a panel that is still fading out finish, or the click would target it.
    await expect(group).toHaveCount(0)
    await menu.click()
  }
  await expect(group).toBeVisible()
  return group
}

/** Search field. Labelled "Search rockets", shortened to "Search" on phones. */
export function searchBox (page: Page) {
  return page.getByRole('search').getByRole('textbox', { name: /^Search(?: rockets)?$/ })
}

/** Cards in the results grid (each is a link, or a div while saving). */
export function rocketCards (page: Page) {
  return page.getByRole('list', { name: 'Rocket results' }).getByRole('listitem')
}

/** Card for one rocket by name (exact heading match). */
export function rocketCard (page: Page, name: string) {
  return rocketCards(page).filter({
    has: page.getByRole('heading', { level: 3, name, exact: true }),
  })
}

export async function gotoList (page: Page, path = '/'): Promise<void> {
  await page.goto(path)
  await expect(rocketCards(page).first()).toBeVisible()
}

/* ---------------------------------------------------------------- fixtures */

interface Fixtures {
  api: ApiMock
  consoleErrors: string[]
}

interface Options {
  /** Console error patterns that are expected in a test (e.g. a mocked 500). */
  allowedConsoleErrors: RegExp[]
  /** Set false in @live tests to hit the real API. */
  mockApi: boolean
}

export const test = base.extend<Fixtures & Options>({
  allowedConsoleErrors: [[], { option: true }],
  mockApi: [true, { option: true }],

  api: [
    async ({ page, mockApi }, use) => {
      const mock = mockApi
        ? await installApiMock(page)
        : ({ list: { status: 200, delayMs: 0 }, detail: { status: 200, delayMs: 0 }, calls: { list: 0, detail: 0 }, healthy () {} } satisfies ApiMock)
      await use(mock)
    },
    { auto: true },
  ],

  consoleErrors: [
    async ({ page, allowedConsoleErrors }, use) => {
      const errors: string[] = []
      const allowed = (text: string) => allowedConsoleErrors.some(pattern => pattern.test(text))
      page.on('console', message => {
        if (message.type() !== 'error') return
        const text = message.text()
        if (!allowed(text)) errors.push(`console.error: ${text}`)
      })
      page.on('pageerror', error => {
        const text = `${error.name}: ${error.message}`
        if (!allowed(text)) errors.push(`pageerror: ${text}`)
      })
      await use(errors)
      expect(errors, 'unexpected console errors').toEqual([])
    },
    { auto: true },
  ],
})

export { expect }

/** Matches the browser's own log line for a failed (mocked) HTTP response. */
export const FAILED_RESOURCE = /Failed to load resource|status of (?:4|5)\d\d/
