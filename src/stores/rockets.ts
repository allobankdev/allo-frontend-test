import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { toRocket } from '@/mappers/rocket'
import { ApiError, getErrorMessage, isAbortError } from '@/services/http'
import { getLauncherById, getLaunchers } from '@/services/launcherApi'
import type { DetailStatus, RequestStatus, Rocket, RocketDraft } from '@/types/rocket'

const API_ROCKET_ID_PATTERN = /^\d+$/

export const useRocketStore = defineStore('rockets', () => {
  const apiRockets = ref<Rocket[]>([])
  const localRockets = ref<Rocket[]>([])
  const listStatus = ref<RequestStatus>('idle')
  const listError = ref<string | null>(null)
  const detailStatus = ref<DetailStatus>('idle')
  const detailError = ref<string | null>(null)

  const rockets = computed(() => [...localRockets.value, ...apiRockets.value])

  function getById (id: string): Rocket | undefined {
    return rockets.value.find(rocket => rocket.id === id)
  }

  function upsertApiRocket (rocket: Rocket): void {
    const index = apiRockets.value.findIndex(item => item.id === rocket.id)

    if (index === -1) {
      apiRockets.value.push(rocket)
      return
    }

    apiRockets.value.splice(index, 1, rocket)
  }

  function addRocket (draft: RocketDraft): void {
    localRockets.value.unshift({
      id: crypto.randomUUID(),
      ...draft,
    })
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
        return
      }

      listError.value = getErrorMessage(error)
      listStatus.value = 'error'
    }
  }

  async function fetchRocketById (id: string, signal?: AbortSignal): Promise<void> {
    detailError.value = null

    if (getById(id)) {
      detailStatus.value = 'success'
      return
    }

    if (!API_ROCKET_ID_PATTERN.test(id)) {
      detailStatus.value = 'not-found'
      return
    }

    detailStatus.value = 'loading'

    try {
      const launcher = await getLauncherById(Number(id), signal)
      upsertApiRocket(toRocket(launcher))
      detailStatus.value = 'success'
    } catch (error) {
      if (isAbortError(error)) {
        return
      }

      if (error instanceof ApiError && error.status === 404) {
        detailStatus.value = 'not-found'
        return
      }

      detailError.value = getErrorMessage(error)
      detailStatus.value = 'error'
    }
  }

  return {
    rockets,
    listStatus,
    listError,
    detailStatus,
    detailError,
    getById,
    addRocket,
    fetchRockets,
    fetchRocketById,
  }
})
