export interface LauncherManufacturerDto {
  id: number
  name?: string | null
  country_code?: string | null
}

export interface LauncherConfigDto {
  id: number
  name?: string | null
  full_name?: string | null
  description?: string | null
  image_url?: string | null
  launch_cost?: string | number | null
  maiden_flight?: string | null
  active?: boolean | null
  reusable?: boolean | null
  manufacturer?: LauncherManufacturerDto | null
}

export interface LauncherConfigListResponseDto {
  count: number
  next: string | null
  previous: string | null
  results: LauncherConfigDto[]
}
