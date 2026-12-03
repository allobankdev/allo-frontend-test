import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { applyFilters, useRocketsStore } from '@/stores/rockets'
import { ApiError } from '@/api/http'
import { getRocketById, getRockets } from '@/api/rockets'
import type { Rocket } from '@/types/rocket'

vi.mock('@/api/rockets', () => ({
  getRockets: vi.fn(),
  getRocketById: vi.fn(),
}))

const mockedGetRockets = vi.mocked(getRockets)
const mockedGetRocketById = vi.mocked(getRocketById)

function makeRocket (overrides: Partial<Rocket>): Rocket {
  return {
    id: '1',
    name: 'Rocket',
    description: null,
    imageUrl: null,
    launchCost: null,
    countryCode: 'USA',
    firstFlight: null,
    active: true,
    isLocal: false,
    ...overrides,
  }
}

const falcon1 = makeRocket({ id: '133', name: 'Falcon 1', firstFlight: '2006-03-24', active: false })
const falcon9 = makeRocket({ id: '164', name: 'Falcon 9 Block 5', firstFlight: '2018-05-11', description: 'Reusable' })
const starship = makeRocket({ id: '528', name: 'Starship', description: 'Fully reusable super heavy-lift' })

const newRocket = {
  name: 'Garuda',
  description: null,
  imageUrl: null,
  launchCost: null,
  countryCode: 'IDN',
  firstFlight: null,
}

beforeEach(() => {
  setActivePinia(createPinia())
  vi.resetAllMocks()
})

describe('applyFilters', () => {
  const all = [starship, falcon9, falcon1]

  it('searches name and description, ignoring case', () => {
    expect(applyFilters(all, { search: 'FALCON', activeOnly: false, sort: 'default' })).toEqual([falcon9, falcon1])
    expect(applyFilters(all, { search: 'heavy-lift', activeOnly: false, sort: 'default' })).toEqual([starship])
  })

  it('hides retired rockets when activeOnly is on', () => {
    expect(applyFilters(all, { search: '', activeOnly: true, sort: 'default' })).toEqual([starship, falcon9])
  })

  it('sorts by first flight with unknown dates last', () => {
    expect(applyFilters(all, { search: '', activeOnly: false, sort: 'firstFlight' }).map(r => r.id))
      .toEqual(['133', '164', '528'])
  })

  it('does not change the input array', () => {
    const input = [...all]
    applyFilters(input, { search: '', activeOnly: false, sort: 'name' })
    expect(input).toEqual(all)
  })
})

describe('useRocketsStore', () => {
  it('loads the list once and reports success', async () => {
    mockedGetRockets.mockResolvedValue([falcon9, falcon1])
    const store = useRocketsStore()

    const pending = store.fetchRockets()
    expect(store.listStatus).toBe('loading')
    await pending

    expect(store.listStatus).toBe('success')
    expect(store.rockets).toHaveLength(2)

    await store.fetchRockets()
    expect(mockedGetRockets).toHaveBeenCalledTimes(1)
  })

  it('reports errors and recovers on retry', async () => {
    mockedGetRockets.mockRejectedValueOnce(new ApiError('network', 'offline'))
    const store = useRocketsStore()

    await store.fetchRockets()
    expect(store.listStatus).toBe('error')
    expect(store.listError).toBe('offline')

    mockedGetRockets.mockResolvedValueOnce([falcon9])
    await store.fetchRockets({ force: true })
    expect(store.listStatus).toBe('success')
    expect(store.listError).toBeNull()
  })

  it('goes back to idle when the request is aborted', async () => {
    mockedGetRockets.mockRejectedValueOnce(new ApiError('aborted', 'cancelled'))
    const store = useRocketsStore()
    await store.fetchRockets()
    expect(store.listStatus).toBe('idle')
  })

  it('adds local rockets to the top of the list and filters them too', async () => {
    mockedGetRockets.mockResolvedValue([falcon9])
    const store = useRocketsStore()
    await store.fetchRockets()

    const added = store.addRocket(newRocket)

    expect(store.rockets[0]?.id).toBe(added.id)
    expect(added.isLocal).toBe(true)
    store.filters.search = 'garuda'
    expect(store.filteredRockets.map(r => r.id)).toEqual([added.id])

    // A forced reload keeps the local rocket.
    await store.fetchRockets({ force: true })
    expect(store.rockets.map(r => r.id)).toEqual([added.id, falcon9.id])
  })

  it('resets filters', () => {
    const store = useRocketsStore()
    store.filters.search = 'x'
    store.filters.activeOnly = true
    expect(store.hasActiveFilters).toBe(true)
    store.resetFilters()
    expect(store.hasActiveFilters).toBe(false)
  })

  describe('fetchRocketById', () => {
    it('uses the list without a request', async () => {
      mockedGetRockets.mockResolvedValue([falcon9])
      const store = useRocketsStore()
      await store.fetchRockets()

      await store.fetchRocketById('164')

      expect(mockedGetRocketById).not.toHaveBeenCalled()
      expect(store.detailStatus).toBe('success')
      expect(store.getById('164')).toEqual(falcon9)
    })

    it('opens a local rocket without a request', async () => {
      const store = useRocketsStore()
      const added = store.addRocket(newRocket)

      await store.fetchRocketById(added.id)

      expect(mockedGetRocketById).not.toHaveBeenCalled()
      expect(store.detailStatus).toBe('success')
    })

    it('fetches and caches rockets that are not loaded yet', async () => {
      mockedGetRocketById.mockResolvedValue(starship)
      const store = useRocketsStore()

      await store.fetchRocketById('528')

      expect(mockedGetRocketById).toHaveBeenCalledWith('528', undefined)
      expect(store.getById('528')).toEqual(starship)
      await store.fetchRocketById('528')
      expect(mockedGetRocketById).toHaveBeenCalledTimes(1)
    })

    it('marks unknown ids as not found', async () => {
      mockedGetRocketById.mockRejectedValue(new ApiError('not-found', 'nope', 404))
      const store = useRocketsStore()

      await store.fetchRocketById('999')

      expect(store.detailNotFound).toBe(true)
      expect(store.detailStatus).toBe('error')
    })

    it('marks a local id that is no longer in memory as not found', async () => {
      const store = useRocketsStore()
      await store.fetchRocketById('local-gone')
      expect(mockedGetRocketById).not.toHaveBeenCalled()
      expect(store.detailNotFound).toBe(true)
    })

    it('keeps other errors retryable', async () => {
      mockedGetRocketById.mockRejectedValue(new ApiError('rate-limited', 'slow down', 429))
      const store = useRocketsStore()

      await store.fetchRocketById('164')

      expect(store.detailNotFound).toBe(false)
      expect(store.detailError).toBe('slow down')
    })
  })
})
