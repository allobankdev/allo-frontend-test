export type AsyncStatus = 'idle' | 'loading' | 'success' | 'error'
export type StatusFilter = 'all' | 'active' | 'retired'
export type SortOption = 'default' | 'name-asc' | 'cost-asc' | 'flight-desc'

export interface Rocket {
  id: string
  isLocal: boolean
  fullName: string
  description: string
  imageUrl: string | null
  launchCost: number | null
  countryCode: string | null
  maidenFlight: string | null
  active: boolean | null
  reusable: boolean | null
}

export interface NewRocketInput {
  fullName: string
  description: string
  imageUrl?: string | null
  launchCost?: number | null
  countryCode?: string | null
  maidenFlight?: string | null
  active?: boolean | null
}
