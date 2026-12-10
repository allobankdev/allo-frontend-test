/**
 * composables/useRocket.ts
 *
 * Loads one rocket for the detail screen: from the store when it's already there,
 * otherwise from the API (after a page refresh or when opening a link directly).
 */

import { onScopeDispose, ref, toValue, watch, type MaybeRefOrGetter } from 'vue'
import { errorMessage, fetchRocket } from '@/api/rockets'
import { useRocketStore, type LoadStatus } from '@/stores/rockets'
import type { Rocket } from '@/types/rocket'

export const LOCAL_NOT_FOUND = 'This rocket was not found. Rockets you add are kept only until the page is reloaded.'

export function useRocket (id: MaybeRefOrGetter<string>) {
  const store = useRocketStore()
  const rocket = ref<Rocket | null>(null)
  const status = ref<LoadStatus>('idle')
  const error = ref<string | null>(null)
  let controller: AbortController | null = null

  async function load () {
    // A new ID (or a retry) replaces any request still running.
    controller?.abort()
    controller = null

    const currentId = toValue(id)
    const known = store.getById(currentId)
    if (known) {
      rocket.value = known
      status.value = 'success'
      error.value = null
      return
    }

    rocket.value = null
    // Added rockets live only in the store; the API has never heard of them.
    if (currentId.startsWith('local-')) {
      error.value = LOCAL_NOT_FOUND
      status.value = 'error'
      return
    }

    const thisRequest = new AbortController()
    controller = thisRequest
    status.value = 'loading'
    error.value = null
    try {
      rocket.value = await fetchRocket(currentId, thisRequest.signal)
      status.value = 'success'
    } catch (caught) {
      // Cancelled on purpose (left the screen or the ID changed): not an error to show.
      if (thisRequest.signal.aborted) {
        return
      }
      error.value = errorMessage(caught)
      status.value = 'error'
    }
  }

  watch(() => toValue(id), load, { immediate: true })

  // Runs when the screen using this is unmounted: cancel a request that's still running.
  onScopeDispose(() => {
    controller?.abort()
  })

  return { rocket, status, error, retry: load }
}
