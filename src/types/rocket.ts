export interface Rocket {
  id: string
  name: string
  description: string | null
  imageUrl: string | null
  launchCost: number | null
  country: string | null
  maidenFlight: string | null
  isLocal: boolean
}

export interface RocketInput {
  name: string
  description: string
  imageUrl: string
  launchCost: number | null
  country: string
  maidenFlight: string
}

export type LoadStatus = 'idle' | 'loading' | 'error' | 'success'
