import { flushPromises, mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'
import { ApiError } from '@/shared/api/http'
import { rocket } from '@/test/fixtures'
import * as rocketApi from '../../api/rocketApi'
import { useRocketList } from '../useRocketList'

vi.mock('../../api/rocketApi')

const fetchRockets = vi.mocked(rocketApi.fetchRockets)

function mountList () {
  let exposed!: ReturnType<typeof useRocketList>
  mount(defineComponent({
    setup () {
      exposed = useRocketList()
      return () => h('div')
    },
  }))
  return exposed
}

describe('useRocketList', () => {
  beforeEach(() => {
    fetchRockets.mockReset()
  })

  it('loads the rockets when the page mounts: loading, then success', async () => {
    fetchRockets.mockResolvedValue([rocket({ id: '1' }), rocket({ id: '2' })])

    const list = mountList()
    expect(list.status.value).toBe('loading')
    await flushPromises()

    expect(list.status.value).toBe('success')
    expect(list.rockets.value).toHaveLength(2)
  })

  it('shows a readable error when loading fails and recovers on retry', async () => {
    fetchRockets.mockRejectedValueOnce(new ApiError('Could not reach the server.', null))
      .mockResolvedValueOnce([rocket()])

    const list = mountList()
    await flushPromises()
    expect(list.status.value).toBe('error')
    expect(list.error.value).toBe('Could not reach the server.')

    await list.retry()

    expect(list.status.value).toBe('success')
    expect(list.error.value).toBeNull()
    expect(fetchRockets).toHaveBeenCalledTimes(2)
  })
})
