/**
 * Theme preference (light | dark | system, dark by default), persisted in localStorage and
 * applied to Vuetify. Shared: every caller gets the same state.
 */
import { createSharedComposable, useStorage } from '@vueuse/core'
import { watch } from 'vue'
import { useTheme } from 'vuetify'
import { prefersReducedMotion } from '@/lib/motion'
import type { ThemePreference } from '@/plugins/vuetify'

export const THEME_STORAGE_KEY = 'allo:theme'
/** The design is dark first; light and system remain a click away. */
export const DEFAULT_THEME: ThemePreference = 'dark'
export const THEME_PREFERENCES = ['light', 'dark', 'system'] as const satisfies readonly ThemePreference[]

export function isThemePreference (value: unknown): value is ThemePreference {
  return typeof value === 'string' && (THEME_PREFERENCES as readonly string[]).includes(value)
}

function useThemePreferenceInternal () {
  const theme = useTheme()
  const preference = useStorage<ThemePreference>(THEME_STORAGE_KEY, DEFAULT_THEME, undefined, {
    // Guard against garbage in storage
    serializer: {
      read: raw => (isThemePreference(raw) ? raw : DEFAULT_THEME),
      write: value => value,
    },
  })

  let first = true
  watch(preference, value => {
    const next = isThemePreference(value) ? value : DEFAULT_THEME
    // No animated transition on first paint or when the user prefers reduced motion.
    const animate = !first && !prefersReducedMotion()
    first = false
    void theme.change(next, animate)
  }, { immediate: true })

  /** Set the preference. Pass the triggering element to start the reveal from it. */
  function setPreference (value: ThemePreference, origin?: Element | PointerEvent | null) {
    if (origin) theme.setTransitionOrigin(origin)
    preference.value = value
  }

  return {
    /** Persisted user choice. */
    preference,
    /** Resolved theme actually shown ("light" | "dark"). */
    resolved: theme.global.name,
    isDark: () => theme.global.current.value.dark,
    setPreference,
  }
}

export const useThemePreference = createSharedComposable(useThemePreferenceInternal)
