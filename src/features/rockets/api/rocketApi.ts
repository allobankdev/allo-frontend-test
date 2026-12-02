import { ApiError, getJson } from '@/shared/api/http'
import type { Rocket, RocketFilters } from '../types'
import type { ApiRocket, ApiRocketList } from './apiTypes'
import { toRocket } from './rocketMapper'

const LAUNCHER_PATH = '/2.2.0/config/launcher/'
const UNEXPECTED_RESPONSE = 'The server sent data in an unexpected shape.'

export function buildListQuery (filters: RocketFilters): string {
  const params = new URLSearchParams({ manufacturer__name: 'SpaceX', mode: 'detailed', limit: '20' })
  const search = filters.search.trim()
  if (search !== '') {
    params.set('search', search)
  }
  if (filters.activeOnly) {
    params.set('active', 'true')
  }
  if (filters.ordering !== '') {
    params.set('ordering', filters.ordering)
  }
  return `?${params.toString()}`
}

export async function fetchRockets (filters: RocketFilters, signal?: AbortSignal): Promise<Rocket[]> {
  const data = await getJson<ApiRocketList>(`${LAUNCHER_PATH}${buildListQuery(filters)}`, signal)
  if (!Array.isArray(data?.results)) {
    throw new ApiError(UNEXPECTED_RESPONSE, null)
  }
  return data.results.map(toRocket)
}

export async function fetchRocketById (id: string): Promise<Rocket> {
  const data = await getJson<ApiRocket>(`${LAUNCHER_PATH}${encodeURIComponent(id)}/`)
  if (data?.id === undefined) {
    throw new ApiError(UNEXPECTED_RESPONSE, null)
  }
  return toRocket(data)
}
