import '@mdi/font/css/materialdesignicons.css'
import 'vuetify/styles'

import { createVuetify } from 'vuetify'

export const spaceDarkTheme = {
  dark: true,
  colors: {
    background: '#0b0e14',
    surface: '#141925',
    'surface-variant': '#1c2230',
    'on-surface-variant': '#c9d1e3',
    outline: '#5b6580',
    primary: '#ff7a3d',
    'on-primary': '#1a0d05',
    secondary: '#7dd3fc',
    error: '#ff6b6b',
    info: '#7dd3fc',
    success: '#4ade80',
    warning: '#fbbf24',
  },
}

export default createVuetify({
  theme: {
    defaultTheme: 'spaceDark',
    themes: { spaceDark: spaceDarkTheme },
  },
  defaults: {
    VCard: { rounded: 'lg', elevation: 0, border: true },
    VBtn: { rounded: 'lg' },
    VSwitch: { color: 'primary' },
    VTextField: { variant: 'outlined', density: 'comfortable' },
    VTextarea: { variant: 'outlined', density: 'comfortable' },
  },
})
