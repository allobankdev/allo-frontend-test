import { getJson } from './http'
import type { LauncherConfig, PaginatedResponse } from '@/types/launcher'

const SPACEX_LAUNCHERS_PARAMS = {
  manufacturer__name: 'SpaceX',
  mode: 'detailed',
  limit: 20,
}

export function getLaunchers (signal?: AbortSignal): Promise<PaginatedResponse<LauncherConfig>> {
  return getJson('config/launcher/', { params: SPACEX_LAUNCHERS_PARAMS, signal })
}

export function getLauncherById (id: number, signal?: AbortSignal): Promise<LauncherConfig> {
  return getJson(`config/launcher/${id}/`, { signal })
}
