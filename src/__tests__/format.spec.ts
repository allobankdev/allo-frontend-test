import { describe, expect, it } from 'vitest'
import { formatCost, formatCountry, formatDate } from '@/utils/format'

describe('format', () => {
  it('formats cost as whole US dollars', () => {
    expect(formatCost(52_000_000)).toBe('$52,000,000')
    expect(formatCost(null)).toBeNull()
  })

  it('formats ISO dates without shifting the day', () => {
    expect(formatDate('2018-05-11')).toBe('11 May 2018')
    expect(formatDate('2006-03-24')).toBe('24 March 2006')
    expect(formatDate(null)).toBeNull()
  })

  it('shows a country name next to the code when it is known', () => {
    expect(formatCountry('USA')).toBe('United States (USA)')
    expect(formatCountry('XYZ')).toBe('XYZ')
    expect(formatCountry(null)).toBeNull()
  })
})
