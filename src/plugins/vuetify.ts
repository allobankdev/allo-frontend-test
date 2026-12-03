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
          background: '#0B1020',
          surface: '#121A2F',
          primary: '#38BDF8',
          secondary: '#818CF8',
          accent: '#F59E0B',
          error: '#F87171',
          info: '#38BDF8',
          success: '#34D399',
          warning: '#FBBF24',
        },
      },
      light: {
        dark: false,
        colors: {
          background: '#F8FAFC',
          surface: '#FFFFFF',
          primary: '#0284C7',
          secondary: '#4F46E5',
          accent: '#D97706',
          error: '#DC2626',
          info: '#0284C7',
          success: '#059669',
          warning: '#D97706',
        },
      },
    },
  },
})
