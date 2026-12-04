import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { fetchRocketDetail, fetchSpaceXRockets } from '@/services/rocketApi'
import type { AsyncStatus, NewRocketInput, Rocket, SortOption, StatusFilter } from '@/types/rocket'

const SESSION_STORAGE_KEY = 'allo:custom-rockets'

function loadCustomRockets (): Rocket[] {
  try {
    const raw = sessionStorage.getItem(SESSION_STORAGE_KEY)
    if (!raw) {
      return []
    }
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as Rocket[]) : []
  } catch {
    return []
  }
}

function saveCustomRockets (rockets: Rocket[]): void {
  try {
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(rockets))
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

function isAbortError (err: unknown): boolean {
  return err instanceof DOMException && err.name === 'AbortError'
}

export const useRocketStore = defineStore('rockets', () => {
  const apiRockets = ref<Rocket[]>([])
  const customRockets = ref<Rocket[]>(loadCustomRockets())
  const detailCache = ref<Record<string, Rocket>>({})

  const listStatus = ref<AsyncStatus>('idle')
  const listError = ref<string | null>(null)

  const detailStatus = ref<AsyncStatus>('idle')
  const detailError = ref<string | null>(null)

  const searchQuery = ref('')
  const statusFilter = ref<StatusFilter>('all')
  const knownCostOnly = ref(false)
  const sortBy = ref<SortOption>('default')

  const allRockets = computed<Rocket[]>(() => [
    ...customRockets.value,
    ...apiRockets.value,
  ])

  const filteredRockets = computed<Rocket[]>(() => {
    const query = searchQuery.value.trim().toLowerCase()

    const filtered = allRockets.value.filter(rocket => {
      if (statusFilter.value === 'active' && rocket.active !== true) {
        return false
      }
      if (statusFilter.value === 'retired' && rocket.active !== false) {
        return false
      }
      if (knownCostOnly.value && rocket.launchCost === null) {
        return false
      }
      if (!query) {
        return true
      }

      const searchable = [
        rocket.fullName,
        rocket.description,
        rocket.countryCode ?? '',
      ].join(' ').toLowerCase()

      return searchable.includes(query)
    })

    if (sortBy.value === 'default') {
      return filtered
    }

    return [...filtered].sort((a, b) => {
      if (sortBy.value === 'name-asc') {
        return a.fullName.localeCompare(b.fullName)
      }
      if (sortBy.value === 'cost-asc') {
        if (a.launchCost === null && b.launchCost === null) {
          return a.fullName.localeCompare(b.fullName)
        }
        if (a.launchCost === null) {
          return 1
        }
        if (b.launchCost === null) {
          return -1
        }
        return a.launchCost - b.launchCost
      }
      // flight-desc (newest first, unknown dates last)
      if (!a.maidenFlight && !b.maidenFlight) {
        return a.fullName.localeCompare(b.fullName)
      }
      if (!a.maidenFlight) {
        return 1
      }
      if (!b.maidenFlight) {
        return -1
      }
      return b.maidenFlight.localeCompare(a.maidenFlight)
    })
  })

  function getRocketById (id: string): Rocket | undefined {
    const local = customRockets.value.find(r => r.id === id)
    if (local) {
      return local
    }
    const fromList = apiRockets.value.find(r => r.id === id)
    if (fromList) {
      return fromList
    }
    return detailCache.value[id]
  }

  async function fetchRockets (options: { force?: boolean, signal?: AbortSignal } = {}): Promise<void> {
    const { force = false, signal } = options
    if (!force && listStatus.value === 'success' && apiRockets.value.length > 0) {
      return
    }

    listStatus.value = 'loading'
    listError.value = null

    try {
      const rockets = await fetchSpaceXRockets(signal)
      apiRockets.value = rockets
      for (const rocket of rockets) {
        detailCache.value[rocket.id] = rocket
      }
      listStatus.value = 'success'
    } catch (err) {
      if (isAbortError(err)) {
        return
      }
      listError.value = err instanceof Error ? err.message : 'An unexpected error occurred while loading rockets.'
      listStatus.value = 'error'
    }
  }

  async function fetchRocketById (
    id: string,
    options: { force?: boolean, signal?: AbortSignal } = {},
  ): Promise<Rocket | null> {
    const { force = false, signal } = options

    if (!force) {
      const cached = getRocketById(id)
      if (cached) {
        detailStatus.value = 'success'
        detailError.value = null
        return cached
      }
    }

    if (id.startsWith('local-')) {
      const local = customRockets.value.find(r => r.id === id)
      if (local) {
        detailStatus.value = 'success'
        detailError.value = null
        return local
      }
      detailStatus.value = 'error'
      detailError.value = 'Custom rocket not found. It may have been cleared from this browser session.'
      return null
    }

    detailStatus.value = 'loading'
    detailError.value = null

    try {
      const rocket = await fetchRocketDetail(id, signal)
      detailCache.value[rocket.id] = rocket
      detailStatus.value = 'success'
      return rocket
    } catch (err) {
      if (isAbortError(err)) {
        return null
      }
      detailError.value = err instanceof Error ? err.message : 'An unexpected error occurred while loading rocket details.'
      detailStatus.value = 'error'
      return null
    }
  }

  function addRocket (input: NewRocketInput): Rocket {
    const uuid = typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`

    const rocket: Rocket = {
      id: `local-${uuid}`,
      isLocal: true,
      fullName: input.fullName.trim(),
      description: input.description.trim(),
      imageUrl: input.imageUrl?.trim() ? input.imageUrl.trim() : null,
      launchCost: input.launchCost !== undefined && input.launchCost !== null && Number.isFinite(input.launchCost)
        ? input.launchCost
        : null,
      countryCode: input.countryCode?.trim() ? input.countryCode.trim().toUpperCase() : null,
      maidenFlight: input.maidenFlight?.trim() ? input.maidenFlight.trim() : null,
      active: input.active ?? true,
      reusable: null,
    }

    customRockets.value = [rocket, ...customRockets.value]
    saveCustomRockets(customRockets.value)
    return rocket
  }

  function resetFilters (): void {
    searchQuery.value = ''
    statusFilter.value = 'all'
    knownCostOnly.value = false
    sortBy.value = 'default'
  }

  return {
    apiRockets,
    customRockets,
    detailCache,
    listStatus,
    listError,
    detailStatus,
    detailError,
    searchQuery,
    statusFilter,
    knownCostOnly,
    sortBy,
    allRockets,
    filteredRockets,
    getRocketById,
    fetchRockets,
    fetchRocketById,
    addRocket,
    resetFilters,
  }
})
