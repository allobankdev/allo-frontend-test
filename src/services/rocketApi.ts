import type { Rocket, RocketListResponse } from '@/types/rocket'

export const LL2_API_BASE_URL = 'https://lldev.thespacedevs.com/2.2.0'
export const SPACEX_ROCKETS_LIST_URL =
  `${LL2_API_BASE_URL}/config/launcher/?manufacturer__name=SpaceX&mode=detailed&limit=20`

/** Error thrown when Launch Library 2 API requests fail or return unexpected payloads. */
export class RocketApiError extends Error {
  readonly status?: number

  constructor (message: string, status?: number) {
    super(message)
    this.name = 'RocketApiError'
    this.status = status
  }
}

async function requestJson<T> (url: string, signal?: AbortSignal): Promise<T> {
  let response: Response
  try {
    response = await fetch(url, {
      headers: {
        Accept: 'application/json',
      },
      signal,
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error
    }
    throw new RocketApiError(
      'Unable to reach the Launch Library API. Please check your connection and try again.',
    )
  }

  if (!response.ok) {
    if (response.status === 404) {
      throw new RocketApiError('Rocket not found.', 404)
    }
    if (response.status === 429) {
      throw new RocketApiError(
        'API rate limit reached. Please wait a moment before retrying.',
        429,
      )
    }
    throw new RocketApiError(
      `Failed to load rocket data (HTTP ${response.status}).`,
      response.status,
    )
  }

  return (await response.json()) as T
}

/** Fetch all SpaceX launcher configurations using Launch Library 2 v2.2.0. */
export async function fetchSpaceXRockets (signal?: AbortSignal): Promise<Rocket[]> {
  const payload = await requestJson<RocketListResponse>(SPACEX_ROCKETS_LIST_URL, signal)
  if (!payload || !Array.isArray(payload.results)) {
    throw new RocketApiError('Received an unexpected response format from the rocket API.')
  }
  return payload.results
}

/** Fetch a single SpaceX launcher configuration by ID using Launch Library 2 v2.2.0. */
export async function fetchRocketById (
  id: string | number,
  signal?: AbortSignal,
): Promise<Rocket> {
  const encodedId = encodeURIComponent(String(id))
  const url = `${LL2_API_BASE_URL}/config/launcher/${encodedId}/`
  const rocket = await requestJson<Rocket>(url, signal)
  if (!rocket || rocket.id === undefined || rocket.id === null) {
    throw new RocketApiError('Received an unexpected rocket detail payload.')
  }
  return rocket
}
