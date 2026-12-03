/**
 * utils/filterRockets.ts
 *
 * Pure filtering, kept out of components so it can be unit-tested directly.
 */

import type { Rocket } from '@/models/rocket'

export interface RocketFilter {
  /** Free text, matched against name and description. */
  query: string
  /** Exact country code, or null for all countries. */
  country: string | null
  /** Only rockets that have a known cost per launch. */
  withCostOnly: boolean
}

export const EMPTY_FILTER: RocketFilter = { query: '', country: null, withCostOnly: false }

export function filterRockets (rockets: readonly Rocket[], filter: RocketFilter): Rocket[] {
  const words = filter.query.trim().toLowerCase().split(/\s+/).filter(Boolean)

  return rockets.filter(rocket => {
    if (filter.country && rocket.country !== filter.country) return false
    if (filter.withCostOnly && rocket.costPerLaunch === null) return false
    if (words.length === 0) return true

    const haystack = `${rocket.name} ${rocket.description ?? ''}`.toLowerCase()
    return words.every(word => haystack.includes(word))
  })
}

export function isFilterActive (filter: RocketFilter): boolean {
  return filter.query.trim() !== '' || filter.country !== null || filter.withCostOnly
}

/** Distinct, sorted country codes, for the country filter options. */
export function countriesOf (rockets: readonly Rocket[]): string[] {
  const codes = new Set(rockets.map(r => r.country).filter((c): c is string => c !== null))
  return [...codes].sort()
}
