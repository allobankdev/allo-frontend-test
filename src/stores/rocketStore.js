
import { defineStore } from 'pinia'
import { getRockets } from '../services/rocketService'
import { getRocketById } from '../services/rocketService'

export const useRocketStore = defineStore('rocket', {
  state: () => ({
    rockets: [],
    loading: false,
    error: null,
    searchQuery: '',
    selectedRocket: null,
    detailLoading: false,
    detailError: null,
  }),

  getters: {
    totalRockets: (state) => state.rockets.length,

    filteredRockets: (state) => {
      const keyword = state.searchQuery.toLowerCase().trim()

      if (!keyword) {
        return state.rockets
      }

      return state.rockets.filter((rocket) =>
        (rocket.full_name || '')
          .toLowerCase()
          .includes(keyword)
      )
    },
  },

  actions: {
    async fetchRockets() {
      this.loading = true
      this.error = null

      try {
        this.rockets = await getRockets()
      } catch (error) {
        console.error('Failed to fetch rockets:', error)

        this.error =
          error.response?.data?.detail ||
          error.message ||
          'Failed to load rocket data'
      } finally {
        this.loading = false
      }
    },

    addRocket(rocketData) {
      const newRocket = {
        id: `local-${Date.now()}`,
        full_name: rocketData.full_name,
        description: rocketData.description || '',
        image_url: rocketData.image_url || null,
        launch_cost: null,
        maiden_flight: null,
        manufacturer: {
          country_code: null,
        },
      }

      this.rockets.unshift(newRocket)
    },

    async fetchRocketById(id) {
      this.detailLoading = true
      this.detailError = null
      this.selectedRocket = null

      try {
        const localRocket = this.rockets.find(
          (rocket) => String(rocket.id) === String(id)
        )

        if (localRocket) {
          this.selectedRocket = localRocket
          return
        }
 
        this.selectedRocket = await getRocketById(id)
      } catch (error) {
        console.error('Failed to fetch rocket detail:', error)

        this.detailError =
          error.response?.data?.detail ||
          error.message ||
          'Failed to load rocket detail'
      } finally {
        this.detailLoading = false
      }
    },

  },
})
