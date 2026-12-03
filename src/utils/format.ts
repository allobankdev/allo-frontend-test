/**
 * utils/format.ts
 *
 * Display formatters. Each one accepts `null` and returns a readable fallback,
 * so templates never show "null", "NaN" or "Invalid Date".
 */

export const NOT_AVAILABLE = 'Not available'

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  minimumFractionDigits: 0,
  maximumFractionDigits: 1,
})

const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

// Launch Library uses ISO 3166-1 alpha-3 codes; Intl.DisplayNames needs alpha-2.
const ALPHA3_TO_ALPHA2: Record<string, string> = {
  USA: 'US', RUS: 'RU', CHN: 'CN', FRA: 'FR', JPN: 'JP', IND: 'IN',
  GBR: 'GB', DEU: 'DE', ITA: 'IT', KOR: 'KR', NZL: 'NZ', CAN: 'CA',
  UKR: 'UA', ISR: 'IL', IRN: 'IR', PRK: 'KP', AUS: 'AU', BRA: 'BR',
  ESP: 'ES', IDN: 'ID', KAZ: 'KZ',
}

let regionNames: Intl.DisplayNames | null = null
function getRegionNames (): Intl.DisplayNames | null {
  if (regionNames) return regionNames
  try {
    regionNames = new Intl.DisplayNames(['en'], { type: 'region' })
  } catch {
    regionNames = null
  }
  return regionNames
}

export function formatCurrency (value: number | null, fallback = NOT_AVAILABLE): string {
  if (value == null || !Number.isFinite(value)) return fallback
  return currencyFormatter.format(value)
}

export function formatDate (isoDate: string | null, fallback = NOT_AVAILABLE): string {
  if (!isoDate) return fallback
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) return fallback
  return dateFormatter.format(date)
}

/** "USA" -> "United States (USA)". Unknown codes are shown as they are. */
export function formatCountry (code: string | null, fallback = 'Unknown'): string {
  if (!code) return fallback
  const upper = code.toUpperCase()
  const alpha2 = upper.length === 2 ? upper : ALPHA3_TO_ALPHA2[upper]
  const name = alpha2 ? getRegionNames()?.of(alpha2) : undefined
  return name && name !== alpha2 ? `${name} (${upper})` : upper
}

/** "2010-06-04" -> 2010, or null. Handy for small labels. */
export function yearOf (isoDate: string | null): number | null {
  if (!isoDate) return null
  const year = new Date(isoDate).getUTCFullYear()
  return Number.isNaN(year) ? null : year
}
