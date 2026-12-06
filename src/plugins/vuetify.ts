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
    defaultTheme: 'spaceDark',
    themes: {
      spaceDark: {
        dark: true,
        colors: {
          background: '#0B1120',
          surface: '#111827',
          'surface-variant': '#1E293B',
          primary: '#38BDF8',
          secondary: '#818CF8',
          accent: '#22D3EE',
          error: '#F87171',
          info: '#60A5FA',
          success: '#34D399',
          warning: '#FBBF24',
        },
      },
    },
  },
})
