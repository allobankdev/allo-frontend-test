import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import { fetchRockets } from '@/services/rocketApi'
import type { NewRocketInput, Rocket } from '@/types/rocket'

type Status = 'idle' | 'loading' | 'success' | 'error'

const STORAGE_KEY = 'allo-spacex:local-rockets'

function readLocalRockets(): Rocket[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export const useRocketStore = defineStore('rockets', () => {
  const remoteRockets = ref<Rocket[]>([])
  const localRockets = ref<Rocket[]>(readLocalRockets()) // added by the user (API is read-only)
  const status = ref<Status>('idle')
  const errorMessage = ref('')
  const searchQuery = ref('')

  // Keep added rockets across page reloads.
  watch(
    localRockets,
    (value) => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
      } catch {
        // Storage can be unavailable (private mode, quota). The app still works in memory.
      }
    },
    { deep: true },
  )

  const rockets = computed(() => [...localRockets.value, ...remoteRockets.value])

  const filteredRockets = computed(() => {
    const query = searchQuery.value.trim().toLowerCase()
    if (!query) return rockets.value
    return rockets.value.filter((rocket) => rocket.name.toLowerCase().includes(query))
  })

  async function loadRockets() {
    status.value = 'loading'
    errorMessage.value = ''
    try {
      remoteRockets.value = await fetchRockets()
      status.value = 'success'
    } catch (error) {
      errorMessage.value = error instanceof Error ? error.message : 'Something went wrong'
      status.value = 'error'
    }
  }

  function addRocket(input: NewRocketInput) {
    localRockets.value.unshift({
      id: `local-${crypto.randomUUID()}`,
      name: input.name.trim(),
      description: input.description?.trim() || null,
      imageUrl: input.imageUrl?.trim() || null,
      launchCost: input.launchCost ?? null,
      country: input.country?.trim() || null,
      firstFlight: input.firstFlight || null,
      isLocal: true,
    })
  }

  function findById(id: string): Rocket | undefined {
    return rockets.value.find((rocket) => rocket.id === id)
  }

  return {
    status,
    errorMessage,
    searchQuery,
    rockets,
    filteredRockets,
    loadRockets,
    addRocket,
    findById,
  }
})