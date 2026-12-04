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

export function formatLaunchCost (cost: number | null | undefined): string {
  if (cost === null || cost === undefined || !Number.isFinite(cost) || cost < 0) {
    return 'N/A'
  }
  return usdFormatter.format(cost)
}

export function formatDate (dateStr: string | null | undefined): string {
  if (!dateStr || !dateStr.trim()) {
    return 'Unknown'
  }

  const trimmed = dateStr.trim()
  const isoDateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed)

  if (isoDateMatch) {
    const year = Number(isoDateMatch[1])
    const month = Number(isoDateMatch[2])
    const day = Number(isoDateMatch[3])
    const parsed = new Date(Date.UTC(year, month - 1, day))
    if (
      parsed.getUTCFullYear() === year
      && parsed.getUTCMonth() === month - 1
      && parsed.getUTCDate() === day
    ) {
      return dateFormatter.format(parsed)
    }
    return trimmed
  }

  const parsed = new Date(trimmed)
  if (Number.isNaN(parsed.getTime())) {
    return trimmed
  }
  return dateFormatter.format(parsed)
}

export function formatCountry (countryCode: string | null | undefined): string {
  if (!countryCode || !countryCode.trim()) {
    return 'Unknown'
  }
  return countryCode.trim().toUpperCase()
}

export function formatDescription (description: string | null | undefined): string {
  if (!description || !description.trim()) {
    return 'No description available.'
  }
  return description.trim()
}

export function truncateText (text: string, maxLength = 150): string {
  const clean = formatDescription(text)
  if (clean.length <= maxLength) {
    return clean
  }
  return `${clean.slice(0, maxLength).trimEnd()}…`
}
