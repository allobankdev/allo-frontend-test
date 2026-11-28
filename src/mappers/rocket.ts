import type { LauncherConfig } from '@/types/launcher'
import type { Rocket } from '@/types/rocket'

function parseCost (value: string | null): number | null {
  if (!value) {
    return null
  }

  const cost = Number(value)

  return Number.isFinite(cost) ? cost : null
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
