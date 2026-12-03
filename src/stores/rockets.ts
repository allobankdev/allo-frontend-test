import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { fetchRocketDetail, fetchSpaceXRockets } from '@/services/rocketApi'
import type {
  AsyncStatus,
  NewRocketInput,
  Rocket,
  RocketReusableFilter,
  RocketStatusFilter,
} from '@/types/rocket'
import { normalizeOptionalText, parseLaunchCost } from '@/utils/formatters'

function isAbortError (error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError'
}

function getErrorMessage (error: unknown, fallback: string): string {
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message
  }
  return fallback
}

export const useRocketsStore = defineStore('rockets', () => {
  const apiRockets = ref<Rocket[]>([])
  const localRockets = ref<Rocket[]>([])
  const nextLocalId = ref(-1)

  const listStatus = ref<AsyncStatus>('idle')
  const listError = ref<string | null>(null)

  const selectedRocket = ref<Rocket | null>(null)
  const detailStatus = ref<AsyncStatus>('idle')
  const detailError = ref<string | null>(null)

  const searchQuery = ref('')
  const statusFilter = ref<RocketStatusFilter>('all')
  const reusableFilter = ref<RocketReusableFilter>('all')

  let listAbortController: AbortController | null = null
  let detailAbortController: AbortController | null = null

  const allRockets = computed<Rocket[]>(() => [
    ...localRockets.value,
    ...apiRockets.value,
  ])

  const hasActiveFilters = computed<boolean>(() => {
    return searchQuery.value.trim().length > 0
      || statusFilter.value !== 'all'
      || reusableFilter.value !== 'all'
  })

  const filteredRockets = computed<Rocket[]>(() => {
    const query = searchQuery.value.trim().toLowerCase()

    return allRockets.value.filter(rocket => {
      if (statusFilter.value === 'active' && rocket.active !== true) {
        return false
      }
      if (statusFilter.value === 'inactive' && rocket.active !== false) {
        return false
      }
      if (reusableFilter.value === 'reusable' && rocket.reusable !== true) {
        return false
      }
      if (reusableFilter.value === 'expendable' && rocket.reusable !== false) {
        return false
      }

      if (!query) {
        return true
      }

      const searchableText = [
        rocket.fullName,
        rocket.name,
        rocket.description,
        rocket.country,
        rocket.family,
        rocket.variant,
      ]
        .filter((part): part is string => Boolean(part))
        .join(' ')
        .toLowerCase()

      return searchableText.includes(query)
    })
  })

  async function fetchRockets (force = false): Promise<void> {
    if (!force && listStatus.value === 'success' && apiRockets.value.length > 0) {
      return
    }

    listAbortController?.abort()
    const controller = new AbortController()
    listAbortController = controller

    listStatus.value = 'loading'
    listError.value = null

    try {
      const rockets = await fetchSpaceXRockets(controller.signal)
      apiRockets.value = rockets
      listStatus.value = 'success'
    } catch (error) {
      if (isAbortError(error)) {
        return
      }
      listError.value = getErrorMessage(error, 'Unable to load rockets. Please try again.')
      listStatus.value = 'error'
    } finally {
      if (listAbortController === controller) {
        listAbortController = null
      }
    }
  }

  async function fetchRocketById (id: number): Promise<void> {
    detailAbortController?.abort()
    detailAbortController = null

    if (!Number.isInteger(id)) {
      selectedRocket.value = null
      detailError.value = 'Invalid rocket ID.'
      detailStatus.value = 'error'
      return
    }

    const localMatch = localRockets.value.find(rocket => rocket.id === id)
    if (localMatch) {
      selectedRocket.value = localMatch
      detailError.value = null
      detailStatus.value = 'success'
      return
    }

    const controller = new AbortController()
    detailAbortController = controller

    selectedRocket.value = null
    detailStatus.value = 'loading'
    detailError.value = null

    try {
      const rocket = await fetchRocketDetail(id, controller.signal)
      selectedRocket.value = rocket
      detailStatus.value = 'success'
    } catch (error) {
      if (isAbortError(error)) {
        return
      }
      detailError.value = getErrorMessage(error, 'Unable to load rocket details. Please try again.')
      detailStatus.value = 'error'
    } finally {
      if (detailAbortController === controller) {
        detailAbortController = null
      }
    }
  }

  function abortDetailRequest (): void {
    detailAbortController?.abort()
    detailAbortController = null
  }

  function addRocket (input: NewRocketInput): Rocket {
    const cleanName = normalizeOptionalText(input.fullName) ?? 'Unnamed Rocket'
    const newRocket: Rocket = {
      id: nextLocalId.value,
      name: cleanName,
      fullName: cleanName,
      description: normalizeOptionalText(input.description),
      imageUrl: normalizeOptionalText(input.imageUrl),
      launchCost: parseLaunchCost(input.launchCost),
      country: normalizeOptionalText(input.country)?.toUpperCase() ?? null,
      firstFlight: normalizeOptionalText(input.firstFlight),
      active: input.active,
      reusable: input.reusable,
      family: 'Custom',
      variant: null,
      manufacturerName: 'Custom Entry',
      totalLaunchCount: null,
      successfulLaunches: null,
      length: null,
      diameter: null,
      infoUrl: null,
      wikiUrl: null,
      isLocal: true,
    }

    nextLocalId.value -= 1
    localRockets.value = [newRocket, ...localRockets.value]
    return newRocket
  }

  function resetFilters (): void {
    searchQuery.value = ''
    statusFilter.value = 'all'
    reusableFilter.value = 'all'
  }

  return {
    apiRockets,
    localRockets,
    allRockets,
    filteredRockets,
    hasActiveFilters,
    listStatus,
    listError,
    selectedRocket,
    detailStatus,
    detailError,
    searchQuery,
    statusFilter,
    reusableFilter,
    fetchRockets,
    fetchRocketById,
    abortDetailRequest,
    addRocket,
    resetFilters,
  }
})
