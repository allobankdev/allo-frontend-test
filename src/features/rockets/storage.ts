/**
 * localStorage mirror for client created rockets, so they survive a reload
 * on the same device. Every access is wrapped: private mode, quota errors and
 * corrupted JSON all degrade to "no local rockets".
 */
import { z } from 'zod/mini'
import type { Rocket } from './model'

export const LOCAL_ROCKETS_STORAGE_KEY = 'allo:local-rockets'

// zod/mini: this runs on first render (local rockets hydrate the list).
const str = z.catch(z.nullable(z.string()), null)
const num = z.catch(z.nullable(z.number()), null)
const bool = z.catch(z.nullable(z.boolean()), null)

const storedRocketSchema = z.object({
  id: z.string().check(z.startsWith('local-')),
  name: z.string().check(z.minLength(1)),
  description: str,
  imageUrl: str,
  costUsd: num,
  countryCode: str,
  firstFlight: str,
  family: str,
  variant: str,
  active: bool,
  reusable: bool,
  lengthM: num,
  diameterM: num,
  leoCapacityKg: num,
  thrustKn: num,
  totalLaunches: num,
  successfulLaunches: num,
  manufacturer: str,
  wikiUrl: str,
  source: z.catch(z.literal('local'), 'local'),
  createdAt: z.catch(z.optional(z.string()), undefined),
})

function getStorage (): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage
  } catch {
    return null
  }
}

/** Valid persisted local rockets, newest first. Invalid entries are dropped. */
export function readLocalRockets (): Rocket[] {
  try {
    const raw = getStorage()?.getItem(LOCAL_ROCKETS_STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.flatMap(item => {
      const result = storedRocketSchema.safeParse(item)
      return result.success ? [result.data satisfies Rocket] : []
    })
  } catch {
    return []
  }
}

/** Persist confirmed local rockets. Pending (temp) entries are never stored. */
export function writeLocalRockets (rockets: readonly Rocket[]): boolean {
  try {
    const storage = getStorage()
    if (!storage) return false
    const persistable = rockets
      .filter(rocket => rocket.source === 'local' && !rocket.pending && rocket.id.startsWith('local-'))
      .map(({ pending: _pending, ...rest }) => rest)
    storage.setItem(LOCAL_ROCKETS_STORAGE_KEY, JSON.stringify(persistable))
    return true
  } catch {
    return false
  }
}

export function clearLocalRockets (): void {
  try {
    getStorage()?.removeItem(LOCAL_ROCKETS_STORAGE_KEY)
  } catch {
    // ignore
  }
}
