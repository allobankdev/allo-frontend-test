/**
 * Rocket filters bound to the URL (route.query is the single source of truth).
 *
 * - Typing in search updates a local ref instantly and writes the URL with
 *   `router.replace` after a 250ms debounce (no history entry per keystroke).
 * - Chip, toggle and sort changes write with `router.push` so Back undoes them.
 * - Query params the filters do not own are preserved.
 */
import { useDebounceFn } from '@vueuse/core'
import { computed, ref, watch } from 'vue'
import { type LocationQueryRaw, useRoute, useRouter } from 'vue-router'
import {
  countActiveFilters,
  createDefaultFilters,
  FILTER_QUERY_KEYS,
  type HasFilter,
  normalizeQuery,
  parseFilters,
  type ReusableFilter,
  type RocketFilters,
  serializeFilters,
  type SortValue,
  type StatusFilter,
} from './filters'

export const SEARCH_DEBOUNCE_MS = 250

type NavigationMode = 'push' | 'replace'

function toggle<T> (list: readonly T[], value: T): T[] {
  return list.includes(value) ? list.filter(item => item !== value) : [...list, value]
}

function sameQuery (a: Record<string, unknown>, b: Record<string, unknown>): boolean {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)])
  for (const key of keys) {
    if (JSON.stringify(a[key] ?? null) !== JSON.stringify(b[key] ?? null)) return false
  }
  return true
}

const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype'])

export function useRocketFilters (options: { debounceMs?: number } = {}) {
  const route = useRoute()
  const router = useRouter()

  /** Parsed, validated filters from the current URL. */
  const filters = computed<RocketFilters>(() => parseFilters(route.query))

  /** Search input model, stays snappy while the URL catches up. */
  const search = ref(filters.value.q)

  /** Query params that belong to someone else (kept on every write). */
  function foreignQuery (): LocationQueryRaw {
    // Keys come from the URL: build a fresh object from entries instead of
    // assigning by key, so `?__proto__=` and friends cannot touch a prototype.
    return Object.fromEntries(
      Object.entries(route.query).filter(([key]) =>
        !(FILTER_QUERY_KEYS as readonly string[]).includes(key) && !UNSAFE_KEYS.has(key)),
    )
  }

  async function write (next: RocketFilters, mode: NavigationMode = 'push'): Promise<void> {
    const query = { ...foreignQuery(), ...serializeFilters(next) }
    if (sameQuery(query, route.query)) return
    await router[mode]({ path: route.path, hash: route.hash, query })
  }

  const commitSearch = useDebounceFn(
    (value: string) => write({ ...filters.value, q: value }, 'replace'),
    options.debounceMs ?? SEARCH_DEBOUNCE_MS,
  )

  // Local input -> URL (debounced)
  watch(search, value => {
    if (normalizeQuery(value) === filters.value.q) {
      commitSearch.cancel()
      return
    }
    void commitSearch(value)
  })

  // URL -> local input (back button, removed chip, shared link)
  watch(() => filters.value.q, q => {
    if (normalizeQuery(search.value) !== q) search.value = q
  })

  /** Apply a patch now. Flushes any pending search text so it is not lost. */
  function update (patch: Partial<RocketFilters>, mode: NavigationMode = 'push'): Promise<void> {
    commitSearch.cancel()
    return write({ ...filters.value, q: search.value, ...patch }, mode)
  }

  function setSearch (value: string) {
    search.value = value
  }

  function clearSearch () {
    search.value = ''
    return update({ q: '' }, 'replace')
  }

  const toggleFamily = (slug: string) => update({ family: toggle(filters.value.family, slug) })
  const setFamilies = (family: string[]) => update({ family })
  const setStatus = (status: StatusFilter | null) => update({ status })
  const setReusable = (reusable: ReusableFilter | null) => update({ reusable })
  const toggleHas = (key: HasFilter) => update({ has: toggle(filters.value.has, key) })
  const setHas = (has: HasFilter[]) => update({ has })
  const setSort = (sort: SortValue) => update({ sort })

  /** Replace the whole filter object (e.g. removing one active chip). */
  function setFilters (next: RocketFilters) {
    if (next.q !== normalizeQuery(search.value)) search.value = next.q
    commitSearch.cancel()
    return write(next, 'push')
  }

  /** Clear every filter, keeps the current sort. */
  function reset () {
    search.value = ''
    commitSearch.cancel()
    return write({ ...createDefaultFilters(), sort: filters.value.sort }, 'push')
  }

  const activeCount = computed(() => countActiveFilters(filters.value))
  const hasActive = computed(() => activeCount.value > 0)

  return {
    filters,
    search,
    activeCount,
    hasActive,
    setSearch,
    clearSearch,
    toggleFamily,
    setFamilies,
    setStatus,
    setReusable,
    toggleHas,
    setHas,
    setSort,
    setFilters,
    reset,
    /** Write pending search text to the URL immediately. */
    flushSearch: () => update({}, 'replace'),
  }
}

export type RocketFiltersController = ReturnType<typeof useRocketFilters>
