import { describe, expect, it } from 'vitest'
import { toRocket } from '../rocketMapper'
import { launchersPage } from '@/test/helpers'

describe('toRocket', () => {
  it('maps the API fields the screens need', () => {
    const falcon9 = launchersPage.results.find(dto => dto.id === 164)!

    expect(toRocket(falcon9)).toEqual({
      id: '164',
      source: 'api',
      name: 'Falcon 9 Block 5',
      description: expect.stringContaining('Falcon 9'),
      imageUrl: expect.stringMatching(/^https:\/\//),
      costPerLaunch: 52_000_000,
      countryCode: 'USA',
      firstFlight: '2018-05-11',
      family: 'Falcon',
      active: true,
      reusable: true,
    })
  })

  it('maps every rocket of the real response without throwing', () => {
    const rockets = launchersPage.results.map(toRocket)

    expect(rockets).toHaveLength(13)
    expect(rockets.filter(rocket => rocket.costPerLaunch === null).length).toBeGreaterThan(0)
    expect(rockets.filter(rocket => rocket.firstFlight === null).length).toBeGreaterThan(0)
    expect(rockets.filter(rocket => rocket.imageUrl === null).length).toBeGreaterThan(0)
  })

  it('turns missing, empty and broken values into null', () => {
    const rocket = toRocket({
      id: 1,
      full_name: '  ',
      name: 'Short name',
      description: '',
      image_url: null,
      launch_cost: 'unknown',
      maiden_flight: 'not a date',
      family: undefined,
      active: undefined,
      manufacturer: null,
    })

    expect(rocket).toMatchObject({
      name: 'Short name',
      description: null,
      imageUrl: null,
      costPerLaunch: null,
      countryCode: null,
      firstFlight: null,
      family: null,
      active: null,
      reusable: null,
    })
  })

  it('falls back to a generic name when both names are missing', () => {
    expect(toRocket({ id: 7 }).name).toBe('Rocket #7')
  })

  it('rejects a negative cost', () => {
    expect(toRocket({ id: 1, launch_cost: '-5' }).costPerLaunch).toBeNull()
  })
})
