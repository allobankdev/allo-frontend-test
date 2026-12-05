import { api } from './http'
import type { ApiRocket, ApiRocketList, Rocket } from '@/types/rocket'

const BASE_URL = 'https://lldev.thespacedevs.com/2.2.0/config/launcher/'

function parseCost(value: ApiRocket['launch_cost']): number | null {
  if (value == null || value === '') return null
  const n = Number(value)
  return Number.isFinite(n) ? n : null
}

export function toRocket(raw: ApiRocket): Rocket {
  return {
    id: String(raw.id),
    name: raw.full_name?.trim() || 'Unnamed rocket',
    description: raw.description?.trim() || '',
    imageUrl: raw.image_url || null,
    launchCost: parseCost(raw.launch_cost),
    country: raw.manufacturer?.country_code || null,
    firstFlight: raw.maiden_flight || null,
  }
}

export async function fetchRockets(): Promise<Rocket[]> {
  const params = new URLSearchParams({
    manufacturer__name: 'SpaceX',
    mode: 'detailed',
    limit: '20',
  })
  const data = await api<ApiRocketList>(`${BASE_URL}?${params}`)
  return data.results.map(toRocket)
}

export async function fetchRocket(id: string): Promise<Rocket> {
  const data = await api<ApiRocket>(`${BASE_URL}${encodeURIComponent(id)}/?mode=detailed`)
  return toRocket(data)
}