/**
 * utils/rocketFilters.ts
 *
 * Pure filter logic for the rocket list, and the conversion between
 * filters and the URL query (so a copied link shows the same list).
 */

import type { LocationQuery, LocationQueryRaw } from 'vue-router'
import type { Rocket } from '@/types/rocket'

export const STATUS_OPTIONS = ['all', 'active', 'retired'] as const
export const SORT_OPTIONS = ['name', 'newest', 'oldest'] as const

export type RocketStatusFilter = (typeof STATUS_OPTIONS)[number]
export type RocketSort = (typeof SORT_OPTIONS)[number]

export interface RocketFilters {
  search: string
  /** `null` means every family. */
  family: string | null
  status: RocketStatusFilter
  sort: RocketSort
}

export const DEFAULT_FILTERS: Readonly<RocketFilters> = {
  search: '',
  family: null,
  status: 'all',
  sort: 'name',
}

function firstValue(value: LocationQuery[string] | undefined): string {
  const first = Array.isArray(value) ? value[0] : value
  return first?.trim() ?? ''
}

function oneOf<T extends string>(options: readonly T[], value: string, fallback: T): T {
  return (options as readonly string[]).includes(value) ? (value as T) : fallback
}

/** Reads filters from the URL query. Unknown values fall back to the defaults. */
export function parseFilters(query: LocationQuery): RocketFilters {
  return {
    search: firstValue(query.q),
    family: firstValue(query.family) || null,
    status: oneOf(STATUS_OPTIONS, firstValue(query.status), DEFAULT_FILTERS.status),
    sort: oneOf(SORT_OPTIONS, firstValue(query.sort), DEFAULT_FILTERS.sort),
  }
}

/** Writes filters to a URL query. Default values are left out to keep the URL short. */
export function toQuery(filters: RocketFilters): LocationQueryRaw {
  const query: LocationQueryRaw = {}
  if (filters.search.trim()) query.q = filters.search.trim()
  if (filters.family) query.family = filters.family
  if (filters.status !== DEFAULT_FILTERS.status) query.status = filters.status
  if (filters.sort !== DEFAULT_FILTERS.sort) query.sort = filters.sort
  return query
}

export function hasActiveFilters(filters: RocketFilters): boolean {
  return (
    Boolean(filters.search.trim()) ||
    filters.family !== null ||
    filters.status !== DEFAULT_FILTERS.status
  )
}

/** Sorted, unique family names, for the family select. */
export function getFamilies(rockets: Rocket[]): string[] {
  const families = rockets
    .map(rocket => rocket.family)
    .filter((family): family is string => Boolean(family))
  return [...new Set(families)].sort((a, b) => a.localeCompare(b))
}

function matchesSearch(rocket: Rocket, search: string): boolean {
  if (!search) return true
  const text = `${rocket.name} ${rocket.description ?? ''} ${rocket.family ?? ''}`.toLowerCase()
  return text.includes(search.toLowerCase())
}

function matchesStatus(rocket: Rocket, status: RocketStatusFilter): boolean {
  if (status === 'all') return true
  return rocket.active === (status === 'active')
}

/** Rockets without a first flight date always go last, whatever the direction. */
function compareFirstFlight(a: Rocket, b: Rocket, direction: 1 | -1): number {
  if (a.firstFlight === b.firstFlight) return a.name.localeCompare(b.name)
  if (!a.firstFlight) return 1
  if (!b.firstFlight) return -1
  return a.firstFlight.localeCompare(b.firstFlight) * direction
}

function compareRockets(sort: RocketSort) {
  return (a: Rocket, b: Rocket): number => {
    if (sort === 'newest') return compareFirstFlight(a, b, -1)
    if (sort === 'oldest') return compareFirstFlight(a, b, 1)
    return a.name.localeCompare(b.name)
  }
}

export function filterRockets(rockets: Rocket[], filters: RocketFilters): Rocket[] {
  const search = filters.search.trim()
  return rockets
    .filter(rocket => matchesSearch(rocket, search))
    .filter(rocket => !filters.family || rocket.family === filters.family)
    .filter(rocket => matchesStatus(rocket, filters.status))
    .sort(compareRockets(filters.sort))
}
