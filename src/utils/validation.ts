export type ValidationRule = (value: string) => true | string

function isHttpUrl (value: string): boolean {
  try {
    const url = new URL(value)

    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

export function required (message: string): ValidationRule {
  return value => value.trim().length > 0 || message
}

export function maxLength (max: number): ValidationRule {
  return value => value.length <= max || `Must be ${max} characters or fewer.`
}

export const optionalUrl: ValidationRule = value =>
  !value.trim() || isHttpUrl(value.trim()) || 'Enter a valid URL starting with http:// or https://.'

export const optionalNonNegativeNumber: ValidationRule = value => {
  const text = value.trim()
  const number = Number(text)

  return !text || (Number.isFinite(number) && number >= 0) || 'Enter a number of 0 or more.'
}

export const optionalDate: ValidationRule = value =>
  !value || !Number.isNaN(new Date(value).getTime()) || 'Enter a valid date.'
