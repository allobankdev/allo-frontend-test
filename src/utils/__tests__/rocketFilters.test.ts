import { describe, expect, it } from 'vitest'
import {
  DEFAULT_FILTERS,
  filterRockets,
  getFamilies,
  hasActiveFilters,
  parseFilters,
  toQuery,
  type RocketFilters,
} from '../rocketFilters'
import { makeRocket } from '@/test/helpers'

const falcon1 = makeRocket({
  id: '133',
  name: 'Falcon 1',
  active: false,
  firstFlight: '2006-03-24',
})
const falcon9 = makeRocket({ id: '164', name: 'Falcon 9', active: true, firstFlight: '2018-05-11' })
const starship = makeRocket({
  id: '528',
  name: 'Starship',
  family: 'Starship',
  description: 'Fully reusable super heavy-lift vehicle.',
  active: true,
  firstFlight: null,
})
const rockets = [starship, falcon9, falcon1]

function filtersWith(changes: Partial<RocketFilters>): RocketFilters {
  return { ...DEFAULT_FILTERS, ...changes }
}

function names(list: { name: string }[]): string[] {
  return list.map(rocket => rocket.name)
}

describe('filterRockets', () => {
  it('sorts by name by default', () => {
    expect(names(filterRockets(rockets, DEFAULT_FILTERS))).toEqual([
      'Falcon 1',
      'Falcon 9',
      'Starship',
    ])
  })

  it('searches name and description, ignoring case and outer spaces', () => {
    expect(names(filterRockets(rockets, filtersWith({ search: '  HEAVY-lift ' })))).toEqual([
      'Starship',
    ])
  })

  it('filters by family and status together', () => {
    const result = filterRockets(rockets, filtersWith({ family: 'Falcon', status: 'active' }))

    expect(names(result)).toEqual(['Falcon 9'])
  })

  it('shows retired rockets only', () => {
    expect(names(filterRockets(rockets, filtersWith({ status: 'retired' })))).toEqual(['Falcon 1'])
  })

  it('keeps rockets with an unknown status out of the status filters', () => {
    const unknown = makeRocket({ id: 'local-1', name: 'Mystery', active: null })

    expect(filterRockets([unknown], filtersWith({ status: 'active' }))).toEqual([])
    expect(filterRockets([unknown], filtersWith({ status: 'retired' }))).toEqual([])
  })

  it.each([
    ['newest', ['Falcon 9', 'Falcon 1', 'Starship']],
    ['oldest', ['Falcon 1', 'Falcon 9', 'Starship']],
  ] as const)('sorts by first flight (%s) and puts missing dates last', (sort, expected) => {
    expect(names(filterRockets(rockets, filtersWith({ sort })))).toEqual(expected)
  })

  it('does not change the input array', () => {
    const input = [...rockets]
    filterRockets(input, DEFAULT_FILTERS)

    expect(input).toEqual(rockets)
  })
})

describe('URL query', () => {
  it('reads filters from the query', () => {
    expect(
      parseFilters({ q: 'falcon', family: 'Falcon', status: 'retired', sort: 'oldest' }),
    ).toEqual({
      search: 'falcon',
      family: 'Falcon',
      status: 'retired',
      sort: 'oldest',
    })
  })

  it('falls back to the defaults for unknown or missing values', () => {
    expect(parseFilters({ status: 'exploded', sort: ['bogus'], q: null })).toEqual(DEFAULT_FILTERS)
  })

  it('uses the first value when a key repeats', () => {
    expect(parseFilters({ q: ['one', 'two'] }).search).toBe('one')
  })

  it('leaves default values out of the query', () => {
    expect(toQuery(DEFAULT_FILTERS)).toEqual({})
    expect(toQuery(filtersWith({ search: ' falcon ', status: 'active' }))).toEqual({
      q: 'falcon',
      status: 'active',
    })
  })

  it('survives a round trip', () => {
    const filters = filtersWith({ search: 'starship', family: 'Starship', sort: 'newest' })

    expect(parseFilters(toQuery(filters) as Record<string, string>)).toEqual(filters)
  })
})

describe('hasActiveFilters', () => {
  it('ignores the sort order and blank search', () => {
    expect(hasActiveFilters(filtersWith({ sort: 'newest', search: '   ' }))).toBe(false)
    expect(hasActiveFilters(filtersWith({ family: 'Falcon' }))).toBe(true)
  })
})

describe('getFamilies', () => {
  it('returns unique, sorted families and skips missing ones', () => {
    expect(getFamilies([...rockets, makeRocket({ family: null })])).toEqual(['Falcon', 'Starship'])
  })
})
