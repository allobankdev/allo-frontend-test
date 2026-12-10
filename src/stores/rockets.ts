import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { fetchRocketById, fetchSpaceXRockets } from '@/services/rocketApi'
import { getErrorMessage, isAbortError } from '@/utils/errors'
import type { NewRocketInput, RequestStatus, Rocket, RocketFilters } from '@/types/rocket'

export const useRocketStore = defineStore('rockets', () => {
  const apiRockets = ref<Rocket[]>([])
  const customRockets = ref<Rocket[]>([])
  const detailRocket = ref<Record<string, Rocket>>({})
  const listStatus = ref<RequestStatus>('idle')
  const listError = ref<string | null>(null)
  const filters = ref<RocketFilters>({ search: '', country: null })

  const allRockets = computed(() => [ ...customRockets.value, ...apiRockets.value ])

  const countries = computed(() => {
    const codes = allRockets.value
      .map(rocket => rocket.country)
      .filter((code): code is string => code !== null)
    return [ ...new Set(codes) ].sort()
  })

  const filteredRockets = computed(() => {
    const search = filters.value.search.trim().toLowerCase()
    const { country } = filters.value

    return allRockets.value.filter(rocket => {
      const matchesSearch = !search
        || rocket.name.toLowerCase().includes(search)
        || (rocket.description?.toLowerCase().includes(search) ?? false)
      const matchesCountry = !country || rocket.country === country
      return matchesSearch && matchesCountry
    })
  })

  const hasActiveFilters = computed(() => Boolean(filters.value.search.trim() || filters.value.country))

  function findRocket (id: string): Rocket | undefined {
    return allRockets.value.find(rocket => rocket.id === id) ?? detailRocket.value[id]
  }

  // -------Actions-------------

  let listController: AbortController | null = null

  async function fetchRockets ({ force = false } = {}) {

    if (!force && (listStatus.value === 'success' || listStatus.value === 'loading')) return

    listController?.abort()
    listController = new AbortController()

    listStatus.value = 'loading'
    listError.value = null
    try {
      apiRockets.value = await fetchSpaceXRockets(listController.signal)
      listStatus.value = 'success'
    } catch (error) {
      if (isAbortError(error)) return
      listError.value = getErrorMessage(error)
      listStatus.value = 'error'
    }    
  }

  async function getDetailRocket (id: string, signal?: AbortSignal): Promise<Rocket> {
    const known = findRocket(id)
    if (known) return known

    const rocket = await fetchRocketById(id, signal)
    detailRocket.value[id] = rocket
    return rocket
  }

  function addRocket (input: NewRocketInput): Rocket {
    const rocket: Rocket = {
      ...input,
      id: `custom-${crypto.randomUUID()}`,
      isCustom: true,
    }
    customRockets.value.unshift(rocket)
    return rocket
  }

  function resetFilters () {
    filters.value = { search: '', country: null }
  }

  return {
    apiRockets,
    customRockets,
    listStatus,
    listError,
    filters,
    allRockets,
    countries,
    filteredRockets,
    hasActiveFilters,
    fetchRockets,
    getDetailRocket,
    addRocket,
    resetFilters,
  }
})