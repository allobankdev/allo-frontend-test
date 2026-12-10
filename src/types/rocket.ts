/**
 * types/rocket.ts
 *
 * Rocket data as Launch Library 2 sends it, and as the app uses it.
 */

/**
 * A launcher configuration from Launch Library 2 (version 2.2.0, `mode=detailed`).
 * Only the fields the app uses are listed. Any of them can be missing, so they're nullable.
 */
export interface ApiLauncher {
  id: number
  name: string | null
  full_name: string | null
  family: string | null
  description: string | null
  image_url: string | null
  launch_cost: string | null
  maiden_flight: string | null
  manufacturer: {
    country_code: string | null
  } | null
}

/** One page of launcher configurations. */
export interface ApiLauncherPage {
  count: number
  next: string | null
  results: ApiLauncher[]
}

/** A rocket as the app uses it, whether it came from the API or was added by the user. */
export interface Rocket {
  id: string
  name: string
  family: string | null
  description: string | null
  imageUrl: string | null
  /** Cost per launch in US dollars. */
  costPerLaunch: number | null
  /** Country code, such as `USA`. */
  country: string | null
  /** Date of the first flight, `YYYY-MM-DD`. */
  firstFlight: string | null
}

/** What the user fills in to add a rocket; the store gives it an ID. */
export type NewRocket = Omit<Rocket, 'id'>
