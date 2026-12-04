import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchRocket, fetchRockets, NotFoundError } from './rocketApi'

const full = {
  id: 133,
  full_name: 'Falcon 1',
  name: 'Falcon 1',
  description: 'First rocket',
  image_url: 'https://example.com/falcon.jpg',
  launch_cost: '7000000',
  maiden_flight: '2006-03-24',
  active: false,
  manufacturer: { country_code: 'USA' },
}

const sparse = {
  id: 522,
  full_name: null,
  name: 'Starship',
  description: '',
  image_url: null,
  launch_cost: null,
  maiden_flight: null,
  active: null,
  manufacturer: null,
}

function mockFetch (response: Partial<Response> & { json?: () => unknown }) {
  const fn = vi.fn().mockResolvedValue({ ok: true, status: 200, ...response })
  vi.stubGlobal('fetch', fn)
  return fn
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('fetchRockets', () => {
  it('requests the detailed SpaceX list with limit 20', async () => {
    const fn = mockFetch({ json: async () => ({ results: [full] }) })
    await fetchRockets()
    const url = new URL(fn.mock.calls[0][0])
    expect(url.origin + url.pathname).toBe('https://lldev.thespacedevs.com/2.2.0/config/launcher/')
    expect(url.searchParams.get('manufacturer__name')).toBe('SpaceX')
    expect(url.searchParams.get('mode')).toBe('detailed')
    expect(url.searchParams.get('limit')).toBe('20')
  })

  it('maps API fields to the Rocket model', async () => {
    mockFetch({ json: async () => ({ results: [full] }) })
    const [rocket] = await fetchRockets()
    expect(rocket).toEqual({
      id: '133',
      name: 'Falcon 1',
      description: 'First rocket',
      imageUrl: 'https://example.com/falcon.jpg',
      launchCost: 7000000,
      country: 'USA',
      maidenFlight: '2006-03-24',
      active: false,
      isLocal: false,
    })
  })

  it('maps missing values to null and falls back to name', async () => {
    mockFetch({ json: async () => ({ results: [sparse] }) })
    const [rocket] = await fetchRockets()
    expect(rocket).toMatchObject({
      name: 'Starship',
      description: null,
      imageUrl: null,
      launchCost: null,
      country: null,
      maidenFlight: null,
      active: null,
    })
  })

  it('throws on a non-OK response', async () => {
    mockFetch({ ok: false, status: 429 })
    await expect(fetchRockets()).rejects.toThrow('status 429')
  })
})

describe('fetchRocket', () => {
  it('returns a mapped rocket', async () => {
    mockFetch({ json: async () => full })
    expect((await fetchRocket('133')).name).toBe('Falcon 1')
  })

  it('throws NotFoundError on 404', async () => {
    mockFetch({ ok: false, status: 404 })
    await expect(fetchRocket('99999')).rejects.toBeInstanceOf(NotFoundError)
  })
})
