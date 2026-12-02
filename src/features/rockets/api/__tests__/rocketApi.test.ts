import { afterEach, describe, expect, it, vi } from 'vitest'
import { apiRocket } from '@/test/fixtures'
import { DEFAULT_FILTERS } from '../../types'
import { buildListQuery, fetchRocketById, fetchRockets } from '../rocketApi'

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

    const rockets = await fetchRockets(DEFAULT_FILTERS)

    expect(fetchMock.mock.calls[0][0]).toBe(
      'https://lldev.thespacedevs.com/2.2.0/config/launcher/?manufacturer__name=SpaceX&mode=detailed&limit=20')
    expect(rockets.map(r => r.id)).toEqual(['1', '2'])
  })

  it('sends search, active and ordering to the API instead of filtering locally', async () => {
    const fetchMock = stubFetch({ results: [] })

    await fetchRockets({ search: 'heavy', activeOnly: true, ordering: '-maiden_flight' })

    const url = new URL(String(fetchMock.mock.calls[0][0]))
    expect(Object.fromEntries(url.searchParams)).toEqual({
      manufacturer__name: 'SpaceX', mode: 'detailed', limit: '20',
      search: 'heavy', active: 'true', ordering: '-maiden_flight',
    })
  })

  it('passes the abort signal to fetch', async () => {
    const fetchMock = stubFetch({ results: [] })
    const controller = new AbortController()

    await fetchRockets(DEFAULT_FILTERS, controller.signal)

    expect(fetchMock.mock.calls[0][1].signal).toBeInstanceOf(AbortSignal)
  })

  it('rejects a list response without results', async () => {
    stubFetch({ unexpected: true })
    await expect(fetchRockets(DEFAULT_FILTERS)).rejects.toMatchObject({ message: 'The server sent data in an unexpected shape.' })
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

describe('buildListQuery', () => {
  it('keeps the three required parameters and adds nothing for empty filters', () => {
    expect(buildListQuery(DEFAULT_FILTERS)).toBe('?manufacturer__name=SpaceX&mode=detailed&limit=20')
  })

  it('trims the search text and skips a blank one', () => {
    expect(buildListQuery({ ...DEFAULT_FILTERS, search: '  falcon 9 ' })).toContain('search=falcon+9')
    expect(buildListQuery({ ...DEFAULT_FILTERS, search: '   ' })).not.toContain('search')
  })

  it('does not send active=false, which would list only inactive rockets', () => {
    expect(buildListQuery({ ...DEFAULT_FILTERS, activeOnly: false })).not.toContain('active')
  })
})
