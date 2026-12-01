import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { errorMessageOf } from '@/shared/api/http'
import { fetchRockets } from '../api/rocketApi'
import type { LoadStatus, NewRocketInput, Rocket } from '../types'
import { createUserRocket } from '../utils/createUserRocket'

export const useRocketStore = defineStore('rockets', () => {
  const rockets = ref<Rocket[]>([])
  const userRockets = ref<Rocket[]>([])
  const status = ref<LoadStatus>('idle')
  const error = ref<string | null>(null)

  let inFlight: Promise<void> | null = null

  /** Rockets added in the app come first, newest on top. */
  const allRockets = computed(() => [...userRockets.value, ...rockets.value])

  function load (): Promise<void> {
    if (inFlight) {
      return inFlight
    }
    status.value = 'loading'
    error.value = null
    inFlight = fetchRockets()
      .then(result => {
        rockets.value = result
        status.value = 'success'
      })
      .catch((cause: unknown) => {
        error.value = errorMessageOf(cause)
        status.value = 'error'
      })
      .finally(() => {
        inFlight = null
      })
    return inFlight
  }

  /** Loads once and caches. Navigating between pages never refetches. */
  function loadIfIdle (): Promise<void> {
    return status.value === 'idle' ? load() : (inFlight ?? Promise.resolve())
  }

  function retry (): Promise<void> {
    return load()
  }

  function addRocket (input: NewRocketInput): Rocket {
    const rocket = createUserRocket(input)
    userRockets.value = [rocket, ...userRockets.value]
    return rocket
  }

  function findById (id: string): Rocket | undefined {
    return allRockets.value.find(rocket => rocket.id === id)
  }

  return { rockets, userRockets, status, error, allRockets, load, loadIfIdle, retry, addRocket, findById }
})
