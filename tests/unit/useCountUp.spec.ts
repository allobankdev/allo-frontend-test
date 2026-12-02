import { flushPromises } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { effectScope, nextTick, ref } from 'vue'
import { easeOutCubic, useCountUp } from '@/composables/useCountUp'

function stubReducedMotion (reduce: boolean) {
  vi.spyOn(window, 'matchMedia').mockImplementation((query: string) => ({
    matches: reduce && query.includes('prefers-reduced-motion: reduce'),
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }) as unknown as MediaQueryList)
}

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

let scope: ReturnType<typeof effectScope> | null = null
afterEach(() => {
  scope?.stop()
  scope = null
})

function run<T> (fn: () => T): T {
  scope = effectScope()
  return scope.run(fn)!
}

describe('useCountUp', () => {
  it('jumps straight to the value when the OS asks for reduced motion', async () => {
    stubReducedMotion(true)
    const raf = vi.spyOn(window, 'requestAnimationFrame')
    const target = ref<number | null>(650)
    const value = run(() => useCountUp(target, { duration: 1000 }))
    await flushPromises()
    expect(value.value).toBe(650)

    target.value = 14
    await nextTick()
    expect(value.value).toBe(14)
    expect(raf).not.toHaveBeenCalled()
  })

  it('animates from 0 up to the target with requestAnimationFrame', async () => {
    stubReducedMotion(false)
    const value = run(() => useCountUp(100, { duration: 40, reducedMotion: false }))
    expect(value.value).toBe(0)
    for (let i = 0; i < 40 && value.value !== 100; i++) await wait(10)
    expect(value.value).toBe(100)
  })

  it('resolves null and non finite targets to null', async () => {
    const target = ref<number | null>(null)
    const value = run(() => useCountUp(target, { reducedMotion: true }))
    expect(value.value).toBeNull()
    target.value = Number.NaN
    await nextTick()
    expect(value.value).toBeNull()
    target.value = 5
    await nextTick()
    expect(value.value).toBe(5)
  })

  it('cancels the running frame when the scope is disposed', async () => {
    const cancel = vi.spyOn(window, 'cancelAnimationFrame')
    run(() => useCountUp(1000, { duration: 5000, reducedMotion: false }))
    await wait(20)
    scope!.stop()
    scope = null
    expect(cancel).toHaveBeenCalled()
  })

  it('eases out', () => {
    expect(easeOutCubic(0)).toBe(0)
    expect(easeOutCubic(1)).toBe(1)
    expect(easeOutCubic(0.5)).toBeGreaterThan(0.5)
  })
})
