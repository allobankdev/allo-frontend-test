/**
 * utils/rocketValidation.ts
 *
 * Validation rules for the "Add rocket" form, in Vuetify's rule format:
 * a rule returns `true` when the value is valid, or an error message.
 */

export type Rule = (value: unknown) => true | string

export const NAME_MAX_LENGTH = 80
export const DESCRIPTION_MAX_LENGTH = 1000
/** The earliest first flight date the form accepts. */
const EARLIEST_YEAR = 1900

function asText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function isEmpty(value: unknown): boolean {
  return (
    value === null || value === undefined || (typeof value !== 'number' && asText(value) === '')
  )
}

export const required =
  (label: string): Rule =>
  value =>
    !isEmpty(value) || `${label} is required.`

export const maxLength =
  (label: string, max: number): Rule =>
  value =>
    asText(value).length <= max || `${label} must be ${max} characters or fewer.`

/** Rejects names that already exist, ignoring case and spaces at the ends. */
export const uniqueName =
  (existingNames: () => string[]): Rule =>
  value => {
    const name = asText(value).toLowerCase()
    return (
      !existingNames().some(existing => existing.trim().toLowerCase() === name) ||
      'A rocket with this name already exists.'
    )
  }

/** Only `http` and `https` URLs, so the image tag never gets `javascript:` or `data:` sources. */
export const imageUrl: Rule = value => {
  if (isEmpty(value)) return true
  try {
    const url = new URL(asText(value))
    return ['http:', 'https:'].includes(url.protocol) || 'Use an http or https URL.'
  } catch {
    return 'Enter a valid URL, e.g. https://example.com/rocket.jpg.'
  }
}

export const cost: Rule = value => {
  if (isEmpty(value)) return true
  const amount = Number(value)
  if (!Number.isFinite(amount)) return 'Enter a number.'
  if (amount < 0) return 'Cost cannot be negative.'
  return Number.isInteger(amount) || 'Enter whole US dollars, without cents.'
}

export const countryCode: Rule = value =>
  isEmpty(value) ||
  /^[a-z]{2,3}$/i.test(asText(value)) ||
  'Use a 2 or 3 letter country code, e.g. USA.'

/** A real calendar date ("2024-02-30" fails) from 1900 on. Future dates are fine: a rocket can be planned. */
export const flightDate: Rule = value => {
  if (isEmpty(value)) return true
  const text = asText(value)
  const date = new Date(`${text}T00:00:00Z`)
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(text) ||
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== text
  ) {
    return 'Enter a valid date.'
  }
  return date.getUTCFullYear() >= EARLIEST_YEAR || `The date must be in ${EARLIEST_YEAR} or later.`
}
