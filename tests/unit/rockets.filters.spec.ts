import { describe, expect, it } from 'vitest'
import {
  activeFilterChips,
  applyFilters,
  countActiveFilters,
  createDefaultFilters,
  familyOptions,
  filtersEqual,
  isSortValue,
  matchesFilters,
  normalizeFamilies,
  parseFilters,
  type RocketFilters,
  serializeFilters,
  slugify,
  sortRockets,
} from '@/features/rockets/filters'
import { createLocalRocket, type Rocket, toRocket } from '@/features/rockets/model'
import { launcherListSchema } from '@/api/rockets.schema'
import fixture from '../fixtures/launchers.json'

const rockets: Rocket[] = launcherListSchema.parse(fixture).results.map(toRocket)
const names = (list: readonly Rocket[]) => list.map(rocket => rocket.name)
const filters = (patch: Partial<RocketFilters> = {}): RocketFilters => ({ ...createDefaultFilters(), ...patch })

describe('slugify', () => {
  it('lowercases, strips accents and collapses separators', () => {
    expect(slugify('Falcon 9')).toBe('falcon-9')
    expect(slugify('  Ünïcode!!  Rocket ')).toBe('unicode-rocket')
    expect(slugify(null)).toBe('')
    expect(slugify('---')).toBe('')
  })
})

describe('parseFilters', () => {
  it('returns defaults for an empty query', () => {
    expect(parseFilters({})).toEqual(createDefaultFilters())
  })

  it('parses every param', () => {
    expect(parseFilters({
      q: '  falcon   heavy ',
      family: 'Starship,falcon',
      status: 'ACTIVE',
      reusable: 'no',
      has: 'flight,cost',
      sort: '-cost',
    })).toEqual({
      q: 'falcon heavy',
      family: ['falcon', 'starship'],
      status: 'active',
      reusable: 'no',
      has: ['cost', 'flight'],
      sort: '-cost',
    })
  })

  it('drops invalid values instead of throwing', () => {
    expect(parseFilters({
      q: ['', 'x'],
      family: ',,  ,%%%',
      status: 'flying',
      reusable: 'maybe',
      has: 'wings,image,image',
      sort: '--name',
      unrelated: 'keep me out',
    })).toEqual(filters({ has: ['image'] }))
    expect(parseFilters({ sort: 'price' }).sort).toBe('name')
    expect(parseFilters({ q: 42, status: { a: 1 }, family: null }).q).toBe('')
  })

  it('accepts repeated params and array values (router style)', () => {
    expect(parseFilters({ family: ['falcon', 'starship,falcon'], status: ['retired', 'active'] }))
      .toEqual(filters({ family: ['falcon', 'starship'], status: 'retired' }))
  })

  it('caps very long search text', () => {
    expect(parseFilters({ q: 'a'.repeat(500) }).q).toHaveLength(100)
  })
})

describe('serializeFilters', () => {
  it('omits defaults', () => {
    expect(serializeFilters(createDefaultFilters())).toEqual({})
    expect(serializeFilters({ sort: 'name', q: '   ' })).toEqual({})
  })

  it('writes canonical, sorted values', () => {
    expect(serializeFilters(filters({
      q: ' fal ',
      family: ['starship', 'Falcon', 'falcon'],
      status: 'retired',
      reusable: 'yes',
      has: ['flight', 'cost'],
      sort: '-first-flight',
    }))).toEqual({
      q: 'fal',
      family: 'falcon,starship',
      status: 'retired',
      reusable: 'yes',
      has: 'cost,flight',
      sort: '-first-flight',
    })
  })

  it('round trips: parse(serialize(f)) === f and serialize(parse(q)) is stable', () => {
    const samples: RocketFilters[] = [
      createDefaultFilters(),
      filters({ q: 'starship v2' }),
      filters({ family: ['falcon'], status: 'active', sort: '-cost' }),
      filters({ reusable: 'no', has: ['cost', 'image', 'flight'], sort: 'first-flight' }),
    ]
    for (const sample of samples) {
      expect(parseFilters(serializeFilters(sample))).toEqual(sample)
    }
    const messy = { q: '  a  b ', family: 'B,a,a', has: 'flight,cost,nope', sort: 'COST', status: 'x' }
    const once = serializeFilters(parseFilters(messy))
    expect(serializeFilters(parseFilters(once))).toEqual(once)
    expect(once).toEqual({ q: 'a b', family: 'a,b', has: 'cost,flight', sort: 'cost' })
  })
})

