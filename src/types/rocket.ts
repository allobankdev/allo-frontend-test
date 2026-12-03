/**
 * types/rocket.ts
 *
 * Two kinds of types live here:
 *  - `*Dto`: the raw Launch Library 2 (v2.2.0) response shapes, with only the
 *    fields this app reads. Only `utils/rocketMapper.ts` should use them.
 *  - `Rocket`: the app's own model that every component works with.
 */

export interface ManufacturerDto {
  id: number
  name: string
  country_code: string | null
}

export interface LauncherConfigDto {
  id: number
  name: string
  full_name: string | null
  description: string | null
  image_url: string | null
  /** A number encoded as a string, e.g. "52000000", or null. */
  launch_cost: string | number | null
  /** ISO date (YYYY-MM-DD) or null. */
  maiden_flight: string | null
  manufacturer: ManufacturerDto | null
  family?: string | null
  active?: boolean
  reusable?: boolean
}

export interface LauncherListResponseDto {
  count: number
  next: string | null
  previous: string | null
  results: LauncherConfigDto[]
}

export const ROCKET_TYPES = ['Falcon', 'Starship', 'Super Heavy'] as const
export type RocketType = typeof ROCKET_TYPES[number]

/**
 * Derived from `active` and the first flight (see utils/rocketStatus.ts):
 *  - active:   in service and has flown
 *  - inactive: not flying yet (in development) or status unknown
 *  - retired:  no longer in service
 */
export type RocketStatus = 'active' | 'inactive' | 'retired'

/** Status filter categories: the three statuses plus rockets added in the app. */
export type StatusFilterValue = RocketStatus | 'local'

export interface Rocket {
  /** String so that local ids such as "local-<uuid>" fit too. */
  id: string
  name: string
  description: string | null
  imageUrl: string | null
  /** Cost per launch in USD. */
  launchCost: number | null
  /** ISO 3166-1 alpha-3, e.g. "USA". */
  countryCode: string | null
  /** ISO date (YYYY-MM-DD). */
  firstFlight: string | null
  active: boolean | null
  rocketType: RocketType | null
  /** True for rockets the user added in this session. */
  isLocal: boolean
}

/** What the "Add rocket" form produces. */
export interface NewRocketInput {
  name: string
  description: string | null
  imageUrl: string | null
  launchCost: number | null
  countryCode: string | null
  firstFlight: string | null
  rocketType: RocketType | null
}

export type RequestStatus = 'idle' | 'loading' | 'success' | 'error'

export type RocketSort = 'default' | 'name' | 'firstFlight' | 'firstFlightDesc' | 'costDesc' | 'costAsc'

/** Cost slider bounds, in millions of USD. */
export const COST_RANGE_MIN = 0
export const COST_RANGE_MAX = 9999

export interface RocketFilters {
  search: string
  sort: RocketSort
  /** Status categories to show (any of them); empty = all. */
  statuses: StatusFilterValue[]
  /** Alpha-3 codes; empty = all countries. */
  countries: string[]
  /** First-flight year bounds (inclusive); null = no bound. */
  yearFrom: number | null
  yearTo: number | null
  /** Cost per launch, in millions of USD: [min, max]. */
  costRange: [number, number]
  /** Empty = all types. */
  rocketTypes: RocketType[]
}
