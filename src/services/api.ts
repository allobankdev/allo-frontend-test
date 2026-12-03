import type { RocketDetail, RocketId } from '@/types/rocket'
import type { LL2Launcher, LL2ListResponse } from '@/types/ll2'

const BASE = 'https://lldev.thespacedevs.com/2.2.0/config/launcher/'

function toRocket (rocket: LL2Launcher): RocketDetail {
  const cost = rocket.launch_cost == null ? undefined : Number(rocket.launch_cost)
  const manufacturer = rocket.manufacturer

  return {
    id: rocket.id,
    name: rocket.name,
    description: rocket.description ?? undefined,
    imageUrl: rocket.image_url ?? undefined,
    costPerLaunch: cost !== undefined && Number.isFinite(cost) ? cost : undefined,
    firstFlight: rocket.maiden_flight ?? undefined,
    manufacturer: manufacturer.name,
    country: manufacturer.country_code,
    active: rocket.active,
    reusable: rocket.reusable,
    specs: {
      family: rocket.family || undefined,
      variant: rocket.variant || undefined,
      stages: rocket.max_stage,
      lengthM: rocket.length ?? undefined,
      diameterM: rocket.diameter ?? undefined,
      launchMassT: rocket.launch_mass ?? undefined,
      leoCapacityKg: rocket.leo_capacity ?? undefined,
      gtoCapacityKg: rocket.gto_capacity ?? undefined,
      thrustKn: rocket.to_thrust ?? undefined,
      apogeeKm: rocket.apogee ?? undefined,
      rangeKm: rocket.vehicle_range ?? undefined,
    },
    launches: {
      total: rocket.total_launch_count,
      successful: rocket.successful_launches,
      failed: rocket.failed_launches,
      pending: rocket.pending_launches,
      streak: rocket.consecutive_successful_launches,
    },
    landings: {
      attempted: rocket.attempted_landings,
      successful: rocket.successful_landings,
      failed: rocket.failed_landings,
      streak: rocket.consecutive_successful_landings,
    },
    manufacturerInfo: {
      name: manufacturer.name,
      abbrev: manufacturer.abbrev || undefined,
      type: manufacturer.type || undefined,
      country: manufacturer.country_code || undefined,
      foundedYear: manufacturer.founding_year ?? undefined,
      administrator: manufacturer.administrator ?? undefined,
      logoUrl: manufacturer.logo_url ?? undefined,
      websiteUrl: manufacturer.info_url ?? undefined,
    },
    programs: rocket.program.map(program => ({
      id: program.id,
      name: program.name,
      description: program.description || undefined,
      type: program.type?.name,
      startDate: program.start_date || undefined,
      imageUrl: program.image_url ?? undefined,
    })),
    links: {
      info: rocket.info_url ?? undefined,
      wiki: rocket.wiki_url ?? undefined,
    },
  }
}

export async function fetchRockets (): Promise<RocketDetail[]> {
  const res = await fetch(`${BASE}?manufacturer__name=SpaceX&mode=detailed&limit=20`)
  if (!res.ok) throw new Error(res.status === 429 ? 'Too many requests. Wait a bit and retry.' : `Server answered ${res.status}.`)
  const data: LL2ListResponse<LL2Launcher> = await res.json()
  if (!Array.isArray(data.results)) throw new Error('The rocket service returned an invalid list.')
  return data.results.map(toRocket)
}

export async function fetchRocket (id: RocketId): Promise<RocketDetail> {
  const res = await fetch(`${BASE}${encodeURIComponent(String(id))}/`)
  if (!res.ok) {
    if (res.status === 404) throw new Error('Rocket not found.')
    throw new Error(res.status === 429 ? 'Too many requests. Wait a bit and retry.' : `Server answered ${res.status}.`)
  }
  const data: LL2Launcher = await res.json()
  return toRocket(data)
}