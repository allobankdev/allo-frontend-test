import { describe, expect, it, vi } from 'vitest'
import { nextTick, ref } from 'vue'
import { useRocketFilter } from './useRocketFilter'
import type { Rocket } from '@/types/rocket'

const replace = vi.fn()
let query: Record<string, string> = {}

vi.mock('vue-router', () => ({
  useRoute: () => ({ query }),
  useRouter: () => ({ replace }),
}))

function rocket (overrides: Partial<Rocket>): Rocket {
  return {
    id: '1',
    name: 'Rocket',
    description: null,
    imageUrl: null,
    launchCost: null,
    country: null,
    maidenFlight: null,
    active: null,
    isLocal: false,
    ...overrides,
  }
}

const rockets = [
  rocket({ id: 'a', name: 'Falcon 9', description: 'Reusable booster', launchCost: 50, maidenFlight: '2010-06-04', active: true, country: 'USA' }),
  rocket({ id: 'b', name: 'Falcon 1', launchCost: 7, maidenFlight: '2006-03-24', active: false }),
  rocket({ id: 'c', name: 'Starship', active: true }),
  rocket({ id: 'd', name: 'Prototype', description: 'Test article', maidenFlight: '2019-07-26' }),
]

function setup (initialQuery: Record<string, string> = {}) {
  query = initialQuery
  replace.mockClear()
  return useRocketFilter(ref(rockets))
}

const ids = (list: Rocket[]) => list.map(r => r.id)

describe('useRocketFilter', () => {
  it('returns every rocket by default', () => {
    const { filtered, isFiltered } = setup()
    expect(ids(filtered.value)).toEqual(['a', 'b', 'c', 'd'])
    expect(isFiltered.value).toBe(false)
  })

  it('searches name, description and country case-insensitively', () => {
    const { search, filtered } = setup()
    search.value = 'FALCON'
    expect(ids(filtered.value)).toEqual(['a', 'b'])
    search.value = 'test article'
    expect(ids(filtered.value)).toEqual(['d'])
    search.value = 'usa'
    expect(ids(filtered.value)).toEqual(['a'])
  })

  it('filters by status and leaves unknown status out of both groups', () => {
    const { status, filtered } = setup()
    status.value = 'active'
    expect(ids(filtered.value)).toEqual(['a', 'c'])
    status.value = 'retired'
    expect(ids(filtered.value)).toEqual(['b'])
  })

  it('keeps only rockets with a known cost', () => {
    const { costOnly, filtered } = setup()
    costOnly.value = true
    expect(ids(filtered.value)).toEqual(['a', 'b'])
  })

  it('sorts by name', () => {
    const { sort, filtered } = setup()
    sort.value = 'name-asc'
    expect(ids(filtered.value)).toEqual(['b', 'a', 'd', 'c'])
    sort.value = 'name-desc'
    expect(ids(filtered.value)).toEqual(['c', 'd', 'a', 'b'])
  })

  it('sorts by cost with missing values last in both directions', () => {
    const { sort, filtered } = setup()
    sort.value = 'cost-desc'
    expect(ids(filtered.value).slice(0, 2)).toEqual(['a', 'b'])
    sort.value = 'cost-asc'
    expect(ids(filtered.value).slice(0, 2)).toEqual(['b', 'a'])
    expect(ids(filtered.value).slice(2).sort()).toEqual(['c', 'd'])
  })

  it('sorts by first flight with missing values last', () => {
    const { sort, filtered } = setup()
    sort.value = 'flight-asc'
    expect(ids(filtered.value)).toEqual(['b', 'a', 'd', 'c'])
    sort.value = 'flight-desc'
    expect(ids(filtered.value)).toEqual(['d', 'a', 'b', 'c'])
  })

  it('reads initial state from the URL and ignores invalid values', () => {
    const valid = setup({ q: 'falcon', status: 'active', cost: '1', sort: 'name-asc' })
    expect(valid.search.value).toBe('falcon')
    expect(ids(valid.filtered.value)).toEqual(['a'])

    const invalid = setup({ status: 'bogus', sort: 'bogus' })
    expect(invalid.status.value).toBe('all')
    expect(invalid.sort.value).toBe('default')
  })

  it('writes changes to the URL and drops default values', async () => {
    const { search, status } = setup()
    search.value = 'falcon'
    status.value = 'active'
    await nextTick()
    expect(replace).toHaveBeenLastCalledWith({ query: { q: 'falcon', status: 'active' } })
    search.value = ''
    status.value = 'all'
    await nextTick()
    expect(replace).toHaveBeenLastCalledWith({ query: {} })
  })

  it('reset restores defaults', () => {
    const { search, status, costOnly, sort, reset, isFiltered } = setup()
    search.value = 'x'
    status.value = 'retired'
    costOnly.value = true
    sort.value = 'name-asc'
    expect(isFiltered.value).toBe(true)
    reset()
    expect(isFiltered.value).toBe(false)
  })
})
