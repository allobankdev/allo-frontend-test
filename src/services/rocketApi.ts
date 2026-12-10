import axios from 'axios'
import type { Rocket } from '@/types/rocket'

const api = axios.create({
  baseURL: 'https://lldev.thespacedevs.com/2.2.0',
  timeout: 15000,
})

interface ApiRocket {
  id: number
  full_name: string
  description: string | null
  image_url: string | null
  launch_cost: string | number | null
  maiden_flight: string | null
  manufacturer: { country_code: string | null } | null
}

interface RocketListResponse {
  count: number
  results: ApiRocket[]
}

function normalizeCost(value: string | number | null): number | null {
  if (value === null || value === '') {
    return null
  }

  const amount = Number(value)
  return Number.isFinite(amount) ? amount : null
}

function normalizeRocket(raw: ApiRocket): Rocket {
  return {
    id: String(raw.id),
    full_name: raw.full_name,
    description: raw.description,
    image_url: raw.image_url,
    launch_cost: normalizeCost(raw.launch_cost),
    maiden_flight: raw.maiden_flight,
    manufacturer: raw.manufacturer
      ? { country_code: raw.manufacturer.country_code }
      : null,
    isCustom: false,
  }
}

export async function getSpaceXRockets(): Promise<Rocket[]> {
  const { data } = await api.get<RocketListResponse>('/config/launcher/', {
    params: {
      manufacturer__name: 'SpaceX',
      mode: 'detailed',
      limit: 20,
    },
  })

  return data.results.map(normalizeRocket)
}

export async function getRocketById(id: string): Promise<Rocket> {
  const { data } = await api.get<ApiRocket>(`/config/launcher/${encodeURIComponent(id)}/`)
  return normalizeRocket(data)
}

export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (error.code === 'ECONNABORTED') {
      return 'The request timed out. Please try again.'
    }

    if (error.response) {
      return `The server responded with status ${error.response.status}. Please try again.`
    }

    return 'Unable to reach the API. Check your connection and try again.'
  }

  return 'Something went wrong while loading data. Please try again.'
}
