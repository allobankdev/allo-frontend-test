import { describe, expect, it } from 'vitest'
import { FALLBACK } from '../fallbacks'
import { createUserRocket } from '../createUserRocket'
import { LOCAL_ID_PREFIX } from '../localId'

describe('createUserRocket', () => {
  it('builds a display-ready rocket with a local id', () => {
    const result = createUserRocket({
      name: '  Nova  ',
      description: 'Heavy lifter',
      imageUrl: 'https://example.com/n.png',
      costPerLaunch: 1500000,
      country: 'Indonesia',
      firstFlight: '2030-01-15',
    })

    expect(result.id.startsWith(LOCAL_ID_PREFIX)).toBe(true)
    expect(result).toMatchObject({
      name: 'Nova',
      description: 'Heavy lifter',
      imageUrl: 'https://example.com/n.png',
      costPerLaunch: '$1,500,000.00',
      country: 'Indonesia',
      firstFlight: 'Jan 15, 2030',
      isUserAdded: true,
      active: true,
    })
  })

  it('applies the same fallbacks as API rockets when optional fields are empty', () => {
    const result = createUserRocket({
      name: 'Nova', description: null, imageUrl: null, costPerLaunch: null, country: null, firstFlight: null,
    })

    expect(result.description).toBe(FALLBACK.description)
    expect(result.imageUrl).toBe(FALLBACK.image)
    expect(result.costPerLaunch).toBe(FALLBACK.notAvailable)
    expect(result.country).toBe(FALLBACK.notAvailable)
    expect(result.firstFlight).toBe(FALLBACK.notAvailable)
  })

  it('gives every rocket a distinct id', () => {
    const input = { name: 'A', description: null, imageUrl: null, costPerLaunch: null, country: null, firstFlight: null }
    expect(createUserRocket(input).id).not.toBe(createUserRocket(input).id)
  })
})
