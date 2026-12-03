import type {
  LL2LauncherConfig,
  LL2LauncherListResponse,
  Rocket,
} from '@/types/rocket'
import {
  formatRocketName,
  normalizeOptionalString,
  parseLaunchCost,
} from '@/utils/formatters'

const API_BASE_URL = 'https://lldev.thespacedevs.com/2.2.0/config/launcher'

export class ApiError extends Error {
  readonly status?: number

  constructor (message: string, status?: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export function mapLauncherToRocket (item: LL2LauncherConfig): Rocket {
  const resolvedName = normalizeOptionalString(item.full_name) ?? normalizeOptionalString(item.name)

  return {
    id: String(item.id),
    name: formatRocketName(resolvedName),
    description: normalizeOptionalString(item.description),
    imageUrl: normalizeOptionalString(item.image_url),
    launchCost: parseLaunchCost(item.launch_cost),
    country: normalizeOptionalString(item.manufacturer?.country_code),
    firstFlight: normalizeOptionalString(item.maiden_flight),
    family: normalizeOptionalString(item.family),
    active: typeof item.active === 'boolean' ? item.active : null,
    reusable: typeof item.reusable === 'boolean' ? item.reusable : null,
    manufacturerName: normalizeOptionalString(item.manufacturer?.name),
    length: typeof item.length === 'number' && Number.isFinite(item.length) ? item.length : null,
    diameter: typeof item.diameter === 'number' && Number.isFinite(item.diameter) ? item.diameter : null,
    launchMass: typeof item.launch_mass === 'number' && Number.isFinite(item.launch_mass) ? item.launch_mass : null,
    totalLaunchCount: typeof item.total_launch_count === 'number' && Number.isFinite(item.total_launch_count)
      ? item.total_launch_count
      : null,
    infoUrl: normalizeOptionalString(item.info_url),
    wikiUrl: normalizeOptionalString(item.wiki_url),
    isCustom: false,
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
    throw new ApiError('Unable to reach Launch Library API. Please check your connection and try again.')
  }

  if (!response.ok) {
    if (response.status === 404) {
      throw new ApiError('Rocket not found.', 404)
    }
    if (response.status === 429) {
      throw new ApiError('API rate limit reached. Please wait a moment and retry.', 429)
    }
    throw new ApiError(`Failed to fetch rocket data (HTTP ${response.status}).`, response.status)
  }

  return response.json() as Promise<T>
}

export async function fetchSpaceXRockets (signal?: AbortSignal): Promise<Rocket[]> {
  const params = new URLSearchParams({
    manufacturer__name: 'SpaceX',
    mode: 'detailed',
    limit: '20',
  })

  const data = await requestJson<LL2LauncherListResponse>(`${API_BASE_URL}/?${params.toString()}`, signal)
  const results = Array.isArray(data.results) ? data.results : []

  return results.map(mapLauncherToRocket)
}

export async function fetchRocketDetail (id: string, signal?: AbortSignal): Promise<Rocket> {
  const encodedId = encodeURIComponent(id.trim())
  const data = await requestJson<LL2LauncherConfig>(`${API_BASE_URL}/${encodedId}/`, signal)

  return mapLauncherToRocket(data)
}
