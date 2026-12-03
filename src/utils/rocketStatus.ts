/**
 * utils/rocketStatus.ts
 *
 * The API only says whether a rocket is `active`. The app shows three statuses:
 *  - active:   active and has flown (in service)
 *  - inactive: active but not flown yet (in development), or status unknown
 *  - retired:  not active any more
 *
 * The status filter adds a fourth category, "local", for rockets added in the
 * app: their status is unknown, so they are filtered as Local only.
 */

import type { Rocket, RocketStatus, StatusFilterValue } from '@/types/rocket'

export function getRocketStatus (rocket: Pick<Rocket, 'active' | 'firstFlight'>): RocketStatus {
  if (rocket.active === false) return 'retired'
  if (rocket.active === true && rocket.firstFlight) return 'active'
  return 'inactive'
}

/** The status filter category a rocket belongs to. */
export function getStatusFilterValue (rocket: Pick<Rocket, 'active' | 'firstFlight' | 'isLocal'>): StatusFilterValue {
  return rocket.isLocal ? 'local' : getRocketStatus(rocket)
}

export const STATUS_FILTER_OPTIONS: { title: string, value: StatusFilterValue }[] = [
  { title: 'Active', value: 'active' },
  { title: 'Inactive', value: 'inactive' },
  { title: 'Retired', value: 'retired' },
  { title: 'Local', value: 'local' },
]

export function statusLabel (status: StatusFilterValue): string {
  return STATUS_FILTER_OPTIONS.find(option => option.value === status)?.title ?? status
}

/** Chip color per status (undefined = the neutral default, used for retired). */
export const STATUS_COLORS: Record<RocketStatus, string | undefined> = {
  active: 'success',
  inactive: 'info',
  retired: undefined,
}
