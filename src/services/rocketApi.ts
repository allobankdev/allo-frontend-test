import type {
  ApiLauncherConfig,
  ApiLauncherListResponse,
  Rocket,
} from '@/types/rocket'

const DEFAULT_API_BASE_URL = 'https://lldev.thespacedevs.com/2.2.0'
const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') ||
  DEFAULT_API_BASE_URL

export class RocketApiError extends Error {
  status?: number

  constructor (message: string, status?: number) {
    super(message)
    this.name = 'RocketApiError'
    this.status = status
  }
}

export function isAbortError (err: unknown): boolean {
  return err instanceof DOMException && err.name === 'AbortError'
}

export function normalizeRocket (raw: ApiLauncherConfig): Rocket {
  return {
    id: String(raw.id),
    name: raw.full_name?.trim() || raw.name?.trim() || 'Unnamed Rocket',
    description: raw.description?.trim() || null,
    imageUrl: raw.image_url?.trim() || null,
    launchCost: raw.launch_cost ?? null,
    country: raw.manufacturer?.country_code?.trim() || null,
    firstFlight: raw.maiden_flight?.trim() || null,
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
  } catch (err) {
    if (isAbortError(err)) {
      throw err
    }
    throw new RocketApiError(
      'Unable to reach the SpaceX rockets service. Please check your connection and try again.'
    )
  }

  if (!response.ok) {
    if (response.status === 404) {
      throw new RocketApiError('Rocket not found.', 404)
    }
    if (response.status === 429) {
      throw new RocketApiError(
        'API rate limit reached. Please wait a moment and try again.',
        429
      )
    }
    throw new RocketApiError(
      `Failed to load rocket data (HTTP ${response.status}).`,
      response.status
    )
  }

  return (await response.json()) as T
}

export async function fetchRockets (signal?: AbortSignal): Promise<Rocket[]> {
  const url = `${API_BASE_URL}/config/launcher/?manufacturer__name=SpaceX&mode=detailed&limit=20`
  const data = await requestJson<ApiLauncherListResponse>(url, signal)
  return (data.results ?? []).map(normalizeRocket)
}

export async function fetchRocketById (
  id: string,
  signal?: AbortSignal
): Promise<Rocket> {
  const url = `${API_BASE_URL}/config/launcher/${encodeURIComponent(id)}/`
  const data = await requestJson<ApiLauncherConfig>(url, signal)
  return normalizeRocket(data)
}
