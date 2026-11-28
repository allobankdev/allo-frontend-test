import launchersResponse from './launchers.json'
import { toRocket } from '@/mappers/rocket'
import type { LauncherConfig, PaginatedResponse } from '@/types/launcher'
import type { Rocket } from '@/types/rocket'

const response: PaginatedResponse<LauncherConfig> = launchersResponse

export const rockets: Rocket[] = response.results.map(toRocket)

export function findRocketById (id: number): Rocket | undefined {
  return rockets.find(rocket => rocket.id === id)
}
