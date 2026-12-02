/**
 * router/index.ts
 *
 * File based routes from `./src/pages/*.vue` (vue-router 5 built in plugin,
 * configured in vite.config.mts via `vue-router/vite`).
 */
import { createRouter, createWebHistory } from 'vue-router'
import { handleHotUpdate, routes } from 'vue-router/auto-routes'
import { installRouteViewTransitions } from './view-transitions'

export const APP_NAME = 'Allo Rockets'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  /**
   * Back / forward restores the saved position (the list comes back where the
   * user left it), a new page starts at the top, and query only changes
   * (filters, sort) keep the current position.
   */
  scrollBehavior (to, from, savedPosition) {
    if (savedPosition) return { ...savedPosition, behavior: 'instant' }
    if (to.hash) return { el: to.hash, behavior: 'smooth' }
    // First load already starts at the top: a scrollTo here only forces a
    // synchronous layout while the app boots (~120ms at mobile CPU speed).
    if (from.matched.length === 0) return false
    if (to.path === from.path) return false
    return { top: 0, behavior: 'instant' }
  },
})

installRouteViewTransitions(router)

if (import.meta.hot) {
  handleHotUpdate(router)
}

/** Document title from `definePage({ meta: { title } })`. Pages may also set it at runtime. */
router.afterEach(to => {
  const title = typeof to.meta.title === 'string' ? to.meta.title : null
  document.title = title ? `${title} | ${APP_NAME}` : APP_NAME
})

// Workaround for https://github.com/vitejs/vite/issues/11804
router.onError((err, to) => {
  if (err?.message?.includes?.('Failed to fetch dynamically imported module')) {
    if (localStorage.getItem('vuetify:dynamic-reload')) {
      console.error('Dynamic import error, reloading page did not fix it', err)
    } else {
      console.log('Reloading page to fix dynamic import error')
      localStorage.setItem('vuetify:dynamic-reload', 'true')
      location.assign(to.fullPath)
    }
  } else {
    console.error(err)
  }
})

router.isReady().then(() => {
  localStorage.removeItem('vuetify:dynamic-reload')
})

export default router
