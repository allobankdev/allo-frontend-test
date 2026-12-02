/**
 * Shared motion constants. Keep in sync with the --app-duration-* custom
 * properties in src/styles/tokens.css. Easings live in CSS only.
 */
import { usePreferredReducedMotion } from '@vueuse/core'
import { computed, type ComputedRef } from 'vue'

export const DURATION_MS = {
  instant: 120,
  fast: 160,
  base: 220,
  slow: 320,
} as const

export type DurationName = keyof typeof DURATION_MS

/** Stagger between list items, seconds. Capped so long lists stay snappy. */
export const STAGGER_S = 0.035
export const MAX_STAGGER_ITEMS = 12

export function staggerDelay (index: number, step: number = STAGGER_S): number {
  return Math.min(index, MAX_STAGGER_ITEMS) * step
}

/**
 * Reactive `true` when the user asked the OS to reduce motion.
 * Use it to skip count ups, parallax, view transitions, staggered entrances.
 */
export function useReducedMotion (): ComputedRef<boolean> {
  const preference = usePreferredReducedMotion()
  return computed(() => preference.value === 'reduce')
}

/** Non reactive check, for one off decisions outside components. */
export function prefersReducedMotion (): boolean {
  return typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
