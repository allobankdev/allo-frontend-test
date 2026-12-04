import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { applyFilters, countSidebarFilters, createDefaultFilters, useRocketsStore } from '@/stores/rockets'
import { ApiError } from '@/api/http'
import { getRocketById, getRockets } from '@/api/rockets'
import { getArticlePhotos } from '@/api/wikipedia'
import type { Rocket, RocketFilters } from '@/types/rocket'

vi.mock('@/api/rockets', () => ({
  getRockets: vi.fn(),
  getRocketById: vi.fn(),
}))
vi.mock('@/api/wikipedia', () => ({
  getArticlePhotos: vi.fn(),
}))

const mockedGetRockets = vi.mocked(getRockets)
const mockedGetRocketById = vi.mocked(getRocketById)
const mockedGetArticlePhotos = vi.mocked(getArticlePhotos)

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
    rocketType: null,
    isLocal: false,
    ...overrides,
  }
}

const falcon1 = makeRocket({ id: '133', name: 'Falcon 1', firstFlight: '2006-03-24', active: false, launchCost: 7_000_000, rocketType: 'Falcon' })
const falcon9 = makeRocket({ id: '164', name: 'Falcon 9 Block 5', firstFlight: '2018-05-11', description: 'Reusable', launchCost: 52_000_000, rocketType: 'Falcon' })
const starship = makeRocket({ id: '528', name: 'Starship', description: 'Fully reusable super heavy-lift', rocketType: 'Starship' })
const garuda = makeRocket({ id: 'local-1', name: 'Garuda', countryCode: 'IDN', active: null, isLocal: true })

const newRocket = {
  name: 'Garuda',
  description: null,
  imageUrl: null,
  launchCost: null,
  countryCode: 'IDN',
  firstFlight: null,
  rocketType: null,
}

beforeEach(() => {
  setActivePinia(createPinia())
  vi.resetAllMocks()
})

