/**
 * api/rockets.ts
 *
 * Rocket endpoints of the Launch Library 2 API (v2.2.0). They return `Rocket`
 * models, so nothing outside `src/api` and the mapper sees the raw DTOs.
 */

import { request } from './http'
import { toRocket } from '@/utils/rocketMapper'
import { ROCKET_LIST_LIMIT, ROCKET_MANUFACTURER } from '@/config'
import type { LauncherConfigDto, LauncherListResponseDto, Rocket } from '@/types/rocket'

export async function getRockets (signal?: AbortSignal): Promise<Rocket[]> {
  const data = await request<LauncherListResponseDto>('/config/launcher/', {
    signal,
    query: {
      manufacturer__name: ROCKET_MANUFACTURER,
      // Without `mode=detailed` the response has no description.
      mode: 'detailed',
      limit: ROCKET_LIST_LIMIT,
    },
  })
  return data.results.map(toRocket)
}

export async function getRocketById (id: string, signal?: AbortSignal): Promise<Rocket> {
  const dto = await request<LauncherConfigDto>(`/config/launcher/${encodeURIComponent(id)}/`, { signal })
  return toRocket(dto)
}
