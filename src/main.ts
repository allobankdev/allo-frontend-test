/**
 * main.ts
 *
 * Bootstraps Vuetify and other plugins then mounts the App`
 */

// Plugins
import { registerPlugins } from '@/plugins'

// Components
import App from './App.vue'

// Composables
import { createApp } from 'vue'
import Particles from "@tsparticles/vue3"
import { loadStarsPreset } from "@tsparticles/preset-stars"
import { createPinia } from "pinia"

// Routers
import router from './router'

const app = createApp(App)

registerPlugins(app)

app.use(Particles, {
  init: async (engine) => {
    await loadStarsPreset(engine)
  },
})

app.use(createPinia())

app.use(router)
app.mount('#app')
