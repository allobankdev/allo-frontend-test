/**
 * Rocket list filters, as pure functions.
 *
 * The URL search params are the source of truth (shareable links), so this
 * module only converts between `route.query` and a typed filter object and
 * applies it to a list. Default values are never written to the URL and any
 * invalid value is dropped, which keeps parse -> serialize round trips stable:
 *
 *   q         free text, matches name, description, family, variant
 *   family    comma list of family slugs ("falcon,starship")
 *   status    "active" | "retired"
 *   reusable  "yes" | "no"
 *   has       comma list of "cost" | "image" | "flight" (only rockets with that data)
 *   sort      "name" | "first-flight" | "cost", "-" prefix for descending (default "name")
 */
import type { Rocket } from './model'

export const STATUS_VALUES = ['active', 'retired'] as const
export const REUSABLE_VALUES = ['yes', 'no'] as const
export const HAS_VALUES = ['cost', 'image', 'flight'] as const
export const SORT_KEYS = ['name', 'first-flight', 'cost'] as const

export type StatusFilter = (typeof STATUS_VALUES)[number]
export type ReusableFilter = (typeof REUSABLE_VALUES)[number]
export type HasFilter = (typeof HAS_VALUES)[number]
export type SortKey = (typeof SORT_KEYS)[number]
export type SortValue = SortKey | `-${SortKey}`

export interface RocketFilters {
  /** Trimmed search text, "" when unset. */
  q: string
  /** Family slugs, sorted and unique. */
  family: string[]
  status: StatusFilter | null
  reusable: ReusableFilter | null
  /** Data completeness requirements, in HAS_VALUES order. */
  has: HasFilter[]
  sort: SortValue
}

/** Query keys owned by the filters. Any other key in the URL is left alone. */
export const FILTER_QUERY_KEYS = ['q', 'family', 'status', 'reusable', 'has', 'sort'] as const
export type FilterQueryKey = (typeof FILTER_QUERY_KEYS)[number]

export const DEFAULT_SORT: SortValue = 'name'
export const MAX_QUERY_LENGTH = 100

export const SORT_OPTIONS: ReadonlyArray<{ value: SortValue, label: string }> = [
  { value: 'name', label: 'Name, A to Z' },
  { value: '-name', label: 'Name, Z to A' },
  { value: '-first-flight', label: 'First flight, newest' },
  { value: 'first-flight', label: 'First flight, oldest' },
  { value: 'cost', label: 'Cost, lowest first' },
  { value: '-cost', label: 'Cost, highest first' },
]

export const STATUS_LABELS: Record<StatusFilter, string> = { active: 'Active', retired: 'Retired' }
export const REUSABLE_LABELS: Record<ReusableFilter, string> = { yes: 'Reusable', no: 'Expendable' }
export const HAS_LABELS: Record<HasFilter, string> = {
  cost: 'Has cost',
  image: 'Has image',
  flight: 'Has first flight',
}

export function createDefaultFilters (): RocketFilters {
  return { q: '', family: [], status: null, reusable: null, has: [], sort: DEFAULT_SORT }
}

/* ------------------------------------------------------------------ helpers */

