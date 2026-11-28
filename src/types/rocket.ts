export interface Rocket {
  id: number
  name: string
  description: string | null
  imageUrl: string | null
  costPerLaunch: number | null
  country: string | null
  firstFlight: string | null
}

export interface RocketInfo {
  label: string
  icon: string
  value: string | null
}
