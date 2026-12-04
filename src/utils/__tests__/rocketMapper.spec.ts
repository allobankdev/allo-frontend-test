import { describe, expect, it } from 'vitest'
import { cleanString, createLocalRocket, detectRocketType, isLocalRocketId, parseCost, toRocket } from '@/utils/rocketMapper'
import type { LauncherConfigDto } from '@/types/rocket'

const baseDto: LauncherConfigDto = {
  id: 164,
  name: 'Falcon 9',
  full_name: 'Falcon 9 Block 5',
  description: 'A reusable rocket.',
  image_url: 'https://example.com/f9.jpg',
  launch_cost: '52000000',
  maiden_flight: '2018-05-11',
  manufacturer: { id: 121, name: 'SpaceX', country_code: 'USA' },
  active: true,
}

describe('cleanString', () => {
  it('turns blank values into null and trims the rest', () => {
    expect(cleanString(null)).toBeNull()
    expect(cleanString(undefined)).toBeNull()
    expect(cleanString('   ')).toBeNull()
    expect(cleanString('  Falcon ')).toBe('Falcon')
  })
})

describe('parseCost', () => {
  it('parses numeric strings and numbers', () => {
    expect(parseCost('52000000')).toBe(52_000_000)
    expect(parseCost(7_000_000)).toBe(7_000_000)
  })

  it('returns null for missing or invalid values', () => {
    expect(parseCost(null)).toBeNull()
    expect(parseCost('')).toBeNull()
    expect(parseCost('abc')).toBeNull()
    expect(parseCost('-5')).toBeNull()
  })
})

describe('toRocket', () => {
  it('maps every field the app uses', () => {
    expect(toRocket(baseDto)).toEqual({
      id: '164',
      name: 'Falcon 9 Block 5',
      description: 'A reusable rocket.',
      imageUrl: 'https://example.com/f9.jpg',
      launchCost: 52_000_000,
      countryCode: 'USA',
      firstFlight: '2018-05-11',
      active: true,
      rocketType: 'Falcon',
      isLocal: false,
    })
  })

  it('handles missing data like the Starship entries', () => {
    const rocket = toRocket({
      ...baseDto,
      full_name: '',
      description: null,
      image_url: null,
      launch_cost: null,
      maiden_flight: null,
      manufacturer: null,
      active: undefined,
    })

    expect(rocket.name).toBe('Falcon 9')
    expect(rocket.description).toBeNull()
    expect(rocket.imageUrl).toBeNull()
    expect(rocket.launchCost).toBeNull()
    expect(rocket.firstFlight).toBeNull()
    expect(rocket.countryCode).toBeNull()
    expect(rocket.active).toBeNull()
  })
})

describe('createLocalRocket', () => {
  it('creates a local rocket with a prefixed id', () => {
    const rocket = createLocalRocket({
      name: '  My Rocket ',
      description: ' ',
      imageUrl: null,
      launchCost: 1000,
      countryCode: 'IDN',
      firstFlight: null,
      rocketType: 'Starship',
    }, 'abc')

    expect(rocket).toMatchObject({
      id: 'local-abc',
      name: 'My Rocket',
      description: null,
      launchCost: 1000,
      countryCode: 'IDN',
      rocketType: 'Starship',
      isLocal: true,
    })
    expect(isLocalRocketId(rocket.id)).toBe(true)
    expect(isLocalRocketId('164')).toBe(false)
  })
})

describe('detectRocketType', () => {
  it('reads the type from the name before the family', () => {
    expect(detectRocketType('Falcon 9 Block 5', 'Falcon')).toBe('Falcon')
    expect(detectRocketType('Starship V3', 'Starship')).toBe('Starship')
    // The API puts Super Heavy in the Starship family.
    expect(detectRocketType('Super Heavy Prototype', 'Starship')).toBe('Super Heavy')
  })

  it('falls back to the family, then null', () => {
    expect(detectRocketType('Block 5', 'Falcon')).toBe('Falcon')
    expect(detectRocketType('Electron', 'Electron')).toBeNull()
    expect(detectRocketType(null, null)).toBeNull()
  })
})
