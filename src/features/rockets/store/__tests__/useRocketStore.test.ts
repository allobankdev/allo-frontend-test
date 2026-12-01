import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '@/shared/api/http'
import { rocket } from '@/test/fixtures'
import * as rocketApi from '../../api/rocketApi'
import { useRocketStore } from '../useRocketStore'

vi.mock('../../api/rocketApi')

const fetchRockets = vi.mocked(rocketApi.fetchRockets)

describe('useRocketStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    fetchRockets.mockReset()
  })

  it('starts idle and empty', () => {
    const store = useRocketStore()
    expect(store.status).toBe('idle')
    expect(store.allRockets).toEqual([])
  })

  it('loads rockets: loading, then success', async () => {
    fetchRockets.mockResolvedValue([rocket({ id: '1' }), rocket({ id: '2' })])
    const store = useRocketStore()

    const pending = store.load()
    expect(store.status).toBe('loading')
    await pending

    expect(store.status).toBe('success')
    expect(store.rockets).toHaveLength(2)
    expect(store.error).toBeNull()
  })

  it('moves to error with a readable message when loading fails', async () => {
    fetchRockets.mockRejectedValue(new ApiError('Could not reach the server.', null))
    const store = useRocketStore()

    await store.load()

    expect(store.status).toBe('error')
    expect(store.error).toBe('Could not reach the server.')
    expect(store.rockets).toEqual([])
  })

  it('uses a generic message for unexpected errors', async () => {
    fetchRockets.mockRejectedValue(new TypeError('boom'))
    const store = useRocketStore()

    await store.load()

    expect(store.error).toBe('Something unexpected went wrong. Please try again.')
  })

  it('retry() runs the request again and recovers from an error', async () => {
    fetchRockets.mockRejectedValueOnce(new ApiError('Down.', 503)).mockResolvedValueOnce([rocket()])
    const store = useRocketStore()
    await store.load()
    expect(store.status).toBe('error')

    await store.retry()

    expect(store.status).toBe('success')
    expect(store.error).toBeNull()
    expect(fetchRockets).toHaveBeenCalledTimes(2)
  })

  it('loadIfIdle() fetches once and never refetches after success', async () => {
    fetchRockets.mockResolvedValue([rocket()])
    const store = useRocketStore()

    await store.loadIfIdle()
    await store.loadIfIdle()

    expect(fetchRockets).toHaveBeenCalledTimes(1)
  })

  it('shares one request between callers that arrive while it is in flight', async () => {
    fetchRockets.mockResolvedValue([rocket()])
    const store = useRocketStore()

    await Promise.all([store.load(), store.load(), store.loadIfIdle()])

    expect(fetchRockets).toHaveBeenCalledTimes(1)
  })

  it('puts rockets added in the app first, newest on top, and finds them by id', async () => {
    fetchRockets.mockResolvedValue([rocket({ id: '1', name: 'Falcon' })])
    const store = useRocketStore()
    await store.load()

    const first = store.addRocket({ name: 'One', description: null, imageUrl: null, costPerLaunch: null, country: null, firstFlight: null })
    const second = store.addRocket({ name: 'Two', description: null, imageUrl: null, costPerLaunch: null, country: null, firstFlight: null })

    expect(store.allRockets.map(r => r.name)).toEqual(['Two', 'One', 'Falcon'])
    expect(store.findById(first.id)?.name).toBe('One')
    expect(store.findById(second.id)?.isUserAdded).toBe(true)
    expect(store.findById('missing')).toBeUndefined()
  })

  it('keeps added rockets when the list is reloaded', async () => {
    fetchRockets.mockResolvedValue([rocket({ id: '1' })])
    const store = useRocketStore()
    await store.load()
    store.addRocket({ name: 'Mine', description: null, imageUrl: null, costPerLaunch: null, country: null, firstFlight: null })

    await store.retry()

    expect(store.allRockets.map(r => r.name)).toContain('Mine')
  })
})
