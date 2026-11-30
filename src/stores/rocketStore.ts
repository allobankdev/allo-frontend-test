import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { fetchRocketById, fetchSpaceXRockets, RocketApiError } from '@/services/rocketApi'
import type { NewRocketInput, Rocket, RocketFilters, RocketId } from '@/types/rocket'
import { getRocketDescription, getRocketImageUrl, getRocketName, normalizeText } from '@/utils/formatters'

const DEFAULT_FILTERS: RocketFilters = {
  search: '',
  family: 'all',
  status: 'all',
  reusableOnly: false,
}

export const useRocketStore = defineStore('rockets', () => {
  const apiRockets = ref<Rocket[]>([])
  const customRockets = ref<Rocket[]>([])
  const hasLoadedList = ref(false)
  const listLoading = ref(false)
  const listError = ref<string | null>(null)

  const detailRocket = ref<Rocket | null>(null)
  const detailLoading = ref(false)
  const detailError = ref<string | null>(null)
  const detailNotFound = ref(false)

  const filters = ref<RocketFilters>({ ...DEFAULT_FILTERS })

  let customCounter = 0
  let inFlightListPromise: Promise<void> | null = null
  let detailAbortController: AbortController | null = null
  let detailRequestSeq = 0

  /** Combined rocket list placing client-side additions first. */
  const rockets = computed<Rocket[]>(() => [
    ...customRockets.value,
    ...apiRockets.value,
  ])

  /** Sorted unique rocket families available across loaded and custom rockets. */
  const availableFamilies = computed<string[]>(() => {
    const families = new Set<string>()
    for (const rocket of rockets.value) {
      const family = normalizeText(rocket.family)
      if (family) {
        families.add(family)
      }
    }
    return Array.from(families).sort((a, b) => a.localeCompare(b))
  })

  const hasActiveFilters = computed<boolean>(() =>
    filters.value.search.trim().length > 0
    || filters.value.family !== 'all'
    || filters.value.status !== 'all'
    || filters.value.reusableOnly,
  )

  const filteredRockets = computed<Rocket[]>(() => {
    const query = filters.value.search.trim().toLowerCase()
    const familyFilter = filters.value.family
    const statusFilter = filters.value.status
    const reusableOnly = filters.value.reusableOnly

    return rockets.value.filter(rocket => {
      if (familyFilter !== 'all') {
        const rocketFamily = normalizeText(rocket.family)?.toLowerCase()
        if (rocketFamily !== familyFilter.toLowerCase()) {
          return false
        }
      }

      if (statusFilter === 'active' && rocket.active !== true) {
        return false
      }
      if (statusFilter === 'retired' && rocket.active !== false) {
        return false
      }

      if (reusableOnly && rocket.reusable !== true) {
        return false
      }

      if (query.length > 0) {
        const haystack = [
          getRocketName(rocket),
          getRocketDescription(rocket),
          normalizeText(rocket.family) ?? '',
          normalizeText(rocket.variant) ?? '',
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

  function findRocketById (id: RocketId): Rocket | undefined {
    const target = String(id)
    return rockets.value.find(rocket => String(rocket.id) === target)
  }

  /** Fetch all SpaceX rockets once, or force refresh on Retry. */
  async function fetchRockets (options: { force?: boolean, signal?: AbortSignal } = {}): Promise<void> {
    if (!options.force && hasLoadedList.value) {
      return
    }
    if (inFlightListPromise && !options.force) {
      return inFlightListPromise
    }

    const run = async () => {
      listLoading.value = true
      listError.value = null
      try {
        const results = await fetchSpaceXRockets(options.signal)
        apiRockets.value = results
        hasLoadedList.value = true
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') {
          return
        }
        listError.value = error instanceof Error
          ? error.message
          : 'An unexpected error occurred while loading rockets.'
      } finally {
        listLoading.value = false
        inFlightListPromise = null
      }
    }

    inFlightListPromise = run()
    return inFlightListPromise
  }

  function cancelDetailRequest () {
    if (detailAbortController) {
      detailAbortController.abort()
      detailAbortController = null
    }
  }

  /**
   * Resolve a rocket for the Detail screen from local store first (supporting
   * client-side custom rockets and cached API items), falling back to GET /:id/.
   */
  async function loadRocketDetail (id: RocketId): Promise<Rocket | null> {
    cancelDetailRequest()
    const requestSeq = ++detailRequestSeq

    detailError.value = null
    detailNotFound.value = false

    const cached = findRocketById(id)
    if (cached) {
      detailLoading.value = false
      detailRocket.value = cached
      return cached
    }

    const normalizedId = String(id).trim()
    if (!normalizedId || normalizedId.startsWith('custom-')) {
      detailLoading.value = false
      detailRocket.value = null
      detailNotFound.value = true
      detailError.value = normalizedId.startsWith('custom-')
        ? 'This custom rocket only exists during the active app session.'
        : 'Rocket not found.'
      return null
    }

    const controller = new AbortController()
    detailAbortController = controller
    detailLoading.value = true
    detailRocket.value = null

    try {
      const rocket = await fetchRocketById(normalizedId, controller.signal)
      if (requestSeq !== detailRequestSeq) {
        return null
      }
      detailRocket.value = rocket
      return rocket
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return null
      }
      if (requestSeq !== detailRequestSeq) {
        return null
      }
      if (error instanceof RocketApiError && error.status === 404) {
        detailNotFound.value = true
      }
      detailError.value = error instanceof Error
        ? error.message
        : 'Unable to load rocket details.'
      return null
    } finally {
      if (requestSeq === detailRequestSeq) {
        detailLoading.value = false
        detailAbortController = null
      }
    }
  }

  /** Add a client-side rocket to state (since the external API is read-only). */
  function addRocket (input: NewRocketInput): Rocket {
    customCounter += 1
    const fullName = normalizeText(input.full_name) ?? 'Custom Rocket'
    const description = normalizeText(input.description) ?? ''
    const countryCode = normalizeText(input.country_code)?.toUpperCase() ?? null

    const rawCost = input.launch_cost
    let launchCost: string | null = null
    if (rawCost !== null && rawCost !== undefined && String(rawCost).trim() !== '') {
      launchCost = String(rawCost).trim()
    }

    const newRocket: Rocket = {
      id: `custom-${Date.now()}-${customCounter}`,
      name: fullName,
      full_name: fullName,
      description: description || null,
      image_url: getRocketImageUrl(input.image_url),
      launch_cost: launchCost,
      maiden_flight: normalizeText(input.maiden_flight),
      manufacturer: countryCode
        ? {
            name: 'Custom / SpaceX',
            country_code: countryCode,
          }
        : null,
      family: normalizeText(input.family),
      variant: normalizeText(input.variant),
      active: input.active ?? true,
      reusable: input.reusable ?? false,
      isCustom: true,
    }

    customRockets.value = [newRocket, ...customRockets.value]
    return newRocket
  }

  function setFilters (partial: Partial<RocketFilters>) {
    filters.value = {
      ...filters.value,
      ...partial,
    }
  }

  function resetFilters () {
    filters.value = { ...DEFAULT_FILTERS }
  }

  return {
    apiRockets,
    customRockets,
    hasLoadedList,
    listLoading,
    listError,
    detailRocket,
    detailLoading,
    detailError,
    detailNotFound,
    filters,
    rockets,
    availableFamilies,
    hasActiveFilters,
    filteredRockets,
    findRocketById,
    fetchRockets,
    loadRocketDetail,
    cancelDetailRequest,
    addRocket,
    setFilters,
    resetFilters,
  }
})
