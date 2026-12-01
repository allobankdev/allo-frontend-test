import { describe, expect, it } from 'vitest'
import {
  countryName,
  FALLBACK_COPY,
  formatDate,
  formatNumber,
  formatPercent,
  formatUsd,
  formatUsdCompact,
  parseIsoDate,
  yearOf,
} from '@/lib/format'

describe('formatUsdCompact', () => {
  it('formats compact USD', () => {
    expect(formatUsdCompact(52_000_000)).toBe('$52M')
    expect(formatUsdCompact(61_200_000)).toBe('$61.2M')
    expect(formatUsdCompact(0)).toBe('$0')
  })

  it('falls back for missing values', () => {
    expect(formatUsdCompact(null)).toBe('Not disclosed')
    expect(formatUsdCompact(undefined)).toBe('Not disclosed')
    expect(formatUsdCompact(Number.NaN)).toBe('Not disclosed')
  })

  it('formats full USD', () => {
    expect(formatUsd(52_000_000)).toBe('$52,000,000')
    expect(formatUsd(null)).toBe(FALLBACK_COPY.cost)
  })
})

describe('formatDate', () => {
  it('formats YYYY-MM-DD without time zone drift', () => {
    expect(formatDate('2018-05-11')).toBe('May 11, 2018')
    expect(formatDate('2006-03-24T00:00:00Z')).toBe('Mar 24, 2006')
  })

  it('falls back for null and invalid', () => {
    expect(formatDate(null)).toBe('Not flown yet')
    expect(formatDate('')).toBe('Not flown yet')
    expect(formatDate('soon')).toBe('Not flown yet')
    expect(parseIsoDate('2021-02-31')).toBeNull()
  })

  it('extracts the year', () => {
    expect(yearOf('2018-05-11')).toBe(2018)
    expect(yearOf(null)).toBeNull()
  })
})

describe('countryName', () => {
  it('maps alpha-3 codes to names', () => {
    expect(countryName('USA')).toBe('United States')
    expect(countryName('nzl')).toBe('New Zealand')
    expect(countryName('USA,NZL')).toBe('United States, New Zealand')
  })

  it('accepts alpha-2 codes', () => {
    expect(countryName('FR')).toBe('France')
  })

  it('falls back to the raw code or Unknown', () => {
    expect(countryName('XYZ')).toBe('XYZ')
    expect(countryName(null)).toBe('Unknown')
    expect(countryName('  ')).toBe('Unknown')
  })
})

describe('numbers', () => {
  it('formats with units and fallbacks', () => {
    expect(formatNumber(70, 'm')).toBe('70 m')
    expect(formatNumber(22.25, 'm')).toBe('22.3 m')
    expect(formatNumber(null, 'm')).toBe('Not available')
    expect(formatPercent(0.983)).toBe('98%')
    expect(formatPercent(null)).toBe('Not available')
  })
})

describe('copy rules', () => {
  it('fallback copy has no em or en dashes', () => {
    for (const text of Object.values(FALLBACK_COPY)) {
      expect(text).not.toMatch(/[–—]/)
    }
  })
})
