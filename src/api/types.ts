/**
 * api/types.ts
 *
 * The parts of the Launch Library 2 (`2.2.0`) launcher config response the app reads.
 * Every field is optional or nullable on purpose: the API leaves some of them empty.
 */

export interface LauncherConfigDto {
  id: number
  name?: string | null
  full_name?: string | null
  description?: string | null
  image_url?: string | null
  launch_cost?: string | number | null
  maiden_flight?: string | null
  family?: string | null
  active?: boolean | null
  reusable?: boolean | null
  manufacturer?: {
    country_code?: string | null
  } | null
}

export interface PaginatedDto<T> {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}
