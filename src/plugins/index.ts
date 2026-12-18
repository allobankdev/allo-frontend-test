
/**
 * plugins/index.ts
 *
 * Registers all application plugins.
 */

import type { App } from 'vue'
import { createPinia } from 'pinia'

// Plugins
import vuetify from './vuetify'
import router from '../router'

const pinia = createPinia()

export function registerPlugins(app: App) {
  app
    .use(pinia)
    .use(vuetify)
    .use(router)
}
