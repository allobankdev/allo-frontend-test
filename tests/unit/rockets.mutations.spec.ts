import { afterEach, describe, expect, it, vi } from 'vitest'
import { useToast } from '@/composables/useToast'
import { rocketKeys } from '@/features/rockets/keys'
import { createLocalRocket, type Rocket, type RocketInput } from '@/features/rockets/model'
import {
  CREATE_ROCKET_DELAY_MS,
  CREATE_ROCKET_MUTATION_KEY,
  createRocketFailureMode,
  createRocketSimulation,
  useCreateRocket,
} from '@/features/rockets/mutations'
import { LOCAL_ROCKETS_STORAGE_KEY, readLocalRockets } from '@/features/rockets/storage'
import { createTestQueryClient, withSetup } from '../utils/withSetup'

const input: RocketInput = {
  name: 'Starhopper',
  description: 'A test vehicle that hopped around Boca Chica.',
  costUsd: 1_000_000,
  countryCode: 'USA',
}

function setup (existing: Rocket[] = []) {
  const client = createTestQueryClient()
  client.setQueryData(rocketKeys.local(), existing)
  const onView = vi.fn()
  const { result, unmount } = withSetup(() => useCreateRocket({ onView }), client)
  const local = () => client.getQueryData<Rocket[]>(rocketKeys.local()) ?? []
  return { client, mutation: result, onView, local, unmount }
}

afterEach(() => {
  createRocketFailureMode.value = 'off'
  createRocketSimulation.delayMs = CREATE_ROCKET_DELAY_MS
  useToast().clear()
})

describe('useCreateRocket', () => {
  it('uses no artificial delay under test and the documented mutation key', () => {
    expect(CREATE_ROCKET_DELAY_MS).toBe(0)
    expect(CREATE_ROCKET_MUTATION_KEY).toEqual(['rockets', 'create'])
  })

  it('inserts a pending temp rocket at the top before the create resolves', async () => {
    createRocketSimulation.delayMs = 150
    const older = createLocalRocket({ name: 'Older', description: 'Already saved here.' })
    const { mutation, local, client } = setup([older])

    mutation.mutate(input)
    await vi.waitFor(() => expect(local()).toHaveLength(2), { interval: 5 })

    const [optimistic] = local()
    expect(optimistic).toMatchObject({ name: 'Starhopper', pending: true, source: 'local' })
    expect(optimistic!.id).toMatch(/^temp-/)
    expect(local()[1]).toBe(older)
    expect(mutation.isPending.value).toBe(true)
    // Pending entries never reach storage.
    expect(readLocalRockets()).toEqual([])
    expect(client.isMutating({ mutationKey: ['rockets', 'create'] })).toBe(1)

    await vi.waitFor(() => expect(mutation.isSuccess.value).toBe(true))
  })

  it('replaces the temp entry with a local- rocket and persists it', async () => {
    const { mutation, local, client } = setup()
    const invalidate = vi.spyOn(client, 'invalidateQueries')

    mutation.mutate(input)
    await vi.waitFor(() => expect(mutation.isSuccess.value).toBe(true))

    expect(local()).toHaveLength(1)
    const saved = local()[0]!
    expect(saved.id).toMatch(/^local-/)
    expect(saved.pending).toBeUndefined()
    expect(mutation.data.value).toEqual(saved)
    expect(client.getQueryData(rocketKeys.detail(saved.id))).toEqual(saved)

    const stored = JSON.parse(localStorage.getItem(LOCAL_ROCKETS_STORAGE_KEY) ?? '[]')
    expect(stored).toHaveLength(1)
    expect(stored[0]).toMatchObject({ id: saved.id, name: 'Starhopper', costUsd: 1_000_000 })

    // Remote list is never touched.
    expect(invalidate).not.toHaveBeenCalled()
  })

  it('shows a success toast whose action opens the new rocket', async () => {
    const { mutation, onView, local } = setup()
    mutation.mutate(input)
    await vi.waitFor(() => expect(mutation.isSuccess.value).toBe(true))

    const toast = useToast()
    expect(toast.toasts.value).toHaveLength(1)
    const [success] = toast.toasts.value
    expect(success).toMatchObject({ tone: 'success', message: 'Rocket added', actionLabel: 'View' })

    toast.runAction(success!.id)
    expect(onView).toHaveBeenCalledWith(local()[0])
    expect(toast.toasts.value).toHaveLength(0)
  })

  it('rolls back on failure, keeps storage clean and offers Retry', async () => {
    const older = createLocalRocket({ name: 'Older', description: 'Already saved here.' })
    const { mutation, local } = setup([older])
    createRocketFailureMode.value = 'always'

    mutation.mutate(input)
    await vi.waitFor(() => expect(mutation.isError.value).toBe(true))

    expect(local()).toEqual([older])
    expect(readLocalRockets()).toEqual([older])

    const toast = useToast()
    const [error] = toast.toasts.value
    expect(error).toMatchObject({ tone: 'error', message: 'Couldn\'t add rocket', actionLabel: 'Retry' })

    // Retry re-runs the same variables, optimistic again, then succeeds.
    createRocketFailureMode.value = 'off'
    toast.runAction(error!.id)
    await vi.waitFor(() => expect(mutation.isSuccess.value).toBe(true))

    expect(local()).toHaveLength(2)
    expect(local()[0]).toMatchObject({ name: 'Starhopper' })
    expect(local()[0]!.id).toMatch(/^local-/)
    expect(readLocalRockets().map(rocket => rocket.name)).toEqual(['Starhopper', 'Older'])
    expect(toast.toasts.value.at(-1)).toMatchObject({ tone: 'success' })
  })

  it('"once" failure mode fails a single time', async () => {
    const { mutation, local } = setup()
    createRocketFailureMode.value = 'once'

    mutation.mutate(input)
    await vi.waitFor(() => expect(mutation.isError.value).toBe(true))
    expect(local()).toEqual([])
    expect(createRocketFailureMode.value).toBe('off')

    mutation.mutate(input)
    await vi.waitFor(() => expect(mutation.isSuccess.value).toBe(true))
    expect(local()).toHaveLength(1)
  })

  it('rollback only removes its own optimistic row when creates overlap', async () => {
    createRocketSimulation.delayMs = 150
    const { client, local } = setup()
    const failing = withSetup(() => useCreateRocket({ toasts: false }), client).result
    const passing = withSetup(() => useCreateRocket({ toasts: false }), client).result

    // The failing create starts first, so its delay ends (and consumes "once") first.
    createRocketFailureMode.value = 'once'
    failing.mutate({ ...input, name: 'Failing' })
    await new Promise(resolve => setTimeout(resolve, 60))
    passing.mutate({ ...input, name: 'Passing' })
    await vi.waitFor(() => expect(local()).toHaveLength(2), { interval: 5 })

    await vi.waitFor(() => expect(failing.isError.value).toBe(true), { interval: 5 })
    expect(local().map(rocket => rocket.name)).toEqual(['Passing'])
    expect(local()[0]!.pending).toBe(true)

    await vi.waitFor(() => expect(passing.isSuccess.value).toBe(true))
    expect(local().map(rocket => rocket.name)).toEqual(['Passing'])
  })
})
