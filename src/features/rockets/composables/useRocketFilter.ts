import { computed, onScopeDispose, ref, watch, type Ref } from 'vue'
import type { Rocket } from '../types'

export interface FilterCriteria {
  query: string
  family: string | null
  activeOnly: boolean
}

const SEARCH_DEBOUNCE_MS = 250

// Module-level on purpose: filters are not in the store or the URL, but they must survive
// navigating to a detail page and back, so the back button returns to the same filtered list.
const query = ref('')
const debouncedQuery = ref('')
const family = ref<string | null>(null)
const activeOnly = ref(false)

export function filterRockets (rockets: readonly Rocket[], criteria: FilterCriteria): Rocket[] {
  const needle = criteria.query.trim().toLowerCase()
  return rockets.filter(rocket =>
    (needle === '' || rocket.name.toLowerCase().includes(needle)) &&
    (criteria.family === null || rocket.family === criteria.family) &&
    (!criteria.activeOnly || rocket.active))
}

export function useRocketFilter (rockets: Ref<Rocket[]>) {
  let timer: ReturnType<typeof setTimeout> | undefined

  const families = computed(() => [...new Set(rockets.value.map(rocket => rocket.family))].sort())

  const filteredRockets = computed(() => filterRockets(rockets.value, {
    query: debouncedQuery.value,
    family: family.value,
    activeOnly: activeOnly.value,
  }))

  const hasActiveFilters = computed(() =>
    query.value.trim() !== '' || family.value !== null || activeOnly.value)

  watch(query, value => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      debouncedQuery.value = value
    }, SEARCH_DEBOUNCE_MS)
  })

  // A selected family that no longer exists in the data would hide everything.
  watch(families, list => {
    if (family.value !== null && !list.includes(family.value)) {
      family.value = null
    }
  })

  // Apply a half-typed search instead of dropping it when the page goes away.
  onScopeDispose(() => {
    clearTimeout(timer)
    debouncedQuery.value = query.value
  })

  function resetFilters (): void {
    clearTimeout(timer)
    query.value = ''
    debouncedQuery.value = ''
    family.value = null
    activeOnly.value = false
  }

  return { query, family, activeOnly, families, filteredRockets, hasActiveFilters, resetFilters }
}
