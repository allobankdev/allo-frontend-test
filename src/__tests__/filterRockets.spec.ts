import { describe, expect, it } from 'vitest'
import { toRocket, type Rocket } from '@/models/rocket'
import { countriesOf, EMPTY_FILTER, filterRockets, isFilterActive } from '@/utils/filterRockets'
import { falcon9, falconHeavy, prototype } from './fixtures'

const rockets: Rocket[] = [falcon9, falconHeavy, prototype].map(toRocket)
const names = (list: Rocket[]) => list.map(r => r.name)

describe('filterRockets', () => {
  it('returns everything with an empty filter', () => {
    expect(filterRockets(rockets, EMPTY_FILTER)).toHaveLength(3)
    expect(isFilterActive(EMPTY_FILTER)).toBe(false)
  })

  it('matches every search word, in name or description, ignoring case', () => {
    expect(names(filterRockets(rockets, { ...EMPTY_FILTER, query: 'falcon' })))
      .toEqual(['Falcon 9 Block 5', 'Falcon Heavy'])
    expect(names(filterRockets(rockets, { ...EMPTY_FILTER, query: 'FALCON reusable' })))
      .toEqual(['Falcon Heavy'])
    expect(names(filterRockets(rockets, { ...EMPTY_FILTER, query: 'booster' })))
      .toEqual(['Super Heavy Prototype'])
  })

  it('can hide rockets with an unknown cost', () => {
    expect(names(filterRockets(rockets, { ...EMPTY_FILTER, withCostOnly: true })))
      .not.toContain('Super Heavy Prototype')
  })

  it('filters by exact country', () => {
    const withOther = [...rockets, { ...rockets[0], id: 'x', country: 'FRA' }]
    expect(filterRockets(withOther, { ...EMPTY_FILTER, country: 'FRA' })).toHaveLength(1)
    expect(countriesOf(withOther)).toEqual(['FRA', 'USA'])
  })
})
