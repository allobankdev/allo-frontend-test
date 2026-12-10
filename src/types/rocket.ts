export interface Rocket {
  id: string
  name: string
  description: string | null
  imageUrl: string | null
  launchCost: number | null
  country: string | null
  firstFlight: string | null
  isCustom: boolean
}

export type NewRocketInput = Omit<Rocket, 'id' | 'isCustom'>

export interface RocketFilters {
  search: string
  country: string | null
}

export type RequestStatus = 'idle' | 'loading' | 'success' | 'error'