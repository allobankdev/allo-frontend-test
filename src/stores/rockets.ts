import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { toRocket } from '@/mappers/rocket'
import { getErrorMessage, isAbortError } from '@/services/http'
import { getLaunchers } from '@/services/launcherApi'
import type { RequestStatus, Rocket } from '@/types/rocket'

export const useRocketStore = defineStore('rockets', () => {
  const apiRockets = ref<Rocket[]>([])
  const localRockets = ref<Rocket[]>([])
  const listStatus = ref<RequestStatus>('idle')
  const listError = ref<string | null>(null)

  const rockets = computed(() => [...localRockets.value, ...apiRockets.value])

  function getById (id: string): Rocket | undefined {
    return rockets.value.find(rocket => rocket.id === id)
  }

  async function fetchRockets (signal?: AbortSignal): Promise<void> {
    listStatus.value = 'loading'
    listError.value = null

    try {
      const response = await getLaunchers(signal)
      apiRockets.value = response.results.map(toRocket)
      listStatus.value = 'success'
    } catch (error) {
      if (isAbortError(error)) {
        listStatus.value = 'idle'
        return
      }

      listError.value = getErrorMessage(error)
      listStatus.value = 'error'
    }
  }

  return {
    rockets,
    listStatus,
    listError,
    getById,
    fetchRockets,
  }
})
