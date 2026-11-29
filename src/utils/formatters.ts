import type { Rocket } from '@/types/rocket'

const USD_FORMATTER = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

const DATE_FORMATTER = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
})

const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/

/** Return trimmed text when non-empty, otherwise null. */
export function normalizeText (value?: string | null): string | null {
  if (typeof value !== 'string') {
    return null
  }
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : null
}

/** Resolve displayable rocket title with safe fallback for missing fields. */
export function getRocketName (rocket: Pick<Rocket, 'full_name' | 'name'>): string {
  return normalizeText(rocket.full_name) ?? normalizeText(rocket.name) ?? 'Unnamed Rocket'
}

/** Resolve rocket description with fallback when API omits or empties it. */
export function getRocketDescription (rocket: Pick<Rocket, 'description'>): string {
  return normalizeText(rocket.description) ?? 'No description available for this rocket.'
}

/** Validate and normalize an image URL, allowing only safe HTTP(S) or root-relative paths. */
export function getRocketImageUrl (imageUrl?: string | null): string | null {
  const normalized = normalizeText(imageUrl)
  if (!normalized) {
    return null
  }
  if (normalized.startsWith('/')) {
    return normalized
  }
  try {
    const parsed = new URL(normalized)
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return normalized
    }
  } catch {
    return null
  }
  return null
}

/**
 * Format Launch Library 2 `launch_cost` (which arrives as a numeric string or null) as USD.
 */
export function formatLaunchCost (
  cost: string | number | null | undefined,
  fallback = 'Not disclosed',
): string {
  if (cost === null || cost === undefined) {
    return fallback
  }
  if (typeof cost === 'string' && cost.trim().length === 0) {
    return fallback
  }

  const numericValue = typeof cost === 'number' ? cost : Number(cost.trim())
  if (!Number.isFinite(numericValue) || numericValue < 0) {
    return fallback
  }

  return USD_FORMATTER.format(numericValue)
}

/** Format an ISO `YYYY-MM-DD` date string in UTC without local-timezone day shifts. */
export function formatFirstFlight (
  dateValue: string | null | undefined,
  fallback = 'TBD / Unknown',
): string {
  const normalized = normalizeText(dateValue)
  if (!normalized) {
    return fallback
  }

  const isoMatch = ISO_DATE_PATTERN.exec(normalized)
  if (isoMatch) {
    const year = Number(isoMatch[1])
    const month = Number(isoMatch[2])
    const day = Number(isoMatch[3])
    const utcDate = new Date(Date.UTC(year, month - 1, day))

    // Guard against calendar overflows such as 2026-02-31 rolling into March.
    if (
      utcDate.getUTCFullYear() === year
      && utcDate.getUTCMonth() === month - 1
      && utcDate.getUTCDate() === day
    ) {
      return DATE_FORMATTER.format(utcDate)
    }
    return fallback
  }

  const parsed = new Date(normalized)
  if (Number.isNaN(parsed.getTime())) {
    return fallback
  }
  return DATE_FORMATTER.format(parsed)
}

/** Resolve manufacturer country code with a fallback when manufacturer metadata is absent. */
export function formatCountryCode (
  rocket: Pick<Rocket, 'manufacturer'>,
  fallback = 'Unknown',
): string {
  return normalizeText(rocket.manufacturer?.country_code) ?? fallback
}

/** Truncate long text cleanly for list cards without cutting mid-word where possible. */
export function truncateText (text: string, maxLength = 150): string {
  if (text.length <= maxLength) {
    return text
  }
  const sliced = text.slice(0, maxLength).trimEnd()
  const lastSpace = sliced.lastIndexOf(' ')
  const cleanCut = lastSpace > maxLength * 0.6 ? sliced.slice(0, lastSpace) : sliced
  return `${cleanCut}…`
}
