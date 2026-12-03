import { describe, expect, it, vi } from 'vitest'
import {
  createLocalRocket,
  isLocalId,
  loadLocalRockets,
  saveLocalRockets,
  STORAGE_KEY,
} from '../localRockets'
import { emptyDraft, toNewRocketInput } from '../rocketDraft'

const input = toNewRocketInput({ ...emptyDraft(), name: ' My Rocket ' })

describe('localRockets', () => {
  it('creates a rocket with a unique local id', () => {
    const first = createLocalRocket(input)
    const second = createLocalRocket(input)

    expect(isLocalId(first.id)).toBe(true)
    expect(first.id).not.toBe(second.id)
    expect(first).toMatchObject({ source: 'local', name: 'My Rocket' })
  })

  it('saves and loads rockets', () => {
    const rocket = createLocalRocket(input)
    saveLocalRockets([rocket])

    expect(loadLocalRockets()).toEqual([rocket])
  })

  it('returns an empty list for broken storage data', () => {
    localStorage.setItem(STORAGE_KEY, '{not json')

    expect(loadLocalRockets()).toEqual([])
  })

  it('drops entries that are not local rockets', () => {
    const rocket = createLocalRocket(input)
    localStorage.setItem(STORAGE_KEY, JSON.stringify([rocket, { id: '164', name: 'Fake' }, null]))

    expect(loadLocalRockets()).toEqual([rocket])
  })

  it('does not throw when storage is full', () => {
    const storage = {
      setItem: vi.fn(() => {
        throw new DOMException('Full', 'QuotaExceededError')
      }),
    }

    expect(() => saveLocalRockets([], storage as unknown as Storage)).not.toThrow()
  })
})
