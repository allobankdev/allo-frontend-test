/**
 * Animate a number from its previous value to a target with requestAnimationFrame.
 *
 * - Null / non finite targets resolve to null (callers render fallback copy).
 * - Reduced motion (OS setting) or `duration <= 0` jumps straight to the target.
 * - Cancels the running frame when the target changes or the scope is disposed.
 */
import { type MaybeRefOrGetter, onScopeDispose, readonly, type Ref, ref, toValue, watch } from 'vue'
import { DURATION_MS, useReducedMotion } from '@/lib/motion'

export interface UseCountUpOptions {
  /** Animation length in ms. Default 900. */
  duration?: number
  /** Delay before starting, ms. Default 0. */
  delay?: number
  /** Value the very first animation starts from. Default 0. */
  from?: number
  /** Override the reduced motion preference (tests, forced static rendering). */
  reducedMotion?: MaybeRefOrGetter<boolean>
}

export const COUNT_UP_DEFAULT_MS = DURATION_MS.slow * 3

/** Ease out cubic: fast start, gentle landing. */
export function easeOutCubic (t: number): number {
  return 1 - (1 - t) ** 3
}

const isFiniteNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value)

export function useCountUp (
  target: MaybeRefOrGetter<number | null | undefined>,
  options: UseCountUpOptions = {},
): Readonly<Ref<number | null>> {
  const { duration = COUNT_UP_DEFAULT_MS, delay = 0, from = 0 } = options
  const prefersReduced = useReducedMotion()
  const reduced = () => options.reducedMotion === undefined
    ? prefersReduced.value
    : toValue(options.reducedMotion)

  const current = ref<number | null>(null)
  let frame: number | null = null
  let timer: ReturnType<typeof setTimeout> | null = null

  function stop () {
    if (frame !== null) cancelAnimationFrame(frame)
    if (timer !== null) clearTimeout(timer)
    frame = null
    timer = null
  }

  function animate (start: number, end: number) {
    let startedAt: number | null = null
    const step = (now: number) => {
      startedAt ??= now
      const progress = Math.min((now - startedAt) / duration, 1)
      current.value = start + (end - start) * easeOutCubic(progress)
      if (progress < 1) {
        frame = requestAnimationFrame(step)
      } else {
        current.value = end
        frame = null
      }
    }
    frame = requestAnimationFrame(step)
  }

  watch(
    () => toValue(target),
    value => {
      stop()
      if (!isFiniteNumber(value)) {
        current.value = null
        return
      }
      const canAnimate = !reduced()
        && duration > 0
        && typeof requestAnimationFrame === 'function'
      if (!canAnimate) {
        current.value = value
        return
      }
      const start = current.value ?? from
      if (start === value) {
        current.value = value
        return
      }
      current.value = start
      if (delay > 0) {
        timer = setTimeout(() => {
          timer = null
          animate(start, value)
        }, delay)
      } else {
        animate(start, value)
      }
    },
    { immediate: true },
  )

  onScopeDispose(stop)

  return readonly(current)
}
