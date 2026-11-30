/**
 * Rocket UI model. Components only ever see this shape, never raw API data.
 */
import type { ApiLauncher } from '@/api/rockets.schema'

export type RocketSource = 'api' | 'local'

export interface Rocket {
  /** LL2 numeric id as string ("164"), or "local-<uuid>" / "temp-<uuid>" for client created rockets. */
  id: string
  /** Display name: `full_name`, falling back to `name`. */
  name: string
  description: string | null
  imageUrl: string | null
  costUsd: number | null
  /** ISO 3166-1 alpha-3 (as LL2 sends it, e.g. "USA"), may be comma separated. */
  countryCode: string | null
  /** `YYYY-MM-DD` */
  firstFlight: string | null
  family: string | null
  variant: string | null
  active: boolean | null
  reusable: boolean | null
  lengthM: number | null
  diameterM: number | null
  leoCapacityKg: number | null
  thrustKn: number | null
  totalLaunches: number | null
  successfulLaunches: number | null
  manufacturer: string | null
  wikiUrl: string | null
  source: RocketSource
  /** True while an optimistic create is in flight (temp id). */
  pending?: boolean
  /** ISO timestamp, set for client created rockets. */
  createdAt?: string
}

/** Fields a user can provide when adding a rocket. */
export interface RocketInput {
  name: string
  description: string
  imageUrl?: string | null
  costUsd?: number | null
  countryCode?: string | null
  firstFlight?: string | null
  family?: string | null
  active?: boolean | null
  reusable?: boolean | null
}

export const LOCAL_ID_PREFIX = 'local-'
export const TEMP_ID_PREFIX = 'temp-'

/** Client created ids never hit the network. */
export function isLocalRocketId (id: string): boolean {
  return id.startsWith(LOCAL_ID_PREFIX) || id.startsWith(TEMP_ID_PREFIX)
}

export function isTempRocketId (id: string): boolean {
  return id.startsWith(TEMP_ID_PREFIX)
}

/** LL2 ids are positive integers. */
export function isRemoteRocketId (id: string): boolean {
  return /^\d+$/.test(id)
}

function randomId (): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`
}

export const createLocalId = (): string => `${LOCAL_ID_PREFIX}${randomId()}`
export const createTempId = (): string => `${TEMP_ID_PREFIX}${randomId()}`

/** API launcher -> UI rocket */
export function toRocket (api: ApiLauncher): Rocket {
  return {
    id: String(api.id),
    name: api.full_name ?? api.name,
    description: api.description,
    imageUrl: api.image_url,
    costUsd: api.launch_cost,
    countryCode: api.manufacturer?.country_code ?? null,
    firstFlight: api.maiden_flight,
    family: api.family,
    variant: api.variant,
    active: api.active,
    reusable: api.reusable,
    lengthM: api.length,
    diameterM: api.diameter,
    leoCapacityKg: api.leo_capacity,
    thrustKn: api.to_thrust,
    totalLaunches: api.total_launch_count,
    successfulLaunches: api.successful_launches,
    manufacturer: api.manufacturer?.name ?? null,
    wikiUrl: api.wiki_url,
    source: 'api',
  }
}

const clean = (value: string | null | undefined): string | null => {
  const trimmed = value?.trim()
  return trimmed ? trimmed : null
}

/** Form input -> UI rocket (client created). */
export function createLocalRocket (
  input: RocketInput,
  options: { id?: string, pending?: boolean, now?: Date } = {},
): Rocket {
  const rocket: Rocket = {
    id: options.id ?? createLocalId(),
    name: input.name.trim(),
    description: clean(input.description),
    imageUrl: clean(input.imageUrl),
    costUsd: typeof input.costUsd === 'number' && Number.isFinite(input.costUsd) ? input.costUsd : null,
    countryCode: clean(input.countryCode)?.toUpperCase() ?? null,
    firstFlight: clean(input.firstFlight),
    family: clean(input.family),
    variant: null,
    active: input.active ?? null,
    reusable: input.reusable ?? null,
    lengthM: null,
    diameterM: null,
    leoCapacityKg: null,
    thrustKn: null,
    totalLaunches: null,
    successfulLaunches: null,
    manufacturer: null,
    wikiUrl: null,
    source: 'local',
    createdAt: (options.now ?? new Date()).toISOString(),
  }
  if (options.pending) rocket.pending = true
  return rocket
}

/** Success ratio 0..1, or null when not computable. */
export function successRate (rocket: Pick<Rocket, 'totalLaunches' | 'successfulLaunches'>): number | null {
  const { totalLaunches, successfulLaunches } = rocket
  if (!totalLaunches || successfulLaunches === null) return null
  return successfulLaunches / totalLaunches
}
