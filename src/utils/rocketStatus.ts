/**
 * utils/rocketStatus.ts
 *
 * The API only says whether a rocket is `active`. The app shows three statuses:
 *  - active:   active and has flown (in service)
 *  - inactive: active but not flown yet (in development), or status unknown
 *              (rockets added in the app)
 *  - retired:  not active any more
 */

import type { Rocket, RocketStatus } from '@/types/rocket'

export function getRocketStatus (rocket: Pick<Rocket, 'active' | 'firstFlight'>): RocketStatus {
  if (rocket.active === false) return 'retired'
  if (rocket.active === true && rocket.firstFlight) return 'active'
  return 'inactive'
}

export const ROCKET_STATUS_OPTIONS: { title: string, value: RocketStatus }[] = [
  { title: 'Active', value: 'active' },
  { title: 'Inactive', value: 'inactive' },
  { title: 'Retired', value: 'retired' },
]

export function statusLabel (status: RocketStatus): string {
  return ROCKET_STATUS_OPTIONS.find(option => option.value === status)?.title ?? status
}
