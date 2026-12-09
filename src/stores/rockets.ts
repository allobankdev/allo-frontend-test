import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import {
  fetchRocketById,
  fetchRockets,
  isAbortError,
} from '@/services/rocketApi'
import type { AsyncStatus, NewRocketInput, Rocket } from '@/types/rocket'

interface LoadOptions {
  force?: boolean
  signal?: AbortSignal
}

function getErrorMessage (err: unknown, fallback: string): string {
  return err instanceof Error && err.message ? err.message : fallback
}

export const useRocketStore = defineStore('rockets', () => {
  const apiRockets = ref<Rocket[]>([])
  const localRockets = ref<Rocket[]>([])

  const listStatus = ref<AsyncStatus>('idle')
  const listError = ref<string | null>(null)

  const searchQuery = ref('')
  const selectedCountry = ref<string | null>(null)

  const currentRocket = ref<Rocket | null>(null)
  const detailStatus = ref<AsyncStatus>('idle')
  const detailError = ref<string | null>(null)

  const allRockets = computed<Rocket[]>(() => [
    ...localRockets.value,
    ...apiRockets.value,
  ])

  const availableCountries = computed<string[]>(() => {
    const countries = new Set<string>()
    for (const rocket of allRockets.value) {
      const code = rocket.country?.trim()
      if (code) {
        countries.add(code.toUpperCase())
      }
    }
    return Array.from(countries).sort((a, b) => a.localeCompare(b))
  })

  const filteredRockets = computed<Rocket[]>(() => {
    const query = searchQuery.value.trim().toLowerCase()
    const country = selectedCountry.value?.trim().toUpperCase() || null

    return allRockets.value.filter((rocket) => {
      const matchesCountry =
        !country || (rocket.country?.trim().toUpperCase() ?? '') === country

      if (!matchesCountry) {
        return false
      }

      if (!query) {
        return true
      }

      const nameMatch = rocket.name.toLowerCase().includes(query)
      const descMatch = (rocket.description ?? '').toLowerCase().includes(query)
      return nameMatch || descMatch
    })
  })

  const hasActiveFilters = computed<boolean>(() =>
    Boolean(searchQuery.value.trim() || selectedCountry.value)
  )

  async function loadRockets (options: LoadOptions = {}): Promise<void> {
    if (
      !options.force &&
      listStatus.value === 'success' &&
      apiRockets.value.length > 0
    ) {
      return
    }

    listStatus.value = 'loading'
    listError.value = null

    try {
      const rockets = await fetchRockets(options.signal)
      apiRockets.value = rockets
      listStatus.value = 'success'
    } catch (err) {
      if (isAbortError(err)) {
        if (listStatus.value === 'loading') {
          listStatus.value = apiRockets.value.length > 0 ? 'success' : 'idle'
        }
        return
      }
      listStatus.value = 'error'
      listError.value = getErrorMessage(
        err,
        'Failed to load SpaceX rockets. Please try again.'
      )
    }
  }

  async function loadRocketById (
    id: string,
    options: LoadOptions = {}
  ): Promise<void> {
    const localMatch = localRockets.value.find((rocket) => rocket.id === id)
    if (localMatch) {
      currentRocket.value = localMatch
      detailStatus.value = 'success'
      detailError.value = null
      return
    }

    if (id.startsWith('local-')) {
      currentRocket.value = null
      detailStatus.value = 'error'
      detailError.value =
        'This custom rocket is no longer available in the current session.'
      return
    }

    if (!options.force) {
      const cachedMatch = apiRockets.value.find((rocket) => rocket.id === id)
      if (cachedMatch) {
        currentRocket.value = cachedMatch
        detailStatus.value = 'success'
        detailError.value = null
        return
      }
    }

    detailStatus.value = 'loading'
    detailError.value = null
    currentRocket.value = null

    try {
      const rocket = await fetchRocketById(id, options.signal)
      currentRocket.value = rocket
      detailStatus.value = 'success'
    } catch (err) {
      if (isAbortError(err)) {
        if (detailStatus.value === 'loading') {
          detailStatus.value = 'idle'
        }
        return
      }
      detailStatus.value = 'error'
      detailError.value = getErrorMessage(
        err,
        'Failed to load rocket details. Please try again.'
      )
    }
  }

  function addRocket (input: NewRocketInput): Rocket {
    const newRocket: Rocket = {
      id: `local-${Date.now()}`,
      name: input.name.trim(),
      description: input.description.trim() || null,
      imageUrl: input.imageUrl?.trim() || null,
      launchCost:
        input.launchCost !== undefined && input.launchCost !== null
          ? input.launchCost
          : null,
      country: input.country?.trim() ? input.country.trim().toUpperCase() : null,
      firstFlight: input.firstFlight?.trim() || null,
      isLocal: true,
    }

    localRockets.value.unshift(newRocket)
    return newRocket
  }

  function resetFilters (): void {
    searchQuery.value = ''
    selectedCountry.value = null
  }

  return {
    apiRockets,
    localRockets,
    listStatus,
    listError,
    searchQuery,
    selectedCountry,
    currentRocket,
    detailStatus,
    detailError,
    allRockets,
    availableCountries,
    filteredRockets,
    hasActiveFilters,
    loadRockets,
    loadRocketById,
    addRocket,
    resetFilters,
  }
})
