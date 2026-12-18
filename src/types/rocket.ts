
export interface RocketManufacturer {
  name: string | null
  country_code: string | null
}

export interface Rocket {
  id: number
  full_name: string | null
  description: string | null
  image_url: string | null
  launch_cost: string | number | null
  maiden_flight: string | null
  manufacturer: RocketManufacturer | null
}

export interface RocketApiResponse {
  count: number
  next: string | null
  previous: string | null
  results: Rocket[]
}

export interface CreateRocketPayload {
  full_name: string
  description: string
  image_url?: string
  launch_cost?:number | null
  maiden_flight?: string | null
  manufacturer?: RocketManufacturer | null
}
