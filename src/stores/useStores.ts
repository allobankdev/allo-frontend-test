import { defineStore } from "pinia"
import { ref, computed } from "vue"
import { type Rocket } from "../types/Rocket"
import { getAllRockets } from "../services/RocketList"

export const useRocketStore = defineStore("rockets", () => {
  const rockets = ref<Rocket[]>([])
  const isLoading = ref(false)
  const isSubmitting = ref(false)
  const errorMessage = ref("")
  const isLoaded = ref(false)

  const searchQuery = ref("")
  const minCost = ref<number | undefined>(undefined)
  const maxCost = ref<number | undefined>(undefined)
  const isAnd = ref(true)

  const filteredRockets = computed(() => {
    return rockets.value.filter((rocket) => {
      const q = searchQuery.value.trim().toLowerCase()
      const matchesSearch =
        !q ||
        rocket.full_name.toLowerCase().includes(q) ||
        rocket.description.toLowerCase().includes(q)

      const cost = Number(rocket.launch_cost)
      const matchesMin = minCost.value === undefined || cost >= minCost.value
      const matchesMax = maxCost.value === undefined || cost <= maxCost.value
      const matchesCost = matchesMin && matchesMax

      if (isAnd.value) {
        return matchesSearch && matchesCost
      } else {
        const hasSearch = q.length > 0
        const hasCost = minCost.value !== undefined || maxCost.value !== undefined
        if (!hasSearch && !hasCost) return true
        return (hasSearch && matchesSearch) || (hasCost && matchesCost)
      }
    })
  })

  const getRocketById = (id: string | number) => {
    return rockets.value.find((r) => String(r.id) === String(id))
  }

  async function loadRockets() {
    if (isLoaded.value) return

    isLoading.value = true
    errorMessage.value = ""
    try {
        const res = await getAllRockets()
        rockets.value = [...rockets.value, ...res.results]
        isLoaded.value = true
    } catch (err) {
        errorMessage.value = "Failed to load rockets."
    } finally {
        isLoading.value = false
    }
  }

  function addRocket(newRocket: Rocket) {
      rockets.value.unshift(newRocket)
  }

  const resetFilters = () => {
    searchQuery.value = ""
    minCost.value = undefined
    maxCost.value = undefined
    isAnd.value = true
  }

  return {
    rockets,
    isLoading,
    isLoaded,
    isSubmitting,
    errorMessage,
    searchQuery,
    minCost,
    maxCost,
    isAnd,
    filteredRockets,
    getRocketById,
    loadRockets,
    addRocket,
    resetFilters,
  }
})