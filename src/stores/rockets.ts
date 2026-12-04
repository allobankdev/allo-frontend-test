import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { fetchRocket, fetchRockets } from '@/services/rocketApi'
import type { LoadStatus, Rocket, RocketInput } from '@/types/rocket'

export const useRocketStore = defineStore('rockets', () => {
  const remoteRockets = ref<Rocket[]>([])
  const localRockets = ref<Rocket[]>([])
  const status = ref<LoadStatus>('idle')
  const error = ref<string | null>(null)

  const rockets = computed(() => [...localRockets.value, ...remoteRockets.value])

  async function loadRockets () {
    status.value = 'loading'
    error.value = null
    try {
      remoteRockets.value = await fetchRockets()
      status.value = 'success'
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Something went wrong'
      status.value = 'error'
    }
  }

  async function getRocket (id: string): Promise<Rocket> {
    const known = rockets.value.find(rocket => rocket.id === id)
    if (known) {
      return known
    }
    return fetchRocket(id)
  }

  function addRocket (input: RocketInput) {
    localRockets.value.unshift({
      id: `local-${crypto.randomUUID()}`,
      name: input.name.trim(),
      description: input.description.trim() || null,
      imageUrl: input.imageUrl.trim() || null,
      launchCost: input.launchCost,
      country: input.country.trim() || null,
      maidenFlight: input.maidenFlight || null,
      active: input.active,
      isLocal: true,
    })
  }

  return { rockets, status, error, loadRockets, getRocket, addRocket }
})
