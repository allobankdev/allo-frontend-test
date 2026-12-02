/**
 * api/rocketMapper.ts
 *
 * Turns a Launch Library 2 launcher config into the app's `Rocket`.
 * This is the only place that knows the API field names, and the only
 * place that decides what counts as "missing" (empty string, bad number, bad date).
 */

import type { LauncherConfigDto } from './types'
import type { Rocket } from '@/types/rocket'

function toText(value: string | null | undefined): string | null {
  const text = value?.trim()
  return text ? text : null
}

function toCost(value: string | number | null | undefined): number | null {
  if (value === null || value === undefined || value === '') return null
  const cost = Number(value)
  return Number.isFinite(cost) && cost >= 0 ? cost : null
}

function toIsoDate(value: string | null | undefined): string | null {
  const text = toText(value)
  if (!text || !/^\d{4}-\d{2}-\d{2}$/.test(text)) return null
  return Number.isNaN(Date.parse(text)) ? null : text
}

function toBoolean(value: boolean | null | undefined): boolean | null {
  return typeof value === 'boolean' ? value : null
}

export function toRocket(dto: LauncherConfigDto): Rocket {
  return {
    id: String(dto.id),
    source: 'api',
    name: toText(dto.full_name) ?? toText(dto.name) ?? `Rocket #${dto.id}`,
    description: toText(dto.description),
    imageUrl: toText(dto.image_url),
    costPerLaunch: toCost(dto.launch_cost),
    countryCode: toText(dto.manufacturer?.country_code),
    firstFlight: toIsoDate(dto.maiden_flight),
    family: toText(dto.family),
    active: toBoolean(dto.active),
    reusable: toBoolean(dto.reusable),
  }
}
