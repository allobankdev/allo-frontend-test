import { describe, expect, it } from 'vitest'
import { apiRocket } from '@/test/fixtures'
import { FALLBACK } from '../../utils/fallbacks'
import { toRocket } from '../rocketMapper'

describe('toRocket', () => {
  it('maps a complete API rocket to the display model', () => {
    expect(toRocket(apiRocket())).toEqual({
      id: '164',
      name: 'Falcon 9 Block 5',
      description: 'A reusable rocket.',
      imageUrl: 'https://example.com/falcon.jpg',
      costPerLaunch: '$52,000,000.00',
      country: 'USA',
      firstFlight: 'May 11, 2018',
      family: 'Falcon',
      active: true,
      isUserAdded: false,
    })
  })

  it('falls back when image, cost and first flight are missing (as for Starship V3)', () => {
    const result = toRocket(apiRocket({ image_url: null, launch_cost: null, maiden_flight: null }))

    expect(result.imageUrl).toBe(FALLBACK.image)
    expect(result.costPerLaunch).toBe(FALLBACK.notAvailable)
    expect(result.firstFlight).toBe(FALLBACK.notAvailable)
  })

  it('falls back for a blank description, a missing country and a missing family', () => {
    const result = toRocket(apiRocket({ description: '   ', manufacturer: null, family: null }))

    expect(result.description).toBe(FALLBACK.description)
    expect(result.country).toBe(FALLBACK.notAvailable)
    expect(result.family).toBe(FALLBACK.family)
  })

  it('uses name when full_name is missing, and a placeholder when both are', () => {
    expect(toRocket(apiRocket({ full_name: null, name: 'Starship' })).name).toBe('Starship')
    expect(toRocket(apiRocket({ full_name: '', name: null })).name).toBe(FALLBACK.name)
  })

  it('accepts launch_cost as a number or a numeric string and rejects garbage', () => {
    expect(toRocket(apiRocket({ launch_cost: 7000000 })).costPerLaunch).toBe('$7,000,000.00')
    expect(toRocket(apiRocket({ launch_cost: 'abc' })).costPerLaunch).toBe(FALLBACK.notAvailable)
    expect(toRocket(apiRocket({ launch_cost: '' })).costPerLaunch).toBe(FALLBACK.notAvailable)
  })

  it('treats anything but true as not active', () => {
    expect(toRocket(apiRocket({ active: null })).active).toBe(false)
    expect(toRocket(apiRocket({ active: false })).active).toBe(false)
  })
})
