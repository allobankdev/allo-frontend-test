/**
 * stores/rockets.ts
 *
 * Shared rocket state: the list from the API, rockets the user added, the loading status and the filter.
 */

import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { errorMessage, fetchRockets } from '@/api/rockets'
import { emptyFilter, familiesOf, filterRockets } from '@/utils/filter'
import type { NewRocket, Rocket } from '@/types/rocket'

export type LoadStatus = 'idle' | 'loading' | 'error' | 'success'

export const useRocketStore = defineStore('rockets', () => {
  /** Rockets from the API. */
  const apiRockets = ref<Rocket[]>([])
  /** Rockets added in this session. Kept apart so reloading the API list doesn't drop them. */
  const addedRockets = ref<Rocket[]>([])
  const status = ref<LoadStatus>('idle')
  const error = ref<string | null>(null)
  /** Kept in the store so it survives going to a detail screen and back. */
  const filter = ref(emptyFilter())
  let lastAddedId = 0

  /** Added rockets first, so the user sees what they just added. */
  const rockets = computed(() => [...addedRockets.value, ...apiRockets.value])
  const filteredRockets = computed(() => filterRockets(rockets.value, filter.value))
  const families = computed(() => familiesOf(rockets.value))

  /**
   * Loads the list once. Later calls do nothing, so going back to the list doesn't refetch
   * (the API is rate limited). After an error, calling it again retries.
   */
  async function load () {
    if (status.value === 'loading' || status.value === 'success') {
      return
    }
    status.value = 'loading'
    error.value = null
    try {
      apiRockets.value = await fetchRockets()
      status.value = 'success'
    } catch (caught) {
      error.value = errorMessage(caught)
      status.value = 'error'
    }
  }

  function getById (id: string): Rocket | undefined {
    return rockets.value.find(rocket => rocket.id === id)
  }

  /** Adds a rocket to this session only: the API is read-only. */
  function addRocket (newRocket: NewRocket): Rocket {
    lastAddedId += 1
    const rocket: Rocket = { ...newRocket, id: `local-${lastAddedId}` }
    addedRockets.value.unshift(rocket)
    return rocket
  }

  function clearFilter () {
    filter.value = emptyFilter()
  }

  return {
    rockets,
    filteredRockets,
    families,
    filter,
    status,
    error,
    load,
    getById,
    addRocket,
    clearFilter,
  }
})
