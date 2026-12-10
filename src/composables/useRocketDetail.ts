import { onBeforeUnmount, ref, watch, type Ref } from 'vue'
import { useRocketStore } from '@/stores/rockets'
import { getErrorMessage, isAbortError } from '@/utils/errors'
import type { RequestStatus, Rocket } from '@/types/rocket'

export function useRocketDetail (id: Ref<string>) {
  const store = useRocketStore()

  const rocket = ref<Rocket | null>(null)
  const status = ref<RequestStatus>('idle')
  const error = ref<string | null>(null)

  let controller: AbortController | null = null

  async function load () {
    controller?.abort()
    controller = new AbortController()

    status.value = 'loading'
    error.value = null
    try {
      rocket.value = await store.getDetailRocket(id.value, controller.signal)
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

  return { rocket, status, error, reload: load }
}
