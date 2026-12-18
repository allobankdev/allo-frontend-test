import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { rocketService } from '@/services/rocketService'
import type { CreateRocketPayload, Rocket } from '@/types/rocket'

export type LoadStatus = 'idle' | 'loading' | 'success' | 'error'

export const useRocketStore = defineStore('rocket', () => {
  const apiRockets = ref<Rocket[]>([])
  const localRockets = ref<Rocket[]>([])
  const status = ref<LoadStatus>('idle')
  const errorMessage = ref('')
  const search = ref('')

  const rockets = computed(() => [...localRockets.value, ...apiRockets.value])

  const filteredRockets = computed(() => {
    const keyword = search.value.trim().toLowerCase()
    if (!keyword) return rockets.value
    return rockets.value.filter((r) =>
      [r.full_name, r.description].some((text) => text?.toLowerCase().includes(keyword)),
    )
  })

  async function fetchRockets() {
    if (status.value === 'loading') return
    status.value = 'loading'
    errorMessage.value = ''
    try {
      const data = await rocketService.getRockets()
      apiRockets.value = data.results
      status.value = 'success'
    } catch (e) {
      errorMessage.value = e instanceof Error ? e.message : 'Failed to load rockets'
      status.value = 'error'
    }
  }

  function addRocket(payload: CreateRocketPayload) {
    localRockets.value.unshift({
      id: -Date.now(), // negatif supaya tidak bentrok dengan id dari API
      full_name: payload.full_name,
      description: payload.description,
      image_url: payload.image_url || null,
      launch_cost: payload.launch_cost ?? null,
      maiden_flight: payload.maiden_flight ?? null,
      manufacturer: payload.manufacturer ?? null,
    })
  }

  /** Cari di cache dulu (list mode=detailed sudah lengkap), baru ke API. */
  async function getRocketById(id: number): Promise<Rocket> {
    const cached = rockets.value.find((r) => r.id === id)
    if (cached) return cached
    return rocketService.getRocketById(id)
  }

  return {
    status, errorMessage, search,
    rockets, filteredRockets,
    fetchRockets, addRocket, getRocketById,
  }
})