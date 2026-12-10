/**
 * utils/format.ts
 *
 * Turns rocket values into text for the screens. Missing values become "Unknown".
 */

export const UNKNOWN = 'Unknown'

const costFormat = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

// The API's dates have no time, and `new Date('2018-05-11')` is midnight UTC.
// Formatting in UTC keeps the same day in every time zone.
const dateFormat = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'long',
  timeZone: 'UTC',
})

/** `52000000` → `$52,000,000` */
export function formatCost (usd: number | null): string {
  return usd === null ? UNKNOWN : costFormat.format(usd)
}

/** `2018-05-11` → `May 11, 2018` */
export function formatDate (isoDate: string | null): string {
  if (isoDate === null) {
    return UNKNOWN
  }
  const date = new Date(isoDate)
  return Number.isNaN(date.getTime()) ? UNKNOWN : dateFormat.format(date)
}

export function formatText (text: string | null): string {
  return text ?? UNKNOWN
}
