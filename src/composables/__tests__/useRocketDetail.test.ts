import { flushPromises } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, ref, type Ref } from 'vue'
import { useRocketDetail } from '../useRocketDetail'
import { ApiError } from '@/api/http'
import { fetchRocketById } from '@/api/rocketApi'
import { useRocketStore } from '@/stores/rockets'
import { makeRocket, mountWithPlugins } from '@/test/helpers'

vi.mock('@/api/rocketApi', () => ({ fetchRockets: vi.fn(), fetchRocketById: vi.fn() }))

const fetchByIdMock = vi.mocked(fetchRocketById)

function setup(id: Ref<string>) {
  let detail!: ReturnType<typeof useRocketDetail>
  const Host = defineComponent({
    setup() {
      detail = useRocketDetail(id)
      return () => null
    },
  })
  const wrapper = mountWithPlugins(Host)
  return { detail, wrapper }
}

describe('useRocketDetail', () => {
  beforeEach(() => {
    fetchByIdMock.mockReset()
  })

  it('loads a rocket from the API', async () => {
    fetchByIdMock.mockResolvedValue(makeRocket({ id: '164' }))
    const { detail } = setup(ref('164'))

    expect(detail.status.value).toBe('loading')
    await flushPromises()

    expect(detail.status.value).toBe('success')
    expect(detail.rocket.value?.id).toBe('164')
  })

  it('uses the store when the rocket is already there, without a request', async () => {
    const id = ref('none')
    const { detail } = setup(id)
    const added = useRocketStore().addRocket({ ...makeRocket(), name: 'Mine' })

    id.value = added.id
    await flushPromises()

    expect(fetchByIdMock).not.toHaveBeenCalled()
    expect(detail.status.value).toBe('success')
    expect(detail.rocket.value?.name).toBe('Mine')
  })

  it.each(['local-missing', 'abc'])('reports "%s" as not found without a request', async id => {
    const { detail } = setup(ref(id))
    await flushPromises()

    expect(fetchByIdMock).not.toHaveBeenCalled()
    expect(detail.status.value).toBe('not-found')
  })

  it('reports an API 404 as not found', async () => {
    fetchByIdMock.mockRejectedValue(new ApiError('not-found', 404))
    const { detail } = setup(ref('999999'))
    await flushPromises()

    expect(detail.status.value).toBe('not-found')
  })

  it('shows an error, and retry loads again', async () => {
    fetchByIdMock.mockRejectedValueOnce(new ApiError('network'))
    const { detail } = setup(ref('164'))
    await flushPromises()

    expect(detail.status.value).toBe('error')
    expect(detail.error.value).toMatch(/could not reach/i)

    fetchByIdMock.mockResolvedValueOnce(makeRocket({ id: '164' }))
    await detail.retry()

    expect(detail.status.value).toBe('success')
  })

  it('cancels the request when the screen closes', async () => {
    let signal: AbortSignal | undefined
    fetchByIdMock.mockImplementation((_, s) => {
      signal = s
      return new Promise(() => {})
    })
    const { wrapper } = setup(ref('164'))

    wrapper.unmount()

    expect(signal?.aborted).toBe(true)
  })
})
