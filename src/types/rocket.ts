/**
 * types/rocket.ts
 *
 * The app's own rocket model. Components only use this shape,
 * never the raw API response (see `api/rocketMapper.ts`).
 */

/** Where a rocket comes from: the Launch Library 2 API or the user's own form. */
export type RocketSource = 'api' | 'local'

export interface Rocket {
  /** API ids are numeric strings ("164"). Local ids start with "local-". */
  id: string
  source: RocketSource
  name: string
  /** `null` means the value is missing. The UI shows a fallback text. */
  description: string | null
  imageUrl: string | null
  /** In US dollars. */
  costPerLaunch: number | null
  /** ISO 3166 code as the API sends it, e.g. "USA". */
  countryCode: string | null
  /** ISO date, e.g. "2018-05-11". */
  firstFlight: string | null
  family: string | null
  active: boolean | null
  reusable: boolean | null
}

/** The values the "Add rocket" form sends. Empty fields are `null`. */
export type NewRocketInput = Pick<
  Rocket,
  | 'name'
  | 'description'
  | 'imageUrl'
  | 'costPerLaunch'
  | 'countryCode'
  | 'firstFlight'
  | 'family'
  | 'active'
>

/** Lifecycle of one async request. */
export type LoadStatus = 'idle' | 'loading' | 'success' | 'error'
