/**
 * utils/format.ts
 *
 * Display formatters. Each one accepts `null` and returns a readable fallback,
 * so templates never show "null", "NaN" or "Invalid Date".
 */

import { findCountry } from '@/constants/countries'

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
  const country = findCountry(code)
  return country ? `${country.name} (${country.code})` : code.toUpperCase()
}

/** "2010-06-04" -> 2010, or null. Handy for small labels. */
export function yearOf (isoDate: string | null): number | null {
  if (!isoDate) return null
  const year = new Date(isoDate).getUTCFullYear()
  return Number.isNaN(year) ? null : year
}
