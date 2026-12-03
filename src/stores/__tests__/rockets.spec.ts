import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import * as rocketApi from '@/services/rocketApi'
import { useRocketStore } from '@/stores/rockets'
import type { Rocket } from '@/types/rocket'

const sampleRockets: Rocket[] = [
  {
    id: '164',
    name: 'Falcon 9 Block 5',
    description: 'Reusable two-stage orbital rocket.',
    imageUrl: 'https://example.com/falcon9.jpg',
    launchCost: 52000000,
    country: 'USA',
    firstFlight: '2018-05-11',
    family: 'Falcon',
    active: true,
    reusable: true,
    manufacturerName: 'SpaceX',
    length: 70,
    diameter: 3.65,
    launchMass: 549,
    totalLaunchCount: 650,
    infoUrl: null,
    wikiUrl: null,
    isCustom: false,
  },
  {
    id: '522',
    name: 'Starship V3',
    description: 'Third version of Starship.',
    imageUrl: null,
    launchCost: null,
    country: 'USA',
    firstFlight: null,
    family: 'Starship',
    active: false,
    reusable: true,
    manufacturerName: 'SpaceX',
    length: null,
    diameter: null,
    launchMass: null,
    totalLaunchCount: null,
    infoUrl: null,
    wikiUrl: null,
    isCustom: false,
  },
]

describe('useRocketStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('loads rockets and transitions through loading to success', async () => {
    vi.spyOn(rocketApi, 'fetchSpaceXRockets').mockResolvedValueOnce(sampleRockets)

    const store = useRocketStore()
    const promise = store.fetchRockets()
    expect(store.listStatus).toBe('loading')

    await promise

    expect(store.listStatus).toBe('success')
    expect(store.allRockets).toHaveLength(2)
    expect(store.availableFamilies).toEqual(['Falcon', 'Starship'])
  })

  it('sets error state on API failure and recovers on retry', async () => {
    const fetchSpy = vi
      .spyOn(rocketApi, 'fetchSpaceXRockets')
      .mockRejectedValueOnce(new Error('Network offline'))
      .mockResolvedValueOnce(sampleRockets)

    const store = useRocketStore()
    await store.fetchRockets()

    expect(store.listStatus).toBe('error')
    expect(store.listError).toBe('Network offline')

    await store.fetchRockets({ force: true })

    expect(fetchSpy).toHaveBeenCalledTimes(2)
    expect(store.listStatus).toBe('success')
    expect(store.allRockets).toHaveLength(2)
  })

  it('filters rockets by search query, family, and active status', async () => {
    vi.spyOn(rocketApi, 'fetchSpaceXRockets').mockResolvedValueOnce(sampleRockets)

    const store = useRocketStore()
    await store.fetchRockets()

    store.setSearch('starship')
    expect(store.filteredRockets.map(r => r.id)).toEqual(['522'])

    store.resetFilters()
    store.setFamilyFilter('Falcon')
    expect(store.filteredRockets.map(r => r.id)).toEqual(['164'])

    store.resetFilters()
    store.setStatusFilter('inactive')
    expect(store.filteredRockets.map(r => r.id)).toEqual(['522'])
  })

  it('adds custom rockets in memory and loads their details without API calls', async () => {
    const detailSpy = vi.spyOn(rocketApi, 'fetchRocketDetail')

    const store = useRocketStore()
    const created = store.addRocket({
      name: 'Allo Mars Hopper',
      description: '',
      imageUrl: '',
      launchCost: null,
      country: '',
      firstFlight: '',
      family: 'Experimental',
      active: true,
    })

    expect(created.isCustom).toBe(true)
    expect(created.description).toBeNull()
    expect(created.launchCost).toBeNull()
    expect(store.allRockets[0]?.id).toBe(created.id)

    await store.fetchRocketById(created.id)

    expect(detailSpy).not.toHaveBeenCalled()
    expect(store.detailStatus).toBe('success')
    expect(store.activeRocket?.id).toBe(created.id)
  })

  it('returns 404 error state for missing custom rocket ids', async () => {
    const detailSpy = vi.spyOn(rocketApi, 'fetchRocketDetail')

    const store = useRocketStore()
    await store.fetchRocketById('custom-stale-999')

    expect(detailSpy).not.toHaveBeenCalled()
    expect(store.detailStatus).toBe('error')
    expect(store.detailErrorStatus).toBe(404)
  })

  it('fetches and caches API rocket detail by id', async () => {
    const detailSpy = vi
      .spyOn(rocketApi, 'fetchRocketDetail')
      .mockResolvedValueOnce(sampleRockets[0])

    const store = useRocketStore()
    await store.fetchRocketById('164')

    expect(store.detailStatus).toBe('success')
    expect(store.activeRocket?.name).toBe('Falcon 9 Block 5')

    await store.fetchRocketById('164')
    expect(detailSpy).toHaveBeenCalledTimes(1)
  })
})
