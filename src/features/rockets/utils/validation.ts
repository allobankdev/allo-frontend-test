/** Vuetify-style rules: return true when valid, otherwise the message to show. */
type Rule = (value: string | null | undefined) => true | string

const blank = (value: string | null | undefined): boolean => !value || value.trim() === ''

export function required (label: string): Rule {
  return value => !blank(value) || `${label} is required`
}

export function maxLength (label: string, max: number): Rule {
  return value => (value ?? '').trim().length <= max || `${label} must be at most ${max} characters`
}

export const optionalHttpUrl: Rule = value => {
  if (blank(value)) {
    return true
  }
  try {
    const url = new URL(value!.trim())
    return url.protocol === 'http:' || url.protocol === 'https:' || 'Enter a valid http or https URL'
  } catch {
    return 'Enter a valid http or https URL'
  }
}

export const optionalNonNegativeNumber: Rule = value => {
  if (blank(value)) {
    return true
  }
  const number = Number(value)
  return (Number.isFinite(number) && number >= 0) || 'Cost must be a number, zero or more'
}

export const optionalDate: Rule = value => {
  if (blank(value)) {
    return true
  }
  return !Number.isNaN(Date.parse(value!.trim())) || 'Enter a valid date'
}
