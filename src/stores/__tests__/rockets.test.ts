import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useRocketStore } from '../rockets'
import { ApiError } from '@/api/http'
import { fetchRockets } from '@/api/rocketApi'
import { STORAGE_KEY } from '@/utils/localRockets'
import { emptyDraft, toNewRocketInput } from '@/utils/rocketDraft'
import { makeRocket } from '@/test/helpers'

vi.mock('@/api/rocketApi', () => ({ fetchRockets: vi.fn() }))

const fetchRocketsMock = vi.mocked(fetchRockets)
const apiRocket = makeRocket()

describe('useRocketStore', () => {
  beforeEach(() => {
    fetchRocketsMock.mockReset()
    setActivePinia(createPinia())
  })

  it('loads the API rockets', async () => {
    fetchRocketsMock.mockResolvedValue([apiRocket])
    const store = useRocketStore()

    const request = store.fetchRockets()
    expect(store.status).toBe('loading')
    await request

    expect(store.status).toBe('success')
    expect(store.rockets).toEqual([apiRocket])
  })

  it('shares one request between calls made at the same time', async () => {
    fetchRocketsMock.mockResolvedValue([apiRocket])
    const store = useRocketStore()

    await Promise.all([store.fetchRockets(), store.fetchRockets()])

    expect(fetchRocketsMock).toHaveBeenCalledTimes(1)
  })

  it('does not fetch again after a success, unless forced', async () => {
    fetchRocketsMock.mockResolvedValue([apiRocket])
    const store = useRocketStore()

    await store.fetchRockets()
    await store.fetchRockets()
    await store.fetchRockets({ force: true })

    expect(fetchRocketsMock).toHaveBeenCalledTimes(2)
  })

  it('stores a readable error, and a retry recovers', async () => {
    fetchRocketsMock.mockRejectedValueOnce(new ApiError('rate-limit'))
    const store = useRocketStore()

    await store.fetchRockets()
    expect(store.status).toBe('error')
    expect(store.error).toMatch(/too many requests/i)

    fetchRocketsMock.mockResolvedValueOnce([apiRocket])
    await store.fetchRockets()
    expect(store.status).toBe('success')
    expect(store.error).toBeNull()
  })

  it('adds a rocket on top of the list and saves it', async () => {
    fetchRocketsMock.mockResolvedValue([apiRocket])
    const store = useRocketStore()
    await store.fetchRockets()

    const added = store.addRocket(toNewRocketInput({ ...emptyDraft(), name: 'My Rocket' }))

    expect(store.rockets[0]).toEqual(added)
    expect(store.findRocket(added.id)).toEqual(added)
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toEqual([added])
  })

  it('keeps added rockets when the API list is fetched again', async () => {
    fetchRocketsMock.mockResolvedValue([apiRocket])
    const store = useRocketStore()
    const added = store.addRocket(toNewRocketInput({ ...emptyDraft(), name: 'My Rocket' }))

    await store.fetchRockets({ force: true })

    expect(store.rockets.map(rocket => rocket.id)).toEqual([added.id, apiRocket.id])
  })

  it('restores added rockets from a previous visit', () => {
    const saved = makeRocket({ id: 'local-1', source: 'local', name: 'Saved' })
    localStorage.setItem(STORAGE_KEY, JSON.stringify([saved]))

    expect(useRocketStore().rockets).toEqual([saved])
  })
})
