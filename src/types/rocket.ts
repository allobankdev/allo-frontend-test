/**
 * Domain model used across the app.
 *
 * Components never touch the raw API response; they only see `Rocket`.
 * Every optional piece of data is typed as nullable so the UI is forced
 * to handle missing values explicitly.
 */
export interface Rocket {
  id: string
  name: string
  description: string | null
  imageUrl: string | null
  launchCost: number | null
  countryCode: string | null
  firstFlight: string | null
  family: string | null
  active: boolean | null
  reusable: boolean | null
  /** True for rockets created by the user in this app (not from the API). */
  isLocal: boolean
}

/** Payload produced by the "add rocket" form. */
export type NewRocketInput = Omit<Rocket, 'id' | 'isLocal'>

export type RocketStatusFilter = 'all' | 'active' | 'inactive'

export interface RocketFilters {
  search: string
  family: string | null
  status: RocketStatusFilter
}

export type AsyncStatus = 'idle' | 'loading' | 'success' | 'error'
