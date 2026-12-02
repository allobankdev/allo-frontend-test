import { reactive, computed } from 'vue'
import type { Rocket, NewRocketPayload } from '@/types/rocket'
import { fetchSpaceXRockets, fetchRocketById } from '@/services/rocket'

interface RocketState {
  rockets: Rocket[]
  selectedRocket: Rocket | null
  loadingList: boolean
  errorList: string | null
  loadingDetail: boolean
  errorDetail: string | null
  hasFetchedList: boolean
}

const state = reactive<RocketState>({
  rockets: [],
  selectedRocket: null,
  loadingList: false,
  errorList: null,
  loadingDetail: false,
  errorDetail: null,
  hasFetchedList: false,
})

export function useRocketStore() {
  async function loadRockets(force = false) {
    if (state.hasFetchedList && !force) return

    state.loadingList = true
    state.errorList = null
    try {
      const apiRockets = await fetchSpaceXRockets()
      const localRockets = state.rockets.filter((r) => r.isLocal)
      state.rockets = [...localRockets, ...apiRockets]
      state.hasFetchedList = true
    } catch (err) {
      state.errorList = err instanceof Error ? err.message : 'An unexpected error occurred.'
    } finally {
      state.loadingList = false
    }
  }

  async function loadRocketDetail(id: number) {
    state.loadingDetail = true
    state.errorDetail = null
    state.selectedRocket = null

    const localMatch = state.rockets.find((r) => r.id === id && r.isLocal)
    if (localMatch) {
      state.selectedRocket = localMatch
      state.loadingDetail = false
      return
    }

    try {
      state.selectedRocket = await fetchRocketById(id)
    } catch (err) {
      state.errorDetail = err instanceof Error ? err.message : 'Unable to load rocket details.'
    } finally {
      state.loadingDetail = false
    }
  }

  function addRocket(payload: NewRocketPayload) {
    const newRocket: Rocket = {
      id: Date.now(),
      full_name: payload.full_name.trim(),
      description: payload.description.trim() || null,
      image_url: payload.image_url.trim() || null,
      launch_cost: payload.launch_cost.trim() || null,
      maiden_flight: payload.maiden_flight || null,
      manufacturer: {
        name: 'SpaceX',
        country_code: payload.country_code.trim() || 'USA',
      },
      isLocal: true,
    }
    state.rockets.unshift(newRocket)
  }

  return {
    state,
    rockets: computed(() => state.rockets),
    loadRockets,
    loadRocketDetail,
    addRocket,
  }
}