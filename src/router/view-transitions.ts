/**
 * Route transitions with the View Transitions API.
 *
 * Pattern: `beforeResolve` (async route components are already loaded) starts
 * `document.startViewTransition`. Its update callback returns a promise that
 * only settles in `afterEach`, after Vue patched the DOM and vue-router ran
 * `scrollBehavior`, so the browser snapshots the old page, waits for the new
 * one, then animates between them.
 *
 * Shared element morph (list card <-> detail hero): only the rocket being
 * opened or returned to carries `rocket-image-<id>` / `rocket-name-<id>`
 * (see `useMorphNames`), and only while a route transition runs. Names stay
 * unique per page, nothing else gets captured, and Vuetify's circular theme
 * reveal (its own view transition) only ever sees the root snapshot.
 *
 * Skipped for: first navigation, query only changes (filters), reduced
 * motion, and browsers without the API (App.vue fades the page in instead).
 */
import { computed, nextTick, ref, type ComputedRef } from 'vue'
import { prefersReducedMotion } from '@/lib/motion'
import { START_LOCATION, type RouteLocationNormalized, type Router } from 'vue-router'

/** `<html>` class present while a route view transition runs. Styles live in src/styles/motion.css. */
export const ROUTE_TRANSITION_CLASS = 'route-transition'

/** Never let a slow navigation freeze the page behind a stale snapshot. */
const UPDATE_TIMEOUT_MS = 1500

const DETAIL_ROUTE = '/rockets/[id]'
const LIST_ROUTE = '/'

/** Rocket id whose card / hero carries the shared element names right now. */
export const morphRocketId = ref<string | null>(null)

export function supportsViewTransitions (): boolean {
  return typeof document !== 'undefined' && typeof document.startViewTransition === 'function'
}

/** CSS ident safe id, shared by list card and detail hero. */
export function morphSafeId (id: string): string {
  return id.replace(/[^\w-]/g, '-')
}

export const imageTransitionName = (id: string) => `rocket-image-${morphSafeId(id)}`
export const nameTransitionName = (id: string) => `rocket-name-${morphSafeId(id)}`

/** Names for one rocket, `undefined` unless it is the current morph target. */
export function useMorphNames (rocketId: () => string): {
  image: ComputedRef<string | undefined>
  name: ComputedRef<string | undefined>
} {
  const active = computed(() => morphRocketId.value !== null && morphRocketId.value === rocketId())
  return {
    image: computed(() => (active.value ? imageTransitionName(rocketId()) : undefined)),
    name: computed(() => (active.value ? nameTransitionName(rocketId()) : undefined)),
  }
}

function detailId (route: RouteLocationNormalized): string | null {
  if (route.name !== DETAIL_ROUTE) return null
  const id = (route.params as { id?: unknown }).id
  return typeof id === 'string' ? id : null
}

/** The rocket that should morph between `from` and `to`, if any. */
export function morphTargetFor (to: RouteLocationNormalized, from: RouteLocationNormalized): string | null {
  if (to.name === DETAIL_ROUTE && from.name === LIST_ROUTE) return detailId(to)
  if (from.name === DETAIL_ROUTE && to.name === LIST_ROUTE) return detailId(from)
  return null
}

export function shouldAnimateRoute (to: RouteLocationNormalized, from: RouteLocationNormalized): boolean {
  if (from === START_LOCATION || from.matched.length === 0) return false
  // Filters and sort only touch the query: the page stays, its own animations run.
  if (to.path === from.path) return false
  return supportsViewTransitions() && !prefersReducedMotion()
}

export function installRouteViewTransitions (router: Router): void {
  /** Settles the update callback of the running transition. */
  let finishUpdate: (() => void) | null = null
  /** Bumped per transition so a superseded one does not clean up after the newer one. */
  let generation = 0

  function settle () {
    const finish = finishUpdate
    finishUpdate = null
    finish?.()
  }

  router.beforeResolve(async (to, from) => {
    // A newer navigation replaces any transition still waiting for its DOM.
    settle()
    if (!shouldAnimateRoute(to, from)) return

    morphRocketId.value = morphTargetFor(to, from)
    // Let the outgoing card / hero pick up its names before the old snapshot.
    await nextTick()

    const current = ++generation
    const root = document.documentElement
    root.classList.add(ROUTE_TRANSITION_CLASS)

    await new Promise<void>(resolveGuard => {
      let guardResolved = false
      const releaseGuard = () => {
        if (guardResolved) return
        guardResolved = true
        resolveGuard()
      }

      const transition = document.startViewTransition(() => new Promise<void>(done => {
        const timer = setTimeout(settle, UPDATE_TIMEOUT_MS)
        finishUpdate = () => {
          clearTimeout(timer)
          done()
        }
        // Old snapshot captured: let the navigation commit.
        releaseGuard()
      }))

      // Skipped or aborted transitions reject these: expected, not errors.
      transition.ready.catch(() => {})
      transition.updateCallbackDone.catch(() => {})
      transition.finished
        .catch(() => {})
        .finally(() => {
          releaseGuard()
          // Only clean up when no newer route transition took over.
          if (current === generation) {
            root.classList.remove(ROUTE_TRANSITION_CLASS)
            morphRocketId.value = null
          }
        })

      // Safety net: never block navigation on the browser.
      setTimeout(releaseGuard, UPDATE_TIMEOUT_MS)
    })
  })

  router.afterEach(async () => {
    if (!finishUpdate) return
    // New page rendered, then vue-router's scrollBehavior (also queued on nextTick).
    await nextTick()
    await nextTick()
    settle()
  })

  router.onError(() => settle())
}
