import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { fetchRocketById, fetchSpaceXRockets } from '@/services/rocketApi'
import type { AsyncStatus, NewRocketPayload, Rocket } from '@/types/rocket'

export type RocketQuickFilter = 'all' | 'with-cost' | 'custom'

export const useRocketStore = defineStore('rockets', () => {
  const apiRockets = ref<Rocket[]>([])
  const localRockets = ref<Rocket[]>([])
  const detailCache = ref<Record<string, Rocket>>({})

  const listStatus = ref<AsyncStatus>('idle')
  const listError = ref<string | null>(null)

  const detailStatus = ref<AsyncStatus>('idle')
  const detailError = ref<string | null>(null)
  const selectedRocket = ref<Rocket | null>(null)

  const searchQuery = ref('')
  const quickFilter = ref<RocketQuickFilter>('all')

  const allRockets = computed<Rocket[]>(() => [
    ...localRockets.value,
    ...apiRockets.value,
  ])

  const filteredRockets = computed<Rocket[]>(() => {
    const query = searchQuery.value.trim().toLowerCase()

    return allRockets.value.filter(rocket => {
      if (quickFilter.value === 'with-cost' && rocket.launchCost === null) {
        return false
      }
      if (quickFilter.value === 'custom' && !rocket.isLocal) {
        return false
      }
      if (!query) {
        return true
      }

      const nameMatch = rocket.fullName.toLowerCase().includes(query)
      const descMatch = (rocket.description ?? '').toLowerCase().includes(query)
      const countryMatch = (rocket.countryCode ?? '').toLowerCase().includes(query)
      return nameMatch || descMatch || countryMatch
    })
  })

  async function loadRockets (force = false): Promise<void> {
    if (!force && listStatus.value === 'success' && apiRockets.value.length > 0) {
      return
    }

    listStatus.value = 'loading'
    listError.value = null

    try {
      const results = await fetchSpaceXRockets()
      apiRockets.value = results
      for (const rocket of results) {
        detailCache.value[rocket.id] = rocket
      }
      listStatus.value = 'success'
    } catch (error) {
      listStatus.value = 'error'
      listError.value = error instanceof Error ? error.message : 'Unable to load SpaceX rockets.'
    }
  }

  async function loadRocketDetail (id: string, force = false): Promise<void> {
    detailError.value = null

    // Locally created rockets exist only in memory (API is read-only)
    const localMatch = localRockets.value.find(item => item.id === id)
    if (localMatch) {
      selectedRocket.value = localMatch
      detailStatus.value = 'success'
      return
    }

    if (id.startsWith('local-')) {
      selectedRocket.value = null
      detailStatus.value = 'error'
      detailError.value = 'This custom rocket was added in a previous session and is no longer in memory.'
      return
    }

    if (!force && detailCache.value[id]) {
      selectedRocket.value = detailCache.value[id]
      detailStatus.value = 'success'
      return
    }

    detailStatus.value = 'loading'
    selectedRocket.value = null

    try {
      const rocket = await fetchRocketById(id)
      detailCache.value[id] = rocket
      selectedRocket.value = rocket
      detailStatus.value = 'success'
    } catch (error) {
      detailStatus.value = 'error'
      detailError.value = error instanceof Error ? error.message : 'Unable to load rocket details.'
    }
  }

  function addRocket (payload: NewRocketPayload): Rocket {
    const newRocket: Rocket = {
      id: `local-${Date.now()}`,
      fullName: payload.fullName.trim(),
      description: payload.description.trim() || null,
      imageUrl: payload.imageUrl?.trim() || null,
      launchCost: payload.launchCost,
      countryCode: payload.countryCode?.trim() || null,
      maidenFlight: payload.maidenFlight?.trim() || null,
      isLocal: true,
    }
    localRockets.value.unshift(newRocket)
    return newRocket
  }

  function resetFilters (): void {
    searchQuery.value = ''
    quickFilter.value = 'all'
  }

  return {
    apiRockets,
    localRockets,
    allRockets,
    filteredRockets,
    listStatus,
    listError,
    detailStatus,
    detailError,
    selectedRocket,
    searchQuery,
    quickFilter,
    loadRockets,
    loadRocketDetail,
    addRocket,
    resetFilters,
  }
})
