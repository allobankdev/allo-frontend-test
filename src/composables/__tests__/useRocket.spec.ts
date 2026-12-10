import { beforeEach, describe, expect, it, vi } from 'vitest'
import { effectScope, nextTick, ref } from 'vue'
import { createPinia, setActivePinia } from 'pinia'
import { ApiError, fetchRocket } from '@/api/rockets'
import { LOCAL_NOT_FOUND, useRocket } from '@/composables/useRocket'
import { useRocketStore } from '@/stores/rockets'
import type { NewRocket, Rocket } from '@/types/rocket'

vi.mock('@/api/rockets', async importOriginal => ({
  ...await importOriginal<typeof import('@/api/rockets')>(),
  fetchRocket: vi.fn(),
}))

const fetchRocketMock = vi.mocked(fetchRocket)

const falcon9: Rocket = {
  id: '164',
  name: 'Falcon 9 Block 5',
  family: 'Falcon',
  description: 'A two-stage rocket.',
  imageUrl: null,
  costPerLaunch: 52_000_000,
  country: 'USA',
  firstFlight: '2018-05-11',
}

const newRocket: NewRocket = {
  name: 'My Rocket',
  family: null,
  description: null,
  imageUrl: null,
  costPerLaunch: null,
  country: null,
  firstFlight: null,
}

/** Lets pending promises settle. */
function flush () {
  return new Promise(resolve => setTimeout(resolve))
}

/** Runs the composable inside an effect scope, like a component's setup would. */
function setup (id: string) {
  const scope = effectScope()
  const idRef = ref(id)
  const result = scope.run(() => useRocket(idRef))!
  return { ...result, idRef, stop: () => scope.stop() }
}

beforeEach(() => {
  setActivePinia(createPinia())
  fetchRocketMock.mockReset()
})

describe('useRocket', () => {
  it('uses the rocket from the store without a request', () => {
    const added = useRocketStore().addRocket(newRocket)

    const { rocket, status } = setup(added.id)

    expect(status.value).toBe('success')
    expect(rocket.value).toEqual(added)
    expect(fetchRocketMock).not.toHaveBeenCalled()
  })

  it('fetches a rocket that is not in the store', async () => {
    fetchRocketMock.mockResolvedValue(falcon9)

    const { rocket, status } = setup('164')
    expect(status.value).toBe('loading')
    await flush()

    expect(status.value).toBe('success')
    expect(rocket.value).toEqual(falcon9)
    expect(fetchRocketMock).toHaveBeenCalledWith('164', expect.any(AbortSignal))
  })

  it('shows an error, then loads on retry', async () => {
    fetchRocketMock.mockRejectedValueOnce(new ApiError(404))
    fetchRocketMock.mockResolvedValueOnce(falcon9)

    const { rocket, status, error, retry } = setup('164')
    await flush()
    expect(status.value).toBe('error')
    expect(error.value).toMatch(/not found/i)

    await retry()
    expect(status.value).toBe('success')
    expect(rocket.value).toEqual(falcon9)
  })

  it('reports an unknown added rocket without asking the API', () => {
    const { status, error } = setup('local-99')

    expect(status.value).toBe('error')
    expect(error.value).toBe(LOCAL_NOT_FOUND)
    expect(fetchRocketMock).not.toHaveBeenCalled()
  })

  it('loads again when the ID changes', async () => {
    const added = useRocketStore().addRocket(newRocket)
    fetchRocketMock.mockResolvedValue(falcon9)

    const { rocket, idRef } = setup('164')
    await flush()
    expect(rocket.value?.id).toBe('164')

    idRef.value = added.id
    await nextTick()
    expect(rocket.value?.id).toBe(added.id)
  })

  it('cancels the request when the screen goes away', () => {
    fetchRocketMock.mockReturnValue(new Promise(() => {}))

    const { stop } = setup('164')
    const signal = fetchRocketMock.mock.calls[0][1]!
    expect(signal.aborted).toBe(false)

    stop()
    expect(signal.aborted).toBe(true)
  })
})
