const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'long',
  timeZone: 'UTC',
})

export function formatCurrency (value: number): string {
  return currencyFormatter.format(value)
}

export function formatDate (value: string): string | null {
  const date = new Date(value)

  return Number.isNaN(date.getTime()) ? null : dateFormatter.format(date)
}
