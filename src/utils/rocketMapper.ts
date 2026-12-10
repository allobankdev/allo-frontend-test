import type { RawLauncherDto, Rocket } from '@/types/rocket'

const UNNAMED = 'Unnamed Launcher'
const NO_DESCRIPTION = 'No description available for this launcher.'
const UNDISCLOSED = 'Undisclosed / N/A'
const TBA = 'TBA / Not yet flown'
const UNKNOWN = 'Unknown'

const usdFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

// timeZone UTC agar tanggal YYYY-MM-DD tidak bergeser oleh zona waktu lokal.
const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

/** `null`/`undefined`/string kosong dianggap tidak ada. */
export function cleanText (value: string | null | undefined): string | null {
  const trimmed = value?.trim()
  return trimmed ? trimmed : null
}

/** API mengirim cost sebagai string numerik; terima number dan string. */
export function parseLaunchCost (value: number | string | null | undefined): number | null {
  if (typeof value === 'number') {
    return Number.isFinite(value) && value >= 0 ? value : null
  }

  if (typeof value === 'string') {
    const trimmed = value.trim()
    if (!trimmed) return null
    const parsed = Number(trimmed)
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : null
  }

  return null
}

export function formatUsd (value: number | null): string {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
    ? usdFormatter.format(value)
    : UNDISCLOSED
}

export function formatFlightDate (value: string | null): string {
  if (!value) return TBA
  const date = new Date(`${value}T00:00:00Z`)
  return Number.isNaN(date.getTime()) ? TBA : dateFormatter.format(date)
}

export function normalizeCountryCode (value: string | null | undefined): string {
  const cleaned = cleanText(value)
  return cleaned ? cleaned.toUpperCase() : UNKNOWN
}

export function reusableLabel (value: boolean | null): string {
  if (value === true) return 'Reusable'
  if (value === false) return 'Expendable'
  return UNKNOWN
}

export function statusLabel (value: boolean | null): string {
  if (value === true) return 'Active'
  if (value === false) return 'Retired'
  return UNKNOWN
}

/** Normalisasi satu objek API menjadi model domain. Satu-satunya tempat fallback null. */
export function mapRawLauncherToRocket (dto: RawLauncherDto): Rocket {
  const launchCost = parseLaunchCost(dto.launch_cost)
  const maidenFlight = cleanText(dto.maiden_flight)

  return {
    id: String(dto.id),
    fullName: cleanText(dto.full_name) ?? UNNAMED,
    description: cleanText(dto.description) ?? NO_DESCRIPTION,
    imageUrl: cleanText(dto.image_url),
    launchCost,
    formattedLaunchCost: formatUsd(launchCost),
    countryCode: normalizeCountryCode(dto.manufacturer?.country_code),
    maidenFlight,
    formattedMaidenFlight: formatFlightDate(maidenFlight),
    family: cleanText(dto.family) ?? UNKNOWN,
    manufacturerName: cleanText(dto.manufacturer?.name) ?? UNKNOWN,
    reusable: typeof dto.reusable === 'boolean' ? dto.reusable : null,
    reusableLabel: reusableLabel(typeof dto.reusable === 'boolean' ? dto.reusable : null),
    active: typeof dto.active === 'boolean' ? dto.active : null,
    statusLabel: statusLabel(typeof dto.active === 'boolean' ? dto.active : null),
    isCustom: false,
  }
}
