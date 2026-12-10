/**
 * api/rockets.ts
 *
 * Reads SpaceX rockets from Launch Library 2 and turns them into the app's `Rocket` model.
 */

import type { ApiLauncher, ApiLauncherPage, Rocket } from '@/types/rocket'

// The `lldev` host serves the same data as production with a far higher rate limit.
const BASE_URL = 'https://lldev.thespacedevs.com/2.2.0/config/launcher'

/** Thrown when the API answers with an error status, such as 404 or 429. */
export class ApiError extends Error {
  status: number

  constructor (status: number) {
    super(`Request failed with status ${status}`)
    this.name = 'ApiError'
    this.status = status
  }
}

/**
 * Fetches all SpaceX rockets.
 * `mode=detailed` adds the description; `limit=20` returns all 13 rockets in one page.
 */
export async function fetchRockets (signal?: AbortSignal): Promise<Rocket[]> {
  const page = await getJson<ApiLauncherPage>(
    `${BASE_URL}/?manufacturer__name=SpaceX&mode=detailed&limit=20`,
    signal,
  )
  return page.results.map(toRocket)
}

/** Fetches one rocket by its API ID. */
export async function fetchRocket (id: string, signal?: AbortSignal): Promise<Rocket> {
  const launcher = await getJson<ApiLauncher>(`${BASE_URL}/${encodeURIComponent(id)}/`, signal)
  return toRocket(launcher)
}

/** Turns any error from these functions into a message for the user. */
export function errorMessage (error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 404) {
      return 'This rocket was not found.'
    }
    if (error.status === 429) {
      return 'Too many requests to the rocket API. Please wait a moment and try again.'
    }
    return `The rocket API returned an error (status ${error.status}).`
  }
  // fetch rejects with a TypeError when the network is down or the request is blocked.
  return 'Could not reach the rocket API. Check your connection and try again.'
}

/** Converts the API's launcher into a `Rocket`, keeping missing values as `null`. */
export function toRocket (launcher: ApiLauncher): Rocket {
  return {
    id: String(launcher.id),
    name: textOrNull(launcher.full_name) ?? textOrNull(launcher.name) ?? 'Unnamed rocket',
    family: textOrNull(launcher.family),
    description: textOrNull(launcher.description),
    imageUrl: textOrNull(launcher.image_url),
    costPerLaunch: numberOrNull(launcher.launch_cost),
    country: textOrNull(launcher.manufacturer?.country_code),
    firstFlight: textOrNull(launcher.maiden_flight),
  }
}

async function getJson<T> (url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal })
  if (!response.ok) {
    throw new ApiError(response.status)
  }
  return await response.json() as T
}

/** Empty or blank text counts as missing. */
function textOrNull (value: string | null | undefined): string | null {
  const text = value?.trim()
  return text ? text : null
}

/** The API sends the cost as text, such as `"52000000"`. */
function numberOrNull (value: string | null | undefined): number | null {
  const text = textOrNull(value)
  if (text === null) {
    return null
  }
  const number = Number(text)
  return Number.isFinite(number) ? number : null
}
