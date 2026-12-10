/**
 * utils/filter.ts
 *
 * Filtering the rocket list. Kept as plain functions so it's easy to test.
 */

import type { Rocket } from '@/types/rocket'

export interface RocketFilter {
  /** Matches the name or description, ignoring case. */
  search: string
  /** Only rockets of this family, such as `Falcon`; `null` means all. */
  family: string | null
}

export function emptyFilter (): RocketFilter {
  return { search: '', family: null }
}

export function filterRockets (rockets: Rocket[], filter: RocketFilter): Rocket[] {
  const search = filter.search.trim().toLowerCase()

  return rockets.filter(rocket => {
    const matchesFamily = filter.family === null || rocket.family === filter.family
    const matchesSearch = search === ''
      || rocket.name.toLowerCase().includes(search)
      || (rocket.description?.toLowerCase().includes(search) ?? false)
    return matchesFamily && matchesSearch
  })
}

/** The families present in the list, sorted, for the family select. */
export function familiesOf (rockets: Rocket[]): string[] {
  const families = new Set<string>()
  for (const rocket of rockets) {
    if (rocket.family !== null) {
      families.add(rocket.family)
    }
  }
  return [...families].sort()
}
