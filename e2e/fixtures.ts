import { test as base, type Locator, type Page } from '@playwright/test'
import launchers from '../src/test/fixtures/launchers.json' with { type: 'json' }

const API_PATTERN = /lldev\.thespacedevs\.com\/2\.2\.0\/config\/launcher\//
const IMAGE_PATTERN = /digitaloceanspaces\.com\/.*\.(jpe?g|png)$/i
const DETAIL_PATH = /\/config\/launcher\/(\d+)\/$/

/** A 1x1 transparent PNG, so tests never wait for the real rocket photos. */
const PIXEL = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
  'base64',
)

export const ROCKET_COUNT = launchers.results.length

export interface ApiMock {
  /** How many times each endpoint was called. */
  calls: { list: number; detail: number }
  /** The HTTP status the next list or detail responses use. 200 sends the fixture. */
  status: { list: number; detail: number }
}

async function mockApi(page: Page): Promise<ApiMock> {
  const mock: ApiMock = { calls: { list: 0, detail: 0 }, status: { list: 200, detail: 200 } }

  await page.route(IMAGE_PATTERN, route => route.fulfill({ contentType: 'image/png', body: PIXEL }))
  await page.route(API_PATTERN, route => {
    const id = new URL(route.request().url()).pathname.match(DETAIL_PATH)?.[1]

    if (id) {
      mock.calls.detail++
      const rocket = launchers.results.find(dto => String(dto.id) === id)
      if (mock.status.detail !== 200) {
        return route.fulfill({ status: mock.status.detail, json: { detail: 'Error' } })
      }
      return rocket
        ? route.fulfill({ json: rocket })
        : route.fulfill({
            status: 404,
            json: { detail: 'No LauncherConfig matches the given query.' },
          })
    }

    mock.calls.list++
    return mock.status.list === 200
      ? route.fulfill({ json: launchers })
      : route.fulfill({ status: mock.status.list, json: { detail: 'Error' } })
  })

  return mock
}

/** `test` with the API mocked before every test (`auto`). Use `api` to change responses or read call counts. */
export const test = base.extend<{ api: ApiMock }>({
  api: [
    async ({ page }, use) => {
      await use(await mockApi(page))
    },
    { auto: true },
  ],
})

export { expect } from '@playwright/test'

/** The "Showing X of Y rockets" line above the list. */
export function resultCount(page: Page): Locator {
  return page.getByText(/Showing \d+ of \d+ rockets/)
}

/** Picks an option in a Vuetify select. Its input sits under the selection text, so click the field. */
export async function chooseOption(page: Page, label: string, option: string): Promise<void> {
  await page.getByRole('combobox', { name: label }).locator('..').click()
  await page.getByRole('option', { name: option }).click()
}
