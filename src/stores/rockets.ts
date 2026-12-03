/**
 * stores/rockets.ts
 *
 * The rocket list for the whole app: API rockets plus the rockets the user added.
 * The list is fetched once and reused, which also saves requests against the API rate limit.
 */

import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { fetchRockets as fetchRocketsFromApi } from '@/api/rocketApi'
import { toErrorMessage } from '@/api/http'
import { createLocalRocket, loadLocalRockets, saveLocalRockets } from '@/utils/localRockets'
import type { LoadStatus, NewRocketInput, Rocket } from '@/types/rocket'

export const useRocketStore = defineStore('rockets', () => {
  const apiRockets = ref<Rocket[]>([])
  const localRockets = ref<Rocket[]>(loadLocalRockets())
  const status = ref<LoadStatus>('idle')
  const error = ref<string | null>(null)
  let pending: Promise<void> | null = null

  /** Added rockets come first, so the user sees them right away. */
  const rockets = computed(() => [...localRockets.value, ...apiRockets.value])

  /**
   * Loads the API rockets. Calls made while a request runs share that request.
   * After a success it does nothing, unless `force` is set.
   */
  function fetchRockets({ force = false } = {}): Promise<void> {
    if (pending) return pending
    if (status.value === 'success' && !force) return Promise.resolve()

    status.value = 'loading'
    error.value = null
    pending = fetchRocketsFromApi()
      .then(result => {
        apiRockets.value = result
        status.value = 'success'
      })
      .catch((cause: unknown) => {
        error.value = toErrorMessage(cause)
        status.value = 'error'
      })
      .finally(() => {
        pending = null
      })
    return pending
  }

  function findRocket(id: string): Rocket | undefined {
    return rockets.value.find(rocket => rocket.id === id)
  }

  function addRocket(input: NewRocketInput): Rocket {
    const rocket = createLocalRocket(input)
    localRockets.value = [rocket, ...localRockets.value]
    saveLocalRockets(localRockets.value)
    return rocket
  }

  return { rockets, localRockets, status, error, fetchRockets, findRocket, addRocket }
})
