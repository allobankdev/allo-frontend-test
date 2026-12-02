/**
 * stores/rockets.ts
 *
 * Single source of truth for rocket data. Owns the list, the rockets added
 * in-app, the active filter, and the status of both screens.
 *
 * The store never calls `fetch` itself — it delegates to the service layer and
 * is concerned only with what the UI needs to render.
 */

import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { fetchRocket, fetchRockets, RocketApiError } from '@/services/rocketApi'
import type { Rocket } from '@/types/rocket'

/** Drives which UI state a screen renders. */
export type RequestStatus = 'idle' | 'loading' | 'error' | 'success'

const GENERIC_ERROR = 'Something went wrong while loading rockets.'

/** Narrows an unknown rejection to a message safe to show the user. */
function toErrorMessage (error: unknown): string {
  return error instanceof RocketApiError ? error.message : GENERIC_ERROR
}

export const useRocketStore = defineStore('rockets', () => {
  /** Rockets from the API. */
  const rockets = ref<Rocket[]>([])
  /**
   * Rockets created in-app. Kept apart from `rockets` so a refetch cannot
   * discard them. The API is read-only, so these never leave the browser.
   */
  const addedRockets = ref<Rocket[]>([])

  const status = ref<RequestStatus>('idle')
  const error = ref<string | null>(null)
  const query = ref('')

  /** The rocket shown on the detail screen, with its own status. */
  const selectedRocket = ref<Rocket | null>(null)
  const detailStatus = ref<RequestStatus>('idle')
  const detailError = ref<string | null>(null)

  /**
   * Ids for in-app rockets. Upstream ids are positive, so counting down from
   * -1 cannot collide with one.
   */
  let nextAddedId = -1

  /** Newest additions first, then the API list. */
  const allRockets = computed<Rocket[]>(() => [...addedRockets.value, ...rockets.value])

  /** Case-insensitive match on the rocket name. */
  const filteredRockets = computed<Rocket[]>(() => {
    const term = query.value.trim().toLowerCase()
    if (!term) return allRockets.value

    return allRockets.value.filter(rocket => rocket.name.toLowerCase().includes(term))
  })

  /** True when a filter is hiding every rocket, which the UI reports differently. */
  const hasNoMatches = computed(
    () => status.value === 'success' && allRockets.value.length > 0 && filteredRockets.value.length === 0,
  )

  /** Loads the rocket list. Also used as the retry action on failure. */
  async function loadRockets (): Promise<void> {
    status.value = 'loading'
    error.value = null

    try {
      rockets.value = await fetchRockets()
      status.value = 'success'
    } catch (caught) {
      error.value = toErrorMessage(caught)
      status.value = 'error'
    }
  }

  /**
   * Resolves one rocket for the detail screen.
   *
   * Rockets held in memory are served without a request: an in-app rocket does
   * not exist upstream, and a rocket already listed needs no second fetch.
   */
  async function loadRocket (id: number): Promise<void> {
    const known = allRockets.value.find(rocket => rocket.id === id)

    if (known) {
      selectedRocket.value = known
      detailStatus.value = 'success'
      detailError.value = null
      return
    }

    detailStatus.value = 'loading'
    detailError.value = null
    selectedRocket.value = null

    try {
      selectedRocket.value = await fetchRocket(id)
      detailStatus.value = 'success'
    } catch (caught) {
      detailError.value = toErrorMessage(caught)
      detailStatus.value = 'error'
    }
  }

  /** Adds a rocket to the running app only. */
  function addRocket (rocket: Omit<Rocket, 'id'>): Rocket {
    const created: Rocket = { ...rocket, id: nextAddedId-- }
    addedRockets.value.unshift(created)
    return created
  }

  function setQuery (value: string): void {
    query.value = value
  }

  return {
    rockets,
    addedRockets,
    status,
    error,
    query,
    selectedRocket,
    detailStatus,
    detailError,
    allRockets,
    filteredRockets,
    hasNoMatches,
    loadRockets,
    loadRocket,
    addRocket,
    setQuery,
  }
})
