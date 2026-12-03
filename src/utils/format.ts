/**
 * utils/format.ts
 *
 * Display formatting. Every function returns null for missing input, so the
 * caller decides how "not available" looks.
 */

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })

const longDate = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

/** LL2 uses ISO 3166-1 alpha-3 codes; Intl.DisplayNames needs alpha-2. */
const ALPHA3_TO_ALPHA2: Record<string, string> = {
  USA: 'US', RUS: 'RU', CHN: 'CN', FRA: 'FR', JPN: 'JP', IND: 'IN', GBR: 'GB', DEU: 'DE',
  ITA: 'IT', ISR: 'IL', IRN: 'IR', KOR: 'KR', PRK: 'KP', NZL: 'NZ', UKR: 'UA', KAZ: 'KZ',
  BRA: 'BR', AUS: 'AU', CAN: 'CA', ESP: 'ES', IDN: 'ID',
}

const regionNames = new Intl.DisplayNames(['en'], { type: 'region' })

export function formatCost (usdAmount: number | null): string | null {
  return usdAmount === null ? null : usd.format(usdAmount)
}

/** "2018-05-11" → "11 May 2018". Formatted in UTC so the day never shifts with the user's time zone. */
export function formatDate (isoDate: string | null): string | null {
  if (!isoDate) return null
  const time = Date.parse(`${isoDate}T00:00:00Z`)
  return Number.isNaN(time) ? null : longDate.format(time)
}

/** "USA" → "United States (USA)"; unknown codes are shown as-is. */
export function formatCountry (code: string | null): string | null {
  if (!code) return null
  const alpha2 = code.length === 2 ? code : ALPHA3_TO_ALPHA2[code]
  if (!alpha2) return code
  try {
    const name = regionNames.of(alpha2)
    return name && name !== alpha2 ? `${name} (${code})` : code
  } catch {
    return code
  }
}
