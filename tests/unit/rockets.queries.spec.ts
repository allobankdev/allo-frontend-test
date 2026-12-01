import { flushPromises } from '@vue/test-utils'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { ref } from 'vue'
import { rocketKeys } from '@/features/rockets/keys'
import { createLocalRocket, type Rocket } from '@/features/rockets/model'
import { fetchRocket, prefetchRocket, useRocketQuery, useRocketsQuery } from '@/features/rockets/queries'
import { LOCAL_ROCKETS_STORAGE_KEY, readLocalRockets, writeLocalRockets } from '@/features/rockets/storage'
import { API } from '../msw/handlers'
import { server } from '../msw/server'
import { createTestQueryClient, withSetup } from '../utils/withSetup'

const waitFor = async (check: () => boolean, tries = 50) => {
  for (let i = 0; i < tries && !check(); i++) {
    await flushPromises()
    await new Promise(resolve => setTimeout(resolve, 5))
  }
}

describe('rocketKeys', () => {
  it('builds hierarchical keys', () => {
    expect(rocketKeys.list()).toEqual(['rockets', 'list'])
    expect(rocketKeys.local()).toEqual(['rockets', 'local'])
    expect(rocketKeys.detail('164')).toEqual(['rockets', 'detail', '164'])
  })
})

describe('local storage mirror', () => {
  it('round trips confirmed rockets and drops pending ones', () => {
    const saved = createLocalRocket({ name: 'Saved', description: 'ok' })
    const pending = createLocalRocket({ name: 'Pending', description: '' }, { id: 'temp-1', pending: true })
    expect(writeLocalRockets([pending, saved])).toBe(true)
    expect(readLocalRockets()).toEqual([saved])
  })

  it('survives corrupted storage', () => {
    localStorage.setItem(LOCAL_ROCKETS_STORAGE_KEY, '{nope')
    expect(readLocalRockets()).toEqual([])
    localStorage.setItem(LOCAL_ROCKETS_STORAGE_KEY, JSON.stringify([{ id: 'x' }, 5]))
    expect(readLocalRockets()).toEqual([])
  })
})

describe('useRocketsQuery', () => {
  it('merges local rockets first, then remote', async () => {
    const local = createLocalRocket({ name: 'Mine', description: 'local' })
    writeLocalRockets([local])
    const { result, unmount } = withSetup(() => useRocketsQuery())
    expect(result.rockets.value[0]?.id).toBe(local.id)
    await waitFor(() => result.isSuccess.value)
    expect(result.rockets.value).toHaveLength(14)
    expect(result.rockets.value[0]?.source).toBe('local')
    expect(result.rockets.value[1]?.source).toBe('api')
    unmount()
  })

  it('exposes a friendly error and recovers on refetch', async () => {
    server.use(http.get(`${API}/config/launcher/`, () => HttpResponse.json({}, { status: 500 }), { once: true }))
    const { result, unmount } = withSetup(() => useRocketsQuery())
    await waitFor(() => result.isError.value)
    expect(result.errorMessage.value).toMatch(/having trouble/)
    await result.refetch()
    await waitFor(() => result.isSuccess.value)
    expect(result.rockets.value).toHaveLength(13)
    unmount()
  })
})

describe('useRocketQuery', () => {
  it('uses the list cache as placeholder, then loads detail', async () => {
    const client = createTestQueryClient()
    const cached: Rocket = { ...createLocalRocket({ name: 'From list', description: '' }), id: '164', source: 'api' }
    client.setQueryData(rocketKeys.list(), [cached])
    const id = ref('164')
    const { result, unmount } = withSetup(() => useRocketQuery(id), client)
    expect(result.rocket.value?.name).toBe('From list')
    expect(result.isPlaceholderData.value).toBe(true)
    await waitFor(() => result.isSuccess.value && !result.isPlaceholderData.value)
    expect(result.rocket.value?.name).toBe('Falcon 9 Block 5')
    unmount()
  })

  it('resolves local ids without the network', async () => {
    let calls = 0
    server.use(http.get(`${API}/config/launcher/:id/`, () => {
      calls++
      return HttpResponse.json({})
    }))
    const local = createLocalRocket({ name: 'Mine', description: '' })
    const client = createTestQueryClient()
    client.setQueryData(rocketKeys.local(), [local])
    const { result, unmount } = withSetup(() => useRocketQuery(() => local.id), client)
    await waitFor(() => result.isSuccess.value)
    expect(result.rocket.value?.id).toBe(local.id)
    expect(calls).toBe(0)
    unmount()
  })

  it('reports not found for unknown local and malformed ids', async () => {
    const client = createTestQueryClient()
    await expect(fetchRocket(client, 'local-missing')).rejects.toMatchObject({ status: 404 })
    await expect(fetchRocket(client, 'abc')).rejects.toMatchObject({ status: 404 })
    const { result, unmount } = withSetup(() => useRocketQuery('999999'), client)
    await waitFor(() => result.isError.value)
    expect(result.isNotFound.value).toBe(true)
    unmount()
  })

  it('prefetches remote rockets and skips local ids', async () => {
    const client = createTestQueryClient()
    await prefetchRocket('164', client)
    expect(client.getQueryData<Rocket>(rocketKeys.detail('164'))?.name).toBe('Falcon 9 Block 5')
    await prefetchRocket('local-1', client)
    expect(client.getQueryData(rocketKeys.detail('local-1'))).toBeUndefined()
  })
})
