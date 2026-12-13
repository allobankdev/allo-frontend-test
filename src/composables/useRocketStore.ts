import { computed, ref } from 'vue'
import { fetchRocketDetail, fetchSpaceXRockets } from '@/services/rocketService'
import type { NewRocketInput, Rocket } from '@/types/rocket'

const rockets = ref<Rocket[]>([])
const loading = ref(false)
const error = ref<string | null>(null)
const hasLoaded = ref(false)

const searchQuery = ref('')
const statusFilter = ref<'ALL' | 'WITH_IMAGE' | 'HAS_FIRST_FLIGHT'>('ALL')

export function useRocketStore() {
  async function loadRockets(force = false) {
    if (hasLoaded.value && !force) return

    loading.value = true
    error.value = null

    try {
      const apiRockets = await fetchSpaceXRockets()
      const localRockets = rockets.value.filter(r => r.isLocal)
      rockets.value = [...localRockets, ...apiRockets]
      hasLoaded.value = true
    } catch (err) {
      error.value =
        err instanceof Error ? err.message : 'Failed to load SpaceX rockets.'
    } finally {
      loading.value = false
    }
  }

  function addRocket(input: NewRocketInput) {
    const newRocket: Rocket = {
      id: Date.now(),
      full_name: input.full_name.trim(),
      description: input.description.trim() || null,
      image_url: input.image_url.trim() || null,
      launch_cost: input.launch_cost.trim() || null,
      maiden_flight: input.maiden_flight.trim() || null,
      manufacturer: {
        name: 'SpaceX',
        country_code: input.country_code.trim() || null,
      },
      isLocal: true,
    }

    rockets.value = [newRocket, ...rockets.value]
  }

  const filteredRockets = computed(() => {
    const keyword = searchQuery.value.trim().toLowerCase()

    return rockets.value.filter(rocket => {
      const matchesKeyword =
        !keyword ||
        rocket.full_name?.toLowerCase().includes(keyword) ||
        rocket.description?.toLowerCase().includes(keyword)

      if (!matchesKeyword) return false

      if (statusFilter.value === 'WITH_IMAGE') {
        return Boolean(rocket.image_url)
      }
      if (statusFilter.value === 'HAS_FIRST_FLIGHT') {
        return Boolean(rocket.maiden_flight)
      }

      return true
    })
  })

  async function getRocketById(id: string | number): Promise<Rocket> {
    const numericId = Number(id)
    const existing = rockets.value.find(r => r.id === numericId)
    if (existing) {
      return existing
    }
    return await fetchRocketDetail(id)
  }

  return {
    rockets,
    filteredRockets,
    loading,
    error,
    searchQuery,
    statusFilter,
    loadRockets,
    addRocket,
    getRocketById,
  }
}