/** "Falcon 9" -> "falcon-9", "  Ünïcode!! " -> "unicode". */
export function slugify (value: string | null | undefined): string {
  return (value ?? '')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/** Loose query value as router gives it: string, null, or an array of those. */
type QueryValue = string | null | undefined | ReadonlyArray<string | null | undefined>
export type FilterQueryInput = Readonly<Record<string, unknown>>

function toStrings (value: unknown): string[] {
  const list: unknown[] = Array.isArray(value) ? value : [value]
  return list.filter((item): item is string => typeof item === 'string')
}

/** First string value of a query param. */
function first (value: unknown): string | null {
  return toStrings(value as QueryValue)[0] ?? null
}

/** Every comma separated token across all occurrences of a param. */
function tokens (value: unknown): string[] {
  return toStrings(value as QueryValue)
    .flatMap(item => item.split(','))
    .map(item => item.trim().toLowerCase())
    .filter(Boolean)
}

function oneOf<T extends string> (allowed: readonly T[], value: string | null): T | null {
  const normalized = value?.trim().toLowerCase() ?? ''
  return (allowed as readonly string[]).includes(normalized) ? (normalized as T) : null
}

export function isSortValue (value: unknown): value is SortValue {
  if (typeof value !== 'string') return false
  const key = value.startsWith('-') ? value.slice(1) : value
  return (SORT_KEYS as readonly string[]).includes(key)
}

export function parseSort (value: SortValue): { key: SortKey, desc: boolean } {
  return value.startsWith('-')
    ? { key: value.slice(1) as SortKey, desc: true }
    : { key: value as SortKey, desc: false }
}

export function normalizeQuery (value: string): string {
  return value.trim().replace(/\s+/g, ' ').slice(0, MAX_QUERY_LENGTH).trim()
}

/** Canonical family list: slugified, valid, unique, sorted. */
export function normalizeFamilies (values: readonly string[]): string[] {
  const slugs = values.map(slugify).filter(slug => SLUG_RE.test(slug))
  return [...new Set(slugs)].sort()
}

/** Canonical "has" list: valid, unique, in HAS_VALUES order. */
export function normalizeHas (values: readonly string[]): HasFilter[] {
  const set = new Set(values.map(value => value.trim().toLowerCase()))
  return HAS_VALUES.filter(value => set.has(value))
}

/* ------------------------------------------------------------- parse / write */

/** route.query -> filters. Never throws; unknown or invalid values are dropped. */
export function parseFilters (query: FilterQueryInput): RocketFilters {
  const sortRaw = first(query.sort)?.trim().toLowerCase() ?? null
  return {
    q: normalizeQuery(first(query.q) ?? ''),
    family: normalizeFamilies(tokens(query.family)),
    status: oneOf(STATUS_VALUES, first(query.status)),
    reusable: oneOf(REUSABLE_VALUES, first(query.reusable)),
    has: normalizeHas(tokens(query.has)),
    sort: isSortValue(sortRaw) ? sortRaw : DEFAULT_SORT,
  }
}

/** Filters -> query object with default values omitted. */
export function serializeFilters (filters: Partial<RocketFilters>): Partial<Record<FilterQueryKey, string>> {
  const query: Partial<Record<FilterQueryKey, string>> = {}
  const q = normalizeQuery(filters.q ?? '')
  if (q) query.q = q
  const family = normalizeFamilies(filters.family ?? [])
  if (family.length > 0) query.family = family.join(',')
  const status = oneOf(STATUS_VALUES, filters.status ?? null)
  if (status) query.status = status
  const reusable = oneOf(REUSABLE_VALUES, filters.reusable ?? null)
  if (reusable) query.reusable = reusable
  const has = normalizeHas(filters.has ?? [])
  if (has.length > 0) query.has = has.join(',')
  if (filters.sort && isSortValue(filters.sort) && filters.sort !== DEFAULT_SORT) query.sort = filters.sort
  return query
}

/** Number of active filters (search counts as one, sort is not a filter). */
export function countActiveFilters (filters: RocketFilters): number {
  return (filters.q ? 1 : 0)
    + filters.family.length
    + (filters.status ? 1 : 0)
    + (filters.reusable ? 1 : 0)
    + filters.has.length
}

export function hasActiveFilters (filters: RocketFilters): boolean {
  return countActiveFilters(filters) > 0
}

export function filtersEqual (a: RocketFilters, b: RocketFilters): boolean {
  return JSON.stringify(serializeFilters(a)) === JSON.stringify(serializeFilters(b))
}

/* -------------------------------------------------------------------- apply */

export interface FamilyOption {
  value: string
  label: string
  count: number
}

/** Family chips derived from the data, sorted by label. */
export function familyOptions (rockets: readonly Rocket[]): FamilyOption[] {
  const map = new Map<string, FamilyOption>()
  for (const rocket of rockets) {
    const value = slugify(rocket.family)
    if (!value) continue
    const existing = map.get(value)
    if (existing) existing.count++
    else map.set(value, { value, label: rocket.family!.trim(), count: 1 })
  }
  return [...map.values()].sort((a, b) => a.label.localeCompare(b.label))
}

function searchableText (rocket: Rocket): string {
  return [rocket.name, rocket.description, rocket.family, rocket.variant]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
}

function hasData (rocket: Rocket, key: HasFilter): boolean {
  switch (key) {
    case 'cost': {
      return rocket.costUsd !== null && Number.isFinite(rocket.costUsd)
    }
    case 'image': {
      return !!rocket.imageUrl
    }
    case 'flight': {
      return !!rocket.firstFlight
    }
  }
}

export function matchesFilters (rocket: Rocket, filters: RocketFilters): boolean {
  if (filters.q) {
    const haystack = searchableText(rocket)
    const words = filters.q.toLowerCase().split(' ').filter(Boolean)
    if (!words.every(word => haystack.includes(word))) return false
  }
  if (filters.family.length > 0 && !filters.family.includes(slugify(rocket.family))) return false
  if (filters.status === 'active' && rocket.active !== true) return false
  if (filters.status === 'retired' && rocket.active !== false) return false
  if (filters.reusable === 'yes' && rocket.reusable !== true) return false
  if (filters.reusable === 'no' && rocket.reusable !== false) return false
  return filters.has.every(key => hasData(rocket, key))
}

const collator = new Intl.Collator('en', { numeric: true, sensitivity: 'base' })

function sortableValue (rocket: Rocket, key: SortKey): number | null {
  if (key === 'cost') return rocket.costUsd
  if (key === 'first-flight') return rocket.firstFlight ? Date.parse(rocket.firstFlight) || null : null
  return null
}

/**
 * Stable sort. Missing values (no cost, never flown) always go last, whatever
 * the direction. Ties fall back to name A to Z. Pending (optimistic) rockets
 * stay pinned on top so the user sees the save in progress.
 */
export function sortRockets (rockets: readonly Rocket[], sort: SortValue = DEFAULT_SORT): Rocket[] {
  const { key, desc } = parseSort(isSortValue(sort) ? sort : DEFAULT_SORT)
  const direction = desc ? -1 : 1
  return [...rockets].sort((a, b) => {
    if (!!a.pending !== !!b.pending) return a.pending ? -1 : 1
    if (key === 'name') return direction * collator.compare(a.name, b.name)
    const av = sortableValue(a, key)
    const bv = sortableValue(b, key)
    if (av === null || bv === null) {
      if (av !== bv) return av === null ? 1 : -1
      return collator.compare(a.name, b.name)
    }
    return direction * (av - bv) || collator.compare(a.name, b.name)
  })
}

/** Filter, then sort. */
export function applyFilters (rockets: readonly Rocket[], filters: RocketFilters): Rocket[] {
  return sortRockets(rockets.filter(rocket => matchesFilters(rocket, filters)), filters.sort)
}

/* ----------------------------------------------------------- display chips */

export interface ActiveFilterChip {
  /** Stable key, e.g. "family:falcon". */
  key: string
  label: string
  /** Filters with this one removed. */
  remove: (filters: RocketFilters) => RocketFilters
}

/** One removable chip per active filter value, in display order. */
export function activeFilterChips (
  filters: RocketFilters,
  families: readonly FamilyOption[] = [],
): ActiveFilterChip[] {
  const chips: ActiveFilterChip[] = []
  if (filters.q) {
    chips.push({ key: 'q', label: `Search: "${filters.q}"`, remove: f => ({ ...f, q: '' }) })
  }
  for (const slug of filters.family) {
    const label = families.find(option => option.value === slug)?.label ?? slug
    chips.push({
      key: `family:${slug}`,
      label: `Family: ${label}`,
      remove: f => ({ ...f, family: f.family.filter(value => value !== slug) }),
    })
  }
  if (filters.status) {
    chips.push({ key: 'status', label: STATUS_LABELS[filters.status], remove: f => ({ ...f, status: null }) })
  }
  if (filters.reusable) {
    chips.push({ key: 'reusable', label: REUSABLE_LABELS[filters.reusable], remove: f => ({ ...f, reusable: null }) })
  }
  for (const key of filters.has) {
    chips.push({
      key: `has:${key}`,
      label: HAS_LABELS[key],
      remove: f => ({ ...f, has: f.has.filter(value => value !== key) }),
    })
  }
  return chips
}
