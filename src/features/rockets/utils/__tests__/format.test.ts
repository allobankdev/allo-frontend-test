import { describe, expect, it } from 'vitest'
import { FALLBACK, textOrFallback } from '../fallbacks'
import { formatCost, formatDate } from '../format'

describe('formatCost', () => {
  it('formats a number as US dollars', () => {
    expect(formatCost(52000000)).toBe('$52,000,000.00')
    expect(formatCost(0)).toBe('$0.00')
  })

  it.each([null, undefined, Number.NaN, Number.POSITIVE_INFINITY, -1])('returns the fallback for %s', value => {
    expect(formatCost(value)).toBe(FALLBACK.notAvailable)
  })
})

describe('formatDate', () => {
  it('formats a date-only value without shifting the day', () => {
    expect(formatDate('2018-05-11')).toBe('May 11, 2018')
    expect(formatDate('2006-03-24')).toBe('Mar 24, 2006')
  })

  it('formats an ISO date-time in UTC', () => {
    expect(formatDate('2026-05-22T23:30:00Z')).toBe('May 22, 2026')
  })

  it.each([null, undefined, '', 'not a date'])('returns the fallback for %s', value => {
    expect(formatDate(value)).toBe(FALLBACK.notAvailable)
  })
})

describe('textOrFallback', () => {
  it('trims text and falls back for blank values', () => {
    expect(textOrFallback('  hello ', 'x')).toBe('hello')
    expect(textOrFallback('   ', 'x')).toBe('x')
    expect(textOrFallback(null, 'x')).toBe('x')
    expect(textOrFallback(undefined, 'x')).toBe('x')
  })
})
