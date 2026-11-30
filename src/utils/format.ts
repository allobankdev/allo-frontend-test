export const FALLBACK_TEXT = 'N/A'

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  timeZone: 'UTC',
})

export function formatCurrency (value: number | null): string {
  return value === null ? FALLBACK_TEXT : currencyFormatter.format(value)
}

/** Formats an ISO date (`YYYY-MM-DD`) into a human readable date. */
export function formatDate (value: string | null): string {
  if (!value) return FALLBACK_TEXT
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : dateFormatter.format(date)
}

export function formatText (value: string | null): string {
  return value ?? FALLBACK_TEXT
}
