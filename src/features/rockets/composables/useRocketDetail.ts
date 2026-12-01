import { onMounted, onUnmounted, ref, toValue, watch, type MaybeRefOrGetter } from 'vue'
import { ApiError, errorMessageOf } from '@/shared/api/http'
import { fetchRocketById } from '../api/rocketApi'
import { useRocketStore } from '../store/useRocketStore'
import type { Rocket } from '../types'

export type DetailStatus = 'loading' | 'error' | 'not-found' | 'success'

const API_ID_PATTERN = /^\d+$/

/**
 * Reads the rocket from the store when it is already there (list visited first).
 * On a direct visit or refresh it fetches the single rocket itself.
 */
export function useRocketDetail (id: MaybeRefOrGetter<string>) {
  const store = useRocketStore()
  const rocket = ref<Rocket | null>(null)
  const status = ref<DetailStatus>('loading')
  const error = ref<string | null>(null)

  // Ignores answers that arrive after the id changed or the page was left.
  let requestToken = 0

  async function load (): Promise<void> {
    const token = ++requestToken
    const rocketId = toValue(id)
    error.value = null

    const cached = store.findById(rocketId)
    if (cached) {
      rocket.value = cached
      status.value = 'success'
      return
    }
    rocket.value = null
    if (!API_ID_PATTERN.test(rocketId)) {
      status.value = 'not-found'
      return
    }

    status.value = 'loading'
    try {
      const fetched = await fetchRocketById(rocketId)
      if (token === requestToken) {
        rocket.value = fetched
        status.value = 'success'
      }
    } catch (cause) {
      if (token !== requestToken) {
        return
      }
      if (cause instanceof ApiError && cause.status === 404) {
        status.value = 'not-found'
      } else {
        error.value = errorMessageOf(cause)
        status.value = 'error'
      }
    }
  }

  onMounted(load)
  watch(() => toValue(id), load)
  onUnmounted(() => {
    requestToken++
  })

  return { rocket, status, error, retry: load }
}
