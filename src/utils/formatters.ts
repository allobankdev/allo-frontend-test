const PLACEHOLDER_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400"><rect width="640" height="400" fill="#1b1b25"/><g fill="none" stroke="#6f7d9c" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"><path d="M320 74c62 52 86 120 86 182l-86-36-86 36c0-62 24-130 86-182Z"/><path d="m286 256-36 74 62-30m42-44 36 74-62-30"/><circle cx="320" cy="176" r="26"/></g><text x="320" y="372" text-anchor="middle" font-family="Arial, sans-serif" font-size="20" fill="#8b96ad">Rocket image unavailable</text></svg>`

export const PLACEHOLDER_IMAGE = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(PLACEHOLDER_SVG)}`

export function formatUsd(value: number | string | null | undefined): string {
  if (value === null || value === undefined || value === '') {
    return 'Not disclosed'
  }

  const amount = Number(value)
  if (!Number.isFinite(amount)) {
    return 'Not disclosed'
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatDate(value: string | null | undefined): string {
  if (!value) {
    return 'TBD / Not available'
  }

  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value)
  if (!match) {
    return value
  }

  // Build from parts so a date-only string is not shifted by the local timezone.
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
  if (Number.isNaN(date.getTime())) {
    return value
  }

  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date)
}

export function handleImageError(event: Event): void {
  const image = event.target as HTMLImageElement
  if (!image.dataset.fallback) {
    image.dataset.fallback = 'true'
    image.src = PLACEHOLDER_IMAGE
  }
}
