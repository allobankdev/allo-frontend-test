/**
 * utils/format.ts
 *
 * Display helpers. Each one returns the fallback text when the value is missing,
 * so components never print "null", "NaN" or "Invalid Date".
 */

export const MISSING_TEXT = 'Not available'

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

const longDate = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  timeZone: 'UTC',
})

export function formatCost(value: number | null): string {
  return value === null ? MISSING_TEXT : currency.format(value)
}

/** Formats an ISO date ("2018-05-11") in UTC, so the day never shifts with the user's time zone. */
export function formatDate(value: string | null): string {
  if (!value) return MISSING_TEXT
  const date = new Date(`${value}T00:00:00Z`)
  return Number.isNaN(date.getTime()) ? MISSING_TEXT : longDate.format(date)
}

export function formatText(value: string | null): string {
  return value ?? MISSING_TEXT
}
