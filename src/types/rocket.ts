export type RocketId = number | string

export interface RocketManufacturer {
  id?: number
  name?: string | null
  country_code?: string | null
  abbrev?: string | null
  logo_url?: string | null
}

export interface Rocket {
  id: RocketId
  name?: string | null
  full_name: string | null
  description: string | null
  image_url: string | null
  launch_cost: string | number | null
  maiden_flight: string | null
  manufacturer?: RocketManufacturer | null
  family?: string | null
  variant?: string | null
  active?: boolean | null
  reusable?: boolean | null
  length?: number | null
  diameter?: number | null
  launch_mass?: number | null
  leo_capacity?: number | null
  gto_capacity?: number | null
  total_launch_count?: number | null
  successful_launches?: number | null
  failed_launches?: number | null
  wiki_url?: string | null
  info_url?: string | null
  isCustom?: boolean
}

export interface RocketListResponse {
  count: number
  next: string | null
  previous: string | null
  results: Rocket[]
}

export interface NewRocketInput {
  full_name: string
  description: string
  image_url?: string | null
  launch_cost?: string | number | null
  country_code?: string | null
  maiden_flight?: string | null
  family?: string | null
  variant?: string | null
  active?: boolean
  reusable?: boolean
}

export type RocketStatusFilter = 'all' | 'active' | 'retired'

export interface RocketFilters {
  search: string
  family: string
  status: RocketStatusFilter
  reusableOnly: boolean
}
