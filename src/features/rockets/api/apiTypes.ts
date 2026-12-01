/** Raw Launch Library 2 (v2.2.0) shapes. Only the API module and the mapper may use these. */
export interface ApiRocket {
  id: number
  name?: string | null
  full_name?: string | null
  description?: string | null
  family?: string | null
  active?: boolean | null
  image_url?: string | null
  launch_cost?: string | number | null
  maiden_flight?: string | null
  manufacturer?: { country_code?: string | null } | null
}

export interface ApiRocketList {
  results: ApiRocket[]
}
