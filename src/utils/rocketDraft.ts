/**
 * utils/rocketDraft.ts
 *
 * The "Add rocket" form state. Inputs hold strings while the user types;
 * `toNewRocketInput` turns them into clean values once the form is valid.
 */

import type { NewRocketInput } from '@/types/rocket'

export interface RocketDraft {
  name: string
  description: string
  imageUrl: string
  costPerLaunch: string
  countryCode: string
  firstFlight: string
  family: string
  active: boolean
}

export function emptyDraft(): RocketDraft {
  return {
    name: '',
    description: '',
    imageUrl: '',
    costPerLaunch: '',
    countryCode: '',
    firstFlight: '',
    family: '',
    active: true,
  }
}

function optionalText(value: string | null | undefined): string | null {
  return value?.trim() || null
}

export function toNewRocketInput(draft: RocketDraft): NewRocketInput {
  const cost = optionalText(String(draft.costPerLaunch ?? ''))
  return {
    name: draft.name.trim(),
    description: optionalText(draft.description),
    imageUrl: optionalText(draft.imageUrl),
    costPerLaunch: cost === null ? null : Number(cost),
    countryCode: optionalText(draft.countryCode)?.toUpperCase() ?? null,
    firstFlight: optionalText(draft.firstFlight),
    family: optionalText(draft.family),
    active: draft.active,
  }
}
