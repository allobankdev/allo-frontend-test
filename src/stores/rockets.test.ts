import { beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { createPinia, setActivePinia } from 'pinia'
import { useRocketStore } from './rockets'
import * as api from '@/services/rocketApi'
import type { Rocket, RocketInput } from '@/types/rocket'

vi.mock('@/services/rocketApi', () => ({
  fetchRockets: vi.fn(),
  fetchRocket: vi.fn(),
}))

const remote: Rocket = {
  id: '133',
  name: 'Falcon 1',
  description: null,
  imageUrl: null,
  launchCost: null,
  country: null,
  maidenFlight: null,
  active: false,
  isLocal: false,
}

const input: RocketInput = {
  name: '  My Rocket  ',
  description: '  ',
  imageUrl: '',
  launchCost: 10,
  country: ' ID ',
  maidenFlight: '',
  active: null,
}

function memoryStorage () {
  const data = new Map<string, string>()
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    removeItem: (key: string) => void data.delete(key),
  }
}

beforeEach(() => {
  vi.stubGlobal('sessionStorage', memoryStorage())
  vi.mocked(api.fetchRockets).mockReset()
  vi.mocked(api.fetchRocket).mockReset()
  setActivePinia(createPinia())
})

describe('rocket store', () => {
  it('goes loading -> success and exposes rockets', async () => {
    vi.mocked(api.fetchRockets).mockResolvedValue([remote])
    const store = useRocketStore()
    const pending = store.loadRockets()
    expect(store.status).toBe('loading')
    await pending
    expect(store.status).toBe('success')
    expect(store.rockets).toEqual([remote])
  })

  it('sets error state on failure and recovers on retry', async () => {
    vi.mocked(api.fetchRockets).mockRejectedValueOnce(new Error('boom'))
    const store = useRocketStore()
    await store.loadRockets()
    expect(store.status).toBe('error')
    expect(store.error).toBe('boom')

    vi.mocked(api.fetchRockets).mockResolvedValueOnce([remote])
    await store.loadRockets()
    expect(store.status).toBe('success')
    expect(store.error).toBeNull()
  })

  it('adds a trimmed local rocket in front of remote ones', async () => {
    vi.mocked(api.fetchRockets).mockResolvedValue([remote])
    const store = useRocketStore()
    await store.loadRockets()
    store.addRocket(input)
    expect(store.rockets).toHaveLength(2)
    expect(store.rockets[0]).toMatchObject({
      name: 'My Rocket',
      description: null,
      imageUrl: null,
      country: 'ID',
      launchCost: 10,
      maidenFlight: null,
      isLocal: true,
    })
    expect(store.rockets[0].id).toMatch(/^local-/)
  })

  it('keeps local rockets across reloads of the remote list', async () => {
    vi.mocked(api.fetchRockets).mockResolvedValue([remote])
    const store = useRocketStore()
    store.addRocket(input)
    await store.loadRockets()
    expect(store.rockets.map(r => r.isLocal)).toEqual([true, false])
  })

  it('getRocket reads from the store before calling the API', async () => {
    vi.mocked(api.fetchRockets).mockResolvedValue([remote])
    const store = useRocketStore()
    await store.loadRockets()
    expect(await store.getRocket('133')).toEqual(remote)
    expect(api.fetchRocket).not.toHaveBeenCalled()
  })

  it('getRocket falls back to the API for unknown ids', async () => {
    vi.mocked(api.fetchRocket).mockResolvedValue(remote)
    const store = useRocketStore()
    expect(await store.getRocket('133')).toEqual(remote)
    expect(api.fetchRocket).toHaveBeenCalledWith('133')
  })

  it('persists local rockets to sessionStorage and restores them', async () => {
    const first = useRocketStore()
    first.addRocket(input)
    await nextTick()

    setActivePinia(createPinia())
    const second = useRocketStore()
    expect(second.rockets).toHaveLength(1)
    expect(second.rockets[0].name).toBe('My Rocket')
  })

  it('ignores corrupted sessionStorage data', () => {
    sessionStorage.setItem('spacex-local-rockets', '{not json')
    expect(useRocketStore().rockets).toEqual([])
  })
})
