import type { LauncherConfig } from '@/types/launcher'
import type { Rocket, RocketDraft, RocketFormValues } from '@/types/rocket'

function parseCost (value: string | null): number | null {
  if (!value) {
    return null
  }

  const cost = Number(value)

  return Number.isFinite(cost) ? cost : null
}

function toOptionalText (value: string): string | null {
  const text = value.trim()

  return text || null
}

export function toRocket (launcher: LauncherConfig): Rocket {
  return {
    id: String(launcher.id),
    name: launcher.full_name || launcher.name,
    description: launcher.description || null,
    imageUrl: launcher.image_url || null,
    costPerLaunch: parseCost(launcher.launch_cost),
    country: launcher.manufacturer?.country_code || null,
    firstFlight: launcher.maiden_flight || null,
  }
}

export function toRocketDraft (values: RocketFormValues): RocketDraft {
  return {
    name: values.name.trim(),
    description: toOptionalText(values.description),
    imageUrl: toOptionalText(values.imageUrl),
    costPerLaunch: parseCost(values.costPerLaunch.trim()),
    country: toOptionalText(values.country),
    firstFlight: toOptionalText(values.firstFlight),
  }
}
