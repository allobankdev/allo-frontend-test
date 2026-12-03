/**
 * composables/useRocketDetail.ts
 *
 * Loads one rocket for the detail screen:
 * 1. from the store, when the list is already loaded or the rocket was added by the user;
 * 2. else from the API.
 * A new route id loads again, and leaving the screen cancels the request.
 */

import { computed, onBeforeUnmount, ref, watch, type Ref } from 'vue'
import { ApiError, isAbortError, toErrorMessage } from '@/api/http'
import { fetchRocketById } from '@/api/rocketApi'
import { useRocketStore } from '@/stores/rockets'
import { isLocalId } from '@/utils/localRockets'
import type { LoadStatus, Rocket } from '@/types/rocket'

export type RocketDetailStatus = Exclude<LoadStatus, 'idle'> | 'not-found'

const API_ID = /^\d+$/

export function useRocketDetail(id: Ref<string>) {
  const store = useRocketStore()
  const fetched = ref<Rocket | null>(null)
  const status = ref<RocketDetailStatus>('loading')
  const error = ref<string | null>(null)
  let controller: AbortController | null = null

  const rocket = computed(
    () => store.findRocket(id.value) ?? (fetched.value?.id === id.value ? fetched.value : null),
  )

  async function load(): Promise<void> {
    controller?.abort()
    error.value = null

    if (store.findRocket(id.value)) {
      status.value = 'success'
      return
    }
    // A local id that is not in the store was removed or never existed; the API cannot know it.
    if (isLocalId(id.value) || !API_ID.test(id.value)) {
      status.value = 'not-found'
      return
    }

    const current = new AbortController()
    controller = current
    status.value = 'loading'
    try {
      fetched.value = await fetchRocketById(id.value, current.signal)
      status.value = 'success'
    } catch (cause) {
      if (isAbortError(cause)) return
      if (cause instanceof ApiError && cause.kind === 'not-found') {
        status.value = 'not-found'
        return
      }
      error.value = toErrorMessage(cause)
      status.value = 'error'
    }
  }

  watch(id, load, { immediate: true })
  onBeforeUnmount(() => controller?.abort())

  return { rocket, status, error, retry: load }
}
