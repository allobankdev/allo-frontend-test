import { describe, expect, it } from 'vitest'
import { launchCostSchema, launcherListSchema, launcherSchema } from '@/api/rockets.schema'
import { createLocalRocket, isLocalRocketId, successRate, toRocket } from '@/features/rockets/model'
import fixture from '../fixtures/launchers.json'

describe('launcherListSchema with live fixture', () => {
  const page = launcherListSchema.parse(fixture)

  it('parses all 13 SpaceX launchers in one page', () => {
    expect(page.results).toHaveLength(13)
    expect(page.next).toBeNull()
  })

  it('coerces string launch_cost to number', () => {
    const falcon9 = page.results.find(item => item.id === 164)!
    expect(falcon9.launch_cost).toBe(52_000_000)
  })

  it('keeps missing cost, image and maiden flight as null', () => {
    const v3 = page.results.find(item => item.id === 522)!
    expect(v3.launch_cost).toBeNull()
    expect(v3.image_url).toBeNull()
    const starship = page.results.find(item => item.id === 528)!
    expect(starship.maiden_flight).toBeNull()
  })
})

describe('launchCostSchema', () => {
  it.each([
    ['52000000', 52_000_000],
    [52_000_000, 52_000_000],
    ['7,000,000', 7_000_000],
    ['', null],
    ['n/a', null],
    [null, null],
    [undefined, null],
    [-5, null],
    [{}, null],
  ])('%j -> %j', (input, expected) => {
    expect(launchCostSchema.parse(input)).toBe(expected)
  })
})

describe('launcherSchema resilience', () => {
  it('turns missing and malformed optional fields into null', () => {
    const parsed = launcherSchema.parse({
      id: 1,
      name: 'Mystery',
      description: '   ',
      manufacturer: 'not an object',
      length: 'tall',
      maiden_flight: 'someday',
      active: 'yes',
    })
    expect(parsed).toMatchObject({
      id: 1,
      name: 'Mystery',
      full_name: null,
      description: null,
      manufacturer: null,
      length: null,
      maiden_flight: null,
      active: null,
      image_url: null,
      launch_cost: null,
    })
  })

  it('rejects data without id or name', () => {
    expect(launcherSchema.safeParse({ name: 'x' }).success).toBe(false)
    expect(launcherSchema.safeParse({ id: 1 }).success).toBe(false)
  })
})

describe('toRocket', () => {
  const rockets = launcherListSchema.parse(fixture).results.map(toRocket)

  it('maps the API shape to the UI model', () => {
    const falcon9 = rockets.find(rocket => rocket.id === '164')!
    expect(falcon9).toMatchObject({
      id: '164',
      name: 'Falcon 9 Block 5',
      costUsd: 52_000_000,
      countryCode: 'USA',
      firstFlight: '2018-05-11',
      family: 'Falcon',
      variant: 'Block 5',
      active: true,
      reusable: true,
      manufacturer: 'SpaceX',
      source: 'api',
    })
    expect(falcon9.imageUrl).toMatch(/^https:\/\//)
    expect(falcon9.description).toBeTruthy()
  })

  it('uses full_name and falls back to name', () => {
    const [first] = launcherListSchema.parse({
      results: [{ id: 9, name: 'Short' }],
    }).results.map(toRocket)
    expect(first!.name).toBe('Short')
  })

  it('handles Starship V3 with no image and no cost', () => {
    const v3 = rockets.find(rocket => rocket.id === '522')!
    expect(v3.imageUrl).toBeNull()
    expect(v3.costUsd).toBeNull()
    expect(v3.name).toBe('Starship V3')
  })
})

describe('local rockets', () => {
  it('creates a trimmed local rocket', () => {
    const rocket = createLocalRocket(
      { name: '  Kestrel  ', description: ' Small lift ', countryCode: 'usa', imageUrl: '' },
      { now: new Date('2026-01-01T00:00:00Z') },
    )
    expect(rocket.id.startsWith('local-')).toBe(true)
    expect(isLocalRocketId(rocket.id)).toBe(true)
    expect(rocket).toMatchObject({
      name: 'Kestrel',
      description: 'Small lift',
      countryCode: 'USA',
      imageUrl: null,
      costUsd: null,
      source: 'local',
      createdAt: '2026-01-01T00:00:00.000Z',
    })
    expect(rocket.pending).toBeUndefined()
  })

  it('marks pending optimistic rockets', () => {
    expect(createLocalRocket({ name: 'A', description: '' }, { id: 'temp-1', pending: true }))
      .toMatchObject({ id: 'temp-1', pending: true, description: null })
  })

  it('computes success rate safely', () => {
    expect(successRate({ totalLaunches: 4, successfulLaunches: 3 })).toBe(0.75)
    expect(successRate({ totalLaunches: 0, successfulLaunches: 0 })).toBeNull()
    expect(successRate({ totalLaunches: null, successfulLaunches: null })).toBeNull()
  })
})
