import { computed, ref, watch } from 'vue'
import type { Ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { Rocket } from '@/types/rocket'

export type StatusFilter = 'all' | 'active' | 'retired'
export type SortKey = 'default' | 'name-asc' | 'name-desc' | 'cost-desc' | 'cost-asc' | 'flight-desc' | 'flight-asc'

const STATUSES: StatusFilter[] = ['all', 'active', 'retired']
const SORTS: SortKey[] = ['default', 'name-asc', 'name-desc', 'cost-desc', 'cost-asc', 'flight-desc', 'flight-asc']

function queryValue<T extends string> (value: unknown, allowed: T[], fallback: T): T {
  return allowed.includes(value as T) ? (value as T) : fallback
}

function compareNullable<T> (a: T | null, b: T | null, compare: (x: T, y: T) => number): number {
  if (a === null && b === null) {
    return 0
  }
  if (a === null) {
    return 1
  }
  if (b === null) {
    return -1
  }
  return compare(a, b)
}

function sortRockets (rockets: Rocket[], sort: SortKey): Rocket[] {
  const sorted = [...rockets]
  switch (sort) {
    case 'name-asc': return sorted.sort((a, b) => a.name.localeCompare(b.name))
    case 'name-desc': return sorted.sort((a, b) => b.name.localeCompare(a.name))
    case 'cost-desc': return sorted.sort((a, b) => compareNullable(a.launchCost, b.launchCost, (x, y) => y - x))
    case 'cost-asc': return sorted.sort((a, b) => compareNullable(a.launchCost, b.launchCost, (x, y) => x - y))
    case 'flight-desc': return sorted.sort((a, b) => compareNullable(a.maidenFlight, b.maidenFlight, (x, y) => y.localeCompare(x)))
    case 'flight-asc': return sorted.sort((a, b) => compareNullable(a.maidenFlight, b.maidenFlight, (x, y) => x.localeCompare(y)))
    default: return sorted
  }
}

export function useRocketFilter (rockets: Ref<Rocket[]>) {
  const route = useRoute()
  const router = useRouter()

  const search = ref(String(route.query.q ?? ''))
  const status = ref<StatusFilter>(queryValue(route.query.status, STATUSES, 'all'))
  const costOnly = ref(route.query.cost === '1')
  const sort = ref<SortKey>(queryValue(route.query.sort, SORTS, 'default'))

  const isFiltered = computed(() =>
    !!search.value.trim() || status.value !== 'all' || costOnly.value || sort.value !== 'default',
  )

  const filtered = computed(() => {
    const term = search.value.trim().toLowerCase()
    const result = rockets.value.filter(rocket => {
      if (term) {
        const haystack = `${rocket.name} ${rocket.description ?? ''} ${rocket.country ?? ''}`.toLowerCase()
        if (!haystack.includes(term)) {
          return false
        }
      }
      if (status.value === 'active' && rocket.active !== true) {
        return false
      }
      if (status.value === 'retired' && rocket.active !== false) {
        return false
      }
      return !costOnly.value || rocket.launchCost !== null
    })
    return sortRockets(result, sort.value)
  })

  watch([search, status, costOnly, sort], () => {
    const query = { ...route.query }
    const next: Record<string, string | undefined> = {
      q: search.value.trim() || undefined,
      status: status.value === 'all' ? undefined : status.value,
      cost: costOnly.value ? '1' : undefined,
      sort: sort.value === 'default' ? undefined : sort.value,
    }
    for (const [key, value] of Object.entries(next)) {
      if (value === undefined) {
        delete query[key]
      } else {
        query[key] = value
      }
    }
    router.replace({ query })
  })

  function reset () {
    search.value = ''
    status.value = 'all'
    costOnly.value = false
    sort.value = 'default'
  }

  return { search, status, costOnly, sort, filtered, isFiltered, reset }
}
