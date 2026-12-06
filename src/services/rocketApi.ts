import { mapApiRocketToRocket, type Rocket, type RocketApiItem, type RocketListApiResponse } from '@/types/rocket'

const BASE_URL = 'https://lldev.thespacedevs.com/2.2.0/config/launcher'

async function parseErrorMessage (response: Response): Promise<string> {
  if (response.status === 429) {
    return 'API rate limit reached. Please wait a moment and try again.'
  }
  try {
    const body = await response.json()
    if (body?.detail) {
      return String(body.detail)
    }
  } catch {
    // Ignore non-JSON error bodies
  }
  return `Request failed with status ${response.status} (${response.statusText || 'Unknown error'})`
}

export async function fetchSpaceXRockets (): Promise<Rocket[]> {
  const url = `${BASE_URL}/?manufacturer__name=SpaceX&mode=detailed&limit=20`
  const response = await fetch(url, {
    headers: {
      Accept: 'application/json',
    },
  })

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response))
  }

  const data: RocketListApiResponse = await response.json()
  return (data.results ?? []).map(mapApiRocketToRocket)
}

export async function fetchRocketById (id: number): Promise<Rocket> {
  const url = `${BASE_URL}/${id}/`
  const response = await fetch(url, {
    headers: {
      Accept: 'application/json',
    },
  })

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response))
  }

  const data: RocketApiItem = await response.json()
  return mapApiRocketToRocket(data)
}
