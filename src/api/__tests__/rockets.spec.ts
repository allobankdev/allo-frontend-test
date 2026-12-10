import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError, errorMessage, fetchRocket, fetchRockets, toRocket } from '@/api/rockets'
import type { ApiLauncher } from '@/types/rocket'

function launcher (overrides: Partial<ApiLauncher> = {}): ApiLauncher {
  return {
    id: 164,
    name: 'Falcon 9',
    full_name: 'Falcon 9 Block 5',
    family: 'Falcon',
    description: 'A two-stage rocket.',
    image_url: 'https://example.com/falcon9.jpg',
    launch_cost: '52000000',
    maiden_flight: '2018-05-11',
    manufacturer: { country_code: 'USA' },
    ...overrides,
  }
}

function mockFetch (status: number, body: unknown) {
  const fetchMock = vi.fn().mockResolvedValue(
    new Response(JSON.stringify(body), { status }),
  )
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('toRocket', () => {
  it('converts a complete launcher', () => {
    expect(toRocket(launcher())).toEqual({
      id: '164',
      name: 'Falcon 9 Block 5',
      family: 'Falcon',
      description: 'A two-stage rocket.',
      imageUrl: 'https://example.com/falcon9.jpg',
      costPerLaunch: 52_000_000,
      country: 'USA',
      firstFlight: '2018-05-11',
    })
  })

  it('keeps missing values as null', () => {
    const rocket = toRocket(launcher({
      family: null,
      description: '  ',
      image_url: null,
      launch_cost: null,
      maiden_flight: null,
      manufacturer: null,
    }))

    expect(rocket).toMatchObject({
      family: null,
      description: null,
      imageUrl: null,
      costPerLaunch: null,
      country: null,
      firstFlight: null,
    })
  })

  it('treats a cost that is not a number as missing', () => {
    expect(toRocket(launcher({ launch_cost: 'unknown' })).costPerLaunch).toBeNull()
  })

  it('falls back to the short name, then to a placeholder', () => {
    expect(toRocket(launcher({ full_name: null })).name).toBe('Falcon 9')
    expect(toRocket(launcher({ full_name: null, name: null })).name).toBe('Unnamed rocket')
  })
})

describe('fetchRockets', () => {
  it('requests all SpaceX rockets in detailed mode and converts them', async () => {
    const fetchMock = mockFetch(200, { count: 1, next: null, results: [launcher()] })

    const rockets = await fetchRockets()

    const url = new URL(fetchMock.mock.calls[0][0])
    expect(url.searchParams.get('manufacturer__name')).toBe('SpaceX')
    expect(url.searchParams.get('mode')).toBe('detailed')
    expect(url.searchParams.get('limit')).toBe('20')
    expect(rockets.map(rocket => rocket.id)).toEqual(['164'])
  })

  it('throws an ApiError with the status when the request fails', async () => {
    mockFetch(429, { detail: 'Request was throttled.' })

    await expect(fetchRockets()).rejects.toThrow(ApiError)
    await expect(fetchRockets()).rejects.toMatchObject({ status: 429 })
  })
})

describe('fetchRocket', () => {
  it('requests one rocket by ID', async () => {
    const fetchMock = mockFetch(200, launcher())

    const rocket = await fetchRocket('164')

    expect(fetchMock.mock.calls[0][0]).toMatch(/\/config\/launcher\/164\/$/)
    expect(rocket.name).toBe('Falcon 9 Block 5')
  })

  it('throws a 404 ApiError for an unknown ID', async () => {
    mockFetch(404, { detail: 'No LauncherConfig matches the given query.' })

    await expect(fetchRocket('999999')).rejects.toMatchObject({ status: 404 })
  })
})

describe('errorMessage', () => {
  it('explains each kind of failure', () => {
    expect(errorMessage(new ApiError(404))).toMatch(/not found/i)
    expect(errorMessage(new ApiError(429))).toMatch(/too many requests/i)
    expect(errorMessage(new ApiError(500))).toMatch(/status 500/)
    expect(errorMessage(new TypeError('Failed to fetch'))).toMatch(/could not reach/i)
  })
})
