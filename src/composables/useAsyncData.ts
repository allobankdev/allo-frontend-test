/**
 * composables/useAsyncData.ts
 *
 * Loading / error / success state for one async request owned by a component.
 * A new run() cancels the previous one, and the request is cancelled when the
 * component unmounts, so a slow response can never overwrite newer data.
 */

import { onBeforeUnmount, ref, shallowRef } from 'vue'
import { ApiError, isAbortError, toErrorMessage } from '@/api/http'
import type { LoadStatus } from '@/stores/rockets'

export function useAsyncData<T> (loader: (signal: AbortSignal) => Promise<T>) {
  const data = shallowRef<T | null>(null)
  const status = ref<LoadStatus>('idle')
  const error = ref<string | null>(null)
  const notFound = ref(false)

  let controller: AbortController | null = null

  async function run (): Promise<void> {
    controller?.abort()
    const current = new AbortController()
    controller = current

    status.value = 'loading'
    error.value = null
    notFound.value = false

    try {
      const result = await loader(current.signal)
      if (current.signal.aborted) return
      data.value = result
      status.value = 'success'
    } catch (e) {
      if (current.signal.aborted || isAbortError(e)) return
      data.value = null
      error.value = toErrorMessage(e)
      notFound.value = e instanceof ApiError && e.isNotFound
      status.value = 'error'
    }
  }

  onBeforeUnmount(() => controller?.abort())

  return { data, status, error, notFound, run }
}
