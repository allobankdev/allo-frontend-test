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
  active?: boolean
  reusable?: boolean
}

export interface LauncherListResponseDto {
  count: number
  next: string | null
  previous: string | null
  results: LauncherConfigDto[]
}

export interface Rocket {
  /** String so that local ids such as "local-<uuid>" fit too. */
  id: string
  name: string
  description: string | null
  imageUrl: string | null
  /** Cost per launch in USD. */
  launchCost: number | null
  countryCode: string | null
  /** ISO date (YYYY-MM-DD). */
  firstFlight: string | null
  active: boolean | null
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
}

export type RequestStatus = 'idle' | 'loading' | 'success' | 'error'

export type RocketSort = 'default' | 'name' | 'firstFlight'

export interface RocketFilters {
  search: string
  activeOnly: boolean
  sort: RocketSort
}
