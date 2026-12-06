export function formatLaunchCost (launchCost: string | null | undefined): string {
  if (!launchCost || !launchCost.trim()) {
    return 'Not disclosed'
  }
  const numeric = Number(launchCost.replace(/[^0-9.-]/g, ''))
  if (Number.isNaN(numeric) || numeric < 0) {
    return launchCost
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(numeric)
}

export function formatMaidenFlight (maidenFlight: string | null | undefined): string {
  if (!maidenFlight || !maidenFlight.trim()) {
    return 'TBD / Not available'
  }
  const parsed = new Date(`${maidenFlight}T00:00:00Z`)
  if (Number.isNaN(parsed.getTime())) {
    return maidenFlight
  }
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(parsed)
}

export function formatCountry (country: string | null | undefined): string {
  return country && country.trim() ? country.trim() : 'Unknown'
}

export function formatDescription (description: string | null | undefined): string {
  return description && description.trim()
    ? description.trim()
    : 'No description available for this rocket.'
}
