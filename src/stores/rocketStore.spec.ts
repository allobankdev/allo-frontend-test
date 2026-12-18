import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { rocketService } from '@/services/rocketService'
import type { Rocket, RocketApiResponse } from '@/types/rocket'
import { useRocketStore } from './rocketStore'

vi.mock('@/services/rocketService', () => ({
  rocketService: { getRockets: vi.fn(), getRocketById: vi.fn() },
}))

const makeRocket = (overrides: Partial<Rocket> = {}): Rocket => ({
  id: 1,
  full_name: 'Falcon 9',
  description: 'A two-stage rocket',
  image_url: null,
  launch_cost: '52000000',
  maiden_flight: '2018-05-11',
  manufacturer: { name: 'SpaceX', country_code: 'USA' },
  ...overrides,
})

const makeResponse = (results: Rocket[]): RocketApiResponse => ({
  count: results.length,
  next: null,
  previous: null,
  results,
})

describe('rocketStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.resetAllMocks()
  })

  describe('fetchRockets', () => {
    it('loads rockets and sets success status', async () => {
      vi.mocked(rocketService.getRockets).mockResolvedValue(
        makeResponse([makeRocket({ id: 1 }), makeRocket({ id: 2 })]),
      )
      const store = useRocketStore()

      const promise = store.fetchRockets()
      expect(store.status).toBe('loading')
      await promise

      expect(store.status).toBe('success')
      expect(store.rockets).toHaveLength(2)
    })

    it('sets error status, then recovers on retry', async () => {
      vi.mocked(rocketService.getRockets)
        .mockRejectedValueOnce(new Error('Network Error'))
        .mockResolvedValueOnce(makeResponse([makeRocket()]))
      const store = useRocketStore()

      await store.fetchRockets()
      expect(store.status).toBe('error')
      expect(store.errorMessage).toBe('Network Error')

      await store.fetchRockets()
      expect(store.status).toBe('success')
      expect(store.errorMessage).toBe('')
      expect(store.rockets).toHaveLength(1)
    })
  })

  describe('addRocket', () => {
    it('adds the rocket to the top with a negative id and null defaults', () => {
      const store = useRocketStore()

      store.addRocket({ full_name: 'My Rocket', description: 'Test' })

      expect(store.rockets[0]).toMatchObject({
        full_name: 'My Rocket',
        image_url: null,
        launch_cost: null,
        maiden_flight: null,
        manufacturer: null,
      })
      expect(store.rockets[0]!.id).toBeLessThan(0)
    })

    it('keeps user-added rockets after refetching', async () => {
      vi.mocked(rocketService.getRockets).mockResolvedValue(makeResponse([makeRocket()]))
      const store = useRocketStore()
      store.addRocket({ full_name: 'My Rocket', description: 'Test' })

      await store.fetchRockets()

      expect(store.rockets).toHaveLength(2)
      expect(store.rockets[0]!.full_name).toBe('My Rocket')
    })
  })

  describe('filteredRockets', () => {
    beforeEach(() => {
      vi.mocked(rocketService.getRockets).mockResolvedValue(
        makeResponse([
          makeRocket({ id: 1, full_name: 'Falcon 9', description: 'Reusable booster' }),
          makeRocket({ id: 2, full_name: 'Starship V3', description: null }),
        ]),
      )
    })

    it('returns everything when search is empty', async () => {
      const store = useRocketStore()
      await store.fetchRockets()

      expect(store.filteredRockets).toHaveLength(2)
    })

    it('filters by name, case-insensitive', async () => {
      const store = useRocketStore()
      await store.fetchRockets()
      store.search = 'STARSHIP'

      expect(store.filteredRockets.map((r) => r.id)).toEqual([2])
    })

    it('filters by description and tolerates null fields', async () => {
      const store = useRocketStore()
      await store.fetchRockets()
      store.search = 'booster'

      expect(store.filteredRockets.map((r) => r.id)).toEqual([1])
    })

    it('returns an empty list when nothing matches', async () => {
      const store = useRocketStore()
      await store.fetchRockets()
      store.search = 'zzz'

      expect(store.filteredRockets).toEqual([])
    })
  })

  describe('getRocketById', () => {
    it('returns the cached rocket without calling the API', async () => {
      vi.mocked(rocketService.getRockets).mockResolvedValue(makeResponse([makeRocket({ id: 7 })]))
      const store = useRocketStore()
      await store.fetchRockets()

      const rocket = await store.getRocketById(7)

      expect(rocket.id).toBe(7)
      expect(rocketService.getRocketById).not.toHaveBeenCalled()
    })

    it('falls back to the API when the rocket is not cached', async () => {
      vi.mocked(rocketService.getRocketById).mockResolvedValue(makeRocket({ id: 99 }))
      const store = useRocketStore()

      const rocket = await store.getRocketById(99)

      expect(rocket.id).toBe(99)
      expect(rocketService.getRocketById).toHaveBeenCalledWith(99)
    })
  })
})