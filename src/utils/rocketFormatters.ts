const usdFormatter = new Intl.NumberFormat('en-US', {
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

const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/

export function formatLaunchCost (
  cost: string | number | null | undefined
): string {
  if (cost === null || cost === undefined) {
    return 'Not specified'
  }

  if (typeof cost === 'number') {
    return Number.isFinite(cost) && cost >= 0
      ? usdFormatter.format(cost)
      : 'Not specified'
  }

  const cleaned = cost.replace(/[$,\s]/g, '')
  if (!cleaned) {
    return 'Not specified'
  }

  const parsed = Number(cleaned)
  return Number.isFinite(parsed) && parsed >= 0
    ? usdFormatter.format(parsed)
    : 'Not specified'
}

export function formatFirstFlight (
  dateStr: string | null | undefined
): string {
  const trimmed = dateStr?.trim()
  if (!trimmed) {
    return 'Not specified'
  }

  const normalized = DATE_ONLY_PATTERN.test(trimmed)
    ? `${trimmed}T00:00:00Z`
    : trimmed
  const parsed = new Date(normalized)

  if (Number.isNaN(parsed.getTime())) {
    return 'Not specified'
  }

  return dateFormatter.format(parsed)
}

export function formatCountry (country: string | null | undefined): string {
  const trimmed = country?.trim()
  return trimmed ? trimmed.toUpperCase() : 'Not specified'
}

export function formatDescription (
  description: string | null | undefined
): string {
  const trimmed = description?.trim()
  return trimmed || 'No description available for this rocket.'
}
