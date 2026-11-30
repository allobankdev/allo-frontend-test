/**
 * Display formatters. Every formatter accepts null and returns friendly
 * fallback copy, so components never render "null", "NaN" or blanks.
 */

export const FALLBACK_COPY = {
  cost: 'Not disclosed',
  firstFlight: 'Not flown yet',
  country: 'Unknown',
  value: 'Not available',
  description: 'No description available yet.',
} as const

const LOCALE = 'en-US'

const usdCompact = new Intl.NumberFormat(LOCALE, {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  maximumFractionDigits: 1,
})

const usdFull = new Intl.NumberFormat(LOCALE, {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

const dateLong = new Intl.DateTimeFormat(LOCALE, {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
})

const isFiniteNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value)

/** 52000000 -> "$52M", null -> "Not disclosed" */
export function formatUsdCompact (value: number | null | undefined): string {
  return isFiniteNumber(value) ? usdCompact.format(value) : FALLBACK_COPY.cost
}

/** 52000000 -> "$52,000,000", null -> "Not disclosed" */
export function formatUsd (value: number | null | undefined): string {
  return isFiniteNumber(value) ? usdFull.format(value) : FALLBACK_COPY.cost
}

/**
 * Parse `YYYY-MM-DD` (or a full ISO string) as a UTC date so the calendar day
 * never shifts with the viewer's time zone. Returns null when invalid.
 */
export function parseIsoDate (value: string | null | undefined): Date | null {
  if (!value) return null
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value)
  if (!match) return null
  const [, y, m, d] = match
  const date = new Date(Date.UTC(Number(y), Number(m) - 1, Number(d)))
  return Number.isNaN(date.getTime()) || date.getUTCDate() !== Number(d) ? null : date
}

/** "2018-05-11" -> "May 11, 2018", null -> "Not flown yet" */
export function formatDate (value: string | null | undefined): string {
  const date = parseIsoDate(value)
  return date ? dateLong.format(date) : FALLBACK_COPY.firstFlight
}

/** "2018-05-11" -> 2018, null -> null */
export function yearOf (value: string | null | undefined): number | null {
  return parseIsoDate(value)?.getUTCFullYear() ?? null
}

/** Plain number with optional unit: (70, 'm') -> "70 m", null -> "Not available" */
export function formatNumber (
  value: number | null | undefined,
  unit?: string,
  options: Intl.NumberFormatOptions = { maximumFractionDigits: 1 },
): string {
  if (!isFiniteNumber(value)) return FALLBACK_COPY.value
  const formatted = new Intl.NumberFormat(LOCALE, options).format(value)
  return unit ? `${formatted} ${unit}` : formatted
}

/** (0.983) -> "98%", null -> "Not available" */
export function formatPercent (ratio: number | null | undefined): string {
  return isFiniteNumber(ratio)
    ? new Intl.NumberFormat(LOCALE, { style: 'percent', maximumFractionDigits: 0 }).format(ratio)
    : FALLBACK_COPY.value
}

/**
 * ISO 3166-1 alpha-3 to alpha-2 for agencies that appear in Launch Library 2.
 * Intl.DisplayNames only accepts alpha-2 region codes.
 */
export const ALPHA3_TO_ALPHA2: Readonly<Record<string, string>> = {
  USA: 'US',
  RUS: 'RU',
  CHN: 'CN',
  FRA: 'FR',
  GBR: 'GB',
  DEU: 'DE',
  ITA: 'IT',
  ESP: 'ES',
  NLD: 'NL',
  LUX: 'LU',
  JPN: 'JP',
  IND: 'IN',
  KOR: 'KR',
  PRK: 'KP',
  IRN: 'IR',
  ISR: 'IL',
  KAZ: 'KZ',
  UKR: 'UA',
  NZL: 'NZ',
  AUS: 'AU',
  CAN: 'CA',
  BRA: 'BR',
  ARE: 'AE',
}

let regionNames: Intl.DisplayNames | null | undefined

function getRegionNames (): Intl.DisplayNames | null {
  if (regionNames === undefined) {
    try {
      regionNames = new Intl.DisplayNames([LOCALE], { type: 'region', fallback: 'none' })
    } catch {
      regionNames = null
    }
  }
  return regionNames
}

function singleCountryName (code: string): string {
  const upper = code.trim().toUpperCase()
  if (!upper) return FALLBACK_COPY.country
  const alpha2 = upper.length === 2 ? upper : ALPHA3_TO_ALPHA2[upper]
  if (!alpha2) return upper
  try {
    return getRegionNames()?.of(alpha2) ?? upper
  } catch {
    return upper
  }
}

/**
 * "USA" -> "United States", "USA,NZL" -> "United States, New Zealand",
 * unknown code -> the code itself, null -> "Unknown".
 */
export function countryName (code: string | null | undefined): string {
  if (!code?.trim()) return FALLBACK_COPY.country
  return code
    .split(',')
    .filter(part => part.trim())
    .map(singleCountryName)
    .join(', ')
}
