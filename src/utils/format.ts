/**
 * utils/format.ts
 *
 * Presentation helpers shared by the list and detail screens. Each returns
 * `null` for absent input so `RocketField` can render its placeholder.
 */

/** Formats a launch cost as whole US dollars, e.g. `$52,000,000`. */
export function formatCurrency (value: number | null): string | null {
  if (value === null || !Number.isFinite(value)) return null

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value)
}

/** Formats an ISO date (`YYYY-MM-DD`) as e.g. `24 March 2006`. */
export function formatDate (value: string | null): string | null {
  if (!value) return null

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null

  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date)
}

/** Shortens text to `limit` characters, breaking on a word where possible. */
export function truncate (value: string | null, limit = 140): string | null {
  if (!value) return null
  if (value.length <= limit) return value

  const clipped = value.slice(0, limit)
  const lastSpace = clipped.lastIndexOf(' ')

  return `${(lastSpace > 0 ? clipped.slice(0, lastSpace) : clipped).trimEnd()}…`
}
