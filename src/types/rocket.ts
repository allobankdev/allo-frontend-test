export interface Rocket {
  id: string
  name: string
  description: string | null
  imageUrl: string | null
  launchCost: number | null
  country: string | null
  firstFlight: string | null
  isLocal: boolean
}

export interface NewRocketInput {
  name: string
  description?: string
  imageUrl?: string
  launchCost?: number | null
  country?: string
  firstFlight?: string
}