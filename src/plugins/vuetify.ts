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

export const BRAND_COLOR = '#FFB92E'

// https://vuetifyjs.com/en/introduction/why-vuetify/#feature-guides
export default createVuetify({
  theme: {
    defaultTheme: 'dark',
    themes: {
      dark: {
        colors: {
          // Every `color="primary"` button (all except Cancel) uses the brand color.
          primary: BRAND_COLOR,
          // Dark text on the amber buttons; white would be hard to read.
          'on-primary': '#1A1A1A',
        },
      },
    },
  },
})
