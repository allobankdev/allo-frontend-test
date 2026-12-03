import type { RocketDetail } from '@/types/rocket'

const BASE = 'https://lldev.thespacedevs.com/2.2.0/config/launcher/'

interface ApiRocket {
  id: number
  name: string
  description?: string | null
  image_url?: string | null
  launch_cost?: string | number | null
  maiden_flight?: string | null
  manufacturer?: {
    name?: string | null
    country_code?: string | null
  } | null
}

interface ApiRocketList {
  results: ApiRocket[]
}

function toRocket (rocket: ApiRocket): RocketDetail {
  const cost = rocket.launch_cost == null ? undefined : Number(rocket.launch_cost)

  return {
    id: rocket.id,
    name: rocket.name,
    description: rocket.description ?? undefined,
    imageUrl: rocket.image_url ?? undefined,
    costPerLaunch: cost !== undefined && Number.isFinite(cost) ? cost : undefined,
    firstFlight: rocket.maiden_flight ?? undefined,
    manufacturer: rocket.manufacturer?.name ?? undefined,
    country: rocket.manufacturer?.country_code ?? undefined,
  }
}

export async function fetchRockets (): Promise<RocketDetail[]> {
  const res = await fetch(`${BASE}?manufacturer__name=SpaceX&mode=detailed&limit=20`)
  if (!res.ok) throw new Error(res.status === 429 ? 'Too many requests. Wait a bit and retry.' : `Server answered ${res.status}.`)
  const data: ApiRocketList = await res.json()
  if (!Array.isArray(data.results)) throw new Error('The rocket service returned an invalid list.')
  return data.results.map(toRocket)
}

export async function fetchRocket (id: number): Promise<RocketDetail> {
  const res = await fetch(`${BASE}${id}/`)
  if (!res.ok) throw new Error(res.status === 429 ? 'Too many requests. Wait a bit and retry.' : `Server answered ${res.status}.`)
  const data: ApiRocket = await res.json()
  return toRocket(data)
}