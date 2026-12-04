import { describe, expect, it } from 'vitest'
import { FALLBACK_TEXT, formatCost, formatDate } from './format'

describe('formatCost', () => {
  it('formats a number as USD without decimals', () => {
    expect(formatCost(52000000)).toBe('$52,000,000')
  })

  it('keeps zero instead of treating it as missing', () => {
    expect(formatCost(0)).toBe('$0')
  })

  it('falls back when cost is missing', () => {
    expect(formatCost(null)).toBe(FALLBACK_TEXT)
  })
})

describe('formatDate', () => {
  it('formats an ISO date without shifting the day', () => {
    expect(formatDate('2006-03-24')).toBe('24 March 2006')
  })

  it('falls back when date is missing', () => {
    expect(formatDate(null)).toBe(FALLBACK_TEXT)
    expect(formatDate('')).toBe(FALLBACK_TEXT)
  })

  it('falls back when date is invalid', () => {
    expect(formatDate('not-a-date')).toBe(FALLBACK_TEXT)
  })
})
