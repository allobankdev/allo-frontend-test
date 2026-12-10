import { describe, expect, it } from 'vitest'
import { formatCost, formatDate, formatText, UNKNOWN } from '@/utils/format'

describe('formatCost', () => {
  it('formats US dollars without cents', () => {
    expect(formatCost(52_000_000)).toBe('$52,000,000')
    expect(formatCost(0)).toBe('$0')
  })

  it('shows Unknown when missing', () => {
    expect(formatCost(null)).toBe(UNKNOWN)
  })
})

describe('formatDate', () => {
  it('formats the date on the same day in every time zone', () => {
    expect(formatDate('2018-05-11')).toBe('May 11, 2018')
  })

  it('shows Unknown when missing or invalid', () => {
    expect(formatDate(null)).toBe(UNKNOWN)
    expect(formatDate('not a date')).toBe(UNKNOWN)
  })
})

describe('formatText', () => {
  it('keeps text and replaces null with Unknown', () => {
    expect(formatText('USA')).toBe('USA')
    expect(formatText(null)).toBe(UNKNOWN)
  })
})
