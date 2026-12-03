export type RocketId = string | number

export interface Rocket {
  id: RocketId
  name: string
  description?: string
  imageUrl?: string
  costPerLaunch?: number
  firstFlight?: string
  manufacturer?: string
  country?: string
  local?: boolean
}

export interface RocketSpecs {
  family?: string
  variant?: string
  stages?: number
  lengthM?: number
  diameterM?: number
  launchMassT?: number
  leoCapacityKg?: number
  gtoCapacityKg?: number
  thrustKn?: number
  apogeeKm?: number
  rangeKm?: number
}

export interface LaunchStats { total: number, successful: number, failed: number, pending: number, streak: number }
export interface LandingStats { attempted: number, successful: number, failed: number, streak: number }

export interface RocketManufacturer {
  name: string
  abbrev?: string
  type?: string
  country?: string
  foundedYear?: string
  administrator?: string
  logoUrl?: string
  websiteUrl?: string
}

export interface RocketProgram {
  id: number
  name: string
  description?: string
  type?: string
  startDate?: string
  imageUrl?: string
}

export interface RocketDetail extends Rocket {
  active?: boolean
  reusable?: boolean
  specs?: RocketSpecs
  launches?: LaunchStats
  landings?: LandingStats
  manufacturerInfo?: RocketManufacturer
  programs?: RocketProgram[]
  links?: { info?: string, wiki?: string }
}

export type LoadStatus = 'idle' | 'loading' | 'success' | 'error'
export type SortKey = 'name' | 'firstFlight' | 'cost'
