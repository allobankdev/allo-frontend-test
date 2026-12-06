import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { fetchRocketById, fetchSpaceXRockets } from '@/services/rocketApi'
import type { CreateRocketInput, DataFilter, RequestStatus, Rocket } from '@/types/rocket'

export const useRocketsStore = defineStore('rockets', () => {
  const apiRockets = ref<Rocket[]>([])
  const customRockets = ref<Rocket[]>([])
  const detailCache = ref<Record<number, Rocket>>({})

  const listStatus = ref<RequestStatus>('idle')
  const listError = ref<string | null>(null)

  const detailStatus = ref<RequestStatus>('idle')
  const detailError = ref<string | null>(null)
  const currentRocket = ref<Rocket | null>(null)

  const searchQuery = ref('')
  const selectedCountry = ref<string>('ALL')
  const dataFilter = ref<DataFilter>('all')

  let nextCustomId = 900001

  const allRockets = computed<Rocket[]>(() => [
    ...customRockets.value,
    ...apiRockets.value,
  ])

  const availableCountries = computed<string[]>(() => {
    const countries = new Set<string>()
    for (const rocket of allRockets.value) {
      if (rocket.country) {
        countries.add(rocket.country)
      }
    }
    return Array.from(countries).sort()
  })

  const filteredRockets = computed<Rocket[]>(() => {
    const query = searchQuery.value.trim().toLowerCase()

    return allRockets.value.filter(rocket => {
      if (query) {
        const matchesName = rocket.fullName.toLowerCase().includes(query)
        const matchesDescription = (rocket.description ?? '').toLowerCase().includes(query)
        const matchesCountry = (rocket.country ?? '').toLowerCase().includes(query)
        if (!matchesName && !matchesDescription && !matchesCountry) {
          return false
        }
      }

      if (selectedCountry.value !== 'ALL') {
        if ((rocket.country ?? 'Unknown') !== selectedCountry.value) {
          return false
        }
      }

      if (dataFilter.value === 'has_cost' && !rocket.launchCost) {
        return false
      }
      if (dataFilter.value === 'has_flight' && !rocket.maidenFlight) {
        return false
      }
      if (dataFilter.value === 'custom_only' && !rocket.isCustom) {
        return false
      }

      return true
    })
  })

  const hasActiveFilters = computed<boolean>(() => {
    return (
      searchQuery.value.trim().length > 0
      || selectedCountry.value !== 'ALL'
      || dataFilter.value !== 'all'
    )
  })

  async function loadRockets (force = false) {
    if (!force && listStatus.value === 'success' && apiRockets.value.length > 0) {
      return
    }

    listStatus.value = 'loading'
    listError.value = null

    try {
      const rockets = await fetchSpaceXRockets()
      apiRockets.value = rockets
      for (const rocket of rockets) {
        detailCache.value[rocket.id] = rocket
      }
      listStatus.value = 'success'
    } catch (error) {
      listStatus.value = 'error'
      listError.value = error instanceof Error ? error.message : 'Failed to load SpaceX rockets.'
    }
  }

  async function loadRocketDetail (id: number, force = false) {
    if (Number.isNaN(id)) {
      detailStatus.value = 'error'
      detailError.value = 'Invalid rocket identifier.'
      currentRocket.value = null
      return
    }

    const customMatch = customRockets.value.find(r => r.id === id)
    if (customMatch) {
      currentRocket.value = customMatch
      detailStatus.value = 'success'
      detailError.value = null
      return
    }

    if (!force && detailCache.value[id]) {
      currentRocket.value = detailCache.value[id]
      detailStatus.value = 'success'
      detailError.value = null
      return
    }

    detailStatus.value = 'loading'
    detailError.value = null
    currentRocket.value = null

    try {
      const rocket = await fetchRocketById(id)
      detailCache.value[rocket.id] = rocket
      currentRocket.value = rocket
      detailStatus.value = 'success'
    } catch (error) {
      detailStatus.value = 'error'
      detailError.value = error instanceof Error ? error.message : 'Failed to load rocket details.'
    }
  }

  function addRocket (input: CreateRocketInput): Rocket {
    const newRocket: Rocket = {
      id: nextCustomId++,
      fullName: input.fullName.trim(),
      description: input.description.trim() || null,
      imageUrl: input.imageUrl.trim() || null,
      launchCost: input.launchCost.trim() || null,
      country: input.country.trim().toUpperCase() || null,
      maidenFlight: input.maidenFlight.trim() || null,
      isCustom: true,
    }

    customRockets.value.unshift(newRocket)
    detailCache.value[newRocket.id] = newRocket
    return newRocket
  }

  function resetFilters () {
    searchQuery.value = ''
    selectedCountry.value = 'ALL'
    dataFilter.value = 'all'
  }

  return {
    apiRockets,
    customRockets,
    listStatus,
    listError,
    detailStatus,
    detailError,
    currentRocket,
    searchQuery,
    selectedCountry,
    dataFilter,
    allRockets,
    availableCountries,
    filteredRockets,
    hasActiveFilters,
    loadRockets,
    loadRocketDetail,
    addRocket,
    resetFilters,
  }
})
