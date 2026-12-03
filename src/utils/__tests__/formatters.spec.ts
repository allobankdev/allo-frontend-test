import { describe, expect, it } from 'vitest'
import {
  formatCountry,
  formatDescription,
  formatFirstFlight,
  formatLaunchCost,
  formatMetric,
  formatRocketName,
  isValidHttpUrl,
  parseLaunchCost,
} from '@/utils/formatters'

describe('formatters', () => {
  it('parses valid launch costs from string and number', () => {
    expect(parseLaunchCost('52000000')).toBe(52000000)
    expect(parseLaunchCost(7000000)).toBe(7000000)
    expect(parseLaunchCost('0')).toBe(0)
  })

  it('returns null for missing or invalid launch costs', () => {
    expect(parseLaunchCost(null)).toBeNull()
    expect(parseLaunchCost(undefined)).toBeNull()
    expect(parseLaunchCost('')).toBeNull()
    expect(parseLaunchCost('not-a-number')).toBeNull()
    expect(parseLaunchCost(-100)).toBeNull()
  })

  it('formats launch cost and falls back cleanly when missing', () => {
    expect(formatLaunchCost(52000000)).toBe('$52,000,000')
    expect(formatLaunchCost(null)).toBe('Not disclosed')
    expect(formatLaunchCost(undefined)).toBe('Not disclosed')
  })

  it('formats maiden flight ISO date safely without timezone drift', () => {
    expect(formatFirstFlight('2006-03-24')).toBe('Mar 24, 2006')
    expect(formatFirstFlight('2018-05-11')).toBe('May 11, 2018')
    expect(formatFirstFlight(null)).toBe('Not available')
    expect(formatFirstFlight('')).toBe('Not available')
    expect(formatFirstFlight('invalid-date')).toBe('Not available')
  })

  it('provides clean fallbacks for missing country, description, and name', () => {
    expect(formatCountry('USA')).toBe('USA')
    expect(formatCountry(null)).toBe('Unknown')
    expect(formatCountry('   ')).toBe('Unknown')

    expect(formatDescription('Two-stage rocket')).toBe('Two-stage rocket')
    expect(formatDescription(null)).toBe('No description available for this rocket.')

    expect(formatRocketName('Falcon 9 Block 5')).toBe('Falcon 9 Block 5')
    expect(formatRocketName('')).toBe('Unnamed Rocket')
  })

  it('formats metrics and validates http/https URLs', () => {
    expect(formatMetric(70, 'm')).toBe('70 m')
    expect(formatMetric(null, 'm')).toBe('N/A')

    expect(isValidHttpUrl('https://example.com/rocket.jpg')).toBe(true)
    expect(isValidHttpUrl('http://example.com/rocket.jpg')).toBe(true)
    expect(isValidHttpUrl('ftp://example.com/rocket.jpg')).toBe(false)
    expect(isValidHttpUrl('not-a-url')).toBe(false)
  })
})
