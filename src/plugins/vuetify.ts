/**
 * plugins/vuetify.ts
 *
 * Framework documentation: https://vuetifyjs.com
 *
 * Theme and component defaults live here rather than in the components, so
 * the look stays consistent and a change is made in one place.
 */

// Styles
import '@mdi/font/css/materialdesignicons.css'
import 'vuetify/styles'
import '@/styles/main.css'

// Composables
import { createVuetify } from 'vuetify'
import type { ThemeDefinition } from 'vuetify'

/**
 * Allo Bank's own palette: the brand amber on a white page, with a neutral
 * grey for borders and image placeholders.
 */
const alloTheme: ThemeDefinition = {
  dark: false,
  colors: {
    background: '#FFFFFF',
    surface: '#FFFFFF',
    'surface-variant': '#F5F5F5',
    'on-surface-variant': '#5A5A5A',
    primary: '#1E2E4F',
    'on-primary': '#FFFFFF',
    secondary: '#5A6B8C',
    // The brand amber is light, so it carries dark text rather than white —
    // white on this hex is roughly 1.6:1 and unreadable.
    accent: '#FFBC25',
    'on-accent': '#2B2112',
    error: '#C0392B',
    success: '#2E7D52',
    warning: '#B7791F',
    info: '#1E2E4F',
  },
}

export default createVuetify({
  theme: {
    defaultTheme: 'alloTheme',
    themes: { alloTheme },
  },
  defaults: {
    // `text-none` drops Vuetify's uppercase, which is what makes the stock
    // buttons feel rigid. `app-btn` applies the 6px/15px padding from
    // `styles/main.css`, replacing Vuetify's fixed height.
    VBtn: {
      class: 'text-none font-weight-medium app-btn',
      rounded: 'lg',
    },
    VCard: {
      rounded: 'xl',
    },
    VTextField: {
      rounded: 'lg',
      variant: 'solo-filled',
      flat: true,
    },
    VTextarea: {
      rounded: 'lg',
      variant: 'solo-filled',
      flat: true,
    },
    VSelect: {
      rounded: 'lg',
      variant: 'solo-filled',
      flat: true,
    },
    VSkeletonLoader: {
      rounded: 'lg',
    },
  },
})
