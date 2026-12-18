export const FALLBACK = 'Not available'

export function formatCurrency(value: number | string | null | undefined): string {
  const num = Number(value)
  if (value == null || value === '' || Number.isNaN(num)) return FALLBACK
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(num)
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return FALLBACK
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return FALLBACK
  return new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' }).format(date)
}

export function orFallback(value: string | null | undefined): string {
  return value?.trim() || FALLBACK
}