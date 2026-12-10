import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { ApiError, fetchRockets } from '@/api/rockets'
import { useRocketStore } from '@/stores/rockets'
import type { NewRocket, Rocket } from '@/types/rocket'

// Replace only fetchRockets; keep the real ApiError and errorMessage.
vi.mock('@/api/rockets', async importOriginal => ({
  ...await importOriginal<typeof import('@/api/rockets')>(),
  fetchRockets: vi.fn(),
}))

const fetchRocketsMock = vi.mocked(fetchRockets)

const falcon9: Rocket = {
  id: '164',
  name: 'Falcon 9 Block 5',
  family: 'Falcon',
  description: 'A two-stage rocket.',
  imageUrl: null,
  costPerLaunch: 52_000_000,
  country: 'USA',
  firstFlight: '2018-05-11',
}

const newRocket: NewRocket = {
  name: 'My Rocket',
  family: null,
  description: 'Built at home.',
  imageUrl: null,
  costPerLaunch: null,
  country: null,
  firstFlight: null,
}

beforeEach(() => {
  setActivePinia(createPinia())
  fetchRocketsMock.mockReset()
})

describe('load', () => {
  it('stores the rockets and reports success', async () => {
    fetchRocketsMock.mockResolvedValue([falcon9])
    const store = useRocketStore()

    const loading = store.load()
    expect(store.status).toBe('loading')
    await loading

    expect(store.status).toBe('success')
    expect(store.rockets).toEqual([falcon9])
    expect(store.error).toBeNull()
  })

  it('reports an error, then succeeds on retry', async () => {
    fetchRocketsMock.mockRejectedValueOnce(new ApiError(429))
    fetchRocketsMock.mockResolvedValueOnce([falcon9])
    const store = useRocketStore()

    await store.load()
    expect(store.status).toBe('error')
    expect(store.error).toMatch(/too many requests/i)

    await store.load()
    expect(store.status).toBe('success')
    expect(store.error).toBeNull()
    expect(store.rockets).toEqual([falcon9])
  })

  it('does not fetch again once loaded', async () => {
    fetchRocketsMock.mockResolvedValue([falcon9])
    const store = useRocketStore()

    await store.load()
    await store.load()

    expect(fetchRocketsMock).toHaveBeenCalledTimes(1)
  })

  it('fetches once when called twice while loading', async () => {
    fetchRocketsMock.mockResolvedValue([falcon9])
    const store = useRocketStore()

    await Promise.all([store.load(), store.load()])

    expect(fetchRocketsMock).toHaveBeenCalledTimes(1)
  })
})

describe('addRocket', () => {
  it('adds the rocket first in the list with a local ID', async () => {
    fetchRocketsMock.mockResolvedValue([falcon9])
    const store = useRocketStore()
    await store.load()

    const added = store.addRocket(newRocket)

    expect(added.id).toBe('local-1')
    expect(store.rockets.map(rocket => rocket.id)).toEqual(['local-1', '164'])
    expect(store.getById('local-1')).toEqual({ ...newRocket, id: 'local-1' })
  })

  it('gives each added rocket its own ID', () => {
    const store = useRocketStore()

    const first = store.addRocket(newRocket)
    const second = store.addRocket(newRocket)

    expect(first.id).not.toBe(second.id)
  })

  it('keeps added rockets when the API list loads afterwards', async () => {
    fetchRocketsMock.mockResolvedValue([falcon9])
    const store = useRocketStore()

    store.addRocket(newRocket)
    await store.load()

    expect(store.rockets.map(rocket => rocket.id)).toEqual(['local-1', '164'])
  })
})

describe('getById', () => {
  it('returns undefined for an unknown ID', () => {
    expect(useRocketStore().getById('999')).toBeUndefined()
  })
})

describe('filter', () => {
  it('filters the list and clears back to everything', async () => {
    fetchRocketsMock.mockResolvedValue([falcon9])
    const store = useRocketStore()
    await store.load()
    store.addRocket(newRocket)

    store.filter.search = 'falcon'
    expect(store.filteredRockets.map(rocket => rocket.id)).toEqual(['164'])

    store.clearFilter()
    expect(store.filteredRockets.map(rocket => rocket.id)).toEqual(['local-1', '164'])
  })

  it('lists the families of loaded rockets', async () => {
    fetchRocketsMock.mockResolvedValue([falcon9])
    const store = useRocketStore()
    await store.load()

    expect(store.families).toEqual(['Falcon'])
  })
})
