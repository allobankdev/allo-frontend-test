/**
 * Rocket queries.
 *
 * Cache layout:
 *   rocketKeys.list()       Rocket[] from the API (server state)
 *   rocketKeys.local()      Rocket[] created in this browser (never stale, never GC'd,
 *                           mirrored to localStorage). Separate key so refetching or
 *                           invalidating the remote list can never wipe them.
 *   rocketKeys.detail(id)   Rocket | null for one rocket
 */
import {
  type QueryClient,
  useQuery,
  useQueryClient,
} from '@tanstack/vue-query'
import { computed, type MaybeRefOrGetter, toValue } from 'vue'
import { HttpError, toUserMessage } from '@/api/http'
import { getRocket, getRockets } from '@/api/rockets.api'
import { queryClient as appQueryClient } from '@/plugins/query'
import { rocketKeys } from './keys'
import { isLocalRocketId, isRemoteRocketId, type Rocket, toRocket } from './model'
import { readLocalRockets } from './storage'

/* ------------------------------------------------------------------ fetchers */

export async function fetchRockets (signal?: AbortSignal): Promise<Rocket[]> {
  const launchers = await getRockets(signal)
  return launchers.map(toRocket)
}

function notFound (id: string): HttpError {
  return new HttpError(404, `local:${id}`)
}

/**
 * Resolve one rocket. Local ids are answered from the local cache without any
 * network request; malformed ids fail fast with a 404 style HttpError.
 */
export async function fetchRocket (client: QueryClient, id: string, signal?: AbortSignal): Promise<Rocket> {
  if (isLocalRocketId(id)) {
    const local = client.getQueryData<Rocket[]>(rocketKeys.local()) ?? readLocalRockets()
    const match = local.find(rocket => rocket.id === id)
    if (!match) throw notFound(id)
    return match
  }
  if (!isRemoteRocketId(id)) throw notFound(id)
  return toRocket(await getRocket(id, signal))
}

/** Rocket from list or local caches (no network). */
export function findCachedRocket (client: QueryClient, id: string): Rocket | undefined {
  const pools = [rocketKeys.local(), rocketKeys.list()]
  for (const key of pools) {
    const match = client.getQueryData<Rocket[]>(key)?.find(rocket => rocket.id === id)
    if (match) return match
  }
  return undefined
}

/* ------------------------------------------------------------------ options */

export const remoteRocketsQueryOptions = () => ({
  queryKey: rocketKeys.list(),
  queryFn: ({ signal }: { signal: AbortSignal }) => fetchRockets(signal),
})

export const localRocketsQueryOptions = () => ({
  queryKey: rocketKeys.local(),
  queryFn: (): Rocket[] => readLocalRockets(),
  initialData: readLocalRockets,
  staleTime: Number.POSITIVE_INFINITY,
  gcTime: Number.POSITIVE_INFINITY,
})

export const rocketDetailQueryOptions = (client: QueryClient, id: string) => ({
  queryKey: rocketKeys.detail(id),
  queryFn: ({ signal }: { signal: AbortSignal }) => fetchRocket(client, id, signal),
  // Local rockets only change through our own mutations, which update the cache directly.
  ...(isLocalRocketId(id) ? { staleTime: Number.POSITIVE_INFINITY } : {}),
})

/* --------------------------------------------------------------- composables */

/** Remote SpaceX rockets (API). */
export function useRemoteRocketsQuery () {
  return useQuery(remoteRocketsQueryOptions())
}

/** Client created rockets (always defined, hydrated from localStorage). */
export function useLocalRockets () {
  return useQuery(localRocketsQueryOptions())
}

/**
 * Merged list for the list screen: local rockets first, then API rockets.
 * Status fields describe the remote request (local data is always ready).
 */
export function useRocketsQuery () {
  const remote = useRemoteRocketsQuery()
  const local = useLocalRockets()

  const localRockets = computed<Rocket[]>(() => local.data.value ?? [])
  const remoteRockets = computed<Rocket[]>(() => remote.data.value ?? [])
  const rockets = computed<Rocket[]>(() => [...localRockets.value, ...remoteRockets.value])
  const errorMessage = computed<string | null>(() =>
    remote.error.value ? toUserMessage(remote.error.value) : null,
  )

  return {
    /** Local first, then remote. */
    rockets,
    localRockets,
    remoteRockets,
    status: remote.status,
    error: remote.error,
    errorMessage,
    isPending: remote.isPending,
    isLoading: remote.isLoading,
    isError: remote.isError,
    isSuccess: remote.isSuccess,
    isFetching: remote.isFetching,
    isRefetching: remote.isRefetching,
    dataUpdatedAt: remote.dataUpdatedAt,
    refetch: remote.refetch,
    remote,
    local,
  }
}

/**
 * One rocket by id (route param). Shows the cached list entry instantly as
 * placeholder data, then refreshes from the detail endpoint in the background.
 * Local ids resolve from the local cache with no network request.
 */
export function useRocketQuery (id: MaybeRefOrGetter<string | null | undefined>) {
  const client = useQueryClient()
  const currentId = computed(() => toValue(id) ?? '')

  const query = useQuery(computed(() => ({
    ...rocketDetailQueryOptions(client, currentId.value),
    enabled: currentId.value !== '',
    placeholderData: () => findCachedRocket(client, currentId.value),
  })))

  const rocket = computed<Rocket | null>(() => query.data.value ?? null)
  const isNotFound = computed(() => query.error.value instanceof HttpError && query.error.value.status === 404)
  const errorMessage = computed<string | null>(() =>
    query.error.value ? toUserMessage(query.error.value) : null,
  )

  return {
    ...query,
    rocket,
    isNotFound,
    errorMessage,
  }
}

/**
 * Warm the detail cache (e.g. on card hover / focus). No-op for local ids,
 * which are already in memory. Never throws.
 */
export function prefetchRocket (id: string, client: QueryClient = appQueryClient): Promise<void> {
  if (!id || isLocalRocketId(id) || !isRemoteRocketId(id)) return Promise.resolve()
  return client.prefetchQuery(rocketDetailQueryOptions(client, id))
}
