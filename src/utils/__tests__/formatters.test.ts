import { describe, expect, it } from 'vitest'
import {
  formatCountry,
  formatDate,
  formatDescription,
  formatLaunchCost,
  truncateText,
} from '@/utils/formatters'

describe('formatters', () => {
  it('formats launch cost as USD or N/A when missing', () => {
    expect(formatLaunchCost(52_000_000)).toBe('$52,000,000')
    expect(formatLaunchCost(0)).toBe('$0')
    expect(formatLaunchCost(null)).toBe('N/A')
    expect(formatLaunchCost(undefined)).toBe('N/A')
    expect(formatLaunchCost(-100)).toBe('N/A')
  })

  it('formats ISO date cleanly and handles missing or invalid strings', () => {
    expect(formatDate('2018-05-11')).toBe('May 11, 2018')
    expect(formatDate(null)).toBe('Unknown')
    expect(formatDate('')).toBe('Unknown')
    expect(formatDate('not-a-date')).toBe('not-a-date')
  })

  it('formats country code safely', () => {
    expect(formatCountry('usa')).toBe('USA')
    expect(formatCountry(' USA ')).toBe('USA')
    expect(formatCountry(null)).toBe('Unknown')
    expect(formatCountry('')).toBe('Unknown')
  })

  it('formats and truncates descriptions safely', () => {
    expect(formatDescription(null)).toBe('No description available.')
    expect(formatDescription('   ')).toBe('No description available.')
    expect(truncateText('Short text', 50)).toBe('Short text')
    expect(truncateText('A'.repeat(20), 10)).toBe(`${'A'.repeat(10)}…`)
  })
})
