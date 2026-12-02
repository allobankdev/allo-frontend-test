/**
 * composables/useRocketFilters.ts
 *
 * The rocket list filters, stored in the URL query. The URL is the single
 * source of truth: reload, back/forward and shared links all keep the same view.
 */

import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  DEFAULT_FILTERS,
  hasActiveFilters,
  parseFilters,
  toQuery,
  type RocketFilters,
} from '@/utils/rocketFilters'

export function useRocketFilters() {
  const route = useRoute()
  const router = useRouter()

  const filters = computed(() => parseFilters(route.query))
  const isFiltered = computed(() => hasActiveFilters(filters.value))

  function updateFilters(changes: Partial<RocketFilters>): void {
    router.replace({ query: toQuery({ ...filters.value, ...changes }) })
  }

  function resetFilters(): void {
    updateFilters({ ...DEFAULT_FILTERS, sort: filters.value.sort })
  }

  return { filters, isFiltered, updateFilters, resetFilters }
}
