import type { Rocket } from '../types'
import type { ApiRocket } from './apiTypes'
import { FALLBACK, textOrFallback } from '../utils/fallbacks'
import { formatCost, formatDate } from '../utils/format'

function firstText (...values: Array<string | null | undefined>): string | null {
  return values.find(value => value?.trim()) ?? null
}

function toNumberOrNull (value: string | number | null | undefined): number | null {
  if (value === null || value === undefined || value === '') {
    return null
  }
  const number = Number(value)
  return Number.isFinite(number) ? number : null
}

/** The only function that knows the API field names. */
export function toRocket (raw: ApiRocket): Rocket {
  return {
    id: String(raw.id),
    name: textOrFallback(firstText(raw.full_name, raw.name), FALLBACK.name),
    description: textOrFallback(raw.description, FALLBACK.description),
    imageUrl: textOrFallback(raw.image_url, FALLBACK.image),
    costPerLaunch: formatCost(toNumberOrNull(raw.launch_cost)),
    country: textOrFallback(raw.manufacturer?.country_code, FALLBACK.notAvailable),
    firstFlight: formatDate(raw.maiden_flight),
    family: textOrFallback(raw.family, FALLBACK.family),
    active: raw.active === true,
    isUserAdded: false,
  }
}
