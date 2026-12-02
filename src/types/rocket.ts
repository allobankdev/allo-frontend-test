/**
 * types/rocket.ts
 *
 * Domain model for a rocket, plus the mapper that converts a raw Launch
 * Library 2 payload into it.
 *
 * The rest of the app only ever sees `Rocket`. Keeping the API shape out of
 * components means a change to the upstream payload is handled here alone.
 */

/** A rocket as the UI consumes it. Nullable fields are genuinely absent upstream. */
export interface Rocket {
  id: number
  /** `full_name` upstream. Always present. */
  name: string
  description: string | null
  imageUrl: string | null
  /** Upstream sends this as a string; normalised to a number here. */
  launchCost: number | null
  country: string | null
  /** ISO date (`YYYY-MM-DD`) as sent upstream. */
  maidenFlight: string | null
}

/**
 * Raw shape of a launcher config from LL2 `2.2.0`.
 *
 * Only the fields the app reads are declared. Everything is optional because
 * the API omits most of them unless `mode=detailed` is requested.
 */
export interface RocketApiResponse {
  id: number
  name?: string | null
  full_name?: string | null
  description?: string | null
  image_url?: string | null
  launch_cost?: string | null
  maiden_flight?: string | null
  manufacturer?: {
    country_code?: string | null
  } | null
}

/** Treats empty and whitespace-only strings as absent, which the API does send. */
function toText (value: string | null | undefined): string | null {
  const trimmed = value?.trim()
  return trimmed ? trimmed : null
}

/** Parses the upstream string cost, rejecting blanks and non-numeric values. */
function toNumber (value: string | null | undefined): number | null {
  const text = toText(value)
  if (text === null) return null

  const parsed = Number(text)
  return Number.isFinite(parsed) ? parsed : null
}

/** Converts a raw LL2 launcher config into the app's `Rocket` model. */
export function mapRocket (raw: RocketApiResponse): Rocket {
  return {
    id: raw.id,
    // `full_name` is what the assignment asks for; `name` is the fallback.
    name: toText(raw.full_name) ?? toText(raw.name) ?? 'Unknown rocket',
    description: toText(raw.description),
    imageUrl: toText(raw.image_url),
    launchCost: toNumber(raw.launch_cost),
    country: toText(raw.manufacturer?.country_code),
    maidenFlight: toText(raw.maiden_flight),
  }
}
