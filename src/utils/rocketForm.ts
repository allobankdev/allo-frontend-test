/**
 * utils/rocketForm.ts
 *
 * The "add rocket" form: its fields, validation rules, and conversion to a `NewRocket`.
 */

import type { NewRocket } from '@/types/rocket'

/** Form fields hold text, as typed. They're converted when the form is saved. */
export interface RocketForm {
  name: string
  family: string
  description: string
  imageUrl: string
  costPerLaunch: string
  country: string
  firstFlight: string
}

export function emptyRocketForm (): RocketForm {
  return {
    name: '',
    family: '',
    description: '',
    imageUrl: '',
    costPerLaunch: '',
    country: '',
    firstFlight: '',
  }
}

/** A Vuetify rule returns `true` when valid, or the message to show. */
type Rule = (value: string | null) => true | string

export const rules = {
  required: ((value) => (value ?? '').trim() !== '' || 'Required') satisfies Rule,

  /** Optional; when filled, must be an http(s) address. */
  imageUrl: ((value) => {
    const text = (value ?? '').trim()
    if (text === '') {
      return true
    }
    try {
      const url = new URL(text)
      return url.protocol === 'http:' || url.protocol === 'https:' || 'Must start with http:// or https://'
    } catch {
      return 'Must be a valid URL'
    }
  }) satisfies Rule,

  /** Optional; when filled, must be a number of 0 or more. */
  cost: ((value) => {
    const text = (value ?? '').trim()
    if (text === '') {
      return true
    }
    const number = Number(text)
    return (Number.isFinite(number) && number >= 0) || 'Must be a number of 0 or more'
  }) satisfies Rule,
}

/** Trims every field and turns empty ones into `null`, like missing data from the API. */
export function toNewRocket (form: RocketForm): NewRocket {
  const costText = optional(form.costPerLaunch)
  return {
    name: form.name.trim(),
    family: optional(form.family),
    description: optional(form.description),
    imageUrl: optional(form.imageUrl),
    costPerLaunch: costText === null ? null : Number(costText),
    country: optional(form.country),
    firstFlight: optional(form.firstFlight),
  }
}

function optional (value: string | null): string | null {
  const text = (value ?? '').trim()
  return text === '' ? null : text
}
