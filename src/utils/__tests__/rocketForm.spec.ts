import { describe, expect, it } from 'vitest'
import { emptyRocketForm, rules, toNewRocket } from '@/utils/rocketForm'

describe('rules', () => {
  it('required rejects empty and blank text', () => {
    expect(rules.required('Falcon')).toBe(true)
    expect(rules.required('   ')).toBe('Required')
    expect(rules.required(null)).toBe('Required')
  })

  it('imageUrl accepts empty or http(s) addresses only', () => {
    expect(rules.imageUrl('')).toBe(true)
    expect(rules.imageUrl('https://example.com/rocket.jpg')).toBe(true)
    expect(rules.imageUrl('ftp://example.com/rocket.jpg')).toMatch(/http/)
    expect(rules.imageUrl('not a url')).toMatch(/valid URL/)
  })

  it('cost accepts empty or a number of 0 or more', () => {
    expect(rules.cost('')).toBe(true)
    expect(rules.cost('0')).toBe(true)
    expect(rules.cost('62000000')).toBe(true)
    expect(rules.cost('-1')).toMatch(/0 or more/)
    expect(rules.cost('cheap')).toMatch(/0 or more/)
  })
})

describe('toNewRocket', () => {
  it('trims fields and converts the cost to a number', () => {
    expect(toNewRocket({
      name: ' My Rocket ',
      family: 'Falcon',
      description: ' Built at home. ',
      imageUrl: 'https://example.com/rocket.jpg',
      costPerLaunch: '1500000',
      country: 'IDN',
      firstFlight: '2026-12-10',
    })).toEqual({
      name: 'My Rocket',
      family: 'Falcon',
      description: 'Built at home.',
      imageUrl: 'https://example.com/rocket.jpg',
      costPerLaunch: 1_500_000,
      country: 'IDN',
      firstFlight: '2026-12-10',
    })
  })

  it('turns empty optional fields into null', () => {
    expect(toNewRocket({ ...emptyRocketForm(), name: 'My Rocket' })).toEqual({
      name: 'My Rocket',
      family: null,
      description: null,
      imageUrl: null,
      costPerLaunch: null,
      country: null,
      firstFlight: null,
    })
  })
})
