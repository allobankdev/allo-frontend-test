import type { Rocket } from '@/types/rocket'

const CURRENCY_FORMATTER = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

const DATE_FORMATTER = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  timeZone: 'UTC',
})

export function parseLaunchCost (value: string | number | null | undefined): number | null {
  if (value === null || value === undefined) {
    return null
  }
  const normalized = typeof value === 'string' ? value.trim() : String(value)
  if (!normalized) {
    return null
  }
  const parsed = Number(normalized)
  if (!Number.isFinite(parsed) || parsed < 0) {
    return null
  }
  return parsed
}

export function normalizeOptionalText (value: string | null | undefined): string | null {
  if (typeof value !== 'string') {
    return null
  }
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : null
}

export function formatRocketName (rocket: Pick<Rocket, 'fullName' | 'name'>): string {
  return normalizeOptionalText(rocket.fullName)
    ?? normalizeOptionalText(rocket.name)
    ?? 'Unnamed Rocket'
}

export function formatDescription (description: string | null | undefined): string {
  return normalizeOptionalText(description) ?? 'No description available for this rocket.'
}

export function formatLaunchCost (cost: number | null | undefined): string {
  if (cost === null || cost === undefined || !Number.isFinite(cost) || cost < 0) {
    return 'Not available'
  }
  return CURRENCY_FORMATTER.format(cost)
}

export function formatCountry (country: string | null | undefined): string {
  return normalizeOptionalText(country) ?? 'Unknown'
}

export function formatFirstFlight (dateString: string | null | undefined): string {
  const normalized = normalizeOptionalText(dateString)
  if (!normalized) {
    return 'Not available'
  }

  const isoDateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(normalized)
  if (isoDateMatch) {
    const year = Number(isoDateMatch[1])
    const month = Number(isoDateMatch[2]) - 1
    const day = Number(isoDateMatch[3])
    const utcDate = new Date(Date.UTC(year, month, day))
    if (
      utcDate.getUTCFullYear() === year
      && utcDate.getUTCMonth() === month
      && utcDate.getUTCDate() === day
    ) {
      return DATE_FORMATTER.format(utcDate)
    }
    return 'Not available'
  }

  const parsed = new Date(normalized)
  if (Number.isNaN(parsed.getTime())) {
    return 'Not available'
  }
  return DATE_FORMATTER.format(parsed)
}
