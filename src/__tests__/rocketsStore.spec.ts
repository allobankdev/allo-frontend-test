import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useRocketsStore } from '@/stores/rockets'
import { falcon9, falconHeavy, jsonResponse, listResponse, prototype } from './fixtures'

const fetchMock = vi.fn<typeof fetch>()

beforeEach(() => {
  setActivePinia(createPinia())
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
})

describe('rockets store', () => {
  it('loads the SpaceX list with mode=detailed and limit=20', async () => {
    fetchMock.mockResolvedValue(jsonResponse(listResponse([falcon9, prototype])))
    const store = useRocketsStore()

    await store.loadRockets()

    expect(store.listStatus).toBe('success')
    expect(store.rockets.map(r => r.name)).toEqual(['Falcon 9 Block 5', 'Super Heavy Prototype'])
    const url = new URL(String(fetchMock.mock.calls[0][0]))
    expect(url.pathname).toBe('/2.2.0/config/launcher/')
    expect(url.searchParams.get('manufacturer__name')).toBe('SpaceX')
    expect(url.searchParams.get('mode')).toBe('detailed')
    expect(url.searchParams.get('limit')).toBe('20')
  })

  it('does not fetch again once loaded, and shares one request between callers', async () => {
    fetchMock.mockResolvedValue(jsonResponse(listResponse([falcon9])))
    const store = useRocketsStore()

    await Promise.all([store.loadRockets(), store.loadRockets()])
    await store.loadRockets()

    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('reports a friendly error and recovers on retry', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse({ detail: 'Request was throttled.' }, 429))
      .mockResolvedValueOnce(jsonResponse(listResponse([falcon9])))
    const store = useRocketsStore()

    await store.loadRockets()
    expect(store.listStatus).toBe('error')
    expect(store.listError).toMatch(/rate limit/i)

    await store.loadRockets({ force: true })
    expect(store.listStatus).toBe('success')
    expect(store.listError).toBeNull()
  })

  it('reports network failures', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'))
    const store = useRocketsStore()

    await store.loadRockets()

    expect(store.listStatus).toBe('error')
    expect(store.listError).toMatch(/internet connection/i)
  })

  it('follows pagination if the API returns a next page', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse({ ...listResponse([falcon9]), next: 'https://lldev.thespacedevs.com/2.2.0/config/launcher/?offset=1' }))
      .mockResolvedValueOnce(jsonResponse(listResponse([falconHeavy])))
    const store = useRocketsStore()

    await store.loadRockets()

    expect(store.rockets).toHaveLength(2)
  })

  it('puts added rockets first, without touching the API', async () => {
    fetchMock.mockResolvedValue(jsonResponse(listResponse([falcon9])))
    const store = useRocketsStore()
    await store.loadRockets()

    const added = store.addRocket({ name: 'Starhopper' })

    expect(store.rockets[0]).toEqual(added)
    expect(added.id).toBe('local-1')
    expect(await store.getRocket(added.id)).toEqual(added)
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  describe('getRocket', () => {
    it('reuses a rocket that is already in the list', async () => {
      fetchMock.mockResolvedValue(jsonResponse(listResponse([falcon9])))
      const store = useRocketsStore()
      await store.loadRockets()

      const rocket = await store.getRocket('164')

      expect(rocket.name).toBe('Falcon 9 Block 5')
      expect(fetchMock).toHaveBeenCalledTimes(1)
    })

    it('calls the single-rocket endpoint when the list is not loaded, then caches it', async () => {
      fetchMock.mockResolvedValue(jsonResponse(falconHeavy))
      const store = useRocketsStore()

      expect((await store.getRocket('161')).name).toBe('Falcon Heavy')
      await store.getRocket('161')

      expect(fetchMock).toHaveBeenCalledTimes(1)
      expect(String(fetchMock.mock.calls[0][0])).toMatch(/\/2\.2\.0\/config\/launcher\/161\/$/)
    })

    it('rejects ids that cannot exist with a not-found error, without a request', async () => {
      const store = useRocketsStore()

      await expect(store.getRocket('local-99')).rejects.toMatchObject({ status: 404 })
      await expect(store.getRocket('abc')).rejects.toMatchObject({ status: 404 })
      expect(fetchMock).not.toHaveBeenCalled()
    })

    it('passes a 404 from the API through as not found', async () => {
      fetchMock.mockResolvedValue(jsonResponse({ detail: 'Not found.' }, 404))
      const store = useRocketsStore()

      await expect(store.getRocket('999999')).rejects.toMatchObject({ status: 404, isNotFound: true })
    })
  })
})
