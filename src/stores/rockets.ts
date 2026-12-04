/**
 * stores/rockets.ts
 *
 * The single source of truth for rocket data:
 *  - the rocket list (from the API) plus rockets the user added locally
 *  - a cache of rockets loaded one by one (detail page opened directly)
 *  - the list filters
 *  - request status for the list and the detail screens
 */

import { computed, reactive, ref } from 'vue'
import { defineStore } from 'pinia'
import { getRocketById, getRockets } from '@/api/rockets'
import { getArticlePhotos } from '@/api/wikipedia'
import { ApiError, toErrorMessage } from '@/api/http'
import { createLocalRocket, isLocalRocketId } from '@/utils/rocketMapper'
import { getStatusFilterValue } from '@/utils/rocketStatus'
import { yearOf } from '@/utils/format'
import { buildGallery, MAX_GALLERY_PHOTOS, wikipediaArticlesFor } from '@/utils/rocketGallery'
import { COST_RANGE_MAX, COST_RANGE_MIN } from '@/types/rocket'
import type { NewRocketInput, RequestStatus, Rocket, RocketFilters } from '@/types/rocket'
import type { RocketPhoto } from '@/types/photo'

const MILLION = 1_000_000

/** A new object each time, so no two filter states share an array. */
export function createDefaultFilters (): RocketFilters {
  return {
    search: '',
    statuses: [],
    sort: 'default',
    countries: [],
    yearFrom: null,
    yearTo: null,
    costRange: [COST_RANGE_MIN, COST_RANGE_MAX],
    rocketTypes: [],
  }
}

function isAbort (error: unknown): boolean {
  return error instanceof ApiError && error.kind === 'aborted'
}

function isFullCostRange ([min, max]: [number, number]): boolean {
  return min <= COST_RANGE_MIN && max >= COST_RANGE_MAX
}

/** How many sidebar filters (status, country, year, cost, type) are set. */
export function countSidebarFilters (filters: RocketFilters): number {
  return [
    filters.statuses.length > 0,
    filters.countries.length > 0,
    filters.yearFrom != null || filters.yearTo != null,
    !isFullCostRange(filters.costRange),
    filters.rocketTypes.length > 0,
  ].filter(Boolean).length
}

function matchesFilters (rocket: Rocket, filters: RocketFilters, query: string): boolean {
  if (query && !rocket.name.toLowerCase().includes(query) &&
    !(rocket.description?.toLowerCase().includes(query) ?? false)) return false

  if (filters.statuses.length && !filters.statuses.includes(getStatusFilterValue(rocket))) return false

  if (filters.countries.length && !(rocket.countryCode && filters.countries.includes(rocket.countryCode))) return false

  if (filters.rocketTypes.length && !(rocket.rocketType && filters.rocketTypes.includes(rocket.rocketType))) return false

  // A year bound only keeps rockets whose first-flight year is known and inside it.
  if (filters.yearFrom != null || filters.yearTo != null) {
    const year = yearOf(rocket.firstFlight)
    if (year == null) return false
    if (filters.yearFrom != null && year < filters.yearFrom) return false
    if (filters.yearTo != null && year > filters.yearTo) return false
  }

  // A narrowed cost range only keeps rockets whose cost is known and inside it.
  if (!isFullCostRange(filters.costRange)) {
    if (rocket.launchCost == null) return false
    const [min, max] = filters.costRange
    if (rocket.launchCost < min * MILLION || rocket.launchCost > max * MILLION) return false
  }

  return true
}

/** Compares first flights; rockets without one always go last. */
function byFirstFlight (direction: 1 | -1) {
  return (a: Rocket, b: Rocket) => {
    if (a.firstFlight === b.firstFlight) return 0
    if (!a.firstFlight) return 1
    if (!b.firstFlight) return -1
    return a.firstFlight.localeCompare(b.firstFlight) * direction
  }
}

/** Compares cost per launch; rockets without a cost always go last. */
function byCost (direction: 1 | -1) {
  return (a: Rocket, b: Rocket) => {
    if (a.launchCost === b.launchCost) return 0
    if (a.launchCost == null) return 1
    if (b.launchCost == null) return -1
    return (a.launchCost - b.launchCost) * direction
  }
}

/**
 * How well a rocket matches the search: 0 = name starts with it, 1 = name
 * contains it, 2 = only the description does. Lower is better.
 */
function searchRank (rocket: Rocket, query: string): number {
  const name = rocket.name.toLowerCase()
  if (name.startsWith(query)) return 0
  if (name.includes(query)) return 1
  return 2
}

/** Pure filter + sort, exported so it can be tested on its own. */
export function applyFilters (rockets: Rocket[], filters: RocketFilters): Rocket[] {
  const query = filters.search.trim().toLowerCase()
  const result = rockets.filter(rocket => matchesFilters(rocket, filters, query))

  // With the default order, a search puts name matches before rockets that
  // only mention the term in their description ("super heavy" finds Super
  // Heavy Prototype first, not the Starships described as "super heavy-lift").
  // Array.sort is stable, so ties keep the API order.
  if (filters.sort === 'default' && query) {
    result.sort((a, b) => searchRank(a, query) - searchRank(b, query))
  }

  if (filters.sort === 'name') result.sort((a, b) => a.name.localeCompare(b.name))
  else if (filters.sort === 'firstFlight') result.sort(byFirstFlight(1))
  else if (filters.sort === 'firstFlightDesc') result.sort(byFirstFlight(-1))
  else if (filters.sort === 'costDesc') result.sort(byCost(-1))
  else if (filters.sort === 'costAsc') result.sort(byCost(1))

  return result
}

