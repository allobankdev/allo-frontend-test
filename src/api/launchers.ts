/**
 * api/launchers.ts
 *
 * Launch Library 2 (v2.2.0) launcher-configuration endpoints. Only the fields
 * this app uses are typed; the API returns many more.
 */

import { getJson, type RequestOptions } from './http'

const DEFAULT_BASE_URL = 'https://lldev.thespacedevs.com/2.2.0'
const BASE_URL = (import.meta.env.VITE_LL2_BASE_URL || DEFAULT_BASE_URL).replace(/\/+$/, '')

/** Safety net in case the API ever paginates further than expected. */
const MAX_PAGES = 5

export interface LauncherDto {
  id: number
  name?: string | null
  full_name?: string | null
  description?: string | null
  image_url?: string | null
  /** The API returns this as a string, e.g. "52000000", or null. */
  launch_cost?: string | number | null
  /** ISO date, e.g. "2018-05-11", or null. */
  maiden_flight?: string | null
  manufacturer?: {
    name?: string | null
    country_code?: string | null
  } | null
}

interface Paginated<T> {
  count: number
  next: string | null
  results: T[]
}

/** All SpaceX launchers. `mode=detailed` is needed for description and the other detail fields. */
export async function fetchSpaceXLaunchers (options?: RequestOptions): Promise<LauncherDto[]> {
  const params = new URLSearchParams({ manufacturer__name: 'SpaceX', mode: 'detailed', limit: '20' })
  let url: string | null = `${BASE_URL}/config/launcher/?${params}`
  const launchers: LauncherDto[] = []

  for (let page = 0; url && page < MAX_PAGES; page++) {
    const body: Paginated<LauncherDto> = await getJson(url, options)
    launchers.push(...body.results)
    url = body.next
  }
  return launchers
}

export function fetchLauncher (id: number, options?: RequestOptions): Promise<LauncherDto> {
  return getJson<LauncherDto>(`${BASE_URL}/config/launcher/${id}/`, options)
}
