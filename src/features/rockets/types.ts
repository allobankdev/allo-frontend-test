/**
 * The internal rocket model. It is display-ready: the mapper applies fallbacks and formatting once,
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

/** What the add-rocket form hands over. Optional fields are null when left empty. */
export interface NewRocketInput {
  name: string
  description: string | null
  imageUrl: string | null
  costPerLaunch: number | null
  country: string | null
  firstFlight: string | null
}

export type LoadStatus = 'idle' | 'loading' | 'success' | 'error'
