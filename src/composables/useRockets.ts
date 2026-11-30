import { ref, readonly } from 'vue'
import type { Rocket, NewRocketPayload } from '@/types/rocket'
import { fetchRockets, fetchRocketById } from '@/services/rocketApi'

const LOCAL_ROCKETS_KEY = 'localRockets'

function readLocalRockets(): Rocket[] {
  try {
    const raw = localStorage.getItem(LOCAL_ROCKETS_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveLocalRockets(list: Rocket[]) {
  try {
    const localOnly = list.filter((r) => r.isLocal)
    localStorage.setItem(LOCAL_ROCKETS_KEY, JSON.stringify(localOnly))
  } catch {
  }
}

// Singleton state di luar fungsi agar persisten antar-halaman
const rockets = ref<Rocket[]>(readLocalRockets())
const loading = ref(false)
const error = ref<string | null>(null)
const hasFetched = ref(false)

export function useRockets() {
  async function loadRockets(force = false) {
    if (hasFetched.value && !force) return

    loading.value = true
    error.value = null

    try {
      const apiRockets = await fetchRockets()
      // Pertahankan roket lokal yang sudah ditambahkan user jika di-refresh paksa
      const localRockets = rockets.value.filter((r) => r.isLocal)
      rockets.value = [...localRockets, ...apiRockets]
      hasFetched.value = true
    } catch (err) {
      error.value =
        err instanceof Error ? err.message : 'An unexpected error occurred.'
    } finally {
      loading.value = false
    }
  }

  function addRocket(payload: NewRocketPayload): Rocket {
    const newRocket: Rocket = {
      id: Date.now(),
      full_name: payload.full_name.trim(),
      description: payload.description?.trim() || null,
      image_url: payload.image_url?.trim() || null,
      launch_cost:
        payload.launch_cost !== '' && payload.launch_cost !== undefined
          ? payload.launch_cost
          : null,
      maiden_flight: payload.maiden_flight?.trim() || null,
      manufacturer: {
        country_code: payload.country_code?.trim().toUpperCase() || null,
      },
      isLocal: true,
    }

    rockets.value.unshift(newRocket)
    saveLocalRockets(rockets.value)
    return newRocket
  }

  async function getRocketById(id: string | number): Promise<Rocket> {
    const existing = rockets.value.find((r) => String(r.id) === String(id))
    if (existing) {
      return existing
    }

    return await fetchRocketById(id)
  }

  return {
    rockets: readonly(rockets),
    loading: readonly(loading),
    error: readonly(error),
    hasFetched: readonly(hasFetched),
    loadRockets,
    addRocket,
    getRocketById,
  }
}