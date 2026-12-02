import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { errorMessageOf } from '@/shared/api/http'
import { fetchRockets } from '../api/rocketApi'
import { DEFAULT_FILTERS, type LoadStatus, type NewRocketInput, type Rocket, type RocketFilters } from '../types'
import { createUserRocket } from '../utils/createUserRocket'

export const useRocketStore = defineStore('rockets', () => {
  const rockets = ref<Rocket[]>([])
  const userRockets = ref<Rocket[]>([])
  const filters = ref<RocketFilters>({ ...DEFAULT_FILTERS })
  const status = ref<LoadStatus>('idle')
  const error = ref<string | null>(null)

  let controller: AbortController | null = null

  const allRockets = computed(() => [...userRockets.value, ...rockets.value])

  const hasActiveFilters = computed(() =>
    filters.value.search.trim() !== '' || filters.value.activeOnly || filters.value.ordering !== '')

  async function load (): Promise<void> {
    controller?.abort()
    const current = new AbortController()
    controller = current
    status.value = 'loading'
    error.value = null
    try {
      const result = await fetchRockets({ ...filters.value }, current.signal)
      if (controller === current) {
        rockets.value = result
        status.value = 'success'
      }
    } catch (cause: unknown) {
      if (controller === current) {
        error.value = errorMessageOf(cause)
        status.value = 'error'
      }
    }
  }

  function loadIfIdle (): Promise<void> {
    return status.value === 'idle' ? load() : Promise.resolve()
  }

  function setFilters (changes: Partial<RocketFilters>): Promise<void> {
    filters.value = { ...filters.value, ...changes }
    return load()
  }

  function resetFilters (): Promise<void> {
    return setFilters({ ...DEFAULT_FILTERS })
  }

  function retry (): Promise<void> {
    return load()
  }

  function addRocket (input: NewRocketInput): Rocket {
    const rocket = createUserRocket(input)
    userRockets.value = [rocket, ...userRockets.value]
    return rocket
  }

  function findUserRocket (id: string): Rocket | undefined {
    return userRockets.value.find(rocket => rocket.id === id)
  }

  return {
    rockets, userRockets, filters, status, error, allRockets, hasActiveFilters,
    load, loadIfIdle, setFilters, resetFilters, retry, addRocket, findUserRocket,
  }
})
