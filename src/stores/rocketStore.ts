import { defineStore } from 'pinia'
import { getApiErrorMessage, getSpaceXRockets } from '@/services/rocketApi'
import type { NewRocket, Rocket } from '@/types/rocket'

interface RocketState {
  rockets: Rocket[]
  loading: boolean
  error: string | null
}

export const useRocketStore = defineStore('rocket', {
  state: (): RocketState => ({
    rockets: [],
    loading: false,
    error: null,
  }),

  actions: {
    async fetchRockets() {
      this.loading = true
      this.error = null

      try {
        const apiRockets = await getSpaceXRockets()
        const customRockets = this.rockets.filter((rocket) => rocket.isCustom)
        this.rockets = [...customRockets, ...apiRockets]
      } catch (error) {
        this.error = getApiErrorMessage(error)
      } finally {
        this.loading = false
      }
    },

    addRocket(payload: NewRocket) {
      this.rockets.unshift({
        id: `custom-${Date.now()}`,
        full_name: payload.full_name.trim(),
        description: payload.description.trim(),
        image_url: payload.image_url?.trim() || null,
        launch_cost: payload.launch_cost,
        maiden_flight: payload.maiden_flight || null,
        manufacturer: { country_code: payload.country_code.trim() || 'USA' },
        isCustom: true,
      })
    },
  },
})
