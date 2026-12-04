import { describe, expect, it } from 'vitest'
import { formatCountry, formatCurrency, formatDate, NOT_AVAILABLE, yearOf } from '@/utils/format'

describe('formatCurrency', () => {
  it('formats USD in compact form', () => {
    expect(formatCurrency(52_000_000)).toBe('$52M')
    expect(formatCurrency(61_200_000)).toBe('$61.2M')
  })

  it('uses the fallback for missing values', () => {
    expect(formatCurrency(null)).toBe(NOT_AVAILABLE)
    expect(formatCurrency(Number.NaN, '—')).toBe('—')
  })
})

describe('formatDate', () => {
  it('formats ISO dates', () => {
    expect(formatDate('2010-06-04')).toBe('4 Jun 2010')
  })

  it('never returns "Invalid Date"', () => {
    expect(formatDate(null)).toBe(NOT_AVAILABLE)
    expect(formatDate('not a date')).toBe(NOT_AVAILABLE)
  })
})

describe('formatCountry', () => {
  it('shows the country name with its code', () => {
    expect(formatCountry('USA')).toBe('United States (USA)')
  })

  it('keeps unknown codes and handles missing ones', () => {
    expect(formatCountry('XYZ')).toBe('XYZ')
    expect(formatCountry(null)).toBe('Unknown')
  })
})

describe('yearOf', () => {
  it('returns the year or null', () => {
    expect(yearOf('2018-05-11')).toBe(2018)
    expect(yearOf(null)).toBeNull()
    expect(yearOf('nope')).toBeNull()
  })
})
