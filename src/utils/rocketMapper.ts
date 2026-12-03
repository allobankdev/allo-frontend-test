/**
 * utils/rocketMapper.ts
 *
 * Turns API DTOs into the app's `Rocket` model. This is the only place that
 * knows the Launch Library 2 field names, and the only place that cleans up
 * missing data: empty strings and `undefined` become `null`.
 */

import type { LauncherConfigDto, NewRocketInput, Rocket, RocketType } from '@/types/rocket'
import { LOCAL_ROCKET_ID_PREFIX } from '@/config'

/** Trimmed string, or null for null / undefined / blank. */
export function cleanString (value: string | null | undefined): string | null {
  if (value == null) return null
  const trimmed = value.trim()
  return trimmed === '' ? null : trimmed
}

/** A finite, non-negative number from a number or numeric string; otherwise null. */
export function parseCost (value: string | number | null | undefined): number | null {
  if (value == null) return null
  const text = typeof value === 'number' ? String(value) : value.trim()
  if (text === '') return null
  const parsed = Number(text)
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null
}

/**
 * The rocket's type from its name, then its family. The name goes first
 * because the API puts "Super Heavy Prototype" in the Starship family.
 */
export function detectRocketType (name: string | null, family?: string | null): RocketType | null {
  for (const text of [name, family]) {
    const value = text?.toLowerCase() ?? ''
    if (value.includes('super heavy')) return 'Super Heavy'
    if (value.includes('starship')) return 'Starship'
    if (value.includes('falcon')) return 'Falcon'
  }
  return null
}

export function toRocket (dto: LauncherConfigDto): Rocket {
  return {
    id: String(dto.id),
    name: cleanString(dto.full_name) ?? cleanString(dto.name) ?? 'Unnamed rocket',
    description: cleanString(dto.description),
    imageUrl: cleanString(dto.image_url),
    launchCost: parseCost(dto.launch_cost),
    countryCode: cleanString(dto.manufacturer?.country_code),
    firstFlight: cleanString(dto.maiden_flight),
    active: dto.active ?? null,
    rocketType: detectRocketType(cleanString(dto.full_name) ?? dto.name, dto.family),
    isLocal: false,
  }
}

/** `crypto.randomUUID` only exists in secure contexts (https / localhost). */
function generateId (): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

export function createLocalRocket (input: NewRocketInput, id: string = generateId()): Rocket {
  return {
    id: `${LOCAL_ROCKET_ID_PREFIX}${id}`,
    name: input.name.trim(),
    description: cleanString(input.description),
    imageUrl: cleanString(input.imageUrl),
    launchCost: input.launchCost,
    countryCode: cleanString(input.countryCode)?.toUpperCase() ?? null,
    firstFlight: cleanString(input.firstFlight),
    active: null,
    rocketType: input.rocketType,
    isLocal: true,
  }
}

export function isLocalRocketId (id: string): boolean {
  return id.startsWith(LOCAL_ROCKET_ID_PREFIX)
}
