/**
 * constants/countries.ts
 *
 * Country codes offered when adding a rocket.
 *
 * The API exposes no country endpoint, so this list is maintained here. It
 * covers the nations with an orbital launch capability, which is the full
 * range a launcher config can plausibly carry.
 */

export interface CountryOption {
  /** Matches the API's `manufacturer.country_code`, which uses ISO-3166 alpha-3. */
  code: string
  name: string
}

export const COUNTRY_OPTIONS: readonly CountryOption[] = [
  { code: 'USA', name: 'United States' },
  { code: 'CHN', name: 'China' },
  { code: 'RUS', name: 'Russia' },
  { code: 'IND', name: 'India' },
  { code: 'JPN', name: 'Japan' },
  { code: 'FRA', name: 'France' },
  { code: 'GBR', name: 'United Kingdom' },
  { code: 'DEU', name: 'Germany' },
  { code: 'ITA', name: 'Italy' },
  { code: 'ISR', name: 'Israel' },
  { code: 'IRN', name: 'Iran' },
  { code: 'PRK', name: 'North Korea' },
  { code: 'KOR', name: 'South Korea' },
  { code: 'NZL', name: 'New Zealand' },
  { code: 'BRA', name: 'Brazil' },
  { code: 'UKR', name: 'Ukraine' },
  { code: 'IDN', name: 'Indonesia' },
]
