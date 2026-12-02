import { describe, expect, it } from 'vitest'
import {
  cost,
  countryCode,
  flightDate,
  imageUrl,
  maxLength,
  required,
  uniqueName,
} from '../rocketValidation'

describe('rocketValidation', () => {
  it('requires a non-blank value', () => {
    const rule = required('Name')

    expect(rule('Falcon')).toBe(true)
    expect(rule('   ')).toBe('Name is required.')
    expect(rule(null)).toBe('Name is required.')
  })

  it('limits the length', () => {
    const rule = maxLength('Name', 5)

    expect(rule('12345')).toBe(true)
    expect(rule('123456')).toMatch(/5 characters or fewer/)
  })

  it('rejects a name that already exists, ignoring case and spaces', () => {
    const rule = uniqueName(() => ['Falcon 9'])

    expect(rule('  falcon 9 ')).toMatch(/already exists/)
    expect(rule('Falcon 10')).toBe(true)
  })

  it('accepts only http and https image URLs', () => {
    expect(imageUrl('')).toBe(true)
    expect(imageUrl('https://example.com/a.jpg')).toBe(true)
    expect(imageUrl('javascript:alert(1)')).toMatch(/http or https/)
    expect(imageUrl('not a url')).toMatch(/valid URL/)
  })

  it.each([
    ['', true],
    ['0', true],
    ['52000000', true],
    ['-1', 'Cost cannot be negative.'],
    ['1.5', 'Enter whole US dollars, without cents.'],
    ['abc', 'Enter a number.'],
  ])('checks the cost %j', (value, expected) => {
    expect(cost(value)).toBe(expected)
  })

  it('checks the country code', () => {
    expect(countryCode('USA')).toBe(true)
    expect(countryCode('fr')).toBe(true)
    expect(countryCode('U5A')).toMatch(/country code/)
  })

  it.each([
    ['', true],
    ['2018-05-11', true],
    ['2099-01-01', true],
    ['2024-02-30', 'Enter a valid date.'],
    ['11/05/2018', 'Enter a valid date.'],
    ['1899-12-31', 'The date must be in 1900 or later.'],
  ])('checks the first flight date %j', (value, expected) => {
    expect(flightDate(value)).toBe(expected)
  })
})
