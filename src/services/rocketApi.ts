import type { Rocket, RocketApiItem, RocketListApiResponse } from '@/types/rocket'

const API_BASE_URL = 'https://lldev.thespacedevs.com/2.2.0/config/launcher'

function parseLaunchCost (raw: number | string | null | undefined): number | null {
  if (raw === null || raw === undefined || raw === '') {
    return null
  }
  const numeric = typeof raw === 'number' ? raw : Number(raw)
  return Number.isFinite(numeric) ? numeric : null
}

export function mapApiRocket (item: RocketApiItem): Rocket {
  const resolvedName = item.full_name?.trim() || item.name?.trim() || `Rocket #${item.id}`
  return {
    id: String(item.id),
    fullName: resolvedName,
    description: item.description?.trim() || null,
    imageUrl: item.image_url?.trim() || null,
    launchCost: parseLaunchCost(item.launch_cost),
    countryCode: item.manufacturer?.country_code?.trim() || null,
    maidenFlight: item.maiden_flight?.trim() || null,
    isLocal: false,
  }
}

async function fetchJson<T> (url: string): Promise<T> {
  const response = await fetch(url, {
    headers: {
      Accept: 'application/json',
    },
  })

  if (!response.ok) {
    if (response.status === 429) {
      throw new Error('API rate limit reached. Please wait a moment and click Retry.')
    }
    throw new Error(`Failed to fetch rocket data (HTTP ${response.status}).`)
  }

  return (await response.json()) as T
}

export async function fetchSpaceXRockets (): Promise<Rocket[]> {
  const url = `${API_BASE_URL}/?manufacturer__name=SpaceX&mode=detailed&limit=20`
  const data = await fetchJson<RocketListApiResponse>(url)
  return (data.results ?? []).map(mapApiRocket)
}

export async function fetchRocketById (id: string): Promise<Rocket> {
  const url = `${API_BASE_URL}/${encodeURIComponent(id)}/`
  const data = await fetchJson<RocketApiItem>(url)
  return mapApiRocket(data)
}
