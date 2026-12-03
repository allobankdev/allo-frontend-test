import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { fetchRocket, fetchRockets } from '@/services/api'
import type { LoadStatus, RocketDetail, RocketId, SortKey } from '@/types/rocket'

const errMsg = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong.')
const time = (d?: string) => (d ? Date.parse(d) : undefined)

const cmp = (a?: number, b?: number, dir = 1) => (a === undefined ? 1 : b === undefined ? -1 : (a - b) * dir)

export const useRocketStore = defineStore('rockets', () => {
  const items = ref<RocketDetail[]>([])
  const status = ref<LoadStatus>('idle')
  const error = ref('')
  const query = ref('')
  const sortBy = ref<SortKey>('name')

  const byId = (id: RocketId) => items.value.find(r => String(r.id) === String(id))

  const visible = computed(() => {
    const q = query.value.trim().toLowerCase()
    const list = items.value.filter(r => !q || `${r.name} ${r.description ?? ''}`.toLowerCase().includes(q))
    return list.sort((a, b) => {
      if (sortBy.value === 'cost') return cmp(a.costPerLaunch, b.costPerLaunch, -1)
      if (sortBy.value === 'firstFlight') return cmp(time(a.firstFlight), time(b.firstFlight))
      return a.name.localeCompare(b.name)
    })
  })

  async function load () {
    status.value = 'loading'
    try {
      const local = items.value.filter(r => r.local)
      items.value = [...local, ...(await fetchRockets())]
      status.value = 'success'
    } catch (e) {
      error.value = errMsg(e)
      status.value = 'error'
    }
  }

  async function loadOne (id: RocketId): Promise<RocketDetail> {
    const cached = byId(id)
    if (cached) return cached
    const rocket = await fetchRocket(id as number)
    items.value.push(rocket)
    return rocket
  }

  function add (data: Omit<RocketDetail, 'id' | 'local'>) {
    items.value.unshift({ ...data, id: `local-${Date.now()}`, local: true })
  }

  return { items, status, error, query, sortBy, visible, load, loadOne, add, byId }
})
