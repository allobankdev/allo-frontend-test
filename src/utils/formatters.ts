const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
})

const numberFormatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 2,
})

export function parseLaunchCost (value: string | number | null | undefined): number | null {
  if (value === null || value === undefined || value === '') {
    return null
  }

  const parsed = typeof value === 'number' ? value : Number(String(value).trim())
  if (!Number.isFinite(parsed) || parsed < 0) {
    return null
  }

  return parsed
}

export function formatLaunchCost (cost: number | null | undefined): string {
  if (cost === null || cost === undefined || !Number.isFinite(cost)) {
    return 'Not disclosed'
  }

  return currencyFormatter.format(cost)
}

export function formatFirstFlight (dateString: string | null | undefined): string {
  if (!dateString || !dateString.trim()) {
    return 'Not available'
  }

  const trimmed = dateString.trim()
  const isoDateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed)

  let date: Date
  if (isoDateMatch) {
    const year = Number(isoDateMatch[1])
    const month = Number(isoDateMatch[2]) - 1
    const day = Number(isoDateMatch[3])
    date = new Date(Date.UTC(year, month, day))
  } else {
    date = new Date(trimmed)
  }

  if (Number.isNaN(date.getTime())) {
    return 'Not available'
  }

  return dateFormatter.format(date)
}

export function formatCountry (country: string | null | undefined): string {
  if (!country || !country.trim()) {
    return 'Unknown'
  }

  return country.trim()
}

export function formatDescription (description: string | null | undefined): string {
  if (!description || !description.trim()) {
    return 'No description available for this rocket.'
  }

  return description.trim()
}

export function formatRocketName (name: string | null | undefined): string {
  if (!name || !name.trim()) {
    return 'Unnamed Rocket'
  }

  return name.trim()
}

export function formatMetric (
  value: number | null | undefined,
  unit: string,
): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return 'N/A'
  }

  return `${numberFormatter.format(value)} ${unit}`
}

export function normalizeOptionalString (value: string | null | undefined): string | null {
  if (!value) {
    return null
  }

  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : null
}

export function isValidHttpUrl (value: string): boolean {
  try {
    const url = new URL(value.trim())
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}
