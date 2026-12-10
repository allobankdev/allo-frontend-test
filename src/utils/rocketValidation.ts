import type { CreateRocketInput } from '@/types/rocket'

export const ROCKET_NAME_MIN = 2
export const ROCKET_NAME_MAX = 100
export const ROCKET_DESCRIPTION_MIN = 10
export const ROCKET_DESCRIPTION_MAX = 1000
export const COUNTRY_CODE_PATTERN = /^[A-Za-z]{2,3}$/
export const IMAGE_URL_PATTERN = /^https?:\/\/\S+$/i
export const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

export interface RocketFormValues {
  fullName: string
  description: string
  /** Nilai mentah input number; string kosong berarti tidak diisi. */
  launchCost: string
  countryCode: string
  maidenFlight: string
  imageUrl: string
}

/** Rule Vuetify: `true` berarti valid, string berarti pesan error. */
export function validateRocketName(value: string): true | string {
  const trimmed = value.trim()
  if (!trimmed) return 'Rocket name is required.'
  if (trimmed.length < ROCKET_NAME_MIN) return `Use at least ${ROCKET_NAME_MIN} characters.`
  if (trimmed.length > ROCKET_NAME_MAX) return `Use at most ${ROCKET_NAME_MAX} characters.`
  return true
}

export function validateDescription(value: string): true | string {
  const trimmed = value.trim()
  if (!trimmed) return 'Description is required.'
  if (trimmed.length < ROCKET_DESCRIPTION_MIN) return `Use at least ${ROCKET_DESCRIPTION_MIN} characters.`
  if (trimmed.length > ROCKET_DESCRIPTION_MAX) return `Use at most ${ROCKET_DESCRIPTION_MAX} characters.`
  return true
}

export function validateLaunchCost(value: string): true | string {
  const trimmed = value.trim()
  if (!trimmed) return true
  const parsed = Number(trimmed)
  if (!Number.isFinite(parsed)) return 'Enter a valid number.'
  if (parsed <= 0) return 'Cost must be greater than 0.'
  return true
}

export function validateCountryCode(value: string): true | string {
  const trimmed = value.trim()
  if (!trimmed) return true
  return COUNTRY_CODE_PATTERN.test(trimmed) ? true : 'Use a 2–3 letter country code.'
}

export function validateImageUrl(value: string): true | string {
  const trimmed = value.trim()
  if (!trimmed) return true
  return IMAGE_URL_PATTERN.test(trimmed) ? true : 'Enter a valid http(s) URL.'
}

export function validateMaidenFlight(value: string): true | string {
  const trimmed = value.trim()
  if (!trimmed) return true
  if (!ISO_DATE_PATTERN.test(trimmed)) return 'Use the YYYY-MM-DD format.'
  return Number.isNaN(new Date(`${trimmed}T00:00:00Z`).getTime()) ? 'Enter a valid date.' : true
}

/** Normalisasi nilai form menjadi payload store; string kosong menjadi `null`. */
export function toCreateRocketInput(form: RocketFormValues): CreateRocketInput {
  const countryCode = form.countryCode.trim().toUpperCase()
  const maidenFlight = form.maidenFlight.trim()
  const imageUrl = form.imageUrl.trim()
  const launchCost = form.launchCost.trim()

  return {
    fullName: form.fullName.trim(),
    description: form.description.trim(),
    launchCost: launchCost ? Number(launchCost) : null,
    countryCode,
    maidenFlight: maidenFlight || null,
    imageUrl: imageUrl || null,
  }
}
