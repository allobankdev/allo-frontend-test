import { registerPlugins } from '@/plugins'
import { createPinia } from 'pinia'
import App from './App.vue'
import { createApp } from 'vue'

const app = createApp(App)

app.use(createPinia())

registerPlugins(app)

app.mount('#app')