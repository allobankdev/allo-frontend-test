import { FALLBACK } from './fallbacks'

const costFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 2,
})

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

export function formatCost (value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value) || value < 0) {
    return FALLBACK.notAvailable
  }
  return costFormatter.format(value)
}

/** Accepts an ISO date or date-time. Date-only values are read as UTC so the day never shifts. */
export function formatDate (value: string | null | undefined): string {
  if (!value) {
    return FALLBACK.notAvailable
  }
  const time = Date.parse(value)
  return Number.isNaN(time) ? FALLBACK.notAvailable : dateFormatter.format(time)
}
