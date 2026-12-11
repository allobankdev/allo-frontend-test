import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

import type { Rocket } from '@/types/rocket'

import {
  fetchRockets,
  fetchRocketById,
} from '@/services/rocketService'

export const useRocketStore = defineStore('rockets', () => {

  // STATE
  const rockets = ref<Rocket[]>([])
  const localRockets = ref<Rocket[]>([])
  const selectedRocket = ref<Rocket | null>(null)

  const loading = ref(false)
  const error = ref<string | null>(null)

  const detailLoading = ref(false)
  const detailError = ref<string | null>(null)

  const searchQuery = ref<string | null>('')
  const hasLoaded = ref(false)

  // GETTERS
  const allRockets = computed(() => [
    ...localRockets.value,
    ...rockets.value,
  ])

  const filteredRockets = computed(() => {
    const query = (searchQuery.value ?? '')
      .trim()
      .toLowerCase()

    if (!query) {
      return allRockets.value
    }

    return allRockets.value.filter((rocket) => {
      const name =
        rocket.full_name ?? rocket.name ?? ''

      const description =
        rocket.description ?? ''

      return (
        name.toLowerCase().includes(query) ||
        description.toLowerCase().includes(query)
      )
    })
  })

  // ACTION: Fetch rocket list
  async function loadRockets(force = false) {
    if (loading.value) {
      return
    }

    if (hasLoaded.value && !force) {
      return
    }

    loading.value = true
    error.value = null

    try {
      rockets.value = await fetchRockets()
      hasLoaded.value = true

    } catch (err: unknown) {
      error.value =
        err instanceof Error
          ? err.message
          : 'Unable to load rockets'

    } finally {
      loading.value = false
    }
  }

  // ACTION: Fetch rocket detail
  async function loadRocketDetail(id: string) {
    selectedRocket.value = null
    detailError.value = null
    detailLoading.value = true

    try {
      const localRocket = localRockets.value.find(
        (rocket) => String(rocket.id) === id
      )

      if (localRocket) {
        selectedRocket.value = localRocket
        return
      }

      const numericId = Number(id)

      if (
        !Number.isSafeInteger(numericId) ||
        numericId <= 0
      ) {
        throw new Error('Rocket not found')
      }

      selectedRocket.value =
        await fetchRocketById(numericId)

    } catch (err: unknown) {
      detailError.value =
        err instanceof Error
          ? err.message
          : 'Unable to load rocket detail'

    } finally {
      detailLoading.value = false
    }
  }

  // ACTION: Add local rocket
  function addRocket(data: Omit<Rocket, 'id'>) {
    const newRocket: Rocket = {
      ...data,
      id: `local-${crypto.randomUUID()}`,
    }

    localRockets.value.unshift(newRocket)

    return newRocket
  }

  // ACTION: Update search query
  function setSearchQuery(query: string | null) {
    searchQuery.value = query
  }

  return {
    rockets,
    localRockets,
    selectedRocket,

    loading,
    error,
    detailLoading,
    detailError,

    searchQuery,
    hasLoaded,

    allRockets,
    filteredRockets,

    loadRockets,
    loadRocketDetail,
    addRocket,
    setSearchQuery,
  }
})