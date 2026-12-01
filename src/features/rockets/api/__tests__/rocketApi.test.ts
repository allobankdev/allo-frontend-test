import { afterEach, describe, expect, it, vi } from 'vitest'
import { apiRocket } from '@/test/fixtures'
import { fetchRocketById, fetchRockets } from '../rocketApi'

function stubFetch (body: unknown, status = 200) {
  const mock = vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status }))
  vi.stubGlobal('fetch', mock)
  return mock
}

describe('rocketApi', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('requests the detailed SpaceX list in one page and maps every rocket', async () => {
    const fetchMock = stubFetch({ results: [apiRocket({ id: 1 }), apiRocket({ id: 2, image_url: null })] })

    const rockets = await fetchRockets()

    expect(fetchMock.mock.calls[0][0]).toBe(
      'https://lldev.thespacedevs.com/2.2.0/config/launcher/?manufacturer__name=SpaceX&mode=detailed&limit=20')
    expect(rockets.map(r => r.id)).toEqual(['1', '2'])
  })

  it('rejects a list response without results', async () => {
    stubFetch({ unexpected: true })
    await expect(fetchRockets()).rejects.toMatchObject({ message: 'The server sent data in an unexpected shape.' })
  })

  it('fetches a single rocket by id', async () => {
    const fetchMock = stubFetch(apiRocket({ id: 164 }))

    const result = await fetchRocketById('164')

    expect(fetchMock.mock.calls[0][0]).toBe('https://lldev.thespacedevs.com/2.2.0/config/launcher/164/')
    expect(result.id).toBe('164')
  })

  it('surfaces a 404 as an ApiError with status 404', async () => {
    stubFetch({ detail: 'Not found.' }, 404)
    await expect(fetchRocketById('999')).rejects.toMatchObject({ status: 404 })
  })
})
