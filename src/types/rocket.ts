/**
 * Kontrak data Launch Library 2 v2.2.0 dan model domain yang dikonsumsi UI.
 */

export interface RawLauncherManufacturerDto {
  id: number
  name: string
  country_code: string | null
}

export interface RawLauncherDto {
  id: number
  full_name: string | null
  description: string | null
  image_url: string | null
  /** API v2.2.0 mengirim string numerik ("52000000"), bukan number. */
  launch_cost: number | string | null
  maiden_flight: string | null
  reusable: boolean | null
  family: string | null
  active: boolean | null
  manufacturer: RawLauncherManufacturerDto | null
}

export interface LauncherListResponseDto {
  count: number
  next: string | null
  previous: string | null
  results: RawLauncherDto[]
}

/** Model aman yang sudah dinormalisasi; semua komponen hanya menyentuh bentuk ini. */
export interface Rocket {
  id: string
  fullName: string
  description: string
  imageUrl: string | null
  launchCost: number | null
  formattedLaunchCost: string
  countryCode: string
  maidenFlight: string | null
  formattedMaidenFlight: string
  family: string
  manufacturerName: string
  reusable: boolean | null
  reusableLabel: string
  active: boolean | null
  statusLabel: string
  isCustom: boolean
}

export type RequestStatus = 'idle' | 'loading' | 'success' | 'error'

export type ReusableFilter = 'all' | 'reusable' | 'expendable'

export type StatusFilter = 'all' | 'active' | 'retired' | 'unknown'

/** Nilai mentah dari form Add Rocket sebelum dinormalisasi menjadi `Rocket`. */
export interface CreateRocketInput {
  fullName: string
  description: string
  launchCost: number | null
  countryCode: string
  maidenFlight: string | null
  imageUrl: string | null
}
