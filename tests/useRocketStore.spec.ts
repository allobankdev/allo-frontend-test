// Runtime validation coverage for: rocket collection, retries, and session-local additions.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const fetchMock = vi.fn()

beforeEach(() => {
  vi.resetModules()
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('useRocketStore', () => {
  it('loads the full detailed collection and records success', async () => {
    const rockets = [{ id: 164, name: 'Falcon 9' }]
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({ results: rockets }),
    })

    const { useRocketStore } = await import('../src/composables/useRocketStore')
    const store = useRocketStore()

    await store.fetchRockets()

    expect(fetchMock).toHaveBeenCalledWith(
      'https://lldev.thespacedevs.com/2.2.0/config/launcher/?manufacturer__name=SpaceX&mode=detailed&limit=20',
    )
    expect(store.rockets.value).toEqual(rockets)
    expect(store.status.value).toBe('success')
  })

  it('exposes an API error and can retry successfully', async () => {
    fetchMock
      .mockResolvedValueOnce({ ok: false, status: 503 })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ results: [{ id: 164, name: 'Falcon 9' }] }),
      })

    const { useRocketStore } = await import('../src/composables/useRocketStore')
    const store = useRocketStore()

    await store.fetchRockets()

    expect(store.status.value).toBe('error')
    expect(store.errorMessage.value).toContain('503')

    await store.fetchRockets()

    expect(store.status.value).toBe('success')
    expect(store.rockets.value).toHaveLength(1)
  })

  it('keeps new rockets session-local and resolves them without an API call', async () => {
    const { useRocketStore } = await import('../src/composables/useRocketStore')
    const store = useRocketStore()

    store.addRocket({ name: 'Test vehicle' })
    const addedRocket = store.rockets.value[0]

    await expect(store.fetchRocketById(addedRocket.id)).resolves.toBe(addedRocket)
    expect(addedRocket.id).toBeLessThan(0)
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
