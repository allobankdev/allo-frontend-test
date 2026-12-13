import type { Rocket, RocketListResponse } from '@/types/rocket'

const BASE_URL = 'https://lldev.thespacedevs.com/2.2.0/config/launcher'

export async function fetchSpaceXRockets(): Promise<Rocket[]> {
  const response = await fetch(
    `${BASE_URL}/?manufacturer__name=SpaceX&mode=detailed&limit=20`
  )

  if (!response.ok) {
    throw new Error(`Failed to fetch rockets (status ${response.status})`)
  }

  const data: RocketListResponse = await response.json()
  return data.results ?? []
}

export async function fetchRocketDetail(id: number | string): Promise<Rocket> {
  const response = await fetch(`${BASE_URL}/${id}/`)

  if (!response.ok) {
    throw new Error(`Failed to fetch rocket detail (status ${response.status})`)
  }

  return await response.json()
}