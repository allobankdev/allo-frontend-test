import { reactive } from 'vue'
import type { NewRocketInput } from '../types'
import {
  maxLength,
  optionalDate,
  optionalHttpUrl,
  optionalNonNegativeNumber,
  required,
} from '../utils/validation'

export const FIELD_LIMITS = { name: 100, description: 1000, country: 60 } as const

function trimOrNull (value: string): string | null {
  const text = value.trim()
  return text === '' ? null : text
}

export function useAddRocketForm () {
  const fields = reactive({
    name: '',
    description: '',
    imageUrl: '',
    cost: '',
    country: '',
    firstFlight: '',
  })

  const rules = {
    name: [required('Name'), maxLength('Name', FIELD_LIMITS.name)],
    description: [maxLength('Description', FIELD_LIMITS.description)],
    imageUrl: [optionalHttpUrl],
    cost: [optionalNonNegativeNumber],
    country: [maxLength('Country', FIELD_LIMITS.country)],
    firstFlight: [optionalDate],
  }

  function reset (): void {
    Object.assign(fields, { name: '', description: '', imageUrl: '', cost: '', country: '', firstFlight: '' })
  }

  function toInput (): NewRocketInput {
    const cost = trimOrNull(fields.cost)
    return {
      name: fields.name.trim(),
      description: trimOrNull(fields.description),
      imageUrl: trimOrNull(fields.imageUrl),
      costPerLaunch: cost === null ? null : Number(cost),
      country: trimOrNull(fields.country),
      firstFlight: trimOrNull(fields.firstFlight),
    }
  }

  return { fields, rules, reset, toInput }
}
