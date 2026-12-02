import { type QueryClient, VueQueryPlugin } from '@tanstack/vue-query'
import { createApp } from 'vue'
import { createQueryClient } from '@/plugins/query'

/**
 * Run a composable inside a real component setup with a fresh QueryClient.
 * Retries are disabled so error paths resolve immediately.
 */
export function withSetup<T> (composable: () => T, client: QueryClient = createTestQueryClient()) {
  let result!: T
  const app = createApp({
    setup () {
      result = composable()
      return () => null
    },
  })
  app.use(VueQueryPlugin, { queryClient: client })
  app.mount(document.createElement('div'))
  return { result, app, client, unmount: () => app.unmount() }
}

export function createTestQueryClient (): QueryClient {
  return createQueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Number.POSITIVE_INFINITY } },
  })
}
