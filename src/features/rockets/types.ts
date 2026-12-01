/**
 * The internal rocket model. It is display-ready: fallbacks and formatting are applied once,
 * so components never check for missing data themselves.
 */
export interface Rocket {
  id: string
  name: string
  description: string
  imageUrl: string
  costPerLaunch: string
  country: string
  firstFlight: string
  family: string
  active: boolean
  isUserAdded: boolean
}

export type LoadStatus = 'idle' | 'loading' | 'success' | 'error'
