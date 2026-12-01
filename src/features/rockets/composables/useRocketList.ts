import { onMounted, ref } from 'vue'
import { errorMessageOf } from '@/shared/api/http'
import { fetchRockets } from '../api/rocketApi'
import type { LoadStatus, Rocket } from '../types'

/** Loads the rocket list when the page mounts. Call `retry` after a failure. */
export function useRocketList () {
  const rockets = ref<Rocket[]>([])
  const status = ref<LoadStatus>('idle')
  const error = ref<string | null>(null)

  async function load (): Promise<void> {
    status.value = 'loading'
    error.value = null
    try {
      rockets.value = await fetchRockets()
      status.value = 'success'
    } catch (cause) {
      error.value = errorMessageOf(cause)
      status.value = 'error'
    }
  }

  onMounted(load)

  return { rockets, status, error, retry: load }
}
