import type {
  Rocket,
  RocketListResponse,
} from '@/types/rocket'

const BASE_URL =
  'https://lldev.thespacedevs.com/2.2.0/config/launcher/'

async function request<T>(url: string): Promise<T> {
  const response = await fetch(url)

  if (!response.ok) {
    throw new Error(
      `Failed to fetch rocket data. HTTP ${response.status}`
    )
  }

  return await response.json() as T
}

export async function fetchRockets(): Promise<Rocket[]> {
  const params = new URLSearchParams({
    manufacturer__name: 'SpaceX',
    mode: 'detailed',
    limit: '20',
  })

  const data = await request<RocketListResponse>(
    `${BASE_URL}?${params.toString()}`
  )

  if (!Array.isArray(data.results)) {
    throw new Error('Invalid rocket list response')
  }

  return data.results
}

export async function fetchRocketById(
  id: number
): Promise<Rocket> {
  return await request<Rocket>(
    `${BASE_URL}${id}/`
  )
}