/**
 * Launch Library 2 rocket endpoints.
 */
import { httpGetParsed } from './http'
import { type ApiLauncher, launcherListSchema, launcherSchema } from './rockets.schema'

export const ROCKETS_LIST_PATH = '/config/launcher/'
export const ROCKETS_LIST_QUERY = {
  manufacturer__name: 'SpaceX',
  mode: 'detailed',
  limit: 20,
} as const

export const rocketDetailPath = (id: string | number) => `/config/launcher/${encodeURIComponent(String(id))}/`

/** All SpaceX launchers (13 today, single page thanks to limit=20). */
export async function getRockets (signal?: AbortSignal): Promise<ApiLauncher[]> {
  const page = await httpGetParsed(ROCKETS_LIST_PATH, launcherListSchema, {
    signal,
    query: ROCKETS_LIST_QUERY,
  })
  return page.results
}

/**
 * One launcher by numeric LL2 id. The detail endpoint already returns the
 * detailed shape (verified against lldev), so no `mode` param is needed.
 */
export async function getRocket (id: string | number, signal?: AbortSignal): Promise<ApiLauncher> {
  return httpGetParsed(rocketDetailPath(id), launcherSchema, { signal })
}
