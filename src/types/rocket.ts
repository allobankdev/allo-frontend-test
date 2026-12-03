export type AsyncStatus = 'idle' | 'loading' | 'success' | 'error'

export type RocketStatusFilter = 'all' | 'active' | 'inactive'

export type RocketReusableFilter = 'all' | 'reusable' | 'expendable'

export interface LauncherManufacturerApi {
  id: number
  name: string | null
  country_code: string | null
}

export interface LauncherApiItem {
  id: number
  name: string | null
  full_name: string | null
  description: string | null
  family: string | null
  variant: string | null
  active: boolean | null
  reusable: boolean | null
  maiden_flight: string | null
  launch_cost: string | number | null
  image_url: string | null
  manufacturer: LauncherManufacturerApi | null
  total_launch_count?: number | null
  successful_launches?: number | null
  length?: number | null
  diameter?: number | null
  info_url?: string | null
  wiki_url?: string | null
}

export interface LauncherListApiResponse {
  count: number
  next: string | null
  previous: string | null
  results: LauncherApiItem[]
}

export interface Rocket {
  id: number
  name: string
  fullName: string
  description: string | null
  imageUrl: string | null
  launchCost: number | null
  country: string | null
  firstFlight: string | null
  active: boolean | null
  reusable: boolean | null
  family: string | null
  variant: string | null
  manufacturerName: string | null
  totalLaunchCount: number | null
  successfulLaunches: number | null
  length: number | null
  diameter: number | null
  infoUrl: string | null
  wikiUrl: string | null
  isLocal?: boolean
}

export interface NewRocketInput {
  fullName: string
  description: string
  imageUrl: string
  launchCost: string
  country: string
  firstFlight: string
  active: boolean
  reusable: boolean
}
