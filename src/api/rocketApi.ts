/**
 * api/rocketApi.ts
 *
 * Launch Library 2 rocket endpoints. Pinned to `2.2.0` on the `lldev` host,
 * as the assignment asks (the production host allows only 15 requests per hour).
 */

import { ApiError, getJson } from './http'
import { toRocket } from './rocketMapper'
import type { LauncherConfigDto, PaginatedDto } from './types'
import type { Rocket } from '@/types/rocket'

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? 'https://lldev.thespacedevs.com/2.2.0'

export async function fetchRockets(signal?: AbortSignal): Promise<Rocket[]> {
  const params = new URLSearchParams({
    manufacturer__name: 'SpaceX',
    mode: 'detailed',
    limit: '20',
  })
  const page = await getJson<PaginatedDto<LauncherConfigDto>>(
    `${API_BASE_URL}/config/launcher/?${params}`,
    signal,
  )
  if (!Array.isArray(page?.results)) throw new ApiError('invalid-response')
  return page.results.map(toRocket)
}

export async function fetchRocketById(id: string, signal?: AbortSignal): Promise<Rocket> {
  const dto = await getJson<LauncherConfigDto>(
    `${API_BASE_URL}/config/launcher/${encodeURIComponent(id)}/`,
    signal,
  )
  if (typeof dto?.id !== 'number') throw new ApiError('invalid-response')
  return toRocket(dto)
}
