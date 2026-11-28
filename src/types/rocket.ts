export type RequestStatus = 'idle' | 'loading' | 'success' | 'error'

export type DetailStatus = RequestStatus | 'not-found'

export interface Rocket {
  id: string
  name: string
  description: string | null
  imageUrl: string | null
  costPerLaunch: number | null
  country: string | null
  firstFlight: string | null
}

export type RocketDraft = Omit<Rocket, 'id'>

export interface RocketFormValues {
  name: string
  description: string
  imageUrl: string
  costPerLaunch: string
  country: string
  firstFlight: string
}

export interface RocketInfo {
  label: string
  icon: string
  value: string | null
}
