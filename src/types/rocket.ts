// bentuk mentah dari API (2.2.0), hampir semua field bisa kosong
export interface ApiRocket {
  id: number
  full_name: string
  description?: string | null
  launch_cost?: number | string | null
  maiden_flight?: string | null
  image_url?: string | null
  manufacturer?: { country_code?: string | null } | null
}

export interface ApiRocketList {
  count: number
  results: ApiRocket[]
}

// bentuk yang dipakai aplikasi
export interface Rocket {
  id: string // string supaya roket buatan user (id lokal) juga muat
  name: string
  description: string
  imageUrl: string | null
  launchCost: number | null
  country: string | null
  firstFlight: string | null
}

export type NewRocketInput = Pick<Rocket, 'name' | 'description'> &
  Partial<Pick<Rocket, 'imageUrl' | 'launchCost' | 'country' | 'firstFlight'>>

export type LoadStatus = 'idle' | 'loading' | 'error' | 'success'