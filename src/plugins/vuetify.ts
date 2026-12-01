/**
 * plugins/vuetify.ts
 *
 * Vuetify 4 setup: custom warm neutral themes with a single signal orange
 * accent, flat bordered surfaces, tree shaken SVG icons.
 *
 * "Cosmic Explorer" palette. `primary` is a deep navy meant for fills only
 * (1.8:1 as text on the background); links and focus use `secondary` (cyan),
 * highlights use `accent` (amber). Contrast, checked numerically:
 *   dark  text 18.3, muted 7.5, cyan 9.0, amber 8.9 on background; white on primary 10.5
 *   light text 16.3, muted 6.9, link 5.4, amber 4.6 on background
 */

// Styles: Vuetify core (reset, layers, transitions) plus only the utility
// classes the app uses; the full 'vuetify/styles' bundle is ~300 KB of
// render blocking CSS (see src/styles/vuetify-utilities.css).
import 'vuetify/styles/core'
import '@/styles/vuetify-utilities.css'

// Composables
import { createVuetify, type ThemeDefinition } from 'vuetify'
import { aliases, mdi } from 'vuetify/iconsets/mdi-svg'

export const lightTheme: ThemeDefinition = {
  dark: false,
  colors: {
    'background': '#F1F5F9',
    'on-background': '#0F172A',
    'surface': '#FFFFFF',
    'on-surface': '#0F172A',
    'surface-bright': '#FFFFFF',
    'surface-light': '#E8EEF6',
    'surface-variant': '#E8EEF6',
    'on-surface-variant': '#475569',
    'navbar': '#FFFFFF',
    'primary': '#1B3E77',
    'on-primary': '#FFFFFF',
    'primary-hover': '#2563EB',
    'primary-darken-1': '#142F5C',
    'secondary': '#0369A1',
    'on-secondary': '#FFFFFF',
    'secondary-darken-1': '#075985',
    'accent': '#B45309',
    'on-accent': '#FFFFFF',
    'error': '#B91C1C',
    'on-error': '#FFFFFF',
    'info': '#0369A1',
    'success': '#047857',
    'warning': '#B45309',
    'muted': '#475569',
  },
  variables: {
    'border-color': '#CBD5E1',
    'border-opacity': 1,
    'high-emphasis-opacity': 0.95,
    'medium-emphasis-opacity': 0.72,
    'theme-code': '#E8EEF6',
    'theme-on-code': '#0F172A',
  },
}

export const darkTheme: ThemeDefinition = {
  dark: true,
  colors: {
    'background': '#080F1C',
    'on-background': '#F8FAFC',
    'surface': '#111D30',
    'on-surface': '#F8FAFC',
    'surface-bright': '#182640',
    'surface-light': '#172742',
    'surface-variant': '#172742',
    'on-surface-variant': '#94A3B8',
    'navbar': '#111D30',
    'primary': '#1B3E77',
    'on-primary': '#FFFFFF',
    'primary-hover': '#2563EB',
    'primary-darken-1': '#142F5C',
    'secondary': '#38BDF8',
    'on-secondary': '#080F1C',
    'secondary-darken-1': '#0EA5E9',
    'accent': '#F59E0B',
    'on-accent': '#080F1C',
    'error': '#F87171',
    'on-error': '#1A0505',
    'info': '#38BDF8',
    'success': '#34D399',
    'warning': '#F59E0B',
    'muted': '#94A3B8',
  },
  variables: {
    'border-color': '#26364D',
    'border-opacity': 1,
    'high-emphasis-opacity': 0.95,
    'medium-emphasis-opacity': 0.72,
    'theme-code': '#172742',
    'theme-on-code': '#F8FAFC',
  },
}

/** Theme names registered on Vuetify. `system` follows prefers-color-scheme. */
export const THEME_NAMES = ['light', 'dark'] as const
export type ThemeName = (typeof THEME_NAMES)[number]
export type ThemePreference = ThemeName | 'system'

// https://vuetifyjs.com/en/introduction/why-vuetify/#feature-guides
export default createVuetify({
  theme: {
    // The Cosmic Explorer look is dark first; light and system stay selectable.
    defaultTheme: 'dark',
    themes: {
      light: lightTheme,
      dark: darkTheme,
    },
  },
  icons: {
    defaultSet: 'mdi',
    aliases,
    sets: { mdi },
  },
  defaults: {
    VCard: {
      elevation: 0,
      rounded: 'lg',
      border: true,
    },
    VSheet: {
      elevation: 0,
    },
    VBtn: {
      rounded: 'lg',
    },
    VChip: {
      rounded: 'pill',
    },
    VTextField: {
      variant: 'outlined',
      density: 'comfortable',
      rounded: 'lg',
      color: 'secondary',
    },
    VTextarea: {
      variant: 'outlined',
      density: 'comfortable',
      rounded: 'lg',
      color: 'secondary',
    },
    VSelect: {
      variant: 'outlined',
      density: 'comfortable',
      rounded: 'lg',
      color: 'secondary',
    },
    VAutocomplete: {
      variant: 'outlined',
      density: 'comfortable',
      rounded: 'lg',
      color: 'secondary',
    },
    VCombobox: {
      variant: 'outlined',
      density: 'comfortable',
      rounded: 'lg',
      color: 'secondary',
    },
    VDialog: {
      maxWidth: 560,
    },
    VMenu: {
      offset: 8,
    },
    VTooltip: {
      location: 'bottom',
    },
  },
})
