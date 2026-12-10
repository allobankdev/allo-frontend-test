export interface RocketManufacturer {
  country_code: string | null
}

export interface Rocket {
  id: string
  full_name: string
  description: string | null
  image_url: string | null
  launch_cost: number | null
  maiden_flight: string | null
  manufacturer: RocketManufacturer | null
  isCustom: boolean
}

export interface NewRocket {
  full_name: string
  description: string
  image_url: string | null
  launch_cost: number | null
  country_code: string
  maiden_flight: string | null
}
