import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  fetchRocketById,
  fetchSpaceXRockets,
  LL2_API_BASE_URL,
  RocketApiError,
  SPACEX_ROCKETS_LIST_URL,
} from '../rocketApi'

describe('rocketApi', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('requests SpaceX rockets from LL2 2.2.0 with mode=detailed and limit=20', async () => {
    const mockResults = [{ id: 164, full_name: 'Falcon 9 Block 5' }]
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ count: 1, next: null, previous: null, results: mockResults }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )

    const rockets = await fetchSpaceXRockets()

    expect(fetchMock).toHaveBeenCalledWith(SPACEX_ROCKETS_LIST_URL, {
      headers: { Accept: 'application/json' },
      signal: undefined,
    })
    expect(SPACEX_ROCKETS_LIST_URL).toContain('/2.2.0/config/launcher/')
    expect(SPACEX_ROCKETS_LIST_URL).toContain('manufacturer__name=SpaceX')
    expect(SPACEX_ROCKETS_LIST_URL).toContain('mode=detailed')
    expect(SPACEX_ROCKETS_LIST_URL).toContain('limit=20')
    expect(rockets).toEqual(mockResults)
  })

  it('fetches a single rocket detail from LL2 2.2.0', async () => {
    const mockRocket = { id: 522, full_name: 'Starship V3', launch_cost: null, image_url: null }
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify(mockRocket), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )

    const rocket = await fetchRocketById(522)

    expect(fetchMock).toHaveBeenCalledWith(`${LL2_API_BASE_URL}/config/launcher/522/`, {
      headers: { Accept: 'application/json' },
      signal: undefined,
    })
    expect(rocket).toEqual(mockRocket)
  })

  it('throws RocketApiError with status 404 when detail endpoint returns 404', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ detail: 'Not found.' }), { status: 404 }),
    )

    await expect(fetchRocketById(999999)).rejects.toMatchObject({
      name: 'RocketApiError',
      status: 404,
      message: 'Rocket not found.',
    })
  })

  it('throws a friendly rate limit error when API responds with HTTP 429', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('', { status: 429 }))

    await expect(fetchSpaceXRockets()).rejects.toMatchObject({
      name: 'RocketApiError',
      status: 429,
    })
  })

  it('throws RocketApiError when payload results array is missing', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ unexpected: true }), { status: 200 }),
    )

    await expect(fetchSpaceXRockets()).rejects.toBeInstanceOf(RocketApiError)
  })

  it('throws RocketApiError when fetch rejects due to network failure', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'))

    await expect(fetchSpaceXRockets()).rejects.toMatchObject({
      name: 'RocketApiError',
      message: expect.stringContaining('Unable to reach the Launch Library API'),
    })
  })
})
