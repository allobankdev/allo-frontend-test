import { createPinia, setActivePinia } from 'pinia'
import { effectScope, nextTick, type EffectScope } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import * as rocketApi from '../../api/rocketApi'
import { useRocketStore } from '../../store/useRocketStore'
import { useRocketFilter } from '../useRocketFilter'

vi.mock('../../api/rocketApi')

const fetchRockets = vi.mocked(rocketApi.fetchRockets)

describe('useRocketFilter', () => {
  let scope: EffectScope

  function setup () {
    scope = effectScope()
    return scope.run(() => useRocketFilter())!
  }

  beforeEach(() => {
    vi.useFakeTimers()
    setActivePinia(createPinia())
    fetchRockets.mockReset()
    fetchRockets.mockResolvedValue([])
  })

  afterEach(() => {
    scope.stop()
    vi.useRealTimers()
  })

  it('sends one request after typing stops, not one per keystroke', async () => {
    const filter = setup()

    for (const text of ['f', 'fa', 'fal', 'falcon']) {
      filter.query.value = text
      await nextTick()
      await vi.advanceTimersByTimeAsync(100)
    }
    expect(fetchRockets).not.toHaveBeenCalled()

    await vi.advanceTimersByTimeAsync(400)

    expect(fetchRockets).toHaveBeenCalledTimes(1)
    expect(fetchRockets.mock.calls[0][0]).toMatchObject({ search: 'falcon' })
  })

  it('sends the active switch right away', async () => {
    const filter = setup()

    filter.activeOnly.value = true
    await vi.advanceTimersByTimeAsync(0)

    expect(fetchRockets.mock.calls[0][0]).toMatchObject({ activeOnly: true })
  })

  it('sends the chosen ordering right away and treats a cleared choice as the default', async () => {
    const filter = setup()

    filter.ordering.value = '-name'
    await vi.advanceTimersByTimeAsync(0)
    filter.ordering.value = null
    await vi.advanceTimersByTimeAsync(0)

    expect(fetchRockets.mock.calls[0][0]).toMatchObject({ ordering: '-name' })
    expect(fetchRockets.mock.calls[1][0]).toMatchObject({ ordering: '' })
  })

  it('does not call the API again when the search text did not really change', async () => {
    const filter = setup()

    filter.query.value = '   '
    await nextTick()
    await vi.advanceTimersByTimeAsync(500)

    expect(fetchRockets).not.toHaveBeenCalled()
  })

  it('reset clears the text, drops a pending search and reloads with defaults', async () => {
    const filter = setup()
    filter.query.value = 'heavy'
    await nextTick()

    filter.resetFilters()
    await vi.advanceTimersByTimeAsync(500)

    expect(filter.query.value).toBe('')
    expect(fetchRockets).toHaveBeenCalledTimes(1)
    expect(fetchRockets.mock.calls[0][0]).toEqual({ search: '', activeOnly: false, ordering: '' })
  })

  it('applies a half-typed search when the page is left', async () => {
    const filter = setup()
    filter.query.value = 'star'
    await nextTick()

    scope.stop()

    expect(fetchRockets.mock.calls[0][0]).toMatchObject({ search: 'star' })
    expect(useRocketStore().filters.search).toBe('star')
  })

  it('starts the text box from the filters the store already holds', () => {
    useRocketStore().filters.search = 'falcon'

    expect(setup().query.value).toBe('falcon')
  })

  it('reports whether any filter is active', async () => {
    const filter = setup()
    expect(filter.hasActiveFilters.value).toBe(false)

    filter.activeOnly.value = true
    await vi.advanceTimersByTimeAsync(0)

    expect(filter.hasActiveFilters.value).toBe(true)
  })
})
