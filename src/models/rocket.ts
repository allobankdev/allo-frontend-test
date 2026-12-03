/**
 * models/rocket.ts
 *
 * The app's own Rocket model. API data is mapped into it once, at the edge,
 * so components never deal with raw API shapes or with "", "0" or bad dates:
 * every optional field is either a clean value or null.
 */

import type { LauncherDto } from '@/api/launchers'

export interface Rocket {
  /** API rockets use the numeric LL2 id as a string; rockets added in the app use "local-N". */
  id: string
  name: string
  description: string | null
  imageUrl: string | null
  /** In US dollars. */
  costPerLaunch: number | null
  /** Country code as given by the API, e.g. "USA". */
  country: string | null
  /** ISO date, YYYY-MM-DD. */
  firstFlight: string | null
  source: 'api' | 'local'
}

export interface NewRocketInput {
  name: string
  description?: string | null
  imageUrl?: string | null
  costPerLaunch?: number | null
  country?: string | null
  firstFlight?: string | null
}

const LOCAL_ID_PREFIX = 'local-'
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

export function toRocket (dto: LauncherDto): Rocket {
  return {
    id: String(dto.id),
    name: cleanText(dto.full_name) ?? cleanText(dto.name) ?? 'Unnamed rocket',
    description: cleanText(dto.description),
    imageUrl: cleanUrl(dto.image_url),
    costPerLaunch: cleanCost(dto.launch_cost),
    country: cleanText(dto.manufacturer?.country_code)?.toUpperCase() ?? null,
    firstFlight: cleanDate(dto.maiden_flight),
    source: 'api',
  }
}

export function createLocalRocket (input: NewRocketInput, sequence: number): Rocket {
  return {
    id: `${LOCAL_ID_PREFIX}${sequence}`,
    name: cleanText(input.name) ?? 'Unnamed rocket',
    description: cleanText(input.description),
    imageUrl: cleanUrl(input.imageUrl),
    costPerLaunch: cleanCost(input.costPerLaunch),
    country: cleanText(input.country)?.toUpperCase() ?? null,
    firstFlight: cleanDate(input.firstFlight),
    source: 'local',
  }
}

export function isLocalRocketId (id: string): boolean {
  return id.startsWith(LOCAL_ID_PREFIX)
}

/** Returns the numeric API id, or null if the id cannot belong to an API rocket. */
export function toApiId (id: string): number | null {
  return /^\d+$/.test(id) ? Number(id) : null
}

function cleanText (value: string | null | undefined): string | null {
  const trimmed = value?.trim()
  return trimmed ? trimmed : null
}

function cleanUrl (value: string | null | undefined): string | null {
  const text = cleanText(value)
  return text && /^https?:\/\//i.test(text) ? text : null
}

function cleanCost (value: string | number | null | undefined): number | null {
  if (value === null || value === undefined || value === '') return null
  const cost = Number(value)
  // 0 means "unknown" in LL2 data rather than "free".
  return Number.isFinite(cost) && cost > 0 ? cost : null
}

function cleanDate (value: string | null | undefined): string | null {
  const text = cleanText(value)
  if (!text || !ISO_DATE.test(text)) return null
  return Number.isNaN(Date.parse(text)) ? null : text
}
