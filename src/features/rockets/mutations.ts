/**
 * Rocket mutations.
 *
 * The LL2 API is read only, so "create" is simulated: the mutation function
 * waits a little (to feel like a real request) and returns a rocket with a
 * `local-<uuid>` id. The UI is optimistic: the rocket shows up at the top of
 * the list the moment the form is submitted, flagged `pending`, and is
 * swapped for the confirmed rocket (or rolled back) when the "request" ends.
 *
 * Only `rocketKeys.local()` is touched. The remote list is never invalidated,
 * because nothing on the server changed.
 *
 * Forcing a failure (dev and tests only, never in production builds unless
 * VITE_ENABLE_TEST_HOOKS=true):
 *   - URL query `?failCreate=1` (every create fails) or `?failCreate=once`
 *     (the next create fails, the retry succeeds)
 *   - or set `createRocketFailureMode.value = 'always' | 'once'` in code.
 */
import { type QueryClient, useMutation, type UseMutationReturnType, useQueryClient } from '@tanstack/vue-query'
import { getCurrentInstance, inject, ref } from 'vue'
import { type Router, routerKey } from 'vue-router'
import { useToast } from '@/composables/useToast'
import { rocketKeys } from './keys'
import { createLocalRocket, createTempId, type Rocket, type RocketInput } from './model'
import { writeLocalRockets } from './storage'

export const CREATE_ROCKET_MUTATION_KEY = ['rockets', 'create'] as const

/** Simulated network latency for create. 0 under Vitest so tests stay fast. */
export const CREATE_ROCKET_DELAY_MS = import.meta.env.MODE === 'test' ? 0 : 700

export type CreateFailureMode = 'off' | 'once' | 'always'

/** Mutable simulation knobs (tests may tweak them, reset in afterEach). */
export const createRocketSimulation = {
  delayMs: CREATE_ROCKET_DELAY_MS,
}

/** Test / dev hook to force the simulated create to fail. */
export const createRocketFailureMode = ref<CreateFailureMode>('off')

export class CreateRocketError extends Error {
  constructor (message = 'Simulated create failure') {
    super(message)
    this.name = 'CreateRocketError'
  }
}

const hooksEnabled = (): boolean =>
  import.meta.env.DEV || import.meta.env.MODE === 'test' || import.meta.env.VITE_ENABLE_TEST_HOOKS === 'true'

let queryOnceConsumed = false

function readQueryFailureMode (): CreateFailureMode {
  if (typeof window === 'undefined') return 'off'
  try {
    const value = new URLSearchParams(window.location.search).get('failCreate')
    if (value === '1' || value === 'always' || value === 'true') return 'always'
    if (value === 'once') return queryOnceConsumed ? 'off' : 'once'
  } catch {
    // ignore
  }
  return 'off'
}

/** Decide (and consume a "once") whether this create should fail. */
export function shouldForceCreateFailure (): boolean {
  if (!hooksEnabled()) return false
  if (createRocketFailureMode.value === 'always') return true
  if (createRocketFailureMode.value === 'once') {
    createRocketFailureMode.value = 'off'
    return true
  }
  const fromQuery = readQueryFailureMode()
  if (fromQuery === 'once') queryOnceConsumed = true
  return fromQuery !== 'off'
}

const wait = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms))

/** Simulated "POST /rockets". */
export async function simulateCreateRocket (input: RocketInput): Promise<Rocket> {
  if (createRocketSimulation.delayMs > 0) await wait(createRocketSimulation.delayMs)
  if (shouldForceCreateFailure()) throw new CreateRocketError()
  return createLocalRocket(input)
}

export interface CreateRocketContext {
  previous: Rocket[] | undefined
  tempId: string
}

/* ------------------------------------------------- cache helpers (pure-ish) */

