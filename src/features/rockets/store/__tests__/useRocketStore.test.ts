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

  it('sends the current filters to the API with every load', async () => {
    fetchRockets.mockResolvedValue([])
    const store = useRocketStore()

    await store.setFilters({ search: 'heavy' })
    await store.setFilters({ activeOnly: true })

    expect(fetchRockets.mock.calls[0][0]).toEqual({ search: 'heavy', activeOnly: false, ordering: '' })
    expect(fetchRockets.mock.calls[1][0]).toEqual({ search: 'heavy', activeOnly: true, ordering: '' })
    expect(store.hasActiveFilters).toBe(true)
  })

  it('replaces the list with what the API returned for the new filters', async () => {
    fetchRockets.mockResolvedValueOnce([rocket({ id: '1' }), rocket({ id: '2' })]).mockResolvedValueOnce([rocket({ id: '2' })])
    const store = useRocketStore()
    await store.load()

    await store.setFilters({ activeOnly: true })

    expect(store.rockets.map(r => r.id)).toEqual(['2'])
  })

  it('resetFilters() asks the API again with defaults', async () => {
    fetchRockets.mockResolvedValue([])
    const store = useRocketStore()
    await store.setFilters({ search: 'x', ordering: 'name' })

    await store.resetFilters()

    expect(fetchRockets.mock.calls.at(-1)?.[0]).toEqual({ search: '', activeOnly: false, ordering: '' })
    expect(store.hasActiveFilters).toBe(false)
  })

  it('retry() repeats the failed request with the active filters', async () => {
    fetchRockets.mockRejectedValueOnce(new ApiError('Down.', 503)).mockResolvedValueOnce([rocket()])
    const store = useRocketStore()
    await store.setFilters({ search: 'falcon' })
    expect(store.status).toBe('error')

    await store.retry()

    expect(fetchRockets.mock.calls[1][0]).toMatchObject({ search: 'falcon' })
    expect(store.status).toBe('success')
  })

  it('cancels the older request and ignores its late answer', async () => {
    let resolveFirst: (value: ReturnType<typeof rocket>[]) => void = () => {}
    fetchRockets.mockImplementationOnce(() => new Promise(resolve => { resolveFirst = resolve }))
    fetchRockets.mockResolvedValueOnce([rocket({ id: 'new' })])
    const store = useRocketStore()

    const first = store.load()
    const firstSignal = fetchRockets.mock.calls[0][1]
    await store.load()
    resolveFirst([rocket({ id: 'old' })])
    await first

    expect(firstSignal?.aborted).toBe(true)
    expect(store.rockets.map(r => r.id)).toEqual(['new'])
    expect(store.status).toBe('success')
  })

  it('a cancelled request does not turn into an error', async () => {
    let rejectFirst: (reason: unknown) => void = () => {}
    fetchRockets.mockImplementationOnce(() => new Promise((_, reject) => { rejectFirst = reject }))
    fetchRockets.mockResolvedValueOnce([rocket()])
    const store = useRocketStore()

    const first = store.load()
    await store.load()
    rejectFirst(new DOMException('aborted', 'AbortError'))
    await first

    expect(store.status).toBe('success')
    expect(store.error).toBeNull()
  })

  it('loadIfIdle() fetches once and never refetches after success', async () => {
    fetchRockets.mockResolvedValue([rocket()])
    const store = useRocketStore()

    await store.loadIfIdle()
    await store.loadIfIdle()

    expect(fetchRockets).toHaveBeenCalledTimes(1)
  })

  it('puts rockets added in the app first, newest on top, and finds only those by id', async () => {
    fetchRockets.mockResolvedValue([rocket({ id: '1', name: 'Falcon' })])
    const store = useRocketStore()
    await store.load()

    const first = store.addRocket({ name: 'One', description: null, imageUrl: null, costPerLaunch: null, country: null, firstFlight: null })
    const second = store.addRocket({ name: 'Two', description: null, imageUrl: null, costPerLaunch: null, country: null, firstFlight: null })

    expect(store.allRockets.map(r => r.name)).toEqual(['Two', 'One', 'Falcon'])
    expect(store.findUserRocket(first.id)?.name).toBe('One')
    expect(store.findUserRocket(second.id)?.isUserAdded).toBe(true)
    expect(store.findUserRocket('missing')).toBeUndefined()
    expect(store.findUserRocket('1')).toBeUndefined()
  })

  it('keeps added rockets visible whatever the filters are', async () => {
    fetchRockets.mockResolvedValue([])
    const store = useRocketStore()
    store.addRocket({ name: 'Mine', description: null, imageUrl: null, costPerLaunch: null, country: null, firstFlight: null })

    await store.setFilters({ search: 'nothing matches' })

    expect(store.allRockets.map(r => r.name)).toEqual(['Mine'])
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
