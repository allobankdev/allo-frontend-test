import { ref } from "vue"
import { getAllRockets } from "../services/RocketList"
import { type Rocket } from "../types/Rocket"

const rockets = ref<Rocket[]>([])
const isLoaded = ref(false)

export function useRockets() {
  async function loadRockets() {
    if (isLoaded.value) return
    const res = await getAllRockets()
    rockets.value = [...rockets.value, ...res.results]
    isLoaded.value = true
  }

  function addRocket(newRocket: Rocket) {
    rockets.value.unshift(newRocket)
  }

  function getRocketById(id: number | string) {
    return rockets.value.find((r) => String(r.id) === String(id))
  }

  return {
    rockets,
    loadRockets,
    addRocket,
    getRocketById
  }
}