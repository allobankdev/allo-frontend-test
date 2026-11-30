import { onBeforeUnmount, ref, watch, type Ref } from 'vue'
import { getErrorMessage, isAbortError, useRocketStore } from '@/stores/rockets'
import type { AsyncStatus, Rocket } from '@/types/rocket'

/**
 * Loads a single rocket for the detail page and exposes its UI state.
 * Reacts to `id` changes and cancels in-flight requests on unmount.
 */
export function useRocketDetail (id: Ref<string>) {
  const store = useRocketStore()

  const rocket = ref<Rocket | null>(null)
  const status = ref<AsyncStatus>('idle')
  const error = ref<string | null>(null)

  let controller: AbortController | null = null

  async function load () {
    controller?.abort()
    controller = new AbortController()

    status.value = 'loading'
    error.value = null
    try {
      rocket.value = await store.getRocketById(id.value, controller.signal)
      status.value = 'success'
    } catch (err) {
      if (isAbortError(err)) return
      rocket.value = null
      error.value = getErrorMessage(err)
      status.value = 'error'
    }
  }

  watch(id, load, { immediate: true })

  onBeforeUnmount(() => controller?.abort())

  return { rocket, status, error, retry: load }
}
