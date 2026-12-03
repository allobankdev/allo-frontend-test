import { describe, expect, it } from 'vitest'
import { createLocalRocket, isLocalRocketId, toApiId, toRocket } from '@/models/rocket'
import { falcon9, prototype } from './fixtures'

describe('toRocket', () => {
  it('maps the LL2 fields the app needs', () => {
    expect(toRocket(falcon9)).toEqual({
      id: '164',
      name: 'Falcon 9 Block 5',
      description: 'Falcon 9 is a two-stage rocket designed and manufactured by SpaceX.',
      imageUrl: 'https://example.com/falcon9.jpg',
      costPerLaunch: 52_000_000,
      country: 'USA',
      firstFlight: '2018-05-11',
      source: 'api',
    })
  })

  it('turns missing values into null instead of failing', () => {
    const rocket = toRocket(prototype)
    expect(rocket.imageUrl).toBeNull()
    expect(rocket.costPerLaunch).toBeNull()
    expect(rocket.firstFlight).toBeNull()
  })

  it('treats empty strings, zero cost and invalid dates as missing', () => {
    const rocket = toRocket({
      id: 1, full_name: '  ', name: 'Fallback name', description: '', image_url: 'not-a-url',
      launch_cost: '0', maiden_flight: '2020-13-45', manufacturer: null,
    })
    expect(rocket).toMatchObject({
      name: 'Fallback name', description: null, imageUrl: null, costPerLaunch: null, firstFlight: null, country: null,
    })
  })

  it('falls back to a placeholder name when there is none', () => {
    expect(toRocket({ id: 2 }).name).toBe('Unnamed rocket')
  })
})

describe('local rockets', () => {
  it('get a local id and cleaned values', () => {
    const rocket = createLocalRocket({ name: ' Starhopper ', country: 'usa', costPerLaunch: 0, imageUrl: '' }, 3)
    expect(rocket).toMatchObject({
      id: 'local-3', name: 'Starhopper', country: 'USA', costPerLaunch: null, imageUrl: null, source: 'local',
    })
    expect(isLocalRocketId(rocket.id)).toBe(true)
    expect(toApiId(rocket.id)).toBeNull()
    expect(toApiId('164')).toBe(164)
  })
})
