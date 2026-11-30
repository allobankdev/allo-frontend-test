import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as rocketApi from '@/services/rocketApi'
import { RocketApiError } from '@/services/rocketApi'
import type { Rocket } from '@/types/rocket'
import { useRocketStore } from '../rocketStore'

const MOCK_ROCKETS: Rocket[] = [
  {
    id: 164,
    name: 'Falcon 9',
    full_name: 'Falcon 9 Block 5',
    description: 'Partially reusable medium-lift two-stage rocket.',
    image_url: 'https://example.com/falcon9.jpg',
    launch_cost: '52000000',
    maiden_flight: '2018-05-11',
    manufacturer: { name: 'SpaceX', country_code: 'USA' },
    family: 'Falcon',
    variant: 'Block 5',
    active: true,
    reusable: true,
  },
  {
    id: 133,
    name: 'Falcon 1',
    full_name: 'Falcon 1',
    description: 'First privately developed liquid-fuel orbital rocket.',
    image_url: 'https://example.com/falcon1.jpg',
    launch_cost: '7000000',
    maiden_flight: '2006-03-24',
    manufacturer: { name: 'SpaceX', country_code: 'USA' },
    family: 'Falcon',
    variant: '1',
    active: false,
    reusable: false,
  },
  {
    id: 522,
    name: 'Starship',
    full_name: 'Starship V3',
    description: 'Third development version of the Starship launch vehicle.',
    image_url: null,
    launch_cost: null,
    maiden_flight: '2026-05-22',
    manufacturer: { name: 'SpaceX', country_code: 'USA' },
    family: 'Starship',
    variant: 'V3',
    active: true,
    reusable: true,
  },
]

describe('useRocketStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.restoreAllMocks()
  })

  it('loads rockets from API and caches list to prevent duplicate calls', async () => {
    const spy = vi.spyOn(rocketApi, 'fetchSpaceXRockets').mockResolvedValue(MOCK_ROCKETS)
    const store = useRocketStore()

    await store.fetchRockets()

    expect(spy).toHaveBeenCalledTimes(1)
    expect(store.listLoading).toBe(false)
    expect(store.listError).toBeNull()
    expect(store.hasLoadedList).toBe(true)
    expect(store.rockets).toHaveLength(3)

    await store.fetchRockets()
    expect(spy).toHaveBeenCalledTimes(1)

    await store.fetchRockets({ force: true })
    expect(spy).toHaveBeenCalledTimes(2)
  })

  it('sets listError on failure and recovers on retry while keeping custom rockets', async () => {
    const spy = vi
      .spyOn(rocketApi, 'fetchSpaceXRockets')
      .mockRejectedValueOnce(new RocketApiError('Network failure'))
      .mockResolvedValueOnce(MOCK_ROCKETS)

    const store = useRocketStore()
    store.addRocket({
      full_name: 'Starship Custom Mk1',
      description: 'User-added rocket preserved across retry.',
    })

    await store.fetchRockets()
    expect(store.listError).toBe('Network failure')
    expect(store.hasLoadedList).toBe(false)
    expect(store.rockets).toHaveLength(1)

    await store.fetchRockets({ force: true })
    expect(spy).toHaveBeenCalledTimes(2)
    expect(store.listError).toBeNull()
    expect(store.hasLoadedList).toBe(true)
    expect(store.rockets).toHaveLength(4)
    expect(store.rockets[0].full_name).toBe('Starship Custom Mk1')
  })

  it('filters rockets by search query, family, status, and reusability', async () => {
    vi.spyOn(rocketApi, 'fetchSpaceXRockets').mockResolvedValue(MOCK_ROCKETS)
    const store = useRocketStore()
    await store.fetchRockets()

    expect(store.availableFamilies).toEqual(['Falcon', 'Starship'])

    store.setFilters({ search: 'block 5' })
    expect(store.filteredRockets.map(r => r.id)).toEqual([164])

    store.resetFilters()
    store.setFilters({ family: 'Starship' })
    expect(store.filteredRockets.map(r => r.id)).toEqual([522])

    store.resetFilters()
    store.setFilters({ status: 'retired' })
    expect(store.filteredRockets.map(r => r.id)).toEqual([133])

    store.resetFilters()
    store.setFilters({ reusableOnly: true })
    expect(store.filteredRockets.map(r => r.id)).toEqual([164, 522])
  })

  it('adds custom rockets with normalized optional missing fields and resolves detail locally', async () => {
    const detailSpy = vi.spyOn(rocketApi, 'fetchRocketById')
    const store = useRocketStore()

    const created = store.addRocket({
      full_name: '  AlloOrbiter X  ',
      description: '  Experimental client-side rocket  ',
      image_url: '   ',
      launch_cost: '',
      country_code: 'idn',
      maiden_flight: '',
    })

    expect(created.isCustom).toBe(true)
    expect(created.full_name).toBe('AlloOrbiter X')
    expect(created.image_url).toBeNull()
    expect(created.launch_cost).toBeNull()
    expect(created.maiden_flight).toBeNull()
    expect(created.manufacturer?.country_code).toBe('IDN')

    const resolved = await store.loadRocketDetail(created.id)
    expect(resolved?.id).toBe(created.id)
    expect(detailSpy).not.toHaveBeenCalled()
  })

  it('fetches rocket detail from API on direct deep link and handles 404 gracefully', async () => {
    const spy = vi
      .spyOn(rocketApi, 'fetchRocketById')
      .mockResolvedValueOnce(MOCK_ROCKETS[2])
      .mockRejectedValueOnce(new RocketApiError('Rocket not found.', 404))

    const store = useRocketStore()

    const loaded = await store.loadRocketDetail(522)
    expect(spy).toHaveBeenCalledWith('522', expect.any(AbortSignal))
    expect(loaded?.full_name).toBe('Starship V3')
    expect(store.detailNotFound).toBe(false)
    expect(store.detailError).toBeNull()

    const missing = await store.loadRocketDetail(999999)
    expect(missing).toBeNull()
    expect(store.detailNotFound).toBe(true)
    expect(store.detailError).toBe('Rocket not found.')
  })

  it('handles missing session-only custom rocket ID without calling external API', async () => {
    const spy = vi.spyOn(rocketApi, 'fetchRocketById')
    const store = useRocketStore()

    const resolved = await store.loadRocketDetail('custom-12345-1')
    expect(resolved).toBeNull()
    expect(spy).not.toHaveBeenCalled()
    expect(store.detailNotFound).toBe(true)
  })
})
