import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, ref } from 'vue'
import { ApiError } from '@/shared/api/http'
import { rocket } from '@/test/fixtures'
import * as rocketApi from '../../api/rocketApi'
import { useRocketStore } from '../../store/useRocketStore'
import { useRocketDetail } from '../useRocketDetail'

vi.mock('../../api/rocketApi')

const fetchRocketById = vi.mocked(rocketApi.fetchRocketById)

function mountWith (id: string) {
  const idRef = ref(id)
  let exposed!: ReturnType<typeof useRocketDetail>
  const wrapper = mount(defineComponent({
    setup () {
      exposed = useRocketDetail(() => idRef.value)
      return () => h('div')
    },
  }))
  return { wrapper, detail: exposed, idRef }
}

describe('useRocketDetail', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    fetchRocketById.mockReset()
  })

  it('reads a rocket added in the app from the store, since the API does not have it', async () => {
    useRocketStore().userRockets = [rocket({ id: 'local-1', name: 'Mine' })]

    const { detail } = mountWith('local-1')
    await flushPromises()

    expect(detail.status.value).toBe('success')
    expect(detail.rocket.value?.name).toBe('Mine')
    expect(fetchRocketById).not.toHaveBeenCalled()
  })

  it('calls the detail endpoint even when the same rocket is already in the loaded list', async () => {
    useRocketStore().rockets = [rocket({ id: '164', name: 'From the list' })]
    fetchRocketById.mockResolvedValue(rocket({ id: '164', name: 'From the detail endpoint' }))

    const { detail } = mountWith('164')
    expect(detail.status.value).toBe('loading')
    await flushPromises()

    expect(fetchRocketById).toHaveBeenCalledWith('164')
    expect(detail.rocket.value?.name).toBe('From the detail endpoint')
  })

  it('fetches the rocket on a direct visit', async () => {
    fetchRocketById.mockResolvedValue(rocket({ id: '164', name: 'Falcon 9 Block 5' }))

    const { detail } = mountWith('164')
    expect(detail.status.value).toBe('loading')
    await flushPromises()

    expect(fetchRocketById).toHaveBeenCalledWith('164')
    expect(detail.status.value).toBe('success')
    expect(detail.rocket.value?.name).toBe('Falcon 9 Block 5')
  })

  it('reports not-found for a 404 and for ids that cannot exist, without calling the API for the latter', async () => {
    fetchRocketById.mockRejectedValue(new ApiError('We could not find what you asked for.', 404))
    const missing = mountWith('99999')
    await flushPromises()
    expect(missing.detail.status.value).toBe('not-found')

    fetchRocketById.mockClear()
    const junk = mountWith('local-unknown')
    await flushPromises()
    expect(junk.detail.status.value).toBe('not-found')
    expect(fetchRocketById).not.toHaveBeenCalled()
  })

  it('shows an error and recovers on retry', async () => {
    fetchRocketById.mockRejectedValueOnce(new ApiError('Could not reach the server.', null))
      .mockResolvedValueOnce(rocket({ id: '164' }))

    const { detail } = mountWith('164')
    await flushPromises()
    expect(detail.status.value).toBe('error')
    expect(detail.error.value).toBe('Could not reach the server.')

    await detail.retry()

    expect(detail.status.value).toBe('success')
    expect(detail.error.value).toBeNull()
  })

  it('ignores a late answer after the page was left', async () => {
    let resolve!: (value: ReturnType<typeof rocket>) => void
    fetchRocketById.mockReturnValue(new Promise(r => {
      resolve = r
    }))

    const { wrapper, detail } = mountWith('164')
    wrapper.unmount()
    resolve(rocket({ id: '164' }))
    await flushPromises()

    expect(detail.status.value).toBe('loading')
    expect(detail.rocket.value).toBeNull()
  })

  it('loads again when the id in the route changes', async () => {
    fetchRocketById.mockImplementation(async id => rocket({ id, name: `Rocket ${id}` }))

    const { detail, idRef } = mountWith('1')
    await flushPromises()
    idRef.value = '2'
    await flushPromises()

    expect(detail.rocket.value?.name).toBe('Rocket 2')
  })
})
