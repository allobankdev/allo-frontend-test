export interface RocketManufacturerApi {
  id?: number
  name?: string | null
  country_code?: string | null
}

export interface RocketApiItem {
  id: number
  name?: string | null
  full_name?: string | null
  description?: string | null
  image_url?: string | null
  launch_cost?: string | number | null
  maiden_flight?: string | null
  manufacturer?: RocketManufacturerApi | null
}

export interface RocketListApiResponse {
  count: number
  next: string | null
  previous: string | null
  results: RocketApiItem[]
}

export interface Rocket {
  id: number
  fullName: string
  description: string | null
  imageUrl: string | null
  launchCost: string | null
  country: string | null
  maidenFlight: string | null
  isCustom?: boolean
}

export interface CreateRocketInput {
  fullName: string
  description: string
  imageUrl: string
  launchCost: string
  country: string
  maidenFlight: string
}

export type RequestStatus = 'idle' | 'loading' | 'success' | 'error'

export type DataFilter = 'all' | 'has_cost' | 'has_flight' | 'custom_only'

export function mapApiRocketToRocket (item: RocketApiItem): Rocket {
  const fullName = item.full_name?.trim() || item.name?.trim() || `Rocket #${item.id}`
  const description = item.description?.trim() || null
  const imageUrl = item.image_url?.trim() || null
  const launchCost = item.launch_cost !== null && item.launch_cost !== undefined && String(item.launch_cost).trim() !== ''
    ? String(item.launch_cost).trim()
    : null
  const country = item.manufacturer?.country_code?.trim() || null
  const maidenFlight = item.maiden_flight?.trim() || null

  return {
    id: item.id,
    fullName,
    description,
    imageUrl,
    launchCost,
    country,
    maidenFlight,
    isCustom: false,
  }
}
