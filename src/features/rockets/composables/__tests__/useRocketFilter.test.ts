import { effectScope, nextTick, ref } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { rocket } from '@/test/fixtures'
import type { Rocket } from '../../types'
import { filterRockets, useRocketFilter } from '../useRocketFilter'

const list: Rocket[] = [
  rocket({ id: '1', name: 'Falcon 1', family: 'Falcon', active: false }),
  rocket({ id: '2', name: 'Falcon 9 Block 5', family: 'Falcon', active: true }),
  rocket({ id: '3', name: 'Starship V3', family: 'Starship', active: true }),
]

describe('filterRockets', () => {
  const none = { query: '', family: null, activeOnly: false }

  it('returns everything with no criteria', () => {
    expect(filterRockets(list, none)).toHaveLength(3)
  })

  it('searches by name, ignoring case and surrounding spaces', () => {
    expect(filterRockets(list, { ...none, query: '  FALCON 9 ' }).map(r => r.id)).toEqual(['2'])
  })

  it('filters by family', () => {
    expect(filterRockets(list, { ...none, family: 'Starship' }).map(r => r.id)).toEqual(['3'])
  })

  it('keeps only active rockets when asked', () => {
    expect(filterRockets(list, { ...none, activeOnly: true }).map(r => r.id)).toEqual(['2', '3'])
  })

  it('combines every criterion', () => {
    expect(filterRockets(list, { query: 'falcon', family: 'Falcon', activeOnly: true }).map(r => r.id)).toEqual(['2'])
    expect(filterRockets(list, { query: 'falcon', family: 'Starship', activeOnly: false })).toEqual([])
  })
})

describe('useRocketFilter', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  function setup () {
    const scope = effectScope()
    const rockets = ref(list)
    const filter = scope.run(() => useRocketFilter(rockets))!
    filter.resetFilters()
    return { scope, rockets, filter }
  }

  it('debounces the name search', async () => {
    const { scope, filter } = setup()

    filter.query.value = 'starship'
    await nextTick()
    expect(filter.filteredRockets.value).toHaveLength(3)

    vi.advanceTimersByTime(250)
    await nextTick()
    expect(filter.filteredRockets.value.map(r => r.id)).toEqual(['3'])
    scope.stop()
  })

  it('lists the families found in the data, sorted', () => {
    const { scope, filter } = setup()
    expect(filter.families.value).toEqual(['Falcon', 'Starship'])
    scope.stop()
  })

  it('reports active filters and resets them all at once', async () => {
    const { scope, filter } = setup()
    expect(filter.hasActiveFilters.value).toBe(false)

    filter.query.value = 'falcon'
    filter.family.value = 'Falcon'
    filter.activeOnly.value = true
    await nextTick()
    expect(filter.hasActiveFilters.value).toBe(true)

    filter.resetFilters()
    await nextTick()
    expect(filter.hasActiveFilters.value).toBe(false)
    expect(filter.query.value).toBe('')
    expect(filter.family.value).toBeNull()
    expect(filter.activeOnly.value).toBe(false)
    expect(filter.filteredRockets.value).toHaveLength(3)
    scope.stop()
  })

  it('keeps the filters after the page that used them is gone (back from a detail page)', async () => {
    const first = setup()
    first.filter.family.value = 'Starship'
    first.filter.activeOnly.value = true
    first.scope.stop()

    const scope = effectScope()
    const second = scope.run(() => useRocketFilter(ref(list)))!
    await nextTick()

    expect(second.family.value).toBe('Starship')
    expect(second.activeOnly.value).toBe(true)
    expect(second.filteredRockets.value.map(r => r.id)).toEqual(['3'])
    second.resetFilters()
    scope.stop()
  })

  it('drops a selected family that disappears from the data', async () => {
    const { scope, rockets, filter } = setup()
    filter.family.value = 'Starship'
    await nextTick()

    rockets.value = list.filter(r => r.family === 'Falcon')
    await nextTick()

    expect(filter.family.value).toBeNull()
    scope.stop()
  })
})
