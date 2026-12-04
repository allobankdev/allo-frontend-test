import type { Rocket } from '@/types/rocket'

const BASE_URL = 'https://lldev.thespacedevs.com/2.2.0/config/launcher'

export class NotFoundError extends Error {
  constructor () {
    super('Rocket not found')
    this.name = 'NotFoundError'
  }
}

interface ApiRocket {
  id: number
  full_name: string | null
  name: string | null
  description: string | null
  image_url: string | null
  launch_cost: string | null
  maiden_flight: string | null
  active: boolean | null
  manufacturer: { country_code: string | null } | null
}

interface ApiListResponse {
  results: ApiRocket[]
}

function toRocket (raw: ApiRocket): Rocket {
  const cost = raw.launch_cost ? Number(raw.launch_cost) : NaN
  return {
    id: String(raw.id),
    name: raw.full_name || raw.name || 'Unnamed rocket',
    description: raw.description || null,
    imageUrl: raw.image_url || null,
    launchCost: Number.isFinite(cost) ? cost : null,
    country: raw.manufacturer?.country_code || null,
    maidenFlight: raw.maiden_flight || null,
    active: raw.active ?? null,
    isLocal: false,
  }
}

async function request<T> (url: string): Promise<T> {
  const response = await fetch(url)
  if (response.status === 404) {
    throw new NotFoundError()
  }
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`)
  }
  return response.json() as Promise<T>
}

export async function fetchRockets (): Promise<Rocket[]> {
  const query = new URLSearchParams({
    manufacturer__name: 'SpaceX',
    mode: 'detailed',
    limit: '20',
  })
  const data = await request<ApiListResponse>(`${BASE_URL}/?${query}`)
  return data.results.map(toRocket)
}

export async function fetchRocket (id: string): Promise<Rocket> {
  return toRocket(await request<ApiRocket>(`${BASE_URL}/${encodeURIComponent(id)}/`))
}
