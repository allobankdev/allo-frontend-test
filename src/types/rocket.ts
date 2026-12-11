export interface Manufacturer {
  id?: number
  name?: string | null
  country_code?: string | null
}

export interface Rocket {
  id: number | string
  name?: string | null
  full_name?: string | null
  description?: string | null
  image_url?: string | null
  launch_cost?: string | number | null
  maiden_flight?: string | null
  manufacturer?: Manufacturer | null
}

export interface RocketListResponse {
  count: number
  next: string | null
  previous: string | null
  results: Rocket[]
}