import { reactive } from 'vue'

const API_URL = 'https://lldev.thespacedevs.com/2.2.0/config/launcher/'
const LIST_URL = `${API_URL}?manufacturer__name=SpaceX&mode=detailed&limit=20`

export type Rocket = {
  id: string
  name: string
  imageUrl: string | null
  description: string | null
  launchCost: number | string | null
  country: string | null
  firstFlight: string | null
}

export type NewRocket = Omit<Rocket, 'id'>

type ApiRocket = {
  id?: number | string
  full_name?: string | null
  image_url?: string | null
  description?: string | null
  launch_cost?: number | string | null
  maiden_flight?: string | null
  manufacturer?: { country_code?: string | null } | null
}

type ApiResponse = { results?: ApiRocket[] }

export const rockets = reactive({
  items: [] as Rocket[],
  loading: false,
  error: '',
  loaded: false,
})

function mapRocket (item: ApiRocket): Rocket {
  return {
    id: String(item.id ?? ''),
    name: item.full_name?.trim() || 'Unnamed rocket',
    imageUrl: item.image_url || null,
    description: item.description || null,
    launchCost: item.launch_cost ?? null,
    country: item.manufacturer?.country_code || null,
    firstFlight: item.maiden_flight || null,
  }
}

async function readResponse (response: Response) {
  if (!response.ok) {
    throw new Error(`The SpaceX fleet could not be loaded (HTTP ${response.status}).`)
  }
  return response
}

export async function fetchRockets (force = false) {
  if (rockets.loading) return
  if (rockets.loaded && !force) return

  rockets.loading = true
  rockets.error = ''

  try {
    const response = await readResponse(await fetch(LIST_URL))
    const data = await response.json() as ApiResponse
    if (!Array.isArray(data.results)) {
      throw new Error('The rocket service returned an unexpected response.')
    }

    const localRockets = rockets.items.filter(rocket => rocket.id.startsWith('local-'))
    rockets.items = [...data.results.map(mapRocket), ...localRockets]
    rockets.loaded = true
  } catch (error) {
    rockets.error = error instanceof Error ? error.message : 'An unexpected error occurred while loading rockets.'
  } finally {
    rockets.loading = false
  }
}

export async function fetchRocket (id: string): Promise<Rocket> {
  const response = await readResponse(await fetch(`${API_URL}${encodeURIComponent(id)}/?mode=detailed`))
  const item = await response.json() as ApiRocket
  if (item.id === undefined) {
    throw new Error('The rocket service returned an unexpected response.')
  }
  return mapRocket(item)
}

export function addRocket (rocket: NewRocket) {
  rockets.items.unshift({ ...rocket, id: `local-${Date.now()}` })
}
