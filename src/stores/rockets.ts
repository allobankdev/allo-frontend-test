import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { ApiError, fetchRocketDetail, fetchSpaceXRockets } from '@/services/rocketApi'
import type {
  CreateRocketInput,
  RequestStatus,
  Rocket,
  RocketFilterState,
  RocketStatusFilter,
} from '@/types/rocket'
import {
  formatRocketName,
  normalizeOptionalString,
  parseLaunchCost,
} from '@/utils/formatters'

let customRocketSequence = 0

export const useRocketStore = defineStore('rockets', () => {
  const apiRockets = ref<Rocket[]>([])
  const customRockets = ref<Rocket[]>([])
  const detailCache = ref<Record<string, Rocket>>({})

  const listStatus = ref<RequestStatus>('idle')
  const listError = ref<string | null>(null)

  const detailStatus = ref<RequestStatus>('idle')
  const detailError = ref<string | null>(null)
  const detailErrorStatus = ref<number | null>(null)
  const activeRocket = ref<Rocket | null>(null)

  const filters = ref<RocketFilterState>({
    search: '',
    family: 'all',
    status: 'all',
  })

  let listAbortController: AbortController | null = null
  let detailAbortController: AbortController | null = null

  const allRockets = computed<Rocket[]>(() => [
    ...customRockets.value,
    ...apiRockets.value,
  ])

  const availableFamilies = computed<string[]>(() => {
    const familySet = new Set<string>()
    for (const rocket of allRockets.value) {
      if (rocket.family) {
        familySet.add(rocket.family)
      }
    }
    return Array.from(familySet).sort((a, b) => a.localeCompare(b))
  })

  const hasActiveFilters = computed<boolean>(() => {
    return (
      filters.value.search.trim().length > 0 ||
      filters.value.family !== 'all' ||
      filters.value.status !== 'all'
    )
  })

  const filteredRockets = computed<Rocket[]>(() => {
    const query = filters.value.search.trim().toLowerCase()
    const selectedFamily = filters.value.family
    const selectedStatus = filters.value.status

    return allRockets.value.filter(rocket => {
      if (selectedFamily !== 'all') {
        if (!rocket.family || rocket.family.toLowerCase() !== selectedFamily.toLowerCase()) {
          return false
        }
      }

      if (selectedStatus === 'active' && rocket.active !== true) {
        return false
      }
      if (selectedStatus === 'inactive' && rocket.active !== false) {
        return false
      }

      if (query.length > 0) {
        const haystack = [
          rocket.name,
          rocket.description ?? '',
          rocket.family ?? '',
          rocket.country ?? '',
        ]
          .join(' ')
          .toLowerCase()

        if (!haystack.includes(query)) {
          return false
        }
      }

      return true
    })
  })

  function setSearch (value: string) {
    filters.value.search = value
  }

  function setFamilyFilter (value: string) {
    filters.value.family = value || 'all'
  }

  function setStatusFilter (value: RocketStatusFilter) {
    filters.value.status = value
  }

  function resetFilters () {
    filters.value = {
      search: '',
      family: 'all',
      status: 'all',
    }
  }

  function abortListRequest () {
    if (listAbortController) {
      listAbortController.abort()
      listAbortController = null
      if (listStatus.value === 'loading') {
        listStatus.value = apiRockets.value.length > 0 ? 'success' : 'idle'
      }
    }
  }

  function abortDetailRequest () {
    if (detailAbortController) {
      detailAbortController.abort()
      detailAbortController = null
      if (detailStatus.value === 'loading') {
        detailStatus.value = 'idle'
      }
    }
  }

  async function fetchRockets (options: { force?: boolean } = {}) {
    if (!options.force && listStatus.value === 'success' && apiRockets.value.length > 0) {
      return
    }

    if (listAbortController) {
      listAbortController.abort()
    }

    const controller = new AbortController()
    listAbortController = controller
    listStatus.value = 'loading'
    listError.value = null

    try {
      const rockets = await fetchSpaceXRockets(controller.signal)
      if (listAbortController !== controller) {
        return
      }
      apiRockets.value = rockets
      listStatus.value = 'success'
      listAbortController = null
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return
      }
      if (listAbortController !== controller) {
        return
      }
      listError.value = error instanceof Error
        ? error.message
        : 'An unexpected error occurred while loading rockets.'
      listStatus.value = 'error'
      listAbortController = null
    }
  }

  async function fetchRocketById (id: string, options: { force?: boolean } = {}) {
    const normalizedId = id.trim()

    if (detailAbortController) {
      detailAbortController.abort()
      detailAbortController = null
    }

    const customMatch = customRockets.value.find(rocket => rocket.id === normalizedId)
    if (customMatch) {
      activeRocket.value = customMatch
      detailStatus.value = 'success'
      detailError.value = null
      detailErrorStatus.value = null
      return
    }

    if (normalizedId.startsWith('custom-')) {
      activeRocket.value = null
      detailStatus.value = 'error'
      detailError.value = 'This custom rocket is no longer available. Newly added rockets only persist while the app is running.'
      detailErrorStatus.value = 404
      return
    }

    const cached = detailCache.value[normalizedId]
    if (!options.force && cached) {
      activeRocket.value = cached
      detailStatus.value = 'success'
      detailError.value = null
      detailErrorStatus.value = null
      return
    }

    const controller = new AbortController()
    detailAbortController = controller
    activeRocket.value = null
    detailStatus.value = 'loading'
    detailError.value = null
    detailErrorStatus.value = null

    try {
      const rocket = await fetchRocketDetail(normalizedId, controller.signal)
      if (detailAbortController !== controller) {
        return
      }
      detailCache.value[normalizedId] = rocket
      activeRocket.value = rocket
      detailStatus.value = 'success'
      detailAbortController = null
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return
      }
      if (detailAbortController !== controller) {
        return
      }
      detailError.value = error instanceof Error
        ? error.message
        : 'An unexpected error occurred while loading rocket details.'
      detailErrorStatus.value = error instanceof ApiError ? (error.status ?? null) : null
      detailStatus.value = 'error'
      detailAbortController = null
    }
  }

  function addRocket (input: CreateRocketInput): Rocket {
    customRocketSequence += 1
    const newRocket: Rocket = {
      id: `custom-${Date.now()}-${customRocketSequence}`,
      name: formatRocketName(input.name),
      description: normalizeOptionalString(input.description),
      imageUrl: normalizeOptionalString(input.imageUrl),
      launchCost: parseLaunchCost(input.launchCost),
      country: normalizeOptionalString(input.country),
      firstFlight: normalizeOptionalString(input.firstFlight),
      family: normalizeOptionalString(input.family),
      active: typeof input.active === 'boolean' ? input.active : true,
      reusable: null,
      manufacturerName: 'Custom',
      length: null,
      diameter: null,
      launchMass: null,
      totalLaunchCount: null,
      infoUrl: null,
      wikiUrl: null,
      isCustom: true,
    }

    customRockets.value = [newRocket, ...customRockets.value]
    resetFilters()

    return newRocket
  }

  return {
    apiRockets,
    customRockets,
    detailCache,
    listStatus,
    listError,
    detailStatus,
    detailError,
    detailErrorStatus,
    activeRocket,
    filters,
    allRockets,
    availableFamilies,
    hasActiveFilters,
    filteredRockets,
    setSearch,
    setFamilyFilter,
    setStatusFilter,
    resetFilters,
    abortListRequest,
    abortDetailRequest,
    fetchRockets,
    fetchRocketById,
    addRocket,
  }
})
