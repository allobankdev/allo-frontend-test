import { describe, expect, it } from 'vitest'
import { mapDtoToRocket, parseLaunchCost } from '@/services/rocketApi'
import type { LauncherConfigDto } from '@/types/api'

describe('rocketApi DTO mapping', () => {
  it('parses launch_cost whether string, number, or null', () => {
    expect(parseLaunchCost(67_000_000)).toBe(67_000_000)
    expect(parseLaunchCost('52000000')).toBe(52_000_000)
    expect(parseLaunchCost('52,000,000')).toBe(52_000_000)
    expect(parseLaunchCost(null)).toBeNull()
    expect(parseLaunchCost('')).toBeNull()
    expect(parseLaunchCost('invalid')).toBeNull()
  })

  it('normalizes complete and sparse Launch Library 2 v2.2.0 DTOs', () => {
    const completeDto: LauncherConfigDto = {
      id: 164,
      full_name: 'Falcon 9 Block 5',
      description: '  Two-stage orbital rocket.  ',
      image_url: 'https://example.com/f9.jpg',
      launch_cost: '52000000',
      maiden_flight: '2018-05-11',
      active: true,
      reusable: true,
      manufacturer: {
        id: 121,
        name: 'SpaceX',
        country_code: 'USA',
      },
    }

    expect(mapDtoToRocket(completeDto)).toEqual({
      id: '164',
      isLocal: false,
      fullName: 'Falcon 9 Block 5',
      description: 'Two-stage orbital rocket.',
      imageUrl: 'https://example.com/f9.jpg',
      launchCost: 52_000_000,
      countryCode: 'USA',
      maidenFlight: '2018-05-11',
      active: true,
      reusable: true,
    })

    const sparseDto: LauncherConfigDto = {
      id: 522,
      name: 'Starship V3',
      full_name: null,
      description: null,
      image_url: null,
      launch_cost: null,
      maiden_flight: null,
      active: false,
      reusable: null,
      manufacturer: null,
    }

    expect(mapDtoToRocket(sparseDto)).toEqual({
      id: '522',
      isLocal: false,
      fullName: 'Starship V3',
      description: '',
      imageUrl: null,
      launchCost: null,
      countryCode: null,
      maidenFlight: null,
      active: false,
      reusable: null,
    })
  })
})
