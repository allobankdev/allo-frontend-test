/**
 * services/rocketApi.ts
 *
 * The only module that talks HTTP. It returns domain models, never raw
 * payloads, so the store and components stay unaware of Launch Library 2.
 */

import { mapRocket, type Rocket, type RocketApiResponse } from '@/types/rocket'

/**
 * `lldev` is the development host. It serves the same data as
 * `ll.thespacedevs.com` under a far more generous rate limit.
 */
const BASE_URL = 'https://lldev.thespacedevs.com/2.2.0'

/**
 * `mode=detailed` is required — without it the response omits `description`
 * and `launch_cost`. `limit=20` fits all 13 SpaceX rockets in one page, so no
 * pagination is needed.
 */
const LIST_QUERY = 'manufacturer__name=SpaceX&mode=detailed&limit=20'

/** Shape of the paginated list envelope LL2 wraps results in. */
interface RocketListResponse {
  results?: RocketApiResponse[]
}

/** Raised for any failed request so callers have one error type to handle. */
export class RocketApiError extends Error {
  constructor (message: string, readonly cause?: unknown) {
    super(message)
    this.name = 'RocketApiError'
  }
}

/**
 * Performs the request and parses JSON, translating both network and
 * HTTP-status failures into `RocketApiError`.
 *
 * The upstream host sits behind Cloudflare and intermittently returns 5xx,
 * so a failure here is expected rather than exceptional — it is what the
 * retry button in the UI recovers from.
 */
async function request<T> (url: string): Promise<T> {
  let response: Response

  try {
    response = await fetch(url)
  } catch (error) {
    throw new RocketApiError(
      'Could not reach the rocket service. Check your connection and try again.',
      error,
    )
  }

  if (!response.ok) {
    throw new RocketApiError(
      `The rocket service responded with an error (${response.status}).`,
    )
  }

  try {
    return await response.json() as T
  } catch (error) {
    throw new RocketApiError('The rocket service returned an unreadable response.', error)
  }
}

/** Fetches every SpaceX rocket. */
export async function fetchRockets (): Promise<Rocket[]> {
  const data = await request<RocketListResponse>(
    `${BASE_URL}/config/launcher/?${LIST_QUERY}`,
  )

  return (data.results ?? []).map(mapRocket)
}

/** Fetches a single rocket by its upstream id. */
export async function fetchRocket (id: number): Promise<Rocket> {
  const data = await request<RocketApiResponse>(
    `${BASE_URL}/config/launcher/${id}/?mode=detailed`,
  )

  return mapRocket(data)
}
