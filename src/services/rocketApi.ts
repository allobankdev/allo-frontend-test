import type { Rocket } from '@/types/rocket'

const BASE_URL = 'https://lldev.thespacedevs.com/2.2.0/config/launcher'

interface RawRocket {
  id: number
  full_name: string | null
  name: string | null
  description: string | null
  image_url: string | null
  launch_cost: string | number | null
  maiden_flight: string | null
  manufacturer: { country_code: string | null } | null
}

interface RawListResponse {
  results: RawRocket[]
}

function toNumberOrNull(value: string | number | null | undefined): number | null {
  if (value === null || value === undefined || value === '') return null
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

// All "missing data" handling lives here, so components only see clean nulls.
function mapRocket(raw: RawRocket): Rocket {
  return {
    id: String(raw.id),
    name: raw.full_name || raw.name || 'Unnamed rocket',
    description: raw.description || null,
    imageUrl: raw.image_url || null,
    launchCost: toNumberOrNull(raw.launch_cost),
    country: raw.manufacturer?.country_code || null,
    firstFlight: raw.maiden_flight || null,
    isLocal: false,
  }
}

async function request<T>(url: string): Promise<T> {
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`)
  }
  return response.json() as Promise<T>
}

export async function fetchRockets(): Promise<Rocket[]> {
  const data = await request<RawListResponse>(
    `${BASE_URL}/?manufacturer__name=SpaceX&mode=detailed&limit=20`,
  )
  return data.results.map(mapRocket)
}

export async function fetchRocketById(id: string): Promise<Rocket> {
  const data = await request<RawRocket>(`${BASE_URL}/${id}/`)
  return mapRocket(data)
}