describe('applyFilters', () => {
  const all = [starship, falcon9, falcon1]
  const withFilters = (overrides: Partial<RocketFilters>): RocketFilters => ({ ...createDefaultFilters(), ...overrides })

  it('searches name and description, ignoring case', () => {
    expect(applyFilters(all, withFilters({ search: 'FALCON' }))).toEqual([falcon9, falcon1])
    expect(applyFilters(all, withFilters({ search: 'heavy-lift' }))).toEqual([starship])
  })

  it('puts name matches before description-only matches in the default order', () => {
    const starshipV1 = makeRocket({ id: '464', name: 'Starship V1', description: 'Starship reusable two-stage super heavy-lift launch vehicle.' })
    const superHeavy = makeRocket({ id: '463', name: 'Super Heavy Prototype', description: 'Prototype of SpaceX\'s Super Heavy.' })
    const falconHeavy = makeRocket({ id: '161', name: 'Falcon Heavy', description: 'A heavy-lift variant of Falcon 9.' })

    expect(applyFilters([starshipV1, superHeavy], withFilters({ search: 'super heavy' })).map(r => r.id))
      .toEqual(['463', '464'])
    // Name matches keep their API order; description-only matches go last.
    expect(applyFilters([starshipV1, falconHeavy, superHeavy], withFilters({ search: 'heavy' })).map(r => r.id))
      .toEqual(['161', '463', '464'])
    // A name that starts with the term beats one that only contains it.
    const megaSuper = makeRocket({ id: '900', name: 'Mega Super' })
    expect(applyFilters([megaSuper, superHeavy], withFilters({ search: 'super' })).map(r => r.id))
      .toEqual(['463', '900'])
    // An explicit sort still wins over relevance.
    expect(applyFilters([starshipV1, superHeavy], withFilters({ search: 'super heavy', sort: 'name' })).map(r => r.id))
      .toEqual(['464', '463'])
  })

  it('filters by any of the checked statuses, with local rockets as their own category', () => {
    const withLocal = [...all, garuda]
    expect(applyFilters(withLocal, withFilters({ statuses: ['active'] }))).toEqual([falcon9])
    expect(applyFilters(withLocal, withFilters({ statuses: ['inactive'] }))).toEqual([starship])
    expect(applyFilters(withLocal, withFilters({ statuses: ['retired'] }))).toEqual([falcon1])
    expect(applyFilters(withLocal, withFilters({ statuses: ['local'] }))).toEqual([garuda])
    expect(applyFilters(withLocal, withFilters({ statuses: ['active', 'local'] }))).toEqual([falcon9, garuda])
    expect(applyFilters(withLocal, withFilters({ statuses: [] }))).toHaveLength(4)
  })

  it('filters by country', () => {
    expect(applyFilters([...all, garuda], withFilters({ countries: ['IDN'] }))).toEqual([garuda])
    expect(applyFilters([...all, garuda], withFilters({ countries: ['IDN', 'USA'] }))).toHaveLength(4)
  })

  it('filters by rocket type', () => {
    expect(applyFilters(all, withFilters({ rocketTypes: ['Starship'] }))).toEqual([starship])
    expect(applyFilters(all, withFilters({ rocketTypes: ['Super Heavy'] }))).toEqual([])
  })

  it('filters by first-flight year, leaving out unknown years', () => {
    expect(applyFilters(all, withFilters({ yearFrom: 2010 }))).toEqual([falcon9])
    expect(applyFilters(all, withFilters({ yearTo: 2010 }))).toEqual([falcon1])
    expect(applyFilters(all, withFilters({ yearFrom: 2006, yearTo: 2018 }))).toEqual([falcon9, falcon1])
  })

  it('filters by cost in millions, leaving out unknown costs only when narrowed', () => {
    expect(applyFilters(all, withFilters({ costRange: [0, 9999] }))).toHaveLength(3)
    expect(applyFilters(all, withFilters({ costRange: [10, 60] }))).toEqual([falcon9])
    expect(applyFilters(all, withFilters({ costRange: [0, 10] }))).toEqual([falcon1])
  })

  it('counts the sidebar filters that are set', () => {
    expect(countSidebarFilters(createDefaultFilters())).toBe(0)
    expect(countSidebarFilters(withFilters({ statuses: ['local'], countries: ['USA'], yearTo: 2020, costRange: [5, 9999] }))).toBe(4)
  })

  it('sorts by cost both ways with unknown costs last', () => {
    // all = Starship (no cost), Falcon 9 ($52M), Falcon 1 ($7M)
    expect(applyFilters(all, withFilters({ sort: 'costDesc' })).map(r => r.id)).toEqual(['164', '133', '528'])
    expect(applyFilters(all, withFilters({ sort: 'costAsc' })).map(r => r.id)).toEqual(['133', '164', '528'])
  })

  it('sorts by first flight both ways with unknown dates last', () => {
    expect(applyFilters(all, withFilters({ sort: 'firstFlight' })).map(r => r.id)).toEqual(['133', '164', '528'])
    expect(applyFilters(all, withFilters({ sort: 'firstFlightDesc' })).map(r => r.id)).toEqual(['164', '133', '528'])
  })

  it('does not change the input array', () => {
    const input = [...all]
    applyFilters(input, withFilters({ sort: 'name' }))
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
    store.filters.sort = 'name'
    store.filters.countries = ['USA']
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

describe('gallery photos', () => {
  const wiki = (src: string) => ({ src, caption: null, credit: { label: 'Wikimedia Commons', url: `https://w/${src}` } })

  it('starts with the rocket image and adds the article photos once loaded', async () => {
    mockedGetArticlePhotos.mockResolvedValue([wiki('a'), wiki('b')])
    const store = useRocketsStore()
    const rocket = { ...falcon1, imageUrl: 'own' }

    expect(store.galleryFor(rocket).map(p => p.src)).toEqual(['own'])
    await store.fetchGalleryPhotos(rocket)

    expect(mockedGetArticlePhotos).toHaveBeenCalledWith('Falcon_1', undefined)
    expect(store.galleryFor(rocket).map(p => p.src)).toEqual(['own', 'a', 'b'])
  })

  it('loads each article once, even for several rockets of the same family', async () => {
    mockedGetArticlePhotos.mockResolvedValue([wiki('a')])
    const store = useRocketsStore()

    await store.fetchGalleryPhotos({ ...falcon9, imageUrl: 'own' })
    await store.fetchGalleryPhotos(makeRocket({ id: '14', name: 'Falcon 9 v1.0', imageUrl: 'own' }))

    expect(mockedGetArticlePhotos).toHaveBeenCalledTimes(1)
  })

  it('adds no photos to a rocket without its own image, so the detail keeps the placeholder', async () => {
    mockedGetArticlePhotos.mockResolvedValue([wiki('a')])
    const store = useRocketsStore()
    const starshipV3 = makeRocket({ id: '600', name: 'Starship V3', imageUrl: null })

    await store.fetchGalleryPhotos(starshipV3)

    expect(mockedGetArticlePhotos).not.toHaveBeenCalled()
    expect(store.galleryFor(starshipV3)).toEqual([])
  })

  it('uses the next article only while the gallery is short', async () => {
    mockedGetArticlePhotos.mockImplementation(async article =>
      article === 'SpaceX_Super_Heavy' ? [wiki('sh1')] : [wiki('ss1'), wiki('ss2')])
    const store = useRocketsStore()
    const superHeavy = makeRocket({ id: '463', name: 'Super Heavy Prototype', imageUrl: 'own' })

    await store.fetchGalleryPhotos(superHeavy)

    expect(mockedGetArticlePhotos.mock.calls.map(call => call[0])).toEqual(['SpaceX_Super_Heavy', 'SpaceX_Starship'])
    expect(store.galleryFor(superHeavy).map(p => p.src)).toEqual(['own', 'sh1', 'ss1', 'ss2'])
  })

  it('keeps the single image when Wikipedia fails, and makes no request for local rockets', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    mockedGetArticlePhotos.mockRejectedValue(new ApiError('network', 'offline'))
    const store = useRocketsStore()
    const rocket = { ...falcon1, imageUrl: 'own' }

    await store.fetchGalleryPhotos(rocket)
    expect(store.galleryFor(rocket).map(p => p.src)).toEqual(['own'])

    mockedGetArticlePhotos.mockClear()
    await store.fetchGalleryPhotos(garuda)
    expect(mockedGetArticlePhotos).not.toHaveBeenCalled()
  })
})
