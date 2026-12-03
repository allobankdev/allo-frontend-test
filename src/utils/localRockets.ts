/**
 * utils/localRockets.ts
 *
 * Rockets the user adds. The API is read-only, so they live in the browser:
 * in the Pinia store while the app runs, and in `localStorage` across reloads.
 */

import type { NewRocketInput, Rocket } from '@/types/rocket'

export const LOCAL_ID_PREFIX = 'local-'
export const STORAGE_KEY = 'allo-rockets:local:v1'

export function isLocalId(id: string): boolean {
  return id.startsWith(LOCAL_ID_PREFIX)
}

export function createLocalRocket(input: NewRocketInput): Rocket {
  return {
    ...input,
    id: `${LOCAL_ID_PREFIX}${crypto.randomUUID()}`,
    source: 'local',
    name: input.name.trim(),
    reusable: null,
  }
}

/** A light shape check, so an old or hand-edited `localStorage` value cannot break the app. */
function isStoredRocket(value: unknown): value is Rocket {
  if (typeof value !== 'object' || value === null) return false
  const rocket = value as Partial<Rocket>
  return (
    typeof rocket.id === 'string' &&
    isLocalId(rocket.id) &&
    typeof rocket.name === 'string' &&
    rocket.source === 'local'
  )
}

export function loadLocalRockets(storage: Storage = localStorage): Rocket[] {
  try {
    const parsed: unknown = JSON.parse(storage.getItem(STORAGE_KEY) ?? '[]')
    return Array.isArray(parsed) ? parsed.filter(isStoredRocket) : []
  } catch {
    return []
  }
}

/** Saving can fail (private mode, full quota). The rockets then only last until reload. */
export function saveLocalRockets(rockets: Rocket[], storage: Storage = localStorage): void {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(rockets))
  } catch {
    // Keep the in-memory list; there is nothing else to do.
  }
}
