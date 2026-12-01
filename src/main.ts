/**
 * main.ts
 *
 * Bootstraps global styles and plugins, then mounts the App.
 */

// Styles (fonts, tokens, base layer, motion). Vuetify styles come from plugins/vuetify.
import '@/styles/index.css'

// Plugins
import { registerPlugins } from '@/plugins'

// Components
import App from './App.vue'

// Composables
import { createApp } from 'vue'

const app = createApp(App)

registerPlugins(app)

app.mount('#app')
