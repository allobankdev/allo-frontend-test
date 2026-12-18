import { describe, expect, it } from 'vitest'
import { FALLBACK, formatCurrency, formatDate, orFallback } from './format'

describe('formatCurrency', () => {
  it('formats a number', () => {
    expect(formatCurrency(52000000)).toBe('$52,000,000')
  })

  it('formats a numeric string (as returned by the API)', () => {
    expect(formatCurrency('7000000')).toBe('$7,000,000')
  })

  it.each([null, undefined, '', 'abc'])('returns fallback for %p', (value) => {
    expect(formatCurrency(value)).toBe(FALLBACK)
  })
})

describe('formatDate', () => {
  it('formats a date-only string without shifting the day', () => {
    expect(formatDate('2018-05-11')).toBe('May 11, 2018')
  })

  it.each([null, undefined, '', 'not-a-date'])('returns fallback for %p', (value) => {
    expect(formatDate(value)).toBe(FALLBACK)
  })
})

describe('orFallback', () => {
  it('returns the value when present', () => {
    expect(orFallback('Falcon 9')).toBe('Falcon 9')
  })

  it.each([null, undefined, '', '   '])('returns fallback for %p', (value) => {
    expect(orFallback(value)).toBe(FALLBACK)
  })
})