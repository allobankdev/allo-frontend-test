/**
 * stores/rockets.ts
 *
 * Single source of truth for rocket data:
 * - the rocket list from the API, loaded once and then kept, so moving between
 *   the list and detail pages does not re-fetch (the API is rate limited);
 * - rockets added by the user, kept in memory because the API is read-only;
 * - rockets fetched one by one for the detail page (e.g. when opened by direct link).
 */

import { defineStore } from 'pinia'
import { computed, ref, shallowRef } from 'vue'
import { fetchLauncher, fetchSpaceXLaunchers } from '@/api/launchers'
import { ApiError, toErrorMessage, type RequestOptions } from '@/api/http'
import { createLocalRocket, isLocalRocketId, toApiId, toRocket, type NewRocketInput, type Rocket } from '@/models/rocket'

export type LoadStatus = 'idle' | 'loading' | 'success' | 'error'

export const useRocketsStore = defineStore('rockets', () => {
  const apiRockets = shallowRef<Rocket[]>([])
  const localRockets = ref<Rocket[]>([])
  const fetchedById = ref<Record<string, Rocket>>({})

  const listStatus = ref<LoadStatus>('idle')
  const listError = ref<string | null>(null)

  let inFlight: Promise<void> | null = null
  let localSequence = 0

  /** User-added rockets first, so a new rocket is visible straight away. */
  const rockets = computed<Rocket[]>(() => [...localRockets.value, ...apiRockets.value])

  /** Loads the list once; later calls are no-ops unless `force` is set (used by Retry). */
  function loadRockets ({ force = false } = {}): Promise<void> {
    if (inFlight) return inFlight
    if (listStatus.value === 'success' && !force) return Promise.resolve()

    listStatus.value = 'loading'
    listError.value = null
    inFlight = fetchSpaceXLaunchers()
      .then(dtos => {
        apiRockets.value = dtos.map(toRocket)
        listStatus.value = 'success'
      })
      .catch((error: unknown) => {
        listError.value = toErrorMessage(error)
        listStatus.value = 'error'
      })
      .finally(() => {
        inFlight = null
      })
    return inFlight
  }

  function findRocket (id: string): Rocket | undefined {
    return localRockets.value.find(r => r.id === id)
      ?? apiRockets.value.find(r => r.id === id)
      ?? fetchedById.value[id]
  }

  /** Uses data already in the store when possible; otherwise calls the single-rocket endpoint. */
  async function getRocket (id: string, options?: RequestOptions): Promise<Rocket> {
    const known = findRocket(id)
    if (known) return known

    const apiId = toApiId(id)
    if (apiId === null || isLocalRocketId(id)) {
      // A local id that is not in memory (e.g. after a page refresh), or a malformed id.
      throw new ApiError('This rocket could not be found.', 404)
    }

    const rocket = toRocket(await fetchLauncher(apiId, options))
    fetchedById.value[id] = rocket
    return rocket
  }

  function addRocket (input: NewRocketInput): Rocket {
    localSequence += 1
    const rocket = createLocalRocket(input, localSequence)
    localRockets.value.unshift(rocket)
    return rocket
  }

  return {
    rockets,
    listStatus,
    listError,
    loadRockets,
    findRocket,
    getRocket,
    addRocket,
  }
})
