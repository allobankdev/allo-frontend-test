export const FALLBACK_TEXT = 'Not available'

export function formatCost (value: number | null): string {
  if (value === null) {
    return FALLBACK_TEXT
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value)
}

export function formatDate (value: string | null): string {
  if (!value) {
    return FALLBACK_TEXT
  }
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return FALLBACK_TEXT
  }
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
}
