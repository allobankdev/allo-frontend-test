import { describe, expect, it } from 'vitest'
import { emptyFilter, familiesOf, filterRockets } from '@/utils/filter'
import type { Rocket } from '@/types/rocket'

function rocket (id: string, name: string, family: string | null, description: string | null): Rocket {
  return {
    id,
    name,
    family,
    description,
    imageUrl: null,
    costPerLaunch: null,
    country: null,
    firstFlight: null,
  }
}

const rockets = [
  rocket('1', 'Falcon 9 Block 5', 'Falcon', 'Reusable two-stage rocket.'),
  rocket('2', 'Falcon Heavy', 'Falcon', 'Three Falcon 9 cores.'),
  rocket('3', 'Starship', 'Starship', 'Fully reusable super heavy-lift vehicle.'),
  rocket('4', 'My Rocket', null, null),
]

function ids (list: Rocket[]) {
  return list.map(item => item.id)
}

describe('filterRockets', () => {
  it('returns everything with an empty filter', () => {
    expect(ids(filterRockets(rockets, emptyFilter()))).toEqual(['1', '2', '3', '4'])
  })

  it('searches the name, ignoring case and spaces around the text', () => {
    expect(ids(filterRockets(rockets, { search: '  HEAVY ', family: null }))).toEqual(['2', '3'])
  })

  it('searches the description', () => {
    expect(ids(filterRockets(rockets, { search: 'cores', family: null }))).toEqual(['2'])
  })

  it('filters by family', () => {
    expect(ids(filterRockets(rockets, { search: '', family: 'Starship' }))).toEqual(['3'])
  })

  it('combines search and family', () => {
    expect(ids(filterRockets(rockets, { search: 'reusable', family: 'Falcon' }))).toEqual(['1'])
  })

  it('returns an empty list when nothing matches', () => {
    expect(filterRockets(rockets, { search: 'saturn', family: null })).toEqual([])
  })
})

describe('familiesOf', () => {
  it('lists each family once, sorted, without missing ones', () => {
    expect(familiesOf(rockets)).toEqual(['Falcon', 'Starship'])
  })
})
