/**
 * plugins/vuetify.ts
 *
 * Framework documentation: https://vuetifyjs.com`
 */

// Styles
import '@mdi/font/css/materialdesignicons.css'
import 'vuetify/styles'

// Composables
import { createVuetify } from 'vuetify'

// https://vuetifyjs.com/en/introduction/why-vuetify/#feature-guides
export default createVuetify({
  theme: {
    defaultTheme: 'light',
    themes: {
      light: {
        colors: {
          background: '#FFFFFF',
          surface: '#FFFFFF',
          'surface-variant': '#0A0A0A',
          'on-surface-variant': '#FFFFFF',
          primary: '#D5001C',
          'on-primary': '#FFFFFF',
          secondary: '#0A0A0A',
        },
      },
    },
  },
})
