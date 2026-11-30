/**
 * Rocket store.
 *
 * Holds rockets fetched from the API, rockets added by the user, the list
 * request status and the active list filters (kept here so they survive
 * navigating to a detail page and back).
 */
import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import { ApiError, fetchRocketById, fetchSpaceXRockets } from '@/services/rocketApi'
import type { AsyncStatus, NewRocketInput, Rocket, RocketFilters } from '@/types/rocket'

const LOCAL_ROCKETS_STORAGE_KEY = 'allo-rockets:local'

const DEFAULT_FILTERS: RocketFilters = {
  search: '',
  family: null,
  status: 'all',
}

function loadLocalRockets (): Rocket[] {
  try {
    const raw = localStorage.getItem(LOCAL_ROCKETS_STORAGE_KEY)
    return raw ? (JSON.parse(raw) as Rocket[]) : []
  } catch {
    return []
  }
}

export function getErrorMessage (error: unknown): string {
  if (error instanceof ApiError) return error.message
  return 'Something went wrong. Please try again.'
}

export function isAbortError (error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError'
}

export const useRocketStore = defineStore('rockets', () => {
  // State
  const apiRockets = ref<Rocket[]>([])
  const localRockets = ref<Rocket[]>(loadLocalRockets())
  const status = ref<AsyncStatus>('idle')
  const error = ref<string | null>(null)
  const filters = ref<RocketFilters>({ ...DEFAULT_FILTERS })

  // Getters
  /** Newly added rockets are shown first. */
  const rockets = computed(() => [...localRockets.value, ...apiRockets.value])

  const families = computed(() => {
    const names = rockets.value
      .map(rocket => rocket.family)
      .filter((family): family is string => family !== null)
    return [...new Set(names)].sort()
  })

  const filteredRockets = computed(() => {
    const search = filters.value.search.trim().toLowerCase()
    const { family, status: activeStatus } = filters.value

    return rockets.value.filter(rocket => {
      const matchesSearch = !search
        || rocket.name.toLowerCase().includes(search)
        || (rocket.description?.toLowerCase().includes(search) ?? false)
      const matchesFamily = !family || rocket.family === family
      const matchesStatus = activeStatus === 'all'
        || (activeStatus === 'active' && rocket.active === true)
        || (activeStatus === 'inactive' && rocket.active === false)

      return matchesSearch && matchesFamily && matchesStatus
    })
  })

  const hasActiveFilters = computed(() =>
    filters.value.search.trim() !== ''
    || filters.value.family !== null
    || filters.value.status !== 'all',
  )

  function findRocket (id: string): Rocket | undefined {
    return rockets.value.find(rocket => rocket.id === id)
  }

  // Actions
  async function fetchRockets (options: { force?: boolean } = {}) {
    // Avoid refetching (and burning rate limit) when data is already loaded.
    if (status.value === 'loading') return
    if (status.value === 'success' && !options.force) return

    status.value = 'loading'
    error.value = null
    try {
      apiRockets.value = await fetchSpaceXRockets()
      status.value = 'success'
    } catch (err) {
      error.value = getErrorMessage(err)
      status.value = 'error'
    }
  }

  /**
   * Returns a rocket from the store, falling back to the API when the user
   * opened the detail page directly (e.g. via a shared link or a refresh).
   */
  async function getRocketById (id: string, signal?: AbortSignal): Promise<Rocket> {
    const cached = findRocket(id)
    if (cached) return cached

    if (id.startsWith('local-')) {
      throw new ApiError('Rocket not found.', 404)
    }

    const rocket = await fetchRocketById(id, signal)
    if (!findRocket(rocket.id)) apiRockets.value.push(rocket)
    return rocket
  }

  function addRocket (input: NewRocketInput): Rocket {
    const rocket: Rocket = {
      ...input,
      id: `local-${Date.now()}`,
      isLocal: true,
    }
    localRockets.value.unshift(rocket)
    return rocket
  }

  function resetFilters () {
    filters.value = { ...DEFAULT_FILTERS }
  }

  // Persist user-added rockets so they survive a page refresh.
  watch(localRockets, value => {
    localStorage.setItem(LOCAL_ROCKETS_STORAGE_KEY, JSON.stringify(value))
  }, { deep: true })

  return {
    status,
    error,
    filters,
    rockets,
    families,
    filteredRockets,
    hasActiveFilters,
    findRocket,
    fetchRockets,
    getRocketById,
    addRocket,
    resetFilters,
  }
})
