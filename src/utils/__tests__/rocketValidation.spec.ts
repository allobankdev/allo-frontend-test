import { describe, expect, it } from 'vitest'
import {
  toCreateRocketInput,
  validateCountryCode,
  validateDescription,
  validateImageUrl,
  validateLaunchCost,
  validateMaidenFlight,
  validateRocketName,
} from '@/utils/rocketValidation'

describe('rocketValidation', () => {
  it('validates rocket name length', () => {
    expect(validateRocketName('')).toBe('Rocket name is required.')
    expect(validateRocketName('A')).toBe('Use at least 2 characters.')
    expect(validateRocketName('AB')).toBe(true)
    expect(validateRocketName('x'.repeat(101))).toBe('Use at most 100 characters.')
  })

  it('validates description length', () => {
    expect(validateDescription('short')).toBe('Use at least 10 characters.')
    expect(validateDescription('A valid description.')).toBe(true)
    expect(validateDescription('x'.repeat(1001))).toBe('Use at most 1000 characters.')
  })

  it('validates optional launch cost', () => {
    expect(validateLaunchCost('')).toBe(true)
    expect(validateLaunchCost('0')).toBe('Cost must be greater than 0.')
    expect(validateLaunchCost('-5')).toBe('Cost must be greater than 0.')
    expect(validateLaunchCost('abc')).toBe('Enter a valid number.')
    expect(validateLaunchCost('67000000')).toBe(true)
  })

  it('validates optional country code', () => {
    expect(validateCountryCode('')).toBe(true)
    expect(validateCountryCode('US')).toBe(true)
    expect(validateCountryCode('USA')).toBe(true)
    expect(validateCountryCode('USA1')).toBe('Use a 2–3 letter country code.')
  })

  it('validates optional image URL', () => {
    expect(validateImageUrl('')).toBe(true)
    expect(validateImageUrl('https://example.com/a.jpg')).toBe(true)
    expect(validateImageUrl('ftp://example.com/a.jpg')).toBe('Enter a valid http(s) URL.')
  })

  it('validates optional maiden flight date', () => {
    expect(validateMaidenFlight('')).toBe(true)
    expect(validateMaidenFlight('2010-06-04')).toBe(true)
    expect(validateMaidenFlight('04-06-2010')).toBe('Use the YYYY-MM-DD format.')
    expect(validateMaidenFlight('2010-13-40')).toBe('Enter a valid date.')
  })

  it('normalizes form values into the store payload', () => {
    const input = toCreateRocketInput({
      fullName: '  Falcon Custom  ',
      description: '  A locally added rocket.  ',
      launchCost: ' 1200000 ',
      countryCode: 'usa',
      maidenFlight: '',
      imageUrl: ' ',
    })

    expect(input).toEqual({
      fullName: 'Falcon Custom',
      description: 'A locally added rocket.',
      launchCost: 1200000,
      countryCode: 'USA',
      maidenFlight: null,
      imageUrl: null,
    })
  })
})
