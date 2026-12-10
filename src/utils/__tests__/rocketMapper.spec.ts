import { describe, expect, it } from 'vitest'
import {
  cleanText,
  formatFlightDate,
  formatUsd,
  mapRawLauncherToRocket,
  normalizeCountryCode,
  parseLaunchCost,
  reusableLabel,
  statusLabel,
} from '@/utils/rocketMapper'
import type { RawLauncherDto } from '@/types/rocket'

const completeLauncher: RawLauncherDto = {
  id: 164,
  full_name: 'Falcon 9 Block 5',
  description: 'Reusable two-stage rocket.',
  image_url: 'https://example.com/falcon.jpg',
  launch_cost: '52000000',
  maiden_flight: '2018-05-11',
  reusable: true,
  family: 'Falcon',
  active: true,
  manufacturer: { id: 121, name: 'SpaceX', country_code: 'USA' },
}

describe('rocketMapper', () => {
  it('maps a complete launcher into the domain model', () => {
    const rocket = mapRawLauncherToRocket(completeLauncher)

    expect(rocket).toMatchObject({
      id: '164',
      fullName: 'Falcon 9 Block 5',
      launchCost: 52000000,
      formattedLaunchCost: '$52,000,000',
      countryCode: 'USA',
      maidenFlight: '2018-05-11',
      formattedMaidenFlight: '11 May 2018',
      family: 'Falcon',
      manufacturerName: 'SpaceX',
      reusable: true,
      reusableLabel: 'Reusable',
      active: true,
      statusLabel: 'Active',
      isCustom: false,
    })
  })

  it('parses numeric strings returned by the API', () => {
    expect(parseLaunchCost('52000000')).toBe(52000000)
    expect(parseLaunchCost('52000000.00')).toBe(52000000)
    expect(parseLaunchCost(67000000)).toBe(67000000)
    expect(parseLaunchCost('')).toBeNull()
    expect(parseLaunchCost('not-a-number')).toBeNull()
    expect(parseLaunchCost('-5')).toBeNull()
    expect(parseLaunchCost(null)).toBeNull()
  })

  it('falls back for null cost and date', () => {
    const rocket = mapRawLauncherToRocket({
      ...completeLauncher,
      launch_cost: null,
      maiden_flight: null,
    })

    expect(rocket.launchCost).toBeNull()
    expect(rocket.formattedLaunchCost).toBe('Undisclosed / N/A')
    expect(rocket.formattedMaidenFlight).toBe('TBA / Not yet flown')
  })

  it('handles missing image, description, manufacturer and family', () => {
    const rocket = mapRawLauncherToRocket({
      ...completeLauncher,
      image_url: null,
      description: null,
      manufacturer: null,
      family: null,
      reusable: null,
      active: null,
    })

    expect(rocket.imageUrl).toBeNull()
    expect(rocket.description).toBe('No description available for this launcher.')
    expect(rocket.countryCode).toBe('Unknown')
    expect(rocket.manufacturerName).toBe('Unknown')
    expect(rocket.family).toBe('Unknown')
    expect(rocket.reusableLabel).toBe('Unknown')
    expect(rocket.statusLabel).toBe('Unknown')
  })

  it('treats empty and whitespace-only strings as missing', () => {
    const rocket = mapRawLauncherToRocket({
      ...completeLauncher,
      full_name: '   ',
      image_url: '  ',
      maiden_flight: '',
    })

    expect(rocket.fullName).toBe('Unnamed Launcher')
    expect(rocket.imageUrl).toBeNull()
    expect(rocket.formattedMaidenFlight).toBe('TBA / Not yet flown')
  })

  it('formats cost and labels', () => {
    expect(formatUsd(0)).toBe('$0')
    expect(formatUsd(-1)).toBe('Undisclosed / N/A')
    expect(formatUsd(Number.NaN)).toBe('Undisclosed / N/A')
    expect(formatUsd(null)).toBe('Undisclosed / N/A')
    expect(reusableLabel(true)).toBe('Reusable')
    expect(reusableLabel(false)).toBe('Expendable')
    expect(reusableLabel(null)).toBe('Unknown')
    expect(statusLabel(true)).toBe('Active')
    expect(statusLabel(false)).toBe('Retired')
    expect(statusLabel(null)).toBe('Unknown')
  })

  it('does not shift ISO dates because of local time zones', () => {
    expect(formatFlightDate('2010-06-04')).toBe('4 Jun 2010')
    expect(formatFlightDate('not-a-date')).toBe('TBA / Not yet flown')
  })

  it('normalizes helpers', () => {
    expect(cleanText('  Falcon  ')).toBe('Falcon')
    expect(cleanText('')).toBeNull()
    expect(normalizeCountryCode('usa')).toBe('USA')
    expect(normalizeCountryCode(null)).toBe('Unknown')
  })
})
