export interface ApiManufacturer {
  id: number
  name: string
  country_code?: string | null
}

export interface ApiLauncherConfig {
  id: number
  name: string
  full_name?: string | null
  description?: string | null
  image_url?: string | null
  launch_cost?: string | number | null
  maiden_flight?: string | null
  manufacturer?: ApiManufacturer | null
}

export interface ApiLauncherListResponse {
  count: number
  next: string | null
  previous: string | null
  results: ApiLauncherConfig[]
}

export interface Rocket {
  id: string
  name: string
  description: string | null
  imageUrl: string | null
  launchCost: string | number | null
  country: string | null
  firstFlight: string | null
  isLocal?: boolean
}

export interface NewRocketInput {
  name: string
  description: string
  imageUrl?: string
  launchCost?: number | null
  country?: string
  firstFlight?: string
}

export type AsyncStatus = 'idle' | 'loading' | 'success' | 'error'