export function insertOptimisticRocket (client: QueryClient, input: RocketInput): CreateRocketContext {
  const previous = client.getQueryData<Rocket[]>(rocketKeys.local())
  const tempId = createTempId()
  const optimistic = createLocalRocket(input, { id: tempId, pending: true })
  client.setQueryData<Rocket[]>(rocketKeys.local(), old => [optimistic, ...(old ?? [])])
  return { previous, tempId }
}

export function replaceTempRocket (client: QueryClient, tempId: string, rocket: Rocket): void {
  client.setQueryData<Rocket[]>(rocketKeys.local(), old => {
    const list = old ?? []
    return list.some(item => item.id === tempId)
      ? list.map(item => (item.id === tempId ? rocket : item))
      : [rocket, ...list]
  })
  client.setQueryData<Rocket>(rocketKeys.detail(rocket.id), rocket)
}

/**
 * Undo the optimistic insert. Removes only this mutation's temp entry instead
 * of blindly restoring the snapshot, so a second create still in flight keeps
 * its own optimistic row. With a single create this equals the snapshot.
 */
export function rollbackOptimisticRocket (client: QueryClient, { previous, tempId }: CreateRocketContext): void {
  client.setQueryData<Rocket[]>(rocketKeys.local(), old =>
    old ? old.filter(item => item.id !== tempId) : (previous ?? []),
  )
}

export function persistLocalRockets (client: QueryClient): void {
  writeLocalRockets(client.getQueryData<Rocket[]>(rocketKeys.local()) ?? [])
}

/* --------------------------------------------------------------- composable */

export interface UseCreateRocketOptions {
  /** Show success / error toasts (default true). */
  toasts?: boolean
  /** Called by the "View" toast action. Defaults to router.push(`/rockets/<id>`). */
  onView?: (rocket: Rocket) => void
}

function injectRouter (): Router | null {
  return getCurrentInstance() ? inject(routerKey, null) : null
}

/**
 * Optimistic "add rocket".
 *
 *   const { mutate, isPending } = useCreateRocket()
 *   mutate(input)
 */
export type UseCreateRocketReturn = UseMutationReturnType<Rocket, Error, RocketInput, CreateRocketContext> & {
  /** Shortcut for `mutate(input)`; never throws (errors surface through the toast). */
  create: (input: RocketInput) => void
}

export function useCreateRocket (options: UseCreateRocketOptions = {}): UseCreateRocketReturn {
  const client = useQueryClient()
  const toast = useToast()
  const router = injectRouter()
  const showToasts = options.toasts ?? true

  const view = (rocket: Rocket) => {
    if (options.onView) options.onView(rocket)
    else void router?.push(`/rockets/${encodeURIComponent(rocket.id)}`)
  }

  const mutation = useMutation<Rocket, Error, RocketInput, CreateRocketContext>({
    mutationKey: CREATE_ROCKET_MUTATION_KEY,
    mutationFn: input => simulateCreateRocket(input),

    async onMutate (input, context) {
      // Make sure no in flight read overwrites the optimistic entry.
      await context.client.cancelQueries({ queryKey: rocketKeys.local() })
      return insertOptimisticRocket(context.client, input)
    },

    onSuccess (rocket, _input, onMutateResult, context) {
      replaceTempRocket(context.client, onMutateResult.tempId, rocket)
      if (showToasts) {
        toast.show({
          tone: 'success',
          message: 'Rocket added',
          actionLabel: 'View',
          onAction: () => view(rocket),
        })
      }
    },

    onError (_error, input, onMutateResult, context) {
      if (onMutateResult) rollbackOptimisticRocket(context.client, onMutateResult)
      if (showToasts) {
        toast.show({
          tone: 'error',
          message: 'Couldn\'t add rocket',
          actionLabel: 'Retry',
          onAction: () => mutation.mutate(input),
        })
      }
    },

    onSettled (_data, _error, _input, _onMutateResult, context) {
      persistLocalRockets(context.client)
    },
  }, client)

  return {
    ...mutation,
    create: (input: RocketInput) => mutation.mutate(input),
  }
}
