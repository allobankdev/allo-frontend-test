import type { NewRocketInput, Rocket } from '../types'
import { FALLBACK, textOrFallback } from './fallbacks'
import { formatCost, formatDate } from './format'
import { createLocalId } from './localId'

export const USER_ROCKET_FAMILY = 'Custom'

export function createUserRocket (input: NewRocketInput): Rocket {
  return {
    id: createLocalId(),
    name: input.name.trim(),
    description: textOrFallback(input.description, FALLBACK.description),
    imageUrl: textOrFallback(input.imageUrl, FALLBACK.image),
    costPerLaunch: formatCost(input.costPerLaunch),
    country: textOrFallback(input.country, FALLBACK.notAvailable),
    firstFlight: formatDate(input.firstFlight),
    family: USER_ROCKET_FAMILY,
    active: true,
    isUserAdded: true,
  }
}
