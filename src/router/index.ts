/**
 * router/index.ts
 *
 * Automatic routes for `./src/pages/*.vue`:
 *   /              -> pages/index.vue          (rocket list)
 *   /rockets/:id   -> pages/rockets/[id].vue   (rocket detail)
 *   anything else  -> pages/[...path].vue      (not found)
 */

// Composables
import { createRouter, createWebHistory } from 'vue-router'
import { routes } from 'vue-router/auto-routes'
import { APP_TITLE } from '@/config'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  // Back/forward returns to where the user was (e.g. the same spot in the
  // rocket grid); new pages start at the top.
  scrollBehavior (_to, _from, savedPosition) {
    return savedPosition ?? { top: 0 }
  },
})

// Default browser-tab title per route. Pages can set a more specific one
// (the detail page uses the rocket's name).
router.afterEach(to => {
  document.title = to.meta.title ? `${to.meta.title} · ${APP_TITLE}` : APP_TITLE
})

// Workaround for https://github.com/vitejs/vite/issues/11804
router.onError((err, to) => {
  if (err?.message?.includes?.('Failed to fetch dynamically imported module')) {
    if (!localStorage.getItem('vuetify:dynamic-reload')) {
      console.log('Reloading page to fix dynamic import error')
      localStorage.setItem('vuetify:dynamic-reload', 'true')
      location.assign(to.fullPath)
    } else {
      console.error('Dynamic import error, reloading page did not fix it', err)
    }
  } else {
    console.error(err)
  }
})

router.isReady().then(() => {
  localStorage.removeItem('vuetify:dynamic-reload')
})

export default router
