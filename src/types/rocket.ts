export type AsyncStatus = 'idle' | 'loading' | 'success' | 'error'

export interface RocketManufacturerApi {
  id?: number
  name?: string | null
  country_code?: string | null
}

export interface RocketApiItem {
  id: number
  full_name?: string | null
  name?: string | null
  description?: string | null
  image_url?: string | null
  launch_cost?: number | string | null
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
  id: string
  fullName: string
  description: string | null
  imageUrl: string | null
  launchCost: number | null
  countryCode: string | null
  maidenFlight: string | null
  isLocal: boolean
}

export interface NewRocketPayload {
  fullName: string
  description: string
  imageUrl: string | null
  launchCost: number | null
  countryCode: string | null
  maidenFlight: string | null
}
