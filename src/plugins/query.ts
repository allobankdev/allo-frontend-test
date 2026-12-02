/**
 * plugins/query.ts
 *
 * TanStack Query client. Server state (remote rockets) and client created
 * rockets both live in this cache; see src/features/rockets/queries.ts.
 */
import { QueryClient, type QueryClientConfig, VueQueryPlugin } from '@tanstack/vue-query'
import type { App } from 'vue'
import { isAbortError, isClientError } from '@/api/http'

declare module '@tanstack/vue-query' {
  interface Register {
    defaultError: Error
  }
}

export const MAX_RETRIES = 2

/** Never retry 4xx (deterministic, and 429 only burns more rate limit). */
export function shouldRetry (failureCount: number, error: unknown): boolean {
  if (isClientError(error) || isAbortError(error)) return false
  return failureCount < MAX_RETRIES
}

export const queryClientConfig: QueryClientConfig = {
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 30 * 60 * 1000,
      retry: shouldRetry,
      retryDelay: attempt => Math.min(1000 * 2 ** attempt, 8000),
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: false,
    },
  },
}

/** Factory, used by tests to get an isolated client. */
export function createQueryClient (config: QueryClientConfig = queryClientConfig): QueryClient {
  return new QueryClient(config)
}

/** App wide singleton (also usable outside components, e.g. router guards). */
export const queryClient = createQueryClient()

export function installQuery (app: App, client: QueryClient = queryClient): void {
  app.use(VueQueryPlugin, { queryClient: client })
}
