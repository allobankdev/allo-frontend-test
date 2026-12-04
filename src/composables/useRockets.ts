import { computed, ref } from 'vue'
import type { Rocket } from '@/types/rocket'
import { getRockets } from '@/services/rocketService'

// Module-level refs are shared by the list and detail routes.
const rockets = ref<Rocket[]>([])
const loading = ref(false)
const error = ref<string | null>(null)
const searchQuery = ref('')
let hasFetched = false
let pendingRequest: Promise<void> | null = null

async function fetchRockets() {
  if (pendingRequest) return pendingRequest

  loading.value = true
  error.value = null
  pendingRequest = (async () => {
    try {
      rockets.value = await getRockets()
      hasFetched = true
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Terjadi kesalahan saat mengambil data.'
    } finally {
      loading.value = false
      pendingRequest = null
    }
  })()

  return pendingRequest
}

const filteredRockets = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()
  if (!query) return rockets.value
  return rockets.value.filter((rocket) => rocket.full_name?.toLowerCase().includes(query))
})

function addRocket(rocket: Rocket) {
  rockets.value = [rocket, ...rockets.value]
}

export function useRockets() {
  return {
    rockets,
    loading,
    error,
    searchQuery,
    filteredRockets,
    fetchRockets,
    addRocket,
    hasFetched: () => hasFetched,
  }
}
