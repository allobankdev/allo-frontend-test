import type {
  LauncherApiItem,
  LauncherListApiResponse,
  Rocket,
} from '@/types/rocket'
import { normalizeOptionalText, parseLaunchCost } from '@/utils/formatters'

const API_BASE_URL = 'https://lldev.thespacedevs.com/2.2.0/config/launcher'

export const ROCKET_LIST_ENDPOINT = `${API_BASE_URL}/?manufacturer__name=SpaceX&mode=detailed&limit=20`

export function mapLauncherToRocket (item: LauncherApiItem): Rocket {
  const name = normalizeOptionalText(item.name) ?? 'Unnamed Rocket'
  const fullName = normalizeOptionalText(item.full_name) ?? name

  return {
    id: item.id,
    name,
    fullName,
    description: normalizeOptionalText(item.description),
    imageUrl: normalizeOptionalText(item.image_url),
    launchCost: parseLaunchCost(item.launch_cost),
    country: normalizeOptionalText(item.manufacturer?.country_code),
    firstFlight: normalizeOptionalText(item.maiden_flight),
    active: typeof item.active === 'boolean' ? item.active : null,
    reusable: typeof item.reusable === 'boolean' ? item.reusable : null,
    family: normalizeOptionalText(item.family),
    variant: normalizeOptionalText(item.variant),
    manufacturerName: normalizeOptionalText(item.manufacturer?.name),
    totalLaunchCount: typeof item.total_launch_count === 'number' ? item.total_launch_count : null,
    successfulLaunches: typeof item.successful_launches === 'number' ? item.successful_launches : null,
    length: typeof item.length === 'number' ? item.length : null,
    diameter: typeof item.diameter === 'number' ? item.diameter : null,
    infoUrl: normalizeOptionalText(item.info_url),
    wikiUrl: normalizeOptionalText(item.wiki_url),
    isLocal: false,
  }
}

async function fetchJson<T> (url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, {
    headers: {
      Accept: 'application/json',
    },
    signal,
  })

  if (!response.ok) {
    if (response.status === 429) {
      throw new Error('API rate limit reached. Please wait a moment and try again.')
    }
    if (response.status === 404) {
      throw new Error('Rocket not found.')
    }
    throw new Error(`Failed to fetch rocket data (HTTP ${response.status}).`)
  }

  return response.json() as Promise<T>
}

export async function fetchSpaceXRockets (signal?: AbortSignal): Promise<Rocket[]> {
  const data = await fetchJson<LauncherListApiResponse>(ROCKET_LIST_ENDPOINT, signal)
  if (!Array.isArray(data.results)) {
    throw new Error('Unexpected API response format.')
  }
  return data.results.map(mapLauncherToRocket)
}

export async function fetchRocketDetail (id: number, signal?: AbortSignal): Promise<Rocket> {
  const data = await fetchJson<LauncherApiItem>(`${API_BASE_URL}/${id}/`, signal)
  return mapLauncherToRocket(data)
}
