import { onMounted, onUnmounted, ref, toValue, watch, type MaybeRefOrGetter } from 'vue'
import { ApiError, errorMessageOf } from '@/shared/api/http'
import { fetchRocketById } from '../api/rocketApi'
import type { Rocket } from '../types'

export type DetailStatus = 'loading' | 'error' | 'not-found' | 'success'

const API_ID_PATTERN = /^\d+$/

/** Fetches one rocket by id. Answers that arrive after the id changed or the page was left are ignored. */
export function useRocketDetail (id: MaybeRefOrGetter<string>) {
  const rocket = ref<Rocket | null>(null)
  const status = ref<DetailStatus>('loading')
  const error = ref<string | null>(null)

  let requestToken = 0

  async function load (): Promise<void> {
    const token = ++requestToken
    const rocketId = toValue(id)
    error.value = null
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
