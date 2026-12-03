import { describe, expect, it } from 'vitest'
import { formatCost, formatDate, formatText, MISSING_TEXT } from '../format'

describe('format', () => {
  it('formats a cost in whole US dollars', () => {
    expect(formatCost(52_000_000)).toBe('$52,000,000')
    expect(formatCost(0)).toBe('$0')
  })

  it('formats a date without shifting the day across time zones', () => {
    expect(formatDate('2018-05-11')).toBe('May 11, 2018')
  })

  it.each([
    ['cost', () => formatCost(null)],
    ['date', () => formatDate(null)],
    ['broken date', () => formatDate('2018-99-99')],
    ['text', () => formatText(null)],
  ])('shows the fallback text for a missing %s', (_, format) => {
    expect(format()).toBe(MISSING_TEXT)
  })
})