describe('helpers', () => {
  it('counts active filters, ignoring sort', () => {
    expect(countActiveFilters(filters({ sort: '-cost' }))).toBe(0)
    expect(countActiveFilters(filters({ q: 'x', family: ['a', 'b'], status: 'active', has: ['cost'] }))).toBe(5)
  })

  it('validates sort values', () => {
    expect(isSortValue('-first-flight')).toBe(true)
    expect(isSortValue('cost')).toBe(true)
    expect(isSortValue('-')).toBe(false)
    expect(isSortValue(3)).toBe(false)
  })

  it('normalizes families and compares filters', () => {
    expect(normalizeFamilies(['Falcon', 'falcon', '!!'])).toEqual(['falcon'])
    expect(filtersEqual(filters({ family: ['b', 'a'] }), filters({ family: ['a', 'b'] }))).toBe(true)
  })

  it('derives family options from data', () => {
    expect(familyOptions(rockets)).toEqual([
      { value: 'falcon', label: 'Falcon', count: 7 },
      { value: 'starship', label: 'Starship', count: 6 },
    ])
  })

  it('builds removable chips', () => {
    const f = filters({ q: 'x', family: ['falcon'], status: 'retired', reusable: 'yes', has: ['cost'] })
    const chips = activeFilterChips(f, familyOptions(rockets))
    expect(chips.map(chip => chip.label)).toEqual([
      'Search: "x"', 'Family: Falcon', 'Retired', 'Reusable', 'Has cost',
    ])
    expect(chips[1]!.remove(f).family).toEqual([])
    expect(chips[4]!.remove(f).has).toEqual([])
    expect(activeFilterChips(filters({ family: ['ghost'] }))[0]!.label).toBe('Family: ghost')
  })
})

describe('applyFilters', () => {
  it('returns everything sorted by name by default', () => {
    const result = applyFilters(rockets, createDefaultFilters())
    expect(result).toHaveLength(13)
    expect(result[0]!.name).toBe('Falcon 1')
    expect(result.at(-1)!.name).toBe('Super Heavy Prototype')
  })

  it('searches name, description, family and variant case insensitively', () => {
    expect(names(applyFilters(rockets, filters({ q: 'HEAVY' })))).toContain('Falcon Heavy')
    expect(applyFilters(rockets, filters({ q: 'block 5' })).map(r => r.id)).toEqual(['164'])
    expect(applyFilters(rockets, filters({ q: 'starship v3' })).map(r => r.id)).toEqual(['522'])
    expect(applyFilters(rockets, filters({ q: 'zzz-not-a-rocket' }))).toEqual([])
  })

  it('filters by family, status, reusability and data completeness', () => {
    expect(applyFilters(rockets, filters({ family: ['starship'] }))).toHaveLength(6)
    expect(applyFilters(rockets, filters({ family: ['falcon', 'starship'] }))).toHaveLength(13)
    expect(applyFilters(rockets, filters({ family: ['ghost'] }))).toHaveLength(0)
    const active = applyFilters(rockets, filters({ status: 'active' }))
    expect(active.every(r => r.active === true)).toBe(true)
    expect(active).toHaveLength(5)
    expect(applyFilters(rockets, filters({ status: 'retired' }))).toHaveLength(8)
    expect(applyFilters(rockets, filters({ reusable: 'no' })).map(r => r.id).sort()).toEqual(['133', '14', '169', '528'])
    expect(applyFilters(rockets, filters({ has: ['cost'] }))).toHaveLength(7)
    expect(applyFilters(rockets, filters({ has: ['image'] })).map(r => r.id)).not.toContain('522')
    expect(applyFilters(rockets, filters({ has: ['flight'] }))).toHaveLength(11)
  })

  it('treats unknown status as not matching active or retired', () => {
    const unknown = createLocalRocket({ name: 'Mystery', description: '' })
    expect(matchesFilters(unknown, filters({ status: 'active' }))).toBe(false)
    expect(matchesFilters(unknown, filters({ status: 'retired' }))).toBe(false)
    expect(matchesFilters(unknown, filters())).toBe(true)
  })
})

describe('sortRockets', () => {
  it('sorts by name both ways', () => {
    expect(sortRockets(rockets, '-name')[0]!.name).toBe('Super Heavy Prototype')
  })

  it('sorts by cost with missing cost last in both directions', () => {
    const asc = sortRockets(rockets, 'cost')
    expect(asc[0]!.name).toBe('Falcon 1')
    expect(asc.slice(7).every(r => r.costUsd === null)).toBe(true)
    const desc = sortRockets(rockets, '-cost')
    expect(desc[0]!.name).toBe('Falcon Heavy')
    expect(desc.slice(7).every(r => r.costUsd === null)).toBe(true)
  })

  it('sorts by first flight with unflown last', () => {
    const newest = sortRockets(rockets, '-first-flight')
    expect(newest[0]!.name).toBe('Starship V3')
    expect(newest.slice(-2).every(r => r.firstFlight === null)).toBe(true)
    expect(sortRockets(rockets, 'first-flight')[0]!.name).toBe('Falcon 1')
  })

  it('pins pending rockets first and tolerates bad sort input', () => {
    const pending = createLocalRocket({ name: 'Zeta', description: '' }, { id: 'temp-1', pending: true })
    expect(sortRockets([...rockets, pending], 'name')[0]!.id).toBe('temp-1')
    // @ts-expect-error invalid sort falls back to name
    expect(sortRockets(rockets, 'bogus')[0]!.name).toBe('Falcon 1')
    expect(sortRockets([], 'cost')).toEqual([])
  })
})
