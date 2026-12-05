import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { fetchRockets } from '@/services/rocketApi'
import type { LoadStatus, NewRocketInput, Rocket } from '@/types/rocket'

export const useRocketStore = defineStore('rocket', () => {
  const apiRockets = ref<Rocket[]>([])
  const localRockets = ref<Rocket[]>([])
  const status = ref<LoadStatus>('idle')
  const error = ref('')
  const query = ref('')
  let localCount = 0

  // roket buatan user di atas, biar langsung kelihatan
  const rockets = computed(() => [...localRockets.value, ...apiRockets.value])

  const filtered = computed(() => {
    const q = query.value.trim().toLowerCase()
    if (!q) return rockets.value
    return rockets.value.filter(
      (r) => r.name.toLowerCase().includes(q) || r.description.toLowerCase().includes(q),
    )
  })

  function findRocket(id: string) {
    return rockets.value.find((r) => r.id === id)
  }

  async function loadRockets(force = false) {
    if (status.value === 'loading') return
    if (status.value === 'success' && !force) return

    status.value = 'loading'
    error.value = ''
    try {
      apiRockets.value = await fetchRockets()
      status.value = 'success'
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Something went wrong'
      status.value = 'error'
    }
  }

  function addRocket(input: NewRocketInput): Rocket {
    localCount += 1
    const rocket: Rocket = {
      id: `local-${localCount}`,
      name: input.name.trim(),
      description: input.description.trim(),
      imageUrl: input.imageUrl?.trim() || null,
      launchCost: input.launchCost ?? null,
      country: input.country?.trim() || null,
      firstFlight: input.firstFlight || null,
    }
    localRockets.value.unshift(rocket)
    return rocket
  }

  return { rockets, filtered, status, error, query, loadRockets, addRocket, findRocket }
})