import { ApiError, getJson } from '@/shared/api/http'
import type { Rocket } from '../types'
import type { ApiRocket, ApiRocketList } from './apiTypes'
import { toRocket } from './rocketMapper'

const LAUNCHER_PATH = '/2.2.0/config/launcher/'
// mode=detailed adds the description, limit=20 returns all SpaceX rockets in one page.
const LIST_QUERY = '?manufacturer__name=SpaceX&mode=detailed&limit=20'
const UNEXPECTED_RESPONSE = 'The server sent data in an unexpected shape.'

export async function fetchRockets (): Promise<Rocket[]> {
  const data = await getJson<ApiRocketList>(`${LAUNCHER_PATH}${LIST_QUERY}`)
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
