import { describe, expect, it } from 'vitest'
import {
  formatCountryCode,
  formatFirstFlight,
  formatLaunchCost,
  getRocketDescription,
  getRocketImageUrl,
  getRocketName,
  normalizeText,
  truncateText,
} from '../formatters'

describe('formatters', () => {
  describe('normalizeText', () => {
    it('trims valid strings and collapses empty values to null', () => {
      expect(normalizeText('  Falcon 9  ')).toBe('Falcon 9')
      expect(normalizeText('   ')).toBeNull()
      expect(normalizeText(null)).toBeNull()
      expect(normalizeText(undefined)).toBeNull()
    })
  })

  describe('getRocketName & getRocketDescription', () => {
    it('falls back cleanly when full_name or description are missing', () => {
      expect(getRocketName({ full_name: 'Falcon Heavy', name: 'Falcon' })).toBe('Falcon Heavy')
      expect(getRocketName({ full_name: null, name: 'Falcon 9' })).toBe('Falcon 9')
      expect(getRocketName({ full_name: '  ', name: null })).toBe('Unnamed Rocket')

      expect(getRocketDescription({ description: 'Heavy lift vehicle' })).toBe('Heavy lift vehicle')
      expect(getRocketDescription({ description: null })).toBe(
        'No description available for this rocket.',
      )
      expect(getRocketDescription({ description: '   ' })).toBe(
        'No description available for this rocket.',
      )
    })
  })

  describe('getRocketImageUrl', () => {
    it('accepts valid http/https URLs and root-relative paths, rejects unsafe or blank values', () => {
      expect(getRocketImageUrl('https://example.com/rocket.jpg')).toBe(
        'https://example.com/rocket.jpg',
      )
      expect(getRocketImageUrl('  /images/placeholder.png  ')).toBe('/images/placeholder.png')
      expect(getRocketImageUrl(null)).toBeNull()
      expect(getRocketImageUrl('')).toBeNull()
      expect(getRocketImageUrl('javascript:alert(1)')).toBeNull()
      expect(getRocketImageUrl('not a url')).toBeNull()
    })
  })

  describe('formatLaunchCost', () => {
    it('formats numeric strings and numbers as USD currency', () => {
      expect(formatLaunchCost('7000000')).toBe('$7,000,000')
      expect(formatLaunchCost(' 52000000 ')).toBe('$52,000,000')
      expect(formatLaunchCost(90000000)).toBe('$90,000,000')
      expect(formatLaunchCost(0)).toBe('$0')
    })

    it('returns fallback when cost is missing or invalid', () => {
      expect(formatLaunchCost(null)).toBe('Not disclosed')
      expect(formatLaunchCost(undefined)).toBe('Not disclosed')
      expect(formatLaunchCost('')).toBe('Not disclosed')
      expect(formatLaunchCost('unknown')).toBe('Not disclosed')
      expect(formatLaunchCost(-100)).toBe('Not disclosed')
      expect(formatLaunchCost(null, 'N/A')).toBe('N/A')
    })
  })

  describe('formatFirstFlight', () => {
    it('formats ISO YYYY-MM-DD dates consistently in UTC', () => {
      expect(formatFirstFlight('2006-03-24')).toBe('Mar 24, 2006')
      expect(formatFirstFlight('2026-05-22')).toBe('May 22, 2026')
    })

    it('returns fallback for null, empty, or invalid calendar dates', () => {
      expect(formatFirstFlight(null)).toBe('TBD / Unknown')
      expect(formatFirstFlight('   ')).toBe('TBD / Unknown')
      expect(formatFirstFlight('2026-02-31')).toBe('TBD / Unknown')
      expect(formatFirstFlight('not-a-date')).toBe('TBD / Unknown')
    })
  })

  describe('formatCountryCode', () => {
    it('extracts manufacturer country code or returns fallback', () => {
      expect(formatCountryCode({ manufacturer: { country_code: 'USA' } })).toBe('USA')
      expect(formatCountryCode({ manufacturer: { country_code: null } })).toBe('Unknown')
      expect(formatCountryCode({ manufacturer: null })).toBe('Unknown')
      expect(formatCountryCode({})).toBe('Unknown')
    })
  })

  describe('truncateText', () => {
    it('keeps short strings intact and truncates long text cleanly', () => {
      expect(truncateText('Short text', 50)).toBe('Short text')
      const longText = 'SpaceX Falcon 9 is a partially reusable two-stage-to-orbit medium-lift launch vehicle.'
      const result = truncateText(longText, 40)
      expect(result.endsWith('…')).toBe(true)
      expect(result.length).toBeLessThanOrEqual(41)
    })
  })
})
