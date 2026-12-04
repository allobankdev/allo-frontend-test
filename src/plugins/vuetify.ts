// Styles
import '@mdi/font/css/materialdesignicons.css'
import 'vuetify/styles'
import '@/styles/allo-theme.scss'

// Composables
import { createVuetify } from 'vuetify'

export default createVuetify({
  theme: {
    defaultTheme: 'alloBank',
    themes: {
      alloBank: {
        dark: false,
        colors: {
          background: '#f6f6f3',
          surface: '#ffffff',
          'surface-variant': '#f0eee8',
          primary: '#ffbc25',
          secondary: '#282828',
          error: '#c62828',
          'on-background': '#282828',
          'on-surface': '#282828',
          'on-primary': '#282828',
          'on-secondary': '#ffffff',
        },
      },
    },
  },
})
