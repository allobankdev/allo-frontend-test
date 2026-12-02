import { describe, expect, it } from 'vitest'
import { emptyDraft, toNewRocketInput } from '../rocketDraft'

describe('toNewRocketInput', () => {
  it('trims text, converts the cost and uppercases the country', () => {
    const input = toNewRocketInput({
      ...emptyDraft(),
      name: '  New Glenn ',
      description: ' Heavy-lift. ',
      costPerLaunch: '68000000',
      countryCode: 'usa',
      firstFlight: '2025-01-16',
      family: 'Glenn',
      active: false,
    })

    expect(input).toEqual({
      name: 'New Glenn',
      description: 'Heavy-lift.',
      imageUrl: null,
      costPerLaunch: 68_000_000,
      countryCode: 'USA',
      firstFlight: '2025-01-16',
      family: 'Glenn',
      active: false,
    })
  })

  it('turns empty optional fields into null', () => {
    expect(toNewRocketInput({ ...emptyDraft(), name: 'X' })).toMatchObject({
      description: null,
      imageUrl: null,
      costPerLaunch: null,
      countryCode: null,
      firstFlight: null,
      family: null,
    })
  })

  it('keeps a zero cost', () => {
    expect(toNewRocketInput({ ...emptyDraft(), name: 'X', costPerLaunch: '0' }).costPerLaunch).toBe(
      0,
    )
  })
})
