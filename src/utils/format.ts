export const NOT_AVAILABLE = 'N/A'

const money = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

const longDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' })

export function formatCost(value: number | null): string {
  return value == null ? NOT_AVAILABLE : money.format(value)
}

export function formatDate(value: string | null): string {
  if (!value) return NOT_AVAILABLE
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : longDate.format(date)
}