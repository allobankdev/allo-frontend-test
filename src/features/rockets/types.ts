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

export interface NewRocketInput {
  name: string
  description: string | null
  imageUrl: string | null
  costPerLaunch: number | null
  country: string | null
  firstFlight: string | null
}

export type LoadStatus = 'idle' | 'loading' | 'success' | 'error'

export type RocketOrdering = '' | 'name' | '-name' | 'maiden_flight' | '-maiden_flight'

export interface RocketFilters {
  search: string
  activeOnly: boolean
  ordering: RocketOrdering
}

export const DEFAULT_FILTERS: Readonly<RocketFilters> = { search: '', activeOnly: false, ordering: '' }

export const ORDERING_OPTIONS: ReadonlyArray<{ title: string, value: RocketOrdering }> = [
  { title: 'Default order', value: '' },
  { title: 'Name (A to Z)', value: 'name' },
  { title: 'Name (Z to A)', value: '-name' },
  { title: 'First flight (oldest)', value: 'maiden_flight' },
  { title: 'First flight (newest)', value: '-maiden_flight' },
]
