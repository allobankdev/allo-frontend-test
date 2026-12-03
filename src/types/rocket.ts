export type RequestStatus = 'idle' | 'loading' | 'success' | 'error'

export interface LL2Manufacturer {
  id: number
  name: string
  country_code?: string | null
  abbrev?: string | null
  type?: string | null
}

export interface LL2LauncherConfig {
  id: number
  url: string
  name: string
  full_name: string | null
  description: string | null
  family: string | null
  variant: string | null
  active: boolean | null
  reusable: boolean | null
  image_url: string | null
  launch_cost: string | number | null
  maiden_flight: string | null
  manufacturer: LL2Manufacturer | null
  length?: number | null
  diameter?: number | null
  launch_mass?: number | null
  leo_capacity?: number | null
  gto_capacity?: number | null
  total_launch_count?: number | null
  successful_launches?: number | null
  info_url?: string | null
  wiki_url?: string | null
}

export interface LL2LauncherListResponse {
  count: number
  next: string | null
  previous: string | null
  results: LL2LauncherConfig[]
}

export interface Rocket {
  id: string
  name: string
  description: string | null
  imageUrl: string | null
  launchCost: number | null
  country: string | null
  firstFlight: string | null
  family: string | null
  active: boolean | null
  reusable: boolean | null
  manufacturerName: string | null
  length: number | null
  diameter: number | null
  launchMass: number | null
  totalLaunchCount: number | null
  infoUrl: string | null
  wikiUrl: string | null
  isCustom: boolean
}

export interface CreateRocketInput {
  name: string
  description?: string
  imageUrl?: string
  launchCost?: number | null
  country?: string
  firstFlight?: string
  family?: string
  active?: boolean
}

export type RocketStatusFilter = 'all' | 'active' | 'inactive'

export interface RocketFilterState {
  search: string
  family: string
  status: RocketStatusFilter
}