export const useRocketsStore = defineStore('rockets', () => {
  // ---- state --------------------------------------------------------------
  const apiRockets = ref<Rocket[]>([])
  const localRockets = ref<Rocket[]>([])
  const detailCache = ref<Record<string, Rocket>>({})
  /** Gallery photos per Wikipedia article (several rockets share one). */
  const articlePhotos = ref<Record<string, RocketPhoto[]>>({})

  const listStatus = ref<RequestStatus>('idle')
  const listError = ref<string | null>(null)

  const detailStatus = ref<RequestStatus>('idle')
  const detailError = ref<string | null>(null)
  const detailNotFound = ref(false)
  const currentDetailId = ref<string | null>(null)

  const filters = reactive<RocketFilters>(createDefaultFilters())

  // ---- getters ------------------------------------------------------------
  /** Newest local rockets first, then the API list. */
  const rockets = computed<Rocket[]>(() => [...localRockets.value, ...apiRockets.value])

  const filteredRockets = computed(() => applyFilters(rockets.value, filters))

  const sidebarFilterCount = computed(() => countSidebarFilters(filters))

  const hasActiveFilters = computed(() =>
    filters.search.trim() !== '' ||
    filters.sort !== 'default' ||
    sidebarFilterCount.value > 0,
  )

  /** Country codes of the loaded rockets (API + local), for the country filter. */
  const countryCodes = computed(() =>
    [...new Set(rockets.value.map(rocket => rocket.countryCode).filter((code): code is string => !!code))].sort(),
  )

  function getById (id: string): Rocket | undefined {
    return rockets.value.find(rocket => rocket.id === id) ?? detailCache.value[id]
  }

  // ---- actions ------------------------------------------------------------
  /**
   * Loads the rocket list. Does nothing if it is already loaded, unless
   * `force` is set (used by the Retry button).
   */
  async function fetchRockets ({ force = false, signal }: { force?: boolean, signal?: AbortSignal } = {}) {
    if (!force && (listStatus.value === 'success' || listStatus.value === 'loading')) return

    listStatus.value = 'loading'
    listError.value = null
    try {
      apiRockets.value = await getRockets(signal)
      listStatus.value = 'success'
    } catch (error) {
      if (isAbort(error)) {
        // The page went away mid-request: go back to idle so the next visit loads again.
        listStatus.value = 'idle'
        return
      }
      listError.value = toErrorMessage(error)
      listStatus.value = 'error'
    }
  }

  /**
   * Makes the rocket with `id` available through `getById`:
   *  1. already in the list or the cache (including local rockets): no request
   *  2. a local id that is not in the store (lost on reload): not found
   *  3. otherwise: fetch it from the API
   */
  async function fetchRocketById (id: string, { signal }: { signal?: AbortSignal } = {}) {
    currentDetailId.value = id
    detailError.value = null
    detailNotFound.value = false

    if (getById(id)) {
      detailStatus.value = 'success'
      return
    }
    if (isLocalRocketId(id)) {
      detailNotFound.value = true
      detailStatus.value = 'error'
      return
    }

    detailStatus.value = 'loading'
    try {
      const rocket = await getRocketById(id, signal)
      detailCache.value[rocket.id] = rocket
      if (currentDetailId.value === id) detailStatus.value = 'success'
    } catch (error) {
      // Ignore cancelled requests and answers for a rocket the user already left.
      if (isAbort(error) || currentDetailId.value !== id) return
      detailNotFound.value = error instanceof ApiError && error.kind === 'not-found'
      detailError.value = toErrorMessage(error)
      detailStatus.value = 'error'
    }
  }

  /** The API is read-only, so new rockets only live in this store. */
  function addRocket (input: NewRocketInput): Rocket {
    const rocket = createLocalRocket(input)
    localRockets.value.unshift(rocket)
    return rocket
  }

  /** Detail gallery: the rocket's own image, then its Wikipedia photos once loaded. */
  function galleryFor (rocket: Rocket): RocketPhoto[] {
    const extra = wikipediaArticlesFor(rocket).flatMap(article => articlePhotos.value[article] ?? [])
    return buildGallery(rocket, extra)
  }

  /**
   * Loads the extra gallery photos (each article once). The next article is
   * only fetched when the gallery is still short. Failures are not shown: the
   * gallery then simply has the rocket's own image.
   */
  async function fetchGalleryPhotos (rocket: Rocket, { signal }: { signal?: AbortSignal } = {}) {
    for (const article of wikipediaArticlesFor(rocket)) {
      if (galleryFor(rocket).length >= MAX_GALLERY_PHOTOS) return
      if (articlePhotos.value[article]) continue
      try {
        articlePhotos.value[article] = await getArticlePhotos(article, signal)
      } catch (error) {
        if (isAbort(error)) return
        console.warn(`Could not load photos for ${article}`, error)
      }
    }
  }

  function resetFilters () {
    Object.assign(filters, createDefaultFilters())
  }

  /** Clears only the sidebar filters; search and sort stay. */
  function resetSidebarFilters () {
    const { statuses, countries, yearFrom, yearTo, costRange, rocketTypes } = createDefaultFilters()
    Object.assign(filters, { statuses, countries, yearFrom, yearTo, costRange, rocketTypes })
  }

  return {
    // state
    listStatus,
    listError,
    detailStatus,
    detailError,
    detailNotFound,
    filters,
    // getters
    rockets,
    filteredRockets,
    hasActiveFilters,
    sidebarFilterCount,
    countryCodes,
    getById,
    galleryFor,
    // actions
    fetchRockets,
    fetchRocketById,
    fetchGalleryPhotos,
    addRocket,
    resetFilters,
    resetSidebarFilters,
  }
})
