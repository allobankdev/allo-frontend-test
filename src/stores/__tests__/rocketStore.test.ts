import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useRocketStore } from '@/stores/rocketStore'

const mockApiRockets = [
  {
    id: 164,
    full_name: 'Falcon 9 Block 5',
    description: 'Workhorse reusable orbital rocket.',
    image_url: 'https://example.com/f9.jpg',
    launch_cost: '52000000',
    maiden_flight: '2018-05-11',
    active: true,
    reusable: true,
    manufacturer: { id: 121, name: 'SpaceX', country_code: 'USA' },
  },
  {
    id: 522,
    full_name: 'Starship V3',
    description: 'Next-generation super heavy lift vehicle.',
    image_url: null,
    launch_cost: null,
    maiden_flight: null,
    active: false,
    reusable: true,
    manufacturer: { id: 121, name: 'SpaceX', country_code: 'USA' },
  },
]

describe('rocketStore', () => {
  beforeEach(() => {
    sessionStorage.clear()
    setActivePinia(createPinia())
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('fetches rockets, handles errors, and retries cleanly', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch')
      .mockRejectedValueOnce(new TypeError('Network failure'))
      .mockResolvedValueOnce(new Response(JSON.stringify({
        count: 2,
        next: null,
        previous: null,
        results: mockApiRockets,
      }), { status: 200 }))

    const store = useRocketStore()

    await store.fetchRockets()
    expect(store.listStatus).toBe('error')
    expect(store.listError).toContain('Unable to reach Launch Library 2 API')

    await store.fetchRockets({ force: true })
    expect(store.listStatus).toBe('success')
    expect(store.apiRockets).toHaveLength(2)
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('filters rockets by search query and active/retired status', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response(JSON.stringify({
      count: 2,
      next: null,
      previous: null,
      results: mockApiRockets,
    }), { status: 200 }))

    const store = useRocketStore()
    await store.fetchRockets()

    store.statusFilter = 'active'
    expect(store.filteredRockets.map(r => r.id)).toEqual(['164'])

    store.statusFilter = 'retired'
    expect(store.filteredRockets.map(r => r.id)).toEqual(['522'])

    store.statusFilter = 'all'
    store.searchQuery = 'starship'
    expect(store.filteredRockets.map(r => r.id)).toEqual(['522'])

    store.resetFilters()
    store.knownCostOnly = true
    expect(store.filteredRockets.map(r => r.id)).toEqual(['164'])

    store.knownCostOnly = false
    store.sortBy = 'cost-asc'
    expect(store.filteredRockets.map(r => r.id)).toEqual(['164', '522'])

    store.sortBy = 'name-asc'
    expect(store.filteredRockets.map(r => r.id)).toEqual(['164', '522'])
  })

  it('adds local custom rocket, persists to sessionStorage, and resolves detail without network call', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch')
    const store = useRocketStore()

    const created = store.addRocket({
      fullName: 'Custom Hopper',
      description: 'Test vehicle',
      imageUrl: null,
      launchCost: null,
      countryCode: null,
      maidenFlight: null,
      active: true,
    })

    expect(created.id).toMatch(/^local-/)
    expect(created.isLocal).toBe(true)
    expect(store.allRockets[0].id).toBe(created.id)
    expect(sessionStorage.getItem('allo:custom-rockets')).toContain('Custom Hopper')

    const detail = await store.fetchRocketById(created.id)
    expect(detail?.fullName).toBe('Custom Hopper')
    expect(store.detailStatus).toBe('success')
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
