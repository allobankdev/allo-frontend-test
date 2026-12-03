/**
 * plugins/vuetify.ts
 *
 * Framework documentation: https://vuetifyjs.com
 */

// Styles
import '@mdi/font/css/materialdesignicons.css'
import 'vuetify/styles'

// Composables
import { createVuetify } from 'vuetify'

export default createVuetify({
  theme: {
    defaultTheme: 'dark',
    themes: {
      dark: {
        dark: true,
        colors: {
          background: '#0B1120',
          surface: '#111A2E',
          'surface-bright': '#1A2642',
          'surface-light': '#1E293B',
          'surface-variant': '#1E293B',
          'on-surface-variant': '#CBD5E1',
          primary: '#38BDF8',
          secondary: '#818CF8',
          success: '#34D399',
          warning: '#FBBF24',
          error: '#F87171',
          info: '#60A5FA',
        },
      },
      light: {
        dark: false,
        colors: {
          background: '#F8FAFC',
          surface: '#FFFFFF',
          'surface-variant': '#F1F5F9',
          'on-surface-variant': '#475569',
          primary: '#0284C7',
          secondary: '#4F46E5',
          success: '#059669',
          warning: '#D97706',
          error: '#DC2626',
          info: '#2563EB',
        },
      },
    },
  },
})
