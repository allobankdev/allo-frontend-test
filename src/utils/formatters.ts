export function formatCurrencyUsd (value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return 'Cost undisclosed'
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value)
}

export function formatMaidenFlight (value: string | null | undefined): string {
  if (!value || !value.trim()) {
    return 'TBA / Not available'
  }
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) {
    return value
  }
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(parsed)
}

export function formatCountry (value: string | null | undefined): string {
  if (!value || !value.trim()) {
    return 'Unknown'
  }
  return value.trim().toUpperCase()
}

export function formatDescription (value: string | null | undefined): string {
  if (!value || !value.trim()) {
    return 'No description available for this rocket.'
  }
  return value.trim()
}
