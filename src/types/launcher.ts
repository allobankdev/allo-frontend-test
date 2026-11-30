export interface PaginatedResponse<T> {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}

export interface LauncherManufacturer {
  id: number
  name: string
  country_code: string | null
}

export interface LauncherConfig {
  id: number
  name: string
  full_name: string | null
  description: string | null
  image_url: string | null
  launch_cost: string | null
  maiden_flight: string | null
  manufacturer: LauncherManufacturer | null
}
