import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import * as rocketService from '@/services/rocketService'
import { launcherListFixture } from '@/services/__fixtures__/launchers.fixture'
import { useRocketStore } from '@/stores/rocketStore'
import type { CreateRocketInput } from '@/types/rocket'

vi.mock('@/services/rocketService', () => ({
  getRockets: vi.fn(),
  getRocketById: vi.fn(),
}))

const getRockets = vi.mocked(rocketService.getRockets)
const getRocketById = vi.mocked(rocketService.getRocketById)

const customRocketInput: CreateRocketInput = {
  fullName: 'Falcon Custom',
  description: 'A rocket added locally during this session.',
  launchCost: null,
  countryCode: 'USA',
  maidenFlight: null,
  imageUrl: null,
}

beforeEach(() => {
  setActivePinia(createPinia())
  vi.clearAllMocks()
})

describe('rocketStore', () => {
  it('loads all launchers and maps them into the domain model', async () => {
    getRockets.mockResolvedValue(launcherListFixture.results)
    const store = useRocketStore()

    await store.fetchRockets()

    expect(getRockets).toHaveBeenCalledTimes(1)
    expect(store.listStatus).toBe('success')
    expect(store.rockets).toHaveLength(13)
    expect(store.rockets[0]).toMatchObject({ id: '133', fullName: 'Falcon 1' })
    expect(store.rockets.find(rocket => rocket.id === '164')?.formattedLaunchCost).toBe('$52,000,000')
    expect(store.lastFetchedAt).not.toBeNull()
  })

  it('does not refetch when data is already loaded', async () => {
    getRockets.mockResolvedValue(launcherListFixture.results)
    const store = useRocketStore()

    await store.fetchRockets()
    await store.fetchRockets()

    expect(getRockets).toHaveBeenCalledTimes(1)
  })

  it('deduplicates concurrent list requests', async () => {
    let resolveRequest: (value: typeof launcherListFixture.results) => void = () => {}
    getRockets.mockReturnValue(new Promise((resolve) => {
      resolveRequest = resolve
    }))
    const store = useRocketStore()

    const first = store.fetchRockets()
    const second = store.fetchRockets()

    expect(getRockets).toHaveBeenCalledTimes(1)

    resolveRequest(launcherListFixture.results)
    await Promise.all([first, second])
    expect(store.rockets).toHaveLength(13)
  })

  it('surfaces an error state when the initial load fails', async () => {
    getRockets.mockRejectedValue(new Error('API rate limit exceeded (429).'))
    const store = useRocketStore()

    await store.fetchRockets()

    expect(store.listStatus).toBe('error')
    expect(store.listError).toBe('API rate limit exceeded (429).')
    expect(store.rockets).toHaveLength(0)
  })

  it('keeps existing data when a manual refresh fails', async () => {
    getRockets.mockResolvedValueOnce(launcherListFixture.results)
    const store = useRocketStore()
    await store.fetchRockets()

    getRockets.mockRejectedValueOnce(new Error('Unable to connect to the server.'))
    await store.fetchRockets(true)

    expect(store.listStatus).toBe('success')
    expect(store.rockets).toHaveLength(13)
    expect(store.refreshError).toBe('Unable to connect to the server.')
  })

  it('preserves custom rockets after a successful refresh', async () => {
    getRockets.mockResolvedValue(launcherListFixture.results)
    const store = useRocketStore()

    await store.fetchRockets()
    store.addCustomRocket(customRocketInput)
    await store.fetchRockets(true)

    expect(store.rockets).toHaveLength(14)
    expect(store.rockets[0]).toMatchObject({ fullName: 'Falcon Custom', isCustom: true })
    expect(store.customCount).toBe(1)
  })

  it('resolves a rocket from memory without calling the API', async () => {
    getRockets.mockResolvedValue(launcherListFixture.results)
    const store = useRocketStore()
    await store.fetchRockets()

    await store.resolveRocketById('164')

    expect(getRocketById).not.toHaveBeenCalled()
    expect(store.detailStatus).toBe('success')
    expect(store.selectedRocket?.fullName).toBe('Falcon 9 Block 5')
  })

  it('reports missing custom rockets without touching the API', async () => {
    const store = useRocketStore()

    await store.resolveRocketById('custom-123')

    expect(getRocketById).not.toHaveBeenCalled()
    expect(store.detailStatus).toBe('error')
    expect(store.detailError).toBe('Custom session rocket is no longer in memory.')
  })

  it('fetches a single rocket on direct URL fallback', async () => {
    getRocketById.mockResolvedValue(launcherListFixture.results[5]!)
    const store = useRocketStore()

    await store.resolveRocketById('164')

    expect(getRocketById).toHaveBeenCalledWith('164')
    expect(store.detailStatus).toBe('success')
    expect(store.selectedRocket?.id).toBe('164')
  })

  it('adds custom rockets to the top with custom metadata', () => {
    const store = useRocketStore()

    const rocket = store.addCustomRocket(customRocketInput)

    expect(rocket.id).toMatch(/^custom-\d+$/)
    expect(rocket.isCustom).toBe(true)
    expect(rocket.manufacturerName).toBe('Custom')
    expect(rocket.family).toBe('Custom')
    expect(store.rockets[0]?.id).toBe(rocket.id)
    expect(store.page).toBe(1)
  })

  it('filters by search, manufacturer, family, reusability and status', async () => {
    getRockets.mockResolvedValue(launcherListFixture.results)
    const store = useRocketStore()
    await store.fetchRockets()

    store.searchQuery = 'falcon'
    expect(store.filteredRockets).toHaveLength(8)

    store.searchQuery = 'zzzz'
    expect(store.filteredRockets).toHaveLength(0)

    store.resetFilters()
    store.manufacturerFilter = 'SpaceX'
    expect(store.filteredRockets).toHaveLength(12)

    store.manufacturerFilter = 'ALL'
    store.familyFilter = 'Starship'
    expect(store.filteredRockets).toHaveLength(4)

    store.familyFilter = 'ALL'
    store.reusableFilter = 'expendable'
    expect(store.filteredRockets).toHaveLength(2)

    store.reusableFilter = 'all'
    store.statusFilter = 'active'
    expect(store.filteredRockets).toHaveLength(5)

    store.statusFilter = 'retired'
    expect(store.filteredRockets).toHaveLength(7)

    store.statusFilter = 'unknown'
    expect(store.filteredRockets).toHaveLength(1)

    expect(getRockets).toHaveBeenCalledTimes(1)
  })

  it('combines filters and resets them together with the page', async () => {
    getRockets.mockResolvedValue(launcherListFixture.results)
    const store = useRocketStore()
    await store.fetchRockets()

    store.manufacturerFilter = 'SpaceX'
    store.familyFilter = 'Falcon'
    store.reusableFilter = 'expendable'
    store.page = 2

    expect(store.filteredRockets.map(rocket => rocket.fullName)).toEqual([
      'Falcon 1',
      'Falcon 1e',
    ])

    store.resetFilters()
    expect(store.page).toBe(1)
    expect(store.manufacturerFilter).toBe('ALL')
    expect(store.familyFilter).toBe('ALL')
    expect(store.reusableFilter).toBe('all')
    expect(store.statusFilter).toBe('all')
    expect(store.filteredRockets).toHaveLength(13)
  })

  it('paginates ten items per page and clamps the page', async () => {
    getRockets.mockResolvedValue(launcherListFixture.results)
    const store = useRocketStore()
    await store.fetchRockets()

    expect(store.totalPages).toBe(2)
    expect(store.pagedRockets).toHaveLength(10)
    expect(store.pageStart).toBe(1)
    expect(store.pageEnd).toBe(10)

    store.setPage(2)
    expect(store.pagedRockets).toHaveLength(3)
    expect(store.pageStart).toBe(11)
    expect(store.pageEnd).toBe(13)

    store.setPage(99)
    expect(store.page).toBe(2)

    store.setPage(0)
    expect(store.page).toBe(1)
  })

  it('lists filter options alphabetically', async () => {
    getRockets.mockResolvedValue(launcherListFixture.results)
    const store = useRocketStore()
    await store.fetchRockets()

    expect(store.availableManufacturers).toEqual(['SpaceX', 'Unknown'])
    expect(store.availableFamilies).toEqual(['Falcon', 'Starship', 'Unknown'])
  })
})
