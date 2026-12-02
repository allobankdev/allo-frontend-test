import { computed, onScopeDispose, ref, watch } from 'vue'
import { useRocketStore } from '../store/useRocketStore'
import type { RocketOrdering } from '../types'

const SEARCH_DEBOUNCE_MS = 400

export function useRocketFilter () {
  const store = useRocketStore()
  let timer: ReturnType<typeof setTimeout> | undefined

  const query = ref(store.filters.search)

  const activeOnly = computed({
    get: () => store.filters.activeOnly,
    set: (value: boolean | null) => { void store.setFilters({ activeOnly: value === true }) },
  })

  const ordering = computed({
    get: () => store.filters.ordering,
    set: (value: RocketOrdering | null) => { void store.setFilters({ ordering: value ?? '' }) },
  })

  function sendSearch (): void {
    clearTimeout(timer)
    const search = query.value ?? ''
    if (search.trim() !== store.filters.search.trim()) {
      void store.setFilters({ search })
    }
  }

  watch(query, () => {
    clearTimeout(timer)
    timer = setTimeout(sendSearch, SEARCH_DEBOUNCE_MS)
  })

  onScopeDispose(() => {
    if (timer !== undefined) {
      sendSearch()
    }
  })

  function resetFilters (): void {
    clearTimeout(timer)
    query.value = ''
    void store.resetFilters()
  }

  return { query, activeOnly, ordering, hasActiveFilters: computed(() => store.hasActiveFilters), resetFilters }
